from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "KalaKrit AI Service"
    assert "docs_url" in data

def test_health_endpoint():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "kalakrit-ai-service"
    assert data["llm_provider"] == "gemini"
    assert "gemini" in data
    assert data["embeddings"]["dimensions"] == 3072
