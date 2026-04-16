import bcrypt
import os
import shutil
from uuid import uuid4
import jwt
import jwt
from fastapi import Depends, HTTPException, status, APIRouter
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from passlib.context import CryptContext
from datetime import datetime, timedelta, timezone

# ---------------- Password Utilities ----------------
def hash_password(password: str) -> str:
    """Hash a plain text password using bcrypt."""
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def check_password(password: str, hashed: str) -> bool:
    """Check if the plain password matches the hashed password."""
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))

# ---------------- File Utilities ----------------
def save_file(uploaded_file, prefix: str) -> str:
    """
    Save an uploaded file with a unique name.
    Returns relative path to the saved file.
    """
    if not uploaded_file:
        return None

    # Ensure uploads directory exists
    os.makedirs("uploads", exist_ok=True)

    # Clean prefix (usually email) to avoid invalid filename characters
    clean_prefix = prefix.replace("@", "_").replace(".", "_")
    ext = uploaded_file.filename.split(".")[-1]
    filename = f"{clean_prefix}_{uuid4().hex}.{ext}"

    path = os.path.join("uploads", filename)

    # Save the file
    with open(path, "wb") as f:
        shutil.copyfileobj(uploaded_file.file, f)

    # Return relative path for frontend access
    return f"uploads/{filename}"