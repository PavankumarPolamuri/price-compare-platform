# backend/routes/admin.py
from fastapi import APIRouter, HTTPException, Depends, Request, Form, UploadFile, File
from fastapi.responses import JSONResponse
from datetime import datetime, timedelta
from dotenv import load_dotenv
from db_utils import hash_password, check_password
from db_config import admin as admin_collection, users, products, profile_pics, settings as settings_collection, visitor_count, ensure_connected
import base64
import jwt, os
from bson import ObjectId

# ==============================
# Load environment
# ==============================
load_dotenv()
JWT_SECRET = os.getenv("JWT_SECRET", "mysecretkey")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_MINUTES = 120  # 2 hours
ADMIN_REGISTRATION_KEY = os.getenv("ADMIN_REGISTRATION_KEY", "adminregkey123")
ADMIN_LOGIN_KEY = os.getenv("ADMIN_LOGIN_KEY", "adminloginkey123")

# ==============================
# Router
# ==============================
router = APIRouter(tags=["Admin"])
public_router = APIRouter(tags=["Public"])

# ==============================
# JWT Utilities
# ==============================
def create_jwt_token(email: str):
    payload = {
        "email": email,
        "role": "admin",
        "exp": datetime.utcnow() + timedelta(minutes=JWT_EXPIRATION_MINUTES)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_jwt_token(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get("email")
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_current_admin_email(request: Request):
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = auth_header.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get("email")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

def serialize_user(user_doc):
    # Fetch profile picture from profile_pics collection using email
    profile_doc = profile_pics.find_one({"email": user_doc.get("email")})
    profile_image = profile_doc["image_path"] if profile_doc and "image_path" in profile_doc else "/default-user.png"

    return {
        "id": str(user_doc["_id"]),
        "name": user_doc.get("name", ""),
        "email": user_doc.get("email", ""),
        "isActive": user_doc.get("isActive", True),
        "createdAt": user_doc.get("createdAt").isoformat() if user_doc.get("createdAt") else None,
        "address": user_doc.get("address", ""),
        "dob": user_doc.get("dob", ""),
        "profileImage": profile_image
    }
def verify_admin_token(request: Request):
    """
    Verify that the provided JWT belongs to an admin user.
    """
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise HTTPException(status_code=403, detail="Missing Authorization header")

    try:
        token = auth_header.split(" ")[1]
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])

        if payload.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Not an admin account")

        return payload  # or payload["email"] if needed
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ✅ Example placeholder routes (optional)
@router.get("/verify")
def verify_admin(admin=Depends(verify_admin_token)):
    return {"message": "Admin verified successfully", "admin": admin}


# ==============================
# Admin Registration
# ==============================
@router.post("/register")
async def register_admin(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    registration_key: str = Form(...),
    profile_pic: UploadFile = File(None)
):
    name = name.strip()
    email = email.strip().lower()

    if registration_key != ADMIN_REGISTRATION_KEY:
        raise HTTPException(status_code=403, detail="Invalid registration key")

    if admin_collection.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Admin already exists")

    hashed_pw = hash_password(password)
    
    admin_doc = {
        "name": name,
        "email": email,
        "passwordHash": hashed_pw,
        "createdAt": datetime.utcnow()
    }

    # Handle profile picture if uploaded
    if profile_pic:
        file_location = f"uploads/{profile_pic.filename}"
        with open(file_location, "wb") as f:
            f.write(await profile_pic.read())
        admin_doc["profileImage"] = file_location
    else:
        admin_doc["profileImage"] = "/default-admin.png"

    admin_collection.insert_one(admin_doc)

    return {
        "message": "Admin registered successfully",
        "login_key": ADMIN_LOGIN_KEY
    }

# ==============================
# Admin Login
# ==============================
@router.post("/login")
async def login_admin(data: dict):
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    login_key = data.get("login_key", "")

    # Check if admin exists
    admin = admin_collection.find_one({"email": email})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Verify password
    if not check_password(password, admin["passwordHash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # If login_key is provided, verify it matches ADMIN_LOGIN_KEY
    # If not provided or empty, allow login for admins created through management
    if login_key and login_key != ADMIN_LOGIN_KEY:
        raise HTTPException(status_code=403, detail="Invalid login key")

    token = create_jwt_token(email)
    return JSONResponse({
        "message": "Login successful",
        "token": token,
        "admin": {
            "email": admin["email"],
            "createdAt": admin.get("createdAt").isoformat() if admin.get("createdAt") else None,
            "name": admin.get("name"),
            "profileImage": admin.get("profileImage", "/default-admin.png")
        }
    })

# ==============================
# Change Password
# ==============================
@router.post("/change-password")
async def change_password(data: dict, admin_email: str = Depends(get_current_admin_email)):
    new_password = data.get("new_password")
    if not new_password:
        raise HTTPException(status_code=400, detail="New password required")

    admin = admin_collection.find_one({"email": admin_email})
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")

    hashed_pw = hash_password(new_password)
    admin_collection.update_one({"email": admin_email}, {"$set": {"passwordHash": hashed_pw}})
    return {"message": "Password changed successfully"}

# ==============================
# Get Admin Profile
# ==============================
@router.get("/profile")
async def get_admin_profile(admin_email: str = Depends(get_current_admin_email)):
    """
    Returns the profile information of the logged-in admin.
    """
    try:
        admin_data = admin_collection.find_one({"email": admin_email})
        if not admin_data:
            raise HTTPException(status_code=404, detail="Admin not found")

        return {
            "admin": {
                "id": str(admin_data["_id"]),
                "name": admin_data.get("name", "Admin"),
                "email": admin_data["email"],
                "profileImage": admin_data.get("profileImage", "/default-admin.png"),
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching profile: {str(e)}")



@router.get("/stats")
async def get_admin_dashboard_stats(admin_email: str = Depends(get_current_admin_email)):
    """
    Return real-time dashboard statistics for admin overview.
    Uses 'created_at' field from products collection to calculate today's comparisons.
    """
    try:
        # Ensure database connection
        ensure_connected()
        
        # Check if collections are available
        if users is None or products is None or admin_collection is None:
            raise HTTPException(
                status_code=503, 
                detail="Database collections not available. Please try again."
            )
        
        # === Base Counts ===
        total_users = users.count_documents({})
        total_products = products.count_documents({})
        total_admins = admin_collection.count_documents({})

        # === Comparisons Today ===
        today = datetime.utcnow().date()
        start_of_day = datetime.combine(today, datetime.min.time())
        end_of_day = datetime.combine(today, datetime.max.time())

        # Count products (comparisons) created today
        comparisons_today = products.count_documents({
            "created_at": {"$gte": start_of_day, "$lte": end_of_day}
        })

        result = {
            "total_users": total_users,
            "total_products": total_products,
            "total_admins": total_admins,
            "comparisons_today": comparisons_today
        }
        
        print(f"📊 Dashboard Stats: {result}")
        return result

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error fetching stats: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching stats: {str(e)}")



@router.get("/users")
async def get_all_users(admin_email: str = Depends(get_current_admin_email)):
    try:
        user_list = []
        for user_doc in users.find({}, {"passwordHash": 0}):
            email = user_doc.get("email")

            # 1. Name Finding
            full_name = (
                user_doc.get("fullname") or 
                user_doc.get("fullName") or 
                user_doc.get("name") or 
                "Unknown"
            )

            # 2. Image Finding (UPDATED FOR YOUR DB STRUCTURE)
            # Use 'user_email' to find the doc
            profile_doc = profile_pics.find_one({"user_email": email})
            image_src = "/default-user.png"

            if profile_doc and "data" in profile_doc:
                # Convert binary data to base64 string for React
                try:
                    base64_data = base64.b64encode(profile_doc["data"]).decode('utf-8')
                    mime_type = profile_doc.get("content_type", "image/jpeg")
                    image_src = f"data:{mime_type};base64,{base64_data}"
                except Exception as e:
                    print(f"Error converting image for {email}: {e}")

            user_list.append({
                "id": str(user_doc.get("_id")),
                "fullName": full_name,
                "email": email,
                "profileImage": image_src, # Now contains the actual image data
                "address": user_doc.get("address", "-"),
                "dob": user_doc.get("dob", "-"),
                "isActive": user_doc.get("isActive", True),
                "gender": user_doc.get("gender") or user_doc.get("Gender") or user_doc.get("sex") or user_doc.get("Sex") or "Unknown"
            })

        return {"users": user_list}
    except Exception as e:
        print(f"Error fetching users: {e}")
        raise HTTPException(status_code=500, detail=f"Failed: {str(e)}")
    
@router.get("/analytics")
async def get_search_analytics(admin_email: str = Depends(get_current_admin_email)):
    """
    Returns daily product upload count for the last 7 days.
    Works whether the timestamp field is 'created_at' or uses ObjectId fallback.
    """
    today = datetime.utcnow().date()
    data = []

    for i in range(6, -1, -1):  # Last 7 days
        day = today - timedelta(days=i)
        start = datetime.combine(day, datetime.min.time())
        end = datetime.combine(day, datetime.max.time())

        # Try counting by created_at (correct field)
        count = products.count_documents({
            "created_at": {"$gte": start, "$lte": end}
        })

        # Fallback: if count is 0 and no created_at exists, use ObjectId timestamp
        if count == 0:
            count = products.count_documents({
                "_id": {
                    "$gte": ObjectId.from_datetime(start),
                    "$lte": ObjectId.from_datetime(end)
                }
            })

        data.append({
            "name": day.strftime("%a"),  # Day label
            "searches": count
        })

    return {"analytics": data}
# ==============================
# Block/Unblock User
# ==============================
@router.put("/users/{user_id}/block")
async def block_user(user_id: str, admin_email: str = Depends(get_current_admin_email)):
    try:
        # Find the user first to get current status
        user = users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # Toggle the isActive status
        new_status = not user.get("isActive", True)
        users.update_one({"_id": ObjectId(user_id)}, {"$set": {"isActive": new_status}})
        
        return {"message": "User status updated", "isActive": new_status, "id": user_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to block user: {str(e)}")

# ==============================
# Delete User
# ==============================
@router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin_email: str = Depends(get_current_admin_email)):
    try:
        # Optional: Also delete their profile pic to keep DB clean
        user = users.find_one({"_id": ObjectId(user_id)})
        if user and "email" in user:
             profile_pics.delete_one({"user_email": user["email"]})

        result = users.delete_one({"_id": ObjectId(user_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="User not found")
            
        return {"message": "User deleted successfully", "id": user_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete user: {str(e)}")
    
@router.put("/update-profile")
async def update_admin_profile(
    request: Request,
    name: str = Form(None),
    email: str = Form(None),
    profileImage: UploadFile = File(None),
    admin_email: str = Depends(get_current_admin_email)
):
    """
    Allows admin to update their profile info and profile image.
    """
    try:
        admin = admin_collection.find_one({"email": admin_email})
        if not admin:
            raise HTTPException(status_code=404, detail="Admin not found")

        update_fields = {}

        # --- Update name or email ---
        if name:
            update_fields["name"] = name.strip()
        if email:
            update_fields["email"] = email.strip().lower()

        # --- Handle Profile Image Upload ---
        if profileImage:
            os.makedirs("uploads", exist_ok=True)
            filename = f"admin_{admin['_id']}_{profileImage.filename}"
            file_path = f"uploads/{filename}"

            with open(file_path, "wb") as f:
                f.write(await profileImage.read())

            update_fields["profileImage"] = file_path

        # --- Apply Updates ---
        if update_fields:
            admin_collection.update_one({"_id": admin["_id"]}, {"$set": update_fields})

        updated_admin = admin_collection.find_one({"_id": admin["_id"]})
        return {
            "message": "Profile updated successfully",
            "updatedAdmin": {
                "name": updated_admin.get("name", "Admin"),
                "email": updated_admin["email"],
                "profileImage": updated_admin.get("profileImage", "/default-admin.png"),
            },
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update admin profile: {str(e)}")

@router.post("/products")
async def save_products(request: Request, admin=Depends(verify_admin_token)):
    """
    Save products to the database.
    Accepts a list of products and saves them.
    """
    try:
        ensure_connected()
        
        if products is None:
            raise HTTPException(
                status_code=503,
                detail="Products collection not available. Please try again."
            )
        
        body = await request.json()
        products_data = body.get("products", [])
        
        if not isinstance(products_data, list):
            raise HTTPException(status_code=400, detail="Products must be a list")
        
        saved_count = 0
        for product in products_data:
            # Add timestamp if not present
            if "created_at" not in product:
                product["created_at"] = datetime.utcnow()
            
            # Insert product (allow duplicates for now)
            products.insert_one(product)
            saved_count += 1
        
        print(f"✅ Saved {saved_count} products to database")
        return {"message": f"Saved {saved_count} products successfully", "count": saved_count}
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error saving products: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error saving products: {str(e)}")

@router.get("/products-history")
async def get_all_products(admin=Depends(verify_admin_token)):
    """
    Get all products from the database for admin history view.
    Returns products with comparison history data.
    """
    try:
        # Ensure database connection
        ensure_connected()
        
        # Check if products collection is available
        if products is None:
            raise HTTPException(
                status_code=503,
                detail="Products collection not available. Please try again."
            )
        
        all_products = list(products.find())
        print(f"📦 Found {len(all_products)} products in database")
        
        # Convert ObjectId to string and ensure created_at exists
        for p in all_products:
            p["_id"] = str(p["_id"])
            if "created_at" not in p or p["created_at"] is None:
                # If no created_at, use current time or a default
                p["created_at"] = datetime.utcnow().isoformat()
        
        return {"products": all_products}
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error fetching products history: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching products: {str(e)}")

@router.get("/comparisons-today")
async def get_today_comparisons(admin=Depends(verify_admin_token)):
    """
    Get all comparisons made today (from database products).
    Returns products created today.
    """
    try:
        # Ensure database connection
        ensure_connected()
        
        # Check if products collection is available
        if products is None:
            raise HTTPException(
                status_code=503,
                detail="Products collection not available. Please try again."
            )
        
        # Get today's date range
        today = datetime.utcnow().date()
        start_of_day = datetime.combine(today, datetime.min.time())
        end_of_day = datetime.combine(today, datetime.max.time())
        
        # Find products created today
        today_products = list(products.find({
            "created_at": {"$gte": start_of_day, "$lte": end_of_day}
        }))
        
        print(f"📅 Found {len(today_products)} comparisons today")
        
        # Convert ObjectId to string
        for p in today_products:
            p["_id"] = str(p["_id"])
            if "created_at" not in p or p["created_at"] is None:
                p["created_at"] = datetime.utcnow().isoformat()
        
        return {"products": today_products, "count": len(today_products)}
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error fetching today's comparisons: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching today's comparisons: {str(e)}")

@router.delete("/products-history/{product_id}")
async def delete_product(product_id: str, admin=Depends(verify_admin_token)):
    result = products.delete_one({"_id": ObjectId(product_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

@router.delete("/products-history")
async def delete_all_products(admin=Depends(verify_admin_token)):
    count = products.delete_many({}).deleted_count
    return {"message": f"Deleted {count} products"}

# ==============================
# Admin Management Endpoints
# ==============================
@router.get("/admins")
async def get_all_admins(admin_email: str = Depends(get_current_admin_email)):
    """
    Get list of all admins (admin-only operation).
    """
    try:
        # Ensure database connection
        if not ensure_connected():
            raise HTTPException(status_code=503, detail="Database connection failed")
        
        admin_list = []
        for admin_doc in admin_collection.find({}, {"passwordHash": 0}):
            admin_list.append({
                "id": str(admin_doc["_id"]),
                "name": admin_doc.get("name", "Admin"),
                "email": admin_doc.get("email", ""),
                "createdAt": admin_doc.get("createdAt").isoformat() if admin_doc.get("createdAt") else None,
                "isActive": admin_doc.get("isActive", True),
                "profileImage": admin_doc.get("profileImage", "/default-admin.png")
            })
        return {"admins": admin_list}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching admins: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch admins: {str(e)}")

@router.post("/admins/create")
async def create_admin(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    registration_key: str = Form(...),
    admin_email: str = Depends(get_current_admin_email)
):
    """
    Create a new admin account (admin-only operation).
    Stores admin information in the database.
    """
    try:
        print(f"[ADMIN CREATE] Request from admin: {admin_email}")
        print(f"[ADMIN CREATE] Creating admin with email: {email}")
        
        # Ensure database connection
        if not ensure_connected():
            print("[ADMIN CREATE] Database connection failed")
            raise HTTPException(status_code=503, detail="Database connection failed")
        
        # Validate registration key
        if registration_key != ADMIN_REGISTRATION_KEY:
            print(f"[ADMIN CREATE] Invalid registration key provided")
            raise HTTPException(status_code=403, detail="Invalid registration key")
        
        email = email.strip().lower()
        name = name.strip()
        
        # Check if admin already exists
        existing_admin = admin_collection.find_one({"email": email})
        if existing_admin:
            print(f"[ADMIN CREATE] Admin with email {email} already exists")
            raise HTTPException(status_code=400, detail="Admin with this email already exists")
        
        # Hash password
        hashed_pw = hash_password(password)
        
        # Create admin document
        admin_doc = {
            "name": name,
            "email": email,
            "passwordHash": hashed_pw,
            "createdAt": datetime.utcnow(),
            "isActive": True,
            "profileImage": "/default-admin.png"
        }
        
        print(f"[ADMIN CREATE] Inserting admin document into database...")
        # Insert admin into database
        result = admin_collection.insert_one(admin_doc)
        
        # Verify the insert was successful
        if not result.inserted_id:
            print("[ADMIN CREATE] ERROR: Insert operation did not return an ID")
            raise HTTPException(status_code=500, detail="Failed to create admin: Insert operation failed")
        
        print(f"[ADMIN CREATE] Admin inserted with ID: {result.inserted_id}")
        
        # Verify the admin was actually saved by fetching it back
        saved_admin = admin_collection.find_one({"_id": result.inserted_id})
        if not saved_admin:
            print("[ADMIN CREATE] ERROR: Admin was not found after insertion")
            raise HTTPException(status_code=500, detail="Failed to create admin: Admin not found after insertion")
        
        print(f"[ADMIN CREATE] Admin successfully created and verified in database")
        
        return {
            "message": "Admin created successfully",
            "admin": {
                "id": str(result.inserted_id),
                "name": saved_admin["name"],
                "email": saved_admin["email"],
                "createdAt": saved_admin["createdAt"].isoformat() if saved_admin.get("createdAt") else None,
                "isActive": saved_admin.get("isActive", True)
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ADMIN CREATE] Error creating admin: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to create admin: {str(e)}")

@router.delete("/admins/{admin_id}")
async def delete_admin(admin_id: str, admin_email: str = Depends(get_current_admin_email)):
    """
    Delete an admin account (admin-only operation).
    Prevents deleting yourself.
    """
    try:
        # Ensure database connection
        if not ensure_connected():
            raise HTTPException(status_code=503, detail="Database connection failed")
        
        # Prevent self-deletion
        current_admin = admin_collection.find_one({"email": admin_email})
        if current_admin and str(current_admin["_id"]) == admin_id:
            raise HTTPException(status_code=400, detail="You cannot delete your own account")
        
        result = admin_collection.delete_one({"_id": ObjectId(admin_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Admin not found")
        
        return {"message": "Admin deleted successfully", "id": admin_id}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting admin: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete admin: {str(e)}")

# ==============================
# System Settings Endpoints
# ==============================
# ==============================
# Visitor Count Endpoints
# ==============================
@public_router.post("/visitor/track")
async def track_visitor(request: Request):
    """
    Track a new visitor. This endpoint is called when a user visits the site.
    No authentication required.
    """
    try:
        print("[VISITOR TRACK] Starting visitor tracking...")
        
        if not ensure_connected():
            print("[VISITOR TRACK] Database connection failed")
            return {"count": 0, "message": "Database connection failed"}
        
        # Verify visitor_count collection is available
        if visitor_count is None:
            print("[VISITOR TRACK] ERROR: visitor_count collection is None")
            return {"count": 0, "message": "Visitor count collection not initialized"}
        
        # Get client IP address
        client_ip = request.client.host if request.client else "unknown"
        print(f"[VISITOR TRACK] Client IP: {client_ip}")
        
        # Check if visitor already tracked in the last 30 minutes (to avoid rapid duplicate counts)
        now = datetime.utcnow()
        thirty_minutes_ago = now - timedelta(minutes=30)
        
        # Check if this IP already visited in the last 30 minutes
        existing_visit = visitor_count.find_one({
            "ip_address": client_ip,
            "visit_date": {
                "$gte": thirty_minutes_ago,
                "$lte": now
            }
        })
        
        if not existing_visit:
            # Record new visit
            visitor_doc = {
                "ip_address": client_ip,
                "visit_date": now,
                "user_agent": request.headers.get("user-agent", "unknown")
            }
            result = visitor_count.insert_one(visitor_doc)
            print(f"[VISITOR TRACK] New visitor recorded with ID: {result.inserted_id}")
        else:
            print(f"[VISITOR TRACK] Visitor already tracked in last 30 minutes, skipping")
        
        # Get total visitor count
        total_count = visitor_count.count_documents({})
        print(f"[VISITOR TRACK] Total visitor count: {total_count}")
        
        return {
            "count": total_count,
            "message": "Visitor tracked successfully"
        }
    except Exception as e:
        print(f"[VISITOR TRACK] Error tracking visitor: {e}")
        import traceback
        traceback.print_exc()
        return {"count": 0, "message": f"Error: {str(e)}"}

@public_router.get("/visitor/count")
async def get_visitor_count():
    """
    Get the total visitor count. No authentication required.
    """
    try:
        if not ensure_connected():
            print("[VISITOR COUNT] Database connection failed")
            return {"count": 0}
        
        if visitor_count is None:
            print("[VISITOR COUNT] ERROR: visitor_count collection is None")
            return {"count": 0}
        
        total_count = visitor_count.count_documents({})
        print(f"[VISITOR COUNT] Returning count: {total_count}")
        return {"count": total_count}
    except Exception as e:
        print(f"[VISITOR COUNT] Error getting visitor count: {e}")
        import traceback
        traceback.print_exc()
        return {"count": 0}

@public_router.get("/settings/public")
async def get_public_settings():
    """
    Get public settings (no auth required).
    Used for checking maintenance mode, registration status, etc.
    """
    try:
        # Ensure database connection
        if not ensure_connected():
            # Return defaults if DB unavailable
            return {
                "registrationEnabled": True,
                "maxUploadSize": 10,
            }
        
        # Default settings - only public fields
        default_settings = {
            "registrationEnabled": True,
            "maxUploadSize": 10,
        }
        
        # Try to fetch from database
        settings_doc = settings_collection.find_one({"_id": "system_settings"})
        
        if settings_doc and "settings" in settings_doc:
            saved_settings = settings_doc.get("settings", {})
            # Only return public settings
            return {
                "registrationEnabled": saved_settings.get("registrationEnabled", True),
                "maxUploadSize": saved_settings.get("maxUploadSize", 10),
            }
        else:
            return default_settings
    except Exception as e:
        print(f"Error fetching public settings: {e}")
        # Return defaults on error
        return {
            "registrationEnabled": True,
            "maxUploadSize": 10,
        }

@router.get("/settings")
async def get_settings(admin_email: str = Depends(get_current_admin_email)):
    """
    Get system settings (admin-only operation).
    Settings are stored in the database.
    """
    try:
        # Ensure database connection
        if not ensure_connected():
            raise HTTPException(status_code=503, detail="Database connection failed")
        
        # Default settings - only required fields
        default_settings = {
            "registrationEnabled": True,
            "maxUploadSize": 10,
            "enableRateLimiting": True,
            "apiRateLimit": 100,
            "maxUsersPerIP": 5,
            "autoBackup": True,
            "backupFrequency": "daily",
        }
        
        # Try to fetch from database
        settings_doc = settings_collection.find_one({"_id": "system_settings"})
        
        if settings_doc and "settings" in settings_doc:
            # Merge defaults with saved settings (in case new settings are added)
            saved_settings = settings_doc.get("settings", {})
            merged_settings = {**default_settings, **saved_settings}
            return {"settings": merged_settings}
        else:
            # No settings found, return defaults
            return {"settings": default_settings}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching settings: {e}")
        # Return defaults on error (don't fail completely)
        default_settings = {
            "maintenanceMode": False,
            "registrationEnabled": True,
            "maxUploadSize": 10,
            "sessionTimeout": 120,
            "emailNotifications": True,
            "autoBackup": True,
            "backupFrequency": "daily",
            "maxUsersPerIP": 5,
            "enableRateLimiting": True,
            "apiRateLimit": 100,
        }
        return {"settings": default_settings}

@router.put("/settings")
async def update_settings(
    request: Request,
    admin_email: str = Depends(get_current_admin_email)
):
    """
    Update system settings (admin-only operation).
    Settings are saved to the database.
    """
    try:
        print(f"[SETTINGS] Update request from admin: {admin_email}")
        
        # Ensure database connection
        if not ensure_connected():
            print("[SETTINGS] Database connection failed")
            raise HTTPException(status_code=503, detail="Database connection failed")
        
        # Parse JSON body from request
        settings_data = await request.json()
        print(f"[SETTINGS] Received settings data: {settings_data}")
        
        # Validate settings data
        if not isinstance(settings_data, dict):
            print(f"[SETTINGS] Invalid settings format: {type(settings_data)}")
            raise HTTPException(status_code=400, detail="Invalid settings data format")
        
        # Prepare the document to save
        settings_doc = {
            "_id": "system_settings",
            "settings": settings_data,
            "updatedAt": datetime.utcnow(),
            "updatedBy": admin_email
        }
        
        # Try to update first, if not found, insert
        existing = settings_collection.find_one({"_id": "system_settings"})
        print(f"[SETTINGS] Existing document found: {existing is not None}")
        
        if existing:
            # Update existing document
            print("[SETTINGS] Updating existing document...")
            result = settings_collection.update_one(
                {"_id": "system_settings"},
                {
                    "$set": {
                        "settings": settings_data,
                        "updatedAt": datetime.utcnow(),
                        "updatedBy": admin_email
                    }
                }
            )
            print(f"[SETTINGS] Update result acknowledged: {result.acknowledged}, modified_count: {result.modified_count}")
        else:
            # Insert new document
            print("[SETTINGS] Inserting new document...")
            result = settings_collection.insert_one(settings_doc)
            print(f"[SETTINGS] Insert result acknowledged: {result.acknowledged}, inserted_id: {result.inserted_id}")
        
        # Verify the save was successful
        if result.acknowledged:
            # Verify it was actually saved by fetching it back
            saved_doc = settings_collection.find_one({"_id": "system_settings"})
            if saved_doc:
                print("[SETTINGS] Settings saved successfully, verified in database")
                return {
                    "message": "Settings updated successfully",
                    "settings": settings_data
                }
            else:
                print("[SETTINGS] ERROR: Settings were not found after save operation")
                raise HTTPException(status_code=500, detail="Settings were not saved to database")
        else:
            print("[SETTINGS] ERROR: Save operation was not acknowledged")
            raise HTTPException(status_code=500, detail="Failed to save settings to database")
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating settings: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to update settings: {str(e)}")