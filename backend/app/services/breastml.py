import io
import numpy as np
import traceback
import cv2
import base64
from PIL import Image, UnidentifiedImageError
import tensorflow as tf
from app.utils.model_loader import get_breast_image_model

# ─── Helper Functions ──────────────────────────────────────

def numpy_to_base64(img_rgb):
    pil = Image.fromarray(img_rgb.astype(np.uint8))
    buf = io.BytesIO()
    pil.save(buf, format="PNG")
    buf.seek(0)
    return "data:image/png;base64," + base64.b64encode(buf.read()).decode()

# 🔥 SINGLE SPOT FOCUS HEATMAP (Pinpoints the Malignant area)
def generate_single_spot_heatmap_breast(model, img_array):
    try:
        h, w = 224, 224
        patch = 32
        stride = 16
        raw_heatmap = np.zeros((h, w), dtype=np.float32)

        # Function to get Malignant Probability (Corrected Mapping)
        def get_malig_prob(img_b):
            if hasattr(model, "predict"):
                # Standard: High score = Malignant
                return float(model.predict(img_b, verbose=0)[0][0])
            else:
                infer = model.signatures["serving_default"]
                return float(list(infer(tf.constant(img_b)).values())[0].numpy()[0][0])

        base_malig_score = get_malig_prob(img_array)

        # Scan image to find the spot that makes the score drop
        for y in range(0, h - patch + 1, stride):
            for x in range(0, w - patch + 1, stride):
                occ = img_array.copy()
                occ[0, y:y+patch, x:x+patch, :] = 0.0 
                
                malig_score = get_malig_prob(occ)
                drop = base_malig_score - malig_score
                
                if drop > 0:
                    raw_heatmap[y:y+patch, x:x+patch] += drop

        if np.max(raw_heatmap) == 0:
            return np.zeros((h, w), dtype=np.float32)
            
        # Find the single hottest spot
        _, _, _, max_loc = cv2.minMaxLoc(raw_heatmap)
        final_heatmap = np.zeros((h, w), dtype=np.float32)
        cv2.circle(final_heatmap, max_loc, radius=30, color=1.0, thickness=-1)
        
        # Smooth Inferno Glow
        final_heatmap = cv2.GaussianBlur(final_heatmap, (85, 85), 0)
        final_heatmap /= (np.max(final_heatmap) + 1e-8)
        
        return final_heatmap
    except Exception as e:
        print("Heatmap Error:", e)
        return np.zeros((224, 224), dtype=np.float32)

def overlay_heatmap_inferno_breast(heatmap, img_rgb, alpha=0.55):
    h, w = img_rgb.shape[:2]
    hm = cv2.resize(heatmap, (w, h))
    hm = cv2.GaussianBlur(hm, (21, 21), 0)
    
    hm_bgr = cv2.applyColorMap(np.uint8(255 * hm), cv2.COLORMAP_INFERNO)
    hm_rgb = cv2.cvtColor(hm_bgr, cv2.COLOR_BGR2RGB)
    
    blend = cv2.addWeighted(img_rgb, 1 - alpha, hm_rgb, alpha, 0)
    m = (hm > 0.05).astype(np.float32)
    m3 = np.stack([m]*3, axis=-1)
    
    final_image = (img_rgb.astype(np.float32) * (1 - m3) + blend.astype(np.float32) * m3)
    return np.clip(final_image, 0, 255).astype(np.uint8)

# ─── Main Prediction Service ──────────────────────────────────────────────

def predict_breast_image(image_bytes: bytes):
    if len(image_bytes) > 5 * 1024 * 1024:
        return {"status": "error", "message": "Image too large"}

    try:
        model = get_breast_image_model()
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB").resize((224, 224))
        img_rgb = np.array(img, dtype=np.uint8)
        img_batch = np.expand_dims(np.array(img, dtype=np.float32) / 255.0, axis=0)

        # --- Prediction ---
        if hasattr(model, "predict"):
            raw_prob = float(model.predict(img_batch, verbose=0)[0][0])
        else:
            infer = model.signatures["serving_default"]
            raw_prob = float(list(infer(tf.constant(img_batch)).values())[0].numpy()[0][0])

        # 🔥 CORRECTED MAPPING: High Score = Malignant
        prob_malignant = raw_prob
        prob_benign = 1.0 - raw_prob

        if prob_malignant >= 0.5:
            label, confidence, is_cancer = "Malignant", prob_malignant, True
        else:
            label, confidence, is_cancer = "Benign", prob_benign, False

        # --- Heatmap ---
        original_b64 = numpy_to_base64(img_rgb)
        gradcam_b64 = None
        
        if is_cancer:
            heatmap = generate_single_spot_heatmap_breast(model, img_batch)
            overlay = overlay_heatmap_inferno_breast(heatmap, img_rgb)
            gradcam_b64 = numpy_to_base64(overlay)

        return {
            "status": "success",
            "prediction": label,
            "confidence": round(confidence, 4),
            "details": {
                "malignant_prob": round(prob_malignant, 4),
                "benign_prob": round(prob_benign, 4)
            },
            "original_img": original_b64,
            "gradcam_img": gradcam_b64
        }
    except Exception as e:
        traceback.print_exc()
        return {"status": "error", "message": str(e)}