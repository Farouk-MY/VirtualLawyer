from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import time
import uuid
from core.voice.tts import TextToSpeechService
from fastapi.responses import FileResponse


from core.database import get_db
from core.db_service import DatabaseService
from core.llm.groq_client import GroqLLMClient

# Create router
router = APIRouter(prefix="/api", tags=["api"])

# Initialize LLM client
llm_client = GroqLLMClient()
tts_service = TextToSpeechService()



# ==================== REQUEST/RESPONSE MODELS ====================

class AskQuestionRequest(BaseModel):
    query: str
    language: str = "ar"  # ar, en, fr
    session_id: Optional[str] = None


class AskQuestionResponse(BaseModel):
    success: bool
    conversation_id: int
    session_id: str
    query: str
    response: str
    language: str
    model: str
    response_time: float


class FeedbackRequest(BaseModel):
    conversation_id: int
    rating: int  # 1-5
    legal_accuracy: Optional[bool] = None
    correction: Optional[str] = None
    comment: Optional[str] = None


class FeedbackResponse(BaseModel):
    success: bool
    message: str
    feedback_id: int


class ConversationHistoryResponse(BaseModel):
    session_id: str
    conversations: list


class StatsResponse(BaseModel):
    total_conversations: int
    average_rating: float
    languages: dict


# ==================== ENDPOINTS ====================

@router.post("/ask", response_model=AskQuestionResponse)
async def ask_question(
        request: AskQuestionRequest,
        db: Session = Depends(get_db)
):
    """
    Ask a legal question to the AI lawyer
    """
    try:
        # Generate session ID if not provided
        session_id = request.session_id or str(uuid.uuid4())

        # Validate query
        if not request.query or len(request.query.strip()) == 0:
            raise HTTPException(status_code=400, detail="Query cannot be empty")

        # Validate language
        if request.language not in ["ar", "en", "fr"]:
            raise HTTPException(
                status_code=400,
                detail="Language must be 'ar', 'en', or 'fr'"
            )

        # Start timer
        start_time = time.time()

        # Generate AI response using Groq
        ai_response = await llm_client.ask_legal_question(
            query=request.query,
            language=request.language,
            context=""  # We'll add RAG context later
        )

        # Calculate response time
        response_time = time.time() - start_time

        # Save to database
        db_service = DatabaseService(db)
        conversation = db_service.save_conversation(
            session_id=session_id,
            user_query=request.query,
            ai_response=ai_response,
            language=request.language,
            context_used="",
            model_used="llama-3.3-70b-versatile",
            response_time=response_time
        )

        return AskQuestionResponse(
            success=True,
            conversation_id=conversation.id,
            session_id=session_id,
            query=request.query,
            response=ai_response,
            language=request.language,
            model="llama-3.3-70b-versatile",
            response_time=round(response_time, 2)
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/feedback", response_model=FeedbackResponse)
async def submit_feedback(
        request: FeedbackRequest,
        db: Session = Depends(get_db)
):
    """
    Submit feedback for a conversation
    """
    try:
        # Validate rating
        if request.rating < 1 or request.rating > 5:
            raise HTTPException(
                status_code=400,
                detail="Rating must be between 1 and 5"
            )

        # Save feedback
        db_service = DatabaseService(db)
        feedback = db_service.save_feedback(
            conversation_id=request.conversation_id,
            rating=request.rating,
            legal_accuracy=request.legal_accuracy,
            correction=request.correction,
            comment=request.comment
        )

        return FeedbackResponse(
            success=True,
            message="Thank you for your feedback!",
            feedback_id=feedback.id
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history/{session_id}", response_model=ConversationHistoryResponse)
async def get_conversation_history(
        session_id: str,
        db: Session = Depends(get_db)
):
    """
    Get conversation history for a session
    """
    try:
        db_service = DatabaseService(db)
        conversations = db_service.get_session_conversations(session_id)

        history = [
            {
                "id": conv.id,
                "query": conv.user_query,
                "response": conv.ai_response,
                "language": conv.language,
                "created_at": conv.created_at.isoformat()
            }
            for conv in conversations
        ]

        return ConversationHistoryResponse(
            session_id=session_id,
            conversations=history
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/api/tts")
async def text_to_speech(request: dict):
    """
    Convert text to speech
    """
    try:
        text = request.get("text", "")
        language = request.get("language", "ar")

        if not text:
            raise HTTPException(status_code=400, detail="Text is required")

        # Generate audio
        audio_path = tts_service.text_to_speech(text, language)

        if not audio_path:
            raise HTTPException(status_code=500, detail="Failed to generate audio")

        # Return audio file
        return FileResponse(
            audio_path,
            media_type="audio/mpeg",
            headers={"Content-Disposition": f"attachment; filename=speech.mp3"}
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats", response_model=StatsResponse)
async def get_statistics(db: Session = Depends(get_db)):
    """
    Get application statistics
    """
    try:
        db_service = DatabaseService(db)

        return StatsResponse(
            total_conversations=db_service.get_total_conversations(),
            average_rating=db_service.get_average_rating(),
            languages=db_service.get_language_stats()
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/health")
async def health_check():
    """
    API health check
    """
    return {
        "status": "healthy",
        "service": "Virtual Tunisian Lawyer API",
        "version": "1.0.0"
    }