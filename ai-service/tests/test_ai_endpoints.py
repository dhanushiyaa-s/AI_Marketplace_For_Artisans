import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_enhance_description_endpoint():
    payload = {
        "raw_notes": "Wooden toy horse carved from softwood, turned on lathe, coated with vegetable lacquer.",
        "craft_title": "Channapatna Wooden Horse",
        "category": "Channapatna Wooden Toys",
        "materials": ["Wrightia tinctoria wood", "Natural vegetable lacquer"],
        "origin_state": "Karnataka",
        "language": "en"
    }
    response = client.post("/api/v1/ai/enhance-description", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "story" in data
    assert len(data["highlights"]) >= 3
    assert data["provider"] == "gemini"
    assert data["is_ai_generated"] is True

def test_generate_tags_endpoint():
    payload = {
        "title": "Jaipur Blue Pottery Floral Vase",
        "description": "Traditional quartz dough pottery hand-painted with cobalt oxide floral motifs.",
        "category": "Jaipur Blue Pottery",
        "materials": ["Quartz powder", "Glass", "Multani Mitti"]
    }
    response = client.post("/api/v1/ai/generate-tags", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert isinstance(data["tags"], list)
    assert len(data["tags"]) >= 2

def test_multilingual_chat_sahayak_english():
    payload = {
        "message": "What makes Indian handmade crafts unique and why does it matter for artisans?",
        "language": "en"
    }
    response = client.post("/api/v1/ai/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["language"] == "en"
    assert set(data) == {"reply", "product_ids", "quick_replies"}
    assert len(data["reply"]) > 10
    assert isinstance(data["product_ids"], list)
    assert isinstance(data["quick_replies"], list)

def test_multilingual_chat_sahayak_kannada():
    payload = {
        "message": "ನಮಸ್ಕಾರ, ಚನ್ನಪಟ್ಟಣದ ಕಲಾಕೃತಿಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ",
        "language": "kn"
    }
    response = client.post("/api/v1/ai/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["language"] == "kn"
    assert isinstance(data["product_ids"], list)
    # Should reply in Kannada
    assert any(ord(c) >= 0x0C80 and ord(c) <= 0x0CFF for c in data["reply"])

def test_multilingual_chat_sahayak_hindi():
    payload = {
        "message": "नमस्ते, क्या आप मुझे कारीगरों से जुड़ने में मदद कर सकते हैं?",
        "language": "hi"
    }
    response = client.post("/api/v1/ai/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["language"] == "hi"
    assert isinstance(data["product_ids"], list)
    # Should reply in Devanagari Hindi
    assert any(ord(c) >= 0x0900 and ord(c) <= 0x097F for c in data["reply"])

def test_embeddings_generation_endpoint():
    payload = {
        "texts": [
            "Handcrafted Bidriware silver inlay vase from Karnataka",
            "Pure Pashmina hand-spun shawl from Kashmir valleys"
        ]
    }
    response = client.post("/api/v1/ai/embeddings", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["count"] == 2
    assert data["dimensions"] == 3072
    assert len(data["embeddings"]) == 2
    assert len(data["embeddings"][0]) == 3072

def test_multilingual_semantic_search():
    payload = {
        "query": "wooden toys for kids",
        "products": [
            {
                "id": "p1",
                "title": "Channapatna Lacquered Wooden Rocking Horse",
                "description": "Safe wooden lathe toys from Karnataka with vegetable dye",
                "originState": "Karnataka",
                "materials": ["Wood", "Natural dye"]
            },
            {
                "id": "p2",
                "title": "Kashmir Pashmina Handloom Shawl",
                "description": "Pure goat underfleece warm wool shawl from Srinagar",
                "originState": "Jammu & Kashmir",
                "materials": ["Pashmina Wool"]
            }
        ]
    }
    response = client.post("/api/v1/ai/semantic-search", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["results"]) == 2
    # The wooden toy should rank first with higher similarity score
    assert data["results"][0]["id"] == "p1"
    assert data["results"][0]["similarity_score"] > data["results"][1]["similarity_score"]
