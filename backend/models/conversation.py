from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()


class Conversation(Base):
    """Store user conversations"""
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(255), index=True, nullable=False)
    user_query = Column(Text, nullable=False)
    ai_response = Column(Text, nullable=False)
    language = Column(String(10), default="ar")  # ar, en, fr
    context_used = Column(Text, nullable=True)
    model_used = Column(String(100), default="llama-3.1-70b-versatile")
    response_time = Column(Float, nullable=True)  # in seconds
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship to feedback
    feedback = relationship("Feedback", back_populates="conversation", uselist=False)


class Feedback(Base):
    """Store user feedback on AI responses"""
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), unique=True)
    rating = Column(Integer, nullable=False)  # 1-5 stars
    legal_accuracy = Column(Boolean, nullable=True)  # Was it legally accurate?
    correction = Column(Text, nullable=True)  # User's correction if wrong
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship to conversation
    conversation = relationship("Conversation", back_populates="feedback")


class UserCorrection(Base):
    """Store corrections for model retraining"""
    __tablename__ = "user_corrections"

    id = Column(Integer, primary_key=True, index=True)
    query = Column(Text, nullable=False)
    wrong_response = Column(Text, nullable=False)
    corrected_response = Column(Text, nullable=False)
    language = Column(String(10), default="ar")
    category = Column(String(100), nullable=True)  # e.g., "labor_law", "family_law"
    status = Column(String(50), default="pending")  # pending, reviewed, approved
    created_at = Column(DateTime, default=datetime.utcnow)
    reviewed_at = Column(DateTime, nullable=True)