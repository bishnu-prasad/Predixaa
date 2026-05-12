import os
import keras
import tensorflow as tf
from functools import lru_cache

# Base paths set karna (taaki server pe paths break na hon)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")

# --- DEEP LEARNING IMAGE MODELS (SavedModel Format) ---

@lru_cache(maxsize=1)
def get_breast_image_model():
    # SavedModel folder ka path (file extension nahi lagana hai)
    filepath = os.path.join(MODELS_DIR, "breast_dl", "breast_cancer_savedmodel")
    
    if not os.path.exists(filepath):
        print(f"❌ CRITICAL: Breast DL SavedModel folder not found at {filepath}")
        return None

    try:
        # Load the SavedModel folder format
        model = keras.models.load_model(filepath)
        print("✅ Breast Image DL Model Loaded Successfully")
        return model
    except Exception as e:
        print(f"❌ Error loading Breast DL model: {str(e)} | PATH: {filepath}")
        return None
    
@lru_cache(maxsize=1)
def get_lung_image_model():
    # SavedModel folder ka path
    filepath = os.path.join(MODELS_DIR, "lung_dl", "lung_cancer_savedmodel")
    
    if not os.path.exists(filepath):
        print(f"❌ CRITICAL: Lung DL SavedModel folder not found at {filepath}")
        return None

    try:
        # Load the SavedModel folder format
        model = keras.models.load_model(filepath)
        print("✅ Lung Image DL Model Loaded Successfully")
        return model
    except Exception as e:
        print(f"❌ Error loading Lung DL model: {str(e)} | PATH: {filepath}")
        return None