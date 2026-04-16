from fastapi import APIRouter, File, UploadFile, HTTPException
from PIL import Image
import io
from vit_model import predict_image
from torchvision import transforms, models
import torch
from db_config import settings as settings_collection, ensure_connected

router = APIRouter()

# Preprocessing for validation (optional, keep if needed)
preprocess = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
])

@router.post("/compare")
async def compare_image(file: UploadFile = File(...)):
    try:
        # Check file size against maxUploadSize setting
        contents = await file.read()
        file_size_mb = len(contents) / (1024 * 1024)  # Convert bytes to MB
        
        # Get max upload size from settings
        max_upload_size = 10  # Default
        try:
            if ensure_connected():
                settings_doc = settings_collection.find_one({"_id": "system_settings"})
                if settings_doc and "settings" in settings_doc:
                    max_upload_size = settings_doc["settings"].get("maxUploadSize", 10)
        except Exception as e:
            print(f"Error checking upload size settings: {e}")
            # Use default if check fails
        
        if file_size_mb > max_upload_size:
            raise HTTPException(
                status_code=413, 
                detail=f"File size ({file_size_mb:.2f} MB) exceeds maximum allowed size ({max_upload_size} MB)"
            )
        
        image = Image.open(io.BytesIO(contents)).convert("RGB")

        # Directly pass image to ViT model (no product keyword validation)
        label, confidence = predict_image(image)
        return {
            "predicted_product": label,
            "confidence": confidence
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal Error: {str(e)}")
