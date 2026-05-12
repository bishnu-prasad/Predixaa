from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.lung_dl_service import predict_lung_image
import traceback

router = APIRouter()

@router.post("/predict-image")
async def predict_lung_dl_route(file: UploadFile = File(...)):

    # Strict validation
    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(
            status_code=400,
            detail="Only JPEG and PNG images are allowed"
        )

    try:
        image_bytes = await file.read()

        if not image_bytes:
            raise HTTPException(status_code=400, detail="Empty file uploaded")

        # ⚡ Yahan se teri Grad-CAM wali service call hoti hai
        result = predict_lung_image(image_bytes)

        if isinstance(result, dict) and result.get("status") == "error":
            raise HTTPException(status_code=400, detail=result.get("message", "Prediction failed"))

        # 🔥 YAHAN THA ERROR! 
        # Ab hum exact service ka poora data return kar rahe hain 
        # jisme label, confidence aur Grad-CAM IMAGES dono hain!
        result["filename"] = file.filename
        return result

    except Exception as e:
        # Taki aage se error terminal me saaf dikhe
        print("❌ ROUTE ERROR:")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))