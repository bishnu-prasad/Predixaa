import numpy as np
from PIL import Image
import io
import tensorflow as tf
import traceback
import cv2
import base64
from tensorflow.keras.applications.efficientnet import preprocess_input
from app.utils.model_loader import get_lung_image_model

def numpy_to_base64(img_rgb):
    pil = Image.fromarray(img_rgb.astype(np.uint8))
    buf = io.BytesIO()
    pil.save(buf, format="PNG")
    buf.seek(0)
    return "data:image/png;base64," + base64.b64encode(buf.read()).decode()

def preprocess_ct(img_rgb):
    gray = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2GRAY)
    _, binary = cv2.threshold(gray, 15, 255, cv2.THRESH_BINARY)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    closed = cv2.morphologyEx(binary, cv2.MORPH_CLOSE, kernel)
    contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if contours:
        largest = max(contours, key=cv2.contourArea)
        x, y, w, h = cv2.boundingRect(largest)
        h   = int(h * 0.92)
        pad = 4
        x   = max(0, x - pad)
        y   = max(0, y - pad)
        w   = min(img_rgb.shape[1] - x, w + 2 * pad)
        h   = min(img_rgb.shape[0] - y, h + 2 * pad)
        cropped = img_rgb[y:y+h, x:x+w]
    else:
        cropped = img_rgb[:int(img_rgb.shape[0] * 0.92), :]
    return cv2.resize(cropped, (224, 224))

def get_lung_mask(img_rgb_224):
    gray = cv2.cvtColor(img_rgb_224, cv2.COLOR_RGB2GRAY)
    inverted = cv2.bitwise_not(gray)
    _, lung_binary = cv2.threshold(inverted, 180, 255, cv2.THRESH_BINARY)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    lung_clean = cv2.morphologyEx(lung_binary, cv2.MORPH_OPEN, kernel)
    lung_clean = cv2.morphologyEx(lung_clean, cv2.MORPH_DILATE, kernel)
    contours, _ = cv2.findContours(lung_clean, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    mask = np.zeros((224, 224), dtype=np.uint8)
    if contours:
        for c in sorted(contours, key=cv2.contourArea, reverse=True)[:3]:
            if cv2.contourArea(c) > 500:
                cv2.drawContours(mask, [c], -1, 255, thickness=cv2.FILLED)
    if mask.sum() == 0:
        mask = np.ones((224, 224), dtype=np.uint8) * 255
    kernel_l = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (20, 20))
    mask = cv2.dilate(mask, kernel_l)
    mf = mask.astype(np.float32) / 255.0
    return cv2.GaussianBlur(mf, (21, 21), 0)

# 🔥 SINGLE SPOT FOCUS HEATMAP (Sirf 1 exact jagah highlight karega) 🔥
def generate_single_spot_heatmap(model, img_array):
    try:
        h, w = 224, 224
        patch = 32
        stride = 16 # Finer scan for better accuracy
        raw_heatmap = np.zeros((h, w), dtype=np.float32)
        
        # Base Prediction
        if hasattr(model, "predict"):
            base_score = float(model.predict(img_array, verbose=0)[0][0])
        else:
            infer = model.signatures["serving_default"]
            base_score = float(list(infer(tf.constant(img_array)).values())[0].numpy()[0][0])

        # Find all weak and strong spots
        for y in range(0, h - patch + 1, stride):
            for x in range(0, w - patch + 1, stride):
                occ = img_array.copy()
                occ[0, y:y+patch, x:x+patch, :] = 0
                
                if hasattr(model, "predict"):
                    score = float(model.predict(occ, verbose=0)[0][0])
                else:
                    score = float(list(infer(tf.constant(occ)).values())[0].numpy()[0][0])
                    
                drop = base_score - score
                if drop > 0:
                    raw_heatmap[y:y+patch, x:x+patch] += drop

        max_val = np.max(raw_heatmap)
        if max_val == 0:
            return np.zeros((h, w), dtype=np.float32)
            
        # 🔥 MAGIC: Find the EXACT single coordinate of the absolute hottest spot
        min_val, max_val, min_loc, max_loc = cv2.minMaxLoc(raw_heatmap)
        core_x, core_y = max_loc
        
        final_heatmap = np.zeros((h, w), dtype=np.float32)
        
        # Draw exactly ONE solid glowing core at the tumor center
        cv2.circle(final_heatmap, (core_x, core_y), radius=25, color=1.0, thickness=-1)
        
        # Add a massive smooth blur to create a beautiful single INFERNO aura
        final_heatmap = cv2.GaussianBlur(final_heatmap, (75, 75), 0)
        final_heatmap /= np.max(final_heatmap)
        
        return final_heatmap

    except Exception as e:
        print("Single Spot Heatmap failed:", e)
        return np.zeros((224, 224), dtype=np.float32)

def overlay_heatmap_inferno(heatmap, img_rgb, lung_mask, alpha=0.65):
    if heatmap is None:
        heatmap = np.zeros((224, 224), dtype=np.float32)
        
    h, w = img_rgb.shape[:2]
    hm = cv2.resize(heatmap, (w, h)) * lung_mask
    mv = hm.max()
    if mv > 0: hm /= mv
    hm = cv2.GaussianBlur(hm, (21, 21), 0)
    
    hm_bgr = cv2.applyColorMap(np.uint8(255 * hm), cv2.COLORMAP_INFERNO)
    hm_rgb = cv2.cvtColor(hm_bgr, cv2.COLOR_BGR2RGB)
    
    m3 = np.stack([lung_mask]*3, axis=-1)
    blend = (img_rgb.astype(np.float32) * (1 - alpha * m3) + hm_rgb.astype(np.float32) * (alpha * m3))
    return np.clip(blend, 0, 255).astype(np.uint8)

# ─── Main Prediction Service ──────────────────────────────────────────────

def predict_lung_image(image_bytes: bytes):
    if len(image_bytes) > 5 * 1024 * 1024:
        return {"status": "error", "message": "Image too large"}

    model = get_lung_image_model()
    if model is None:
        return {"status": "error", "message": "Model not loaded"}

    try:
        raw = np.frombuffer(image_bytes, dtype=np.uint8)
        img_bgr = cv2.imdecode(raw, cv2.IMREAD_COLOR)
        if img_bgr is None:
            return {"status": "error", "message": "Could not decode image."}

        img_rgb_full = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
        img_resized = preprocess_ct(img_rgb_full)
        img_array = preprocess_input(np.expand_dims(img_resized.astype("float32"), axis=0))

        if hasattr(model, "predict"):
            score = float(model.predict(img_array, verbose=0)[0][0])
        else:
            infer = model.signatures["serving_default"]
            score = float(list(infer(tf.constant(img_array)).values())[0].numpy()[0][0])

        is_cancer = score >= 0.5
        if is_cancer:
            label = "Cancer Detected"
            risk = "High Risk"
            advice = "Signs of lung cancer detected in the CT scan. Please consult a pulmonologist or oncologist immediately."
        else:
            label = "Normal"
            risk = "Low Risk"
            advice = "No clear signs of lung cancer detected. Continue annual CT screening as advised by your doctor."

        confidence = (score * 100) if is_cancer else ((1 - score) * 100)
        original_b64 = numpy_to_base64(img_resized)
        
        try:
            if is_cancer:
                # 🔥 Yahan naya Single Spot wala function call ho raha hai
                heatmap = generate_single_spot_heatmap(model, img_array)
            else:
                heatmap = np.zeros((224, 224), dtype=np.float32) 
            
            lung_mask = get_lung_mask(img_resized)
            overlay = overlay_heatmap_inferno(heatmap, img_resized, lung_mask, alpha=0.65)
            gradcam_b64 = numpy_to_base64(overlay)
            
        except Exception as e:
            print("Heatmap generation totally failed:", e)
            gradcam_b64 = None

        return {
            "status": "success",
            "label": label,
            "confidence": round(confidence, 2),
            "probability": round(score * 100, 2),
            "risk_level": risk,
            "advice": advice,
            "original_img": original_b64,
            "gradcam_img": gradcam_b64
        }

    except Exception as e:
        print("❌ ERROR:", str(e))
        traceback.print_exc()
        return {"status": "error", "message": str(e)}