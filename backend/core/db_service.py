from sqlalchemy.orm import Session
from models.conversation import Conversation, Feedback, UserCorrection
from datetime import datetime
from typing import Optional, List


class DatabaseService:
    """Service for database operations"""

    def __init__(self, db: Session):
        self.db = db

    # ==================== CONVERSATIONS ====================

    def save_conversation(
            self,
            session_id: str,
            user_query: str,
            ai_response: str,
            language: str = "ar",
            context_used: str = "",
            model_used: str = "llama-3.1-70b-versatile",
            response_time: float = 0.0
    ) -> Conversation:
        """Save a conversation to database"""

        conversation = Conversation(
            session_id=session_id,
            user_query=user_query,
            ai_response=ai_response,
            language=language,
            context_used=context_used,
            model_used=model_used,
            response_time=response_time
        )

        self.db.add(conversation)
        self.db.commit()
        self.db.refresh(conversation)

        return conversation

    def get_conversation(self, conversation_id: int) -> Optional[Conversation]:
        """Get a conversation by ID"""
        return self.db.query(Conversation).filter(
            Conversation.id == conversation_id
        ).first()

    def get_session_conversations(self, session_id: str) -> List[Conversation]:
        """Get all conversations for a session"""
        return self.db.query(Conversation).filter(
            Conversation.session_id == session_id
        ).order_by(Conversation.created_at.asc()).all()

    # ==================== FEEDBACK ====================

    def save_feedback(
            self,
            conversation_id: int,
            rating: int,
            legal_accuracy: Optional[bool] = None,
            correction: Optional[str] = None,
            comment: Optional[str] = None
    ) -> Feedback:
        """Save feedback for a conversation"""

        feedback = Feedback(
            conversation_id=conversation_id,
            rating=rating,
            legal_accuracy=legal_accuracy,
            correction=correction,
            comment=comment
        )

        self.db.add(feedback)
        self.db.commit()
        self.db.refresh(feedback)

        # If rating is low and correction provided, save for retraining
        if rating < 3 and correction:
            conversation = self.get_conversation(conversation_id)
            if conversation:
                self.save_correction(
                    query=conversation.user_query,
                    wrong_response=conversation.ai_response,
                    corrected_response=correction,
                    language=conversation.language
                )

        return feedback

    # ==================== CORRECTIONS ====================

    def save_correction(
            self,
            query: str,
            wrong_response: str,
            corrected_response: str,
            language: str = "ar",
            category: Optional[str] = None
    ) -> UserCorrection:
        """Save a correction for model retraining"""

        correction = UserCorrection(
            query=query,
            wrong_response=wrong_response,
            corrected_response=corrected_response,
            language=language,
            category=category,
            status="pending"
        )

        self.db.add(correction)
        self.db.commit()
        self.db.refresh(correction)

        return correction

    def get_pending_corrections(self) -> List[UserCorrection]:
        """Get all pending corrections for review"""
        return self.db.query(UserCorrection).filter(
            UserCorrection.status == "pending"
        ).all()

    # ==================== STATISTICS ====================

    def get_total_conversations(self) -> int:
        """Get total number of conversations"""
        return self.db.query(Conversation).count()

    def get_average_rating(self) -> float:
        """Get average feedback rating"""
        from sqlalchemy import func
        result = self.db.query(func.avg(Feedback.rating)).scalar()
        return float(result) if result else 0.0

    def get_language_stats(self) -> dict:
        """Get conversation count by language"""
        from sqlalchemy import func
        results = self.db.query(
            Conversation.language,
            func.count(Conversation.id)
        ).group_by(Conversation.language).all()

        return {lang: count for lang, count in results}