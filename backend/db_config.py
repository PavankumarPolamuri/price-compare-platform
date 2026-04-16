from pymongo import MongoClient
from dotenv import load_dotenv
import os
import certifi
from pathlib import Path
import time

# Get the directory where this file is located
BASE_DIR = Path(__file__).resolve().parent

# Load .env file from the backend directory
env_path = BASE_DIR / '.env'
load_dotenv(dotenv_path=env_path)


MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = os.getenv("DB_NAME", "comparioDB")  

client = None
db = None
users = None
products = None
profile_pics = None
admin = None
admins = None
search_logs = None
user_sessions = None
settings = None
visitor_count = None


def connect_to_database(retries=3, delay=2):
    """Connect to MongoDB with retry logic"""
    global client, db, users, products, profile_pics, admin, admins, search_logs, user_sessions, settings, visitor_count
    
    # Prefer MONGO_URI from environment; fall back to the provided Atlas URI
    connection_string = MONGO_URI or (
        "mongodb+srv://user1:Pavani514@cluster1.ozkyauh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1"
    )
    
    for attempt in range(retries):
        try:
            print(f"Attempting to connect to MongoDB (attempt {attempt + 1}/{retries})...")
            
            # Use certifi CA bundle to avoid Windows SSL store issues
            client = MongoClient(
                connection_string,
                tls=True,
                tlsCAFile=certifi.where(),
                serverSelectionTimeoutMS=30000,  # 30 seconds
                connectTimeoutMS=30000,  # 30 seconds
                socketTimeoutMS=30000,  # 30 seconds
            )

            # Test the connection
            client.admin.command("ping")
            print("MongoDB connection established successfully!")
            
            db = client.get_database("comparioDB")
            print(f"Database: {db.name}")
            
            # Initialize collections
            users = db.users       
            products = db.products  
            profile_pics = db.profile_pics
            admin = db["admin"]
            admins = db.admins
            search_logs = db.search_logs
            user_sessions = db.user_sessions
            settings = db.settings
            visitor_count = db.visitor_count
            
            print("All collections initialized successfully!")
            return True
            
        except Exception as e:
            print(f"Failed to connect to MongoDB (attempt {attempt + 1}/{retries}): {e}")
            if attempt < retries - 1:
                print(f"Retrying in {delay} seconds...")
                time.sleep(delay)
            else:
                print("\n" + "="*60)
                print("MongoDB connection failed after all retries!")
                print("="*60)
                print("\nTroubleshooting steps:")
                print("1. Ensure your IP address is whitelisted in MongoDB Atlas Network Access")
                print("2. Verify your MongoDB username and password are correct")
                print("3. Check your internet connection")
                print("4. If using a corporate network, ensure it allows MongoDB Atlas connections")
                print("5. Try updating Python/pymongo: pip install --upgrade pymongo")
                print("6. Check if MongoDB Atlas cluster is running")
                print("="*60)
                # Reset collections to None
                client = None
                db = None
                users = None
                products = None
                profile_pics = None
                admin = None
                admins = None
                search_logs = None
                user_sessions = None
                settings = None
                visitor_count = None
                return False
    
    return False


def ensure_connected():
    """Ensure database is connected, reconnect if needed"""
    global client, db, users, products, profile_pics, admin, admins, search_logs, user_sessions, settings, visitor_count
    
    if client is None or db is None or users is None:
        print("Database not connected. Attempting to reconnect...")
        if not connect_to_database(retries=5, delay=2):
            return False
    
    # Test if connection is still alive
    try:
        client.admin.command("ping")
        # Verify collections are available
        if users is None or not hasattr(users, "find_one"):
            print("Collections not initialized, reinitializing...")
            db = client.get_database("comparioDB")
            users = db.users
            products = db.products
            profile_pics = db.profile_pics
            admin = db["admin"]
            admins = db.admins
            search_logs = db.search_logs
            user_sessions = db.user_sessions
            settings = db.settings
            visitor_count = db.visitor_count
        return True
    except Exception as e:
        print(f"Database connection lost: {e}. Reconnecting...")
        return connect_to_database(retries=5, delay=2)


def get_collections():
    """Get current collection references, ensuring connection"""
    ensure_connected()
    return {
        'users': users,
        'products': products,
        'profile_pics': profile_pics,
        'admins': admins,
        'search_logs': search_logs,
        'user_sessions': user_sessions
    }


# Initial connection attempt with more retries
print("="*60)
print("Initializing database connection...")
print("="*60)
if not connect_to_database(retries=5, delay=2):
    print("WARNING: Initial database connection failed. Will retry on first request.")
else:
    print("="*60)
    print("Database ready!")
    print("="*60)
