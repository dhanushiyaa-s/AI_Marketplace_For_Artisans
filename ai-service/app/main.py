from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
import time
from collections import defaultdict
from app.config import settings
from app.api.v1.endpoints import health, ai

app = FastAPI(
    title="KalaKrit AI Intelligence Service",
    description="Dedicated AI & Semantic Search Microservice for KalaKrit Artisan Marketplace",
    version="1.0.0"
)

# Shared secret & rate limiting middleware
class SecurityAndRateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self.request_times = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        path = request.url.path

        # 1. Allow public health, docs, root, and OPTIONS preflight
        if request.method == "OPTIONS" or path in ["/", "/docs", "/redoc", "/openapi.json", "/api/v1/health"]:
            return await call_next(request)

        # 2. Shared-Secret Authentication (X-Internal-API-Key)
        # Enforced if header provided, or strictly required in production
        api_key = request.headers.get("X-Internal-API-Key")
        expected_key = settings.INTERNAL_API_KEY
        # Artisan-facing notes translation is intentionally public: the browser
        # cannot safely hold the internal service secret. Keep it rate-limited below.
        public_ai_paths = {
            "/api/v1/ai/enhance-craft-notes",
            "/api/v1/ai/ai/enhance-craft-notes",
            "/api/v1/enhance-craft-notes",
            "/api/v1/ai/enhance-description",
            "/api/v1/ai/ai/enhance-description",
            "/api/v1/enhance-description",
            "/api/v1/ai/multilingual-elevation",
            "/api/v1/multilingual-elevation",
        }
        is_public_ai_request = request.method == "POST" and path in public_ai_paths
        if expected_key and not is_public_ai_request:
            if api_key and api_key != expected_key:
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    content={"detail": "Unauthorized: Invalid internal service API key"}
                )
            if not api_key and settings.ENVIRONMENT == "production":
                return JSONResponse(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    content={"detail": "Unauthorized: Missing internal service API key"}
                )

        # 3. Rate Limiting on AI endpoints
        if path.startswith("/api/v1/ai"):
            client_ip = request.client.host if request.client else "unknown"
            now = time.time()
            limit = 600 if settings.ENVIRONMENT == "test" else 120
            window = 60.0

            times = self.request_times[client_ip]
            self.request_times[client_ip] = [t for t in times if now - t < window]

            if len(self.request_times[client_ip]) >= limit:
                return JSONResponse(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    content={"detail": "Rate limit exceeded for AI endpoints. Please wait before retrying."}
                )
            self.request_times[client_ip].append(now)

        return await call_next(request)

app.add_middleware(SecurityAndRateLimitMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api/v1", tags=["Health"])
app.include_router(ai.router, prefix="/api/v1/ai", tags=["AI & Intelligence"])
app.include_router(ai.router, prefix="/api/v1", tags=["AI Direct"])

@app.get("/")
def root():
    return {
        "service": "KalaKrit AI Service",
        "version": "1.0.0",
        "docs_url": "/docs"
    }
