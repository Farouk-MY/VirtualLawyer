from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.ext.declarative import declarative_base
from core.config import settings
from typing import Generator

# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,  # Verify connections before using
    echo=settings.DEBUG   # Log SQL queries in debug mode
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

# Dependency to get database session
def get_db() -> Generator[Session, None, None]:
    """
    Database session dependency for FastAPI endpoints
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Function to create all tables
def create_tables():
    """
    Create all database tables
    """
    from models.conversation import Base as ConversationBase
    ConversationBase.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully!")

# Function to drop all tables (use with caution!)
def drop_tables():
    """
    Drop all database tables (DANGEROUS!)
    """
    from models.conversation import Base as ConversationBase
    ConversationBase.metadata.drop_all(bind=engine)
    print("⚠️ All database tables dropped!")