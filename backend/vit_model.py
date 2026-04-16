from transformers import ViTImageProcessor, ViTForImageClassification
from PIL import Image
import torch
import re

# ---------------------- Load ViT Model ----------------------
print("[INFO] Loading ViT model...")
model = ViTForImageClassification.from_pretrained("google/vit-base-patch16-224")
processor = ViTImageProcessor.from_pretrained("google/vit-base-patch16-224")
print("[INFO] ViT model loaded successfully.")

# ---------------------- Product Keyword Mapping ----------------------
PRODUCT_KEYWORDS = {
    # 📱 Mobile Devices
    "cellular telephone": "mobile phone",
    "mobile phone": "mobile phone",
    "smartphone": "smartphone",
    "hand-held computer": "tablet",
    "tablet computer": "tablet",
    "laptop": "laptop",
    "notebook computer": "laptop",
    "desktop computer": "desktop pc",
    "computer keyboard": "keyboard",
    "mouse": "computer mouse",
    "monitor": "computer monitor",
    "printer": "printer",
    "scanner": "scanner",
    "projector": "projector",
    "television": "smart tv",
    "microwave": "microwave oven",
    "refrigerator": "refrigerator",
    "air conditioner": "air conditioner",
    "fan": "ceiling fan",
    "Digital Watch": "Smart Watch",
    # ... add more as needed
}

# ---------------------- Label Cleaning ----------------------
def clean_label(label: str) -> str:
    label = label.lower().strip()
    label = re.sub(r"a photo of (a|an|the)?", "", label).strip()
    for key, value in PRODUCT_KEYWORDS.items():
        if key in label:
            return value.title()
    return label.title()

# ---------------------- Predict Function ----------------------
def predict_image(img: Image.Image):
    try:
        # Convert image to RGB
        img = img.convert("RGB")

        # Prepare inputs for ViT
        inputs = processor(images=img, return_tensors="pt")

        # Get model outputs
        with torch.no_grad():
            outputs = model(**inputs)
            probs = torch.nn.functional.softmax(outputs.logits, dim=-1)

        # Get top prediction
        top_prob, top_idx = torch.max(probs, dim=1)
        raw_label = model.config.id2label[top_idx.item()]
        accuracy = top_prob.item() * 100

        cleaned_label = clean_label(raw_label)
        return cleaned_label, accuracy

    except Exception as e:
        print(f"[ERROR] Prediction failed: {e}")
        return "Error", 0.0
