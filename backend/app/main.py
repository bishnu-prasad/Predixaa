from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import api_router

app = FastAPI(
    title="Predixa AI - Medical Backend",
    description="Enterprise API for Multi-Disease Prediction",
    version="1.0.0"
)

# --- CORS SETUP ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Yeh Next.js ko allow karega
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- ROUTER CONFIG ---
app.include_router(api_router, prefix="/api/v1")

@app.get("/")
def read_root():
    return {
        "status": "Success",
        "message": "🚀 Welcome to Predixa AI API! Engine is running smoothly."
    }