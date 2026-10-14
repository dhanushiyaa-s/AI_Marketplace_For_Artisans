import time
from fastapi import APIRouter
from app.config import settings

router = APIRouter()
start_time = time.time()

@router.get("/health")
def get_health():
    has_gemini_key = bool(settings.GEMINI_API_KEY and len(settings.GEMINI_API_KEY.strip()) > 5)
    
    return {
        "status": "healthy" if has_gemini_key else "degraded",
        "service": "kalakrit-ai-service",
        "llm_provider": settings.LLM_PROVIDER,
        "gemini": {
            "model": settings.GEMINI_MODEL,
            "configured": has_gemini_key,
            "status": "ready" if has_gemini_key else "missing_api_key"
        },
        "embeddings": {
            "model": settings.EMBEDDING_MODEL_NAME,
            "dimensions": settings.EMBEDDING_DIMENSIONS,
            "status": "configured"
        },
        "uptime_seconds": round(time.time() - start_time, 2)
    }
