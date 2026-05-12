from fastapi import APIRouter
from app.utils.model_loader import get_heart_model

router = APIRouter()

@router.get("/")
def health_check():
    model = get_heart_model()

    return {
        "status": "ok",
        "model_loaded": True if model else False,
        "message": "API running"
    }