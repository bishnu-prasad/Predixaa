from fastapi import APIRouter, HTTPException, UploadFile, File
from app.services.breast_dl_service import predict_breast_image
import traceback

router = APIRouter()
ALLOWED_TYPES = {"image/png", "image/jpeg", "image/jpg"}

@router.post("/predict-image")
async def predict_breast_dl_route(file: UploadFile = File(...)):
    # --- 1. Validate file type (MIME Type - Secure) ---
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}. Only PNG, JPG, and JPEG are allowed."
        )
        
    try:
        # --- 2. Read file ---
        contents = await file.read()
        
        # --- 3. Empty file check ---
        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )
            
        # --- 4. Call Service Layer ---
        result = predict_breast_image(contents)
        
        # --- 5. Handle Errors Properly ---
        if isinstance(result, dict) and result.get("status") == "error":
            raise HTTPException(
                status_code=400, # 400 means User's fault (bad image), not server's fault
                detail=result.get("message", "Prediction failed")
            )
            
        # 🔥 EXTRA ADDITION: Filename bhej rahe hain frontend ke liye
        result["filename"] = file.filename
        
        # Seedha poora result (with Heatmap images) frontend ko return
        return result
        
    except HTTPException:
        raise # Ye zaroori hai taaki upar wale custom errors sahi se dikhein
    except Exception as e:
        # 🔥 EXTRA ADDITION: Terminal mein detail error print karne ke liye
        print("❌ BREAST ROUTE ERROR:")
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Internal Server Error: {str(e)}"
        )