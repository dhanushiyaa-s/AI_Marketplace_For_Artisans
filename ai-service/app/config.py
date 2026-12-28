import os
from pathlib import Path
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict

_APP_DIR = Path(__file__).resolve().parent
_SERVICE_DIR = _APP_DIR.parent
_ROOT_DIR = _SERVICE_DIR.parent

_ENV_FILES = [
    str(_SERVICE_DIR / ".env"),
    str(_ROOT_DIR / ".env"),
    ".env"
]

class Settings(BaseSettings):
    ENVIRONMENT: str = "development"
    PORT: int = 8000
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:5000"]
    
    # Official Google GenAI SDK (Pinned model version, no -latest aliases)
    LLM_PROVIDER: str = "gemini"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.1-flash-lite"
    GEMINI_IMAGE_MODEL: str = "imagen-3.0-generate-002"
    AI_TIMEOUT_SECONDS: int = 30
    
    # Multilingual Gemini Vector Embeddings
    EMBEDDING_MODEL_NAME: str = "gemini-embedding-001"
    EMBEDDING_DIMENSIONS: int = 768
    LABOUR_RATE_INR: Optional[float] = None
    INTERNAL_API_KEY: str = "kalakrit-internal-secret-2026"
    PHOTO_MATCH_CONFIDENCE_THRESHOLD: Optional[float] = None

    model_config = SettingsConfigDict(
        env_file=_ENV_FILES,
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
