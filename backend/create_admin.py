"""
Script to create an initial admin account with a predefined registration key.
Run this script to set up the first admin account.

Usage:
    python create_admin.py
"""

from db_utils import hash_password
from db_config import connect_to_database, admins
from datetime import datetime

# Default admin registration key - CHANGE THIS TO YOUR DESIRED KEY
DEFAULT_ADMIN_REGISTRATION_KEY = "admin123456"  # Change this to your secure key

def create_admin(name: str, email: str, registration_key: str):
    """Create an admin account with the given details"""
    try:
        # Connect to database
        if not connect_to_database():
            print("ERROR: Failed to connect to database")
            return False
        
        # Check if admin already exists
        existing_admin = admins.find_one({"email": email.lower()})
        if existing_admin:
            print(f"Admin with email {email} already exists!")
            return False
        
        # Hash the registration key
        hashed_key = hash_password(registration_key)
        
        # Create admin document
        admin_doc = {
            "name": name,
            "email": email.lower(),
            "registrationKeyHash": hashed_key,
            "createdAt": datetime.utcnow().isoformat(),
            "isActive": True
        }
        
        # Insert admin into database
        result = admins.insert_one(admin_doc)
        
        if result.inserted_id:
            print("=" * 60)
            print("Admin account created successfully!")
            print("=" * 60)
            print(f"Name: {name}")
            print(f"Email: {email}")
            print(f"Registration Key: {registration_key}")
            print("=" * 60)
            print("IMPORTANT: Save this registration key securely!")
            print("You will need it to login to the admin panel.")
            print("=" * 60)
            return True
        else:
            print("ERROR: Failed to create admin account")
            return False
            
    except Exception as e:
        print(f"ERROR: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("=" * 60)
    print("Admin Account Creation Script")
    print("=" * 60)
    print()
    
    # You can customize these values
    admin_name = input("Enter admin name (or press Enter for 'Admin'): ").strip() or "Admin"
    admin_email = input("Enter admin email: ").strip()
    
    if not admin_email:
        print("ERROR: Email is required!")
        exit(1)
    
    # Ask for registration key or use default
    use_default = input(f"Use default registration key '{DEFAULT_ADMIN_REGISTRATION_KEY}'? (y/n): ").strip().lower()
    
    if use_default == 'y':
        registration_key = DEFAULT_ADMIN_REGISTRATION_KEY
    else:
        registration_key = input("Enter registration key: ").strip()
        if not registration_key:
            print("ERROR: Registration key is required!")
            exit(1)
    
    print()
    create_admin(admin_name, admin_email, registration_key)

