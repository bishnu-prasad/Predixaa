from fastapi import APIRouter
from app.api.routes import lung_dl, breast_dl

api_router = APIRouter()

# --- Deep Learning Routes (Image Data) ---
api_router.include_router(lung_dl.router, prefix="/lung-dl", tags=["Lung CT Scan DL"])
api_router.include_router(breast_dl.router, prefix="/breast-dl", tags=["Breast Cancer Ultrasound DL"])