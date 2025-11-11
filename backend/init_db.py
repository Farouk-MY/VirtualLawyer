from core.database import create_tables, engine
from sqlalchemy import text
import sys


def init_database():
    """Initialize the database with tables"""

    print("🗄️  Initializing Tunisian Lawyer Database...\n")

    try:
        # Test connection
        print("📡 Testing database connection...")
        with engine.connect() as conn:
            result = conn.execute(text("SELECT version();"))
            version = result.fetchone()[0]
            print(f"✅ Connected to: {version[:60]}...\n")

        # Create tables
        print("📊 Creating database tables...")
        create_tables()

        # Verify tables were created
        print("\n🔍 Verifying tables...")
        with engine.connect() as conn:
            result = conn.execute(text("""
                                       SELECT table_name
                                       FROM information_schema.tables
                                       WHERE table_schema = 'public'
                                       """))
            tables = result.fetchall()

            if tables:
                print("✅ Tables created:")
                for table in tables:
                    print(f"   - {table[0]}")
            else:
                print("⚠️  No tables found!")

        print("\n🎉 Database initialization complete!")
        return True

    except Exception as e:
        print(f"\n❌ Database initialization failed!")
        print(f"Error: {str(e)}")
        return False


if __name__ == "__main__":
    success = init_database()
    sys.exit(0 if success else 1)