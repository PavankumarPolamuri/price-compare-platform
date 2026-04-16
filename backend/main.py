import os
import uvicorn

# Silence TensorFlow INFO logs and disable oneDNN notice before any TF import
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")  # 2=WARNING, 3=ERROR
os.environ.setdefault("TF_ENABLE_ONEDNN_OPTS", "0")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from auth import router as auth_router
from compare import router as compare_router
from price_scraper import price_router
from admin_auth import router as admin_auth_router, public_router as admin_public_router

app = FastAPI(debug=True)

# Ensure uploads folder exists
if not os.path.exists("uploads"):
    os.makedirs("uploads")

# Serve uploaded files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include routers
app.include_router(auth_router, prefix="/api/auth")
app.include_router(compare_router, prefix="/api")
app.include_router(price_router, prefix="/api/price")  # ✅ fixed prefix
app.include_router(admin_auth_router, prefix="/api/admin")
app.include_router(admin_public_router, prefix="/api")

# Allow CORS
origins = [
    "http://localhost:5173",
    
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Backend is running"}

if __name__ == "__main__":
    # Import vit_model to load the model at startup
    import vit_model
    
    # Start the server
    uvicorn.run(app, host="0.0.0.0", port=8000)
