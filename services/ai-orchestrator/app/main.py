from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import logging
from datetime import datetime

from app.config import settings
from app.agents.product_expert import ProductExpertAgent
from app.services.orchestrator import AIOrchestrator

# Configure logging
logging.basicConfig(
    level=logging.INFO if not settings.DEBUG else logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="AI Orchestrator Service - Routes and manages AI agent responses",
    version="1.0.0",
    debug=settings.DEBUG,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize orchestrator
orchestrator = AIOrchestrator()


# Request/Response models
class Message(BaseModel):
    id: Optional[str] = None
    sender_id: str
    sender_type: str
    content: str
    created_at: Optional[datetime] = None


class ProcessMessageRequest(BaseModel):
    conversation_id: str
    message: str
    seller_id: str
    customer_id: str
    conversation_history: List[Message] = []
    context: Optional[Dict[str, Any]] = None


class ProcessMessageResponse(BaseModel):
    should_respond: bool
    response: Optional[str] = None
    confidence: Optional[float] = None
    intent: Optional[str] = None
    agent_type: Optional[str] = None
    tools_used: List[str] = []
    reason: Optional[str] = None


# Routes
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "ai-orchestrator",
        "timestamp": datetime.now().isoformat(),
        "environment": settings.ENVIRONMENT,
    }


@app.post("/api/v1/ai/process-message", response_model=ProcessMessageResponse)
async def process_message(request: ProcessMessageRequest):
    """
    Process a customer message and determine if AI should respond
    """
    try:
        logger.info(
            f"Processing message for conversation {request.conversation_id}",
            extra={
                "conversation_id": request.conversation_id,
                "seller_id": request.seller_id,
                "message_length": len(request.message),
            },
        )

        # Process with orchestrator
        result = await orchestrator.process_message(
            conversation_id=request.conversation_id,
            message=request.message,
            seller_id=request.seller_id,
            customer_id=request.customer_id,
            history=[msg.dict() for msg in request.conversation_history],
            context=request.context or {},
        )

        logger.info(
            f"AI processing complete",
            extra={
                "conversation_id": request.conversation_id,
                "should_respond": result["should_respond"],
                "confidence": result.get("confidence"),
            },
        )

        return ProcessMessageResponse(**result)

    except Exception as e:
        logger.error(
            f"Error processing message: {str(e)}",
            extra={"conversation_id": request.conversation_id},
            exc_info=True,
        )
        raise HTTPException(status_code=500, detail=f"Failed to process message: {str(e)}")


@app.get("/api/v1/ai/stats")
async def get_ai_stats():
    """
    Get AI processing statistics
    """
    # TODO: Implement stats collection
    return {
        "total_processed": 0,
        "auto_responded": 0,
        "escalated": 0,
        "avg_confidence": 0.0,
    }


@app.on_event("startup")
async def startup_event():
    logger.info("")
    logger.info("🚀 AI Orchestrator Service is starting")
    logger.info(f"📡 API: http://localhost:3004")
    logger.info(f"📚 Docs: http://localhost:3004/docs")
    logger.info(f"🔧 Environment: {settings.ENVIRONMENT}")
    logger.info("")


@app.on_event("shutdown")
async def shutdown_event():
    logger.info("AI Orchestrator Service is shutting down")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=3004,
        reload=settings.DEBUG,
        log_level="info",
    )
