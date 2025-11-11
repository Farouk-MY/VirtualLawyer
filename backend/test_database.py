from sqlalchemy import create_engine, text
from dotenv import load_dotenv
import os

load_dotenv()

def test_database_connection():
    print("🧪 Testing Supabase Database Connection...\n")

    try:
        # Get database URL from environment
        database_url = os.getenv("DATABASE_URL")

        if not database_url:
            print("❌ DATABASE_URL not found in .env file!")
            return

        print(f"📡 Connecting to database...")

        # Create engine
        engine = create_engine(database_url)

        # Test connection
        with engine.connect() as connection:
            result = connection.execute(text("SELECT version();"))
            version = result.fetchone()[0]
            print(f"✅ Connected successfully!")
            print(f"📊 PostgreSQL Version: {version[:50]}...\n")

        print("🎉 Database connection test passed!")

    except Exception as e:
        print(f"❌ Database connection failed!")
        print(f"Error: {str(e)}\n")
        print("💡 Make sure:")
        print("1. Your DATABASE_URL in .env is correct")
        print("2. You replaced [YOUR-PASSWORD] with your actual password")
        print("3. Your Supabase project is running")

if __name__ == "__main__":
    test_database_connection()