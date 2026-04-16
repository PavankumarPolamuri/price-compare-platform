from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Body
from pydantic import BaseModel, EmailStr
from fastapi.responses import JSONResponse
from db_utils import hash_password, check_password, save_file
from datetime import datetime, timedelta
from dotenv import load_dotenv
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import random, smtplib, os
from pathlib import Path
from db_config import users as users_collection, profile_pics as profile_pics_collection, user_sessions as user_sessions_collection, ensure_connected
import base64


# ---------------- Load environment ----------------
# Load .env file from the backend directory
BASE_DIR = Path(__file__).resolve().parent
env_path = BASE_DIR / '.env'
load_dotenv(dotenv_path=env_path)
SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASS = os.getenv("SMTP_PASS")
EMAIL_FROM = os.getenv("EMAIL_FROM", SMTP_USER)

# Debug: Print SMTP configuration (without showing password)
print(f"SMTP Configuration loaded - Host: {SMTP_HOST}, Port: {SMTP_PORT}, User: {SMTP_USER}, Password configured: {'Yes' if SMTP_PASS else 'No'}")

router = APIRouter()
otp_store = {}  # {email: (otp, expiry_datetime)}

# ---------------- DB availability helper ----------------
def ensure_db_available():
    """Ensure database is available and refresh collection references"""
    global users_collection, profile_pics_collection, user_sessions_collection
    
    # Always ensure connection is active
    if not ensure_connected():
        print("ERROR: Failed to establish database connection")
        raise HTTPException(status_code=503, detail="Database unavailable. Please check your connection and try again.")
    
    # Always refresh collection references from db_config to ensure they're current
    import db_config
    users_collection = db_config.users
    profile_pics_collection = db_config.profile_pics
    user_sessions_collection = db_config.user_sessions
    
    # Verify collections are valid
    if users_collection is None or not hasattr(users_collection, "find_one"):
        print(f"ERROR: Collections invalid - users_collection: {users_collection}, hasattr: {hasattr(users_collection, 'find_one') if users_collection else 'N/A'}")
        raise HTTPException(status_code=503, detail="Database collections not available. Please try again.")

# ---------------- Utility: send OTP email ----------------
def send_otp_email(to_email: str, otp: str):
    subject = "Your OTP for Password Reset"
    body = f"Hello,\n\nYour OTP is: {otp}\nIt will expire in 5 minutes.\n\nThanks,\nCompario Team"
    msg = MIMEMultipart()
    # OTP emails must come from pricecompario@gmail.com
    msg['From'] = "pricecompario@gmail.com"
    msg['To'] = to_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))
    
    # Validate SMTP configuration
    if not SMTP_HOST:
        print("ERROR: SMTP_HOST not configured")
        raise HTTPException(status_code=500, detail="Email server not configured. Please contact administrator.")
    
    login_user = SMTP_USER if SMTP_USER else "pricecompario@gmail.com"
    login_pass = SMTP_PASS
    
    if not login_pass:
        print("ERROR: SMTP_PASS not configured")
        raise HTTPException(status_code=500, detail="Email password not configured. Please contact administrator.")
    
    print(f"Attempting to send OTP email to {to_email} using {login_user}")
    
    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            print(f"Connecting to SMTP server {SMTP_HOST}:{SMTP_PORT}")
            server.login(login_user, login_pass)
            print("SMTP authentication successful")
            server.send_message(msg)
            print(f"OTP email sent successfully to {to_email}")
    except smtplib.SMTPAuthenticationError as e:
        error_msg = str(e)
        print(f"SMTP Authentication Error: {error_msg}")
        if "BadCredentials" in error_msg or "Username and Password not accepted" in error_msg:
            raise HTTPException(
                status_code=500, 
                detail="Email authentication failed. Please verify the email password is correct. If using Gmail, make sure you're using an App Password."
            )
        else:
            raise HTTPException(status_code=500, detail=f"Email authentication failed: {error_msg}")
    except smtplib.SMTPException as e:
        error_msg = str(e)
        print(f"SMTP Error: {error_msg}")
        raise HTTPException(status_code=500, detail=f"Failed to send email: {error_msg}")
    except Exception as e:
        error_msg = str(e)
        print(f"Unexpected error sending OTP email: {type(e).__name__}: {error_msg}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to send OTP: {error_msg}")

# ---------------- Signup ----------------
@router.post("/signup")
async def signup(
    fullname: str = Form(...),
    gender: str = Form(...),
    dob: str = Form(...),
    address: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    profile: UploadFile = File(None)
):
    ensure_db_available()
    email = email.strip().lower()
    try:
        if users_collection.find_one({"email": email}):
            raise HTTPException(status_code=400, detail="Email already exists")

        hashed_pw = hash_password(password)

        user_doc = {
            "fullname": fullname,
            "gender": gender,
            "dob": dob,
            "address": address,
            "email": email,
            "passwordHash": hashed_pw
        }
        users_collection.insert_one(user_doc)

        if profile:
            profile_data = profile.file.read()
            profile_doc = {
                "user_email": email,
                "file_name": profile.filename,
                "content_type": profile.content_type,
                "data": profile_data,
                "uploaded_at": datetime.now()
            }
            profile_pics_collection.insert_one(profile_doc)

        return {"message": "Signup successful"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"ERROR in signup: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=503, detail=f"Database operation failed: {str(e)}")

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# ---------------- Login ----------------
@router.post("/login")
async def login(data: LoginRequest):
    print("Login request received")
    try:
        ensure_db_available()
        print("Database available, proceeding with login")
    except HTTPException as e:
        print(f"Database unavailable in login: {e.detail}")
        raise
    except Exception as e:
        print(f"Unexpected error in ensure_db_available: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=503, detail=f"Database unavailable: {str(e)}")
    
    try:
        email = data.email.strip().lower()
        password = data.password

        user = users_collection.find_one({"email": email})
        if not user or not check_password(password, user["passwordHash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        user_data = {k: v for k, v in user.items() if k not in ["passwordHash", "_id"]}

        profile_doc = profile_pics_collection.find_one({"user_email": email})
        if profile_doc:
            user_data["profileImage"] = f"data:{profile_doc['content_type']};base64,{base64.b64encode(profile_doc['data']).decode()}"

        # Track user session/login
        if user_sessions_collection is not None and hasattr(user_sessions_collection, "update_one"):
            try:
                from datetime import datetime
                now = datetime.utcnow()
                session_doc = {
                    "user_email": email,
                    "login_time": now.isoformat(),
                    "is_active": True,
                    "last_activity": now.isoformat()
                }
                # Update or insert session
                result = user_sessions_collection.update_one(
                    {"user_email": email, "is_active": True},
                    {"$set": session_doc},
                    upsert=True
                )
                print(f"Debug: Session updated for {email}, matched: {result.matched_count}, modified: {result.modified_count}, upserted: {result.upserted_id}")
            except Exception as e:
                print(f"Error tracking user session: {e}")
                import traceback
                traceback.print_exc()

        return JSONResponse({"message": "Login successful", "user": user_data})
    except HTTPException:
        raise
    except Exception as e:
        print(f"ERROR in login: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=503, detail=f"Database operation failed: {str(e)}")

class ResetRequest(BaseModel):
    email: EmailStr

# ---------------- Request OTP ----------------
@router.post("/reset-request")
async def reset_request(data: ResetRequest):
    ensure_db_available()
    email = data.email.strip().lower()
    try:
        user = users_collection.find_one({"email": email})
        if not user:
            raise HTTPException(status_code=404, detail="Email not found")

        otp = "".join([str(random.randint(0, 9)) for _ in range(6)])
        otp_store[email] = (otp, datetime.now() + timedelta(minutes=5))
        send_otp_email(email, otp)
        return {"message": "OTP sent to email"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"ERROR in reset_request: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=503, detail=f"Database operation failed: {str(e)}")

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str

# ---------------- Reset Password ----------------
@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest):
    email = data.email.strip().lower()
    otp = data.otp
    new_password = data.new_password

    stored = otp_store.get(email)
    if not stored:
        raise HTTPException(status_code=400, detail="OTP not requested")

    stored_otp, expiry = stored
    if datetime.now() > expiry:
        otp_store.pop(email, None)
        raise HTTPException(status_code=400, detail="OTP expired")
    if otp != stored_otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    ensure_db_available()
    hashed_pw = hash_password(new_password)
    try:
        users_collection.update_one({"email": email}, {"$set": {"passwordHash": hashed_pw}})
    except Exception as e:
        print(f"ERROR in reset_password: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=503, detail=f"Database operation failed: {str(e)}")
    otp_store.pop(email, None)
    return {"message": "Password reset successful"}
class ChangePasswordRequest(BaseModel):
    email: EmailStr
    new_password: str

# ---------------- Change Password (logged-in user) ----------------
@router.post("/change-password")
async def change_password(data: ChangePasswordRequest):
    ensure_db_available()
    email = data.email.strip().lower()
    new_password = data.new_password

    if not email or not new_password:
        raise HTTPException(status_code=400, detail="Email and new password are required")

    try:
        user = users_collection.find_one({"email": email})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        hashed_pw = hash_password(new_password)
        users_collection.update_one({"email": email}, {"$set": {"passwordHash": hashed_pw}})
        return {"message": "Password changed successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"ERROR in change_password: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=503, detail=f"Database operation failed: {str(e)}")


# ---------------- Get All Users ----------------
@router.get("/users")
async def get_users():
    ensure_db_available()
    try:
        all_users = users_collection.find()
        return [
            {k: v for k, v in u.items() if k not in ["passwordHash", "_id"]}
            for u in all_users
        ]
    except Exception as e:
        print(f"ERROR in get_users: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=503, detail=f"Database operation failed: {str(e)}")