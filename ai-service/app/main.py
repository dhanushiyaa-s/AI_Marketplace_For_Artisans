from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.v1.endpoints import health, ai

app = FastAPI(
    title="KalaKrit AI Intelligence Service",
    description="Dedicated AI & Semantic Search Microservice for KalaKrit Artisan Marketplace",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/v1", tags=["Health"])
app.include_router(ai.router, prefix="/api/v1/ai", tags=["AI & Intelligence"])

@app.get("/")
def root():
    return {
        "service": "KalaKrit AI Service",
        "version": "1.0.0",
        "docs_url": "/docs"
    }
