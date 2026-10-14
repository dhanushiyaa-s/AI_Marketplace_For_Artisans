import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_quality_check_endpoint():
    payload = {
        "image_base64": "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
        "language": "en"
    }
    response = client.post("/api/v1/ai/quality-check", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "clear" in data
    assert isinstance(data["issues"], list)
    assert "tip" in data
    assert "category_guess" in data
    assert "title_match" in data
    assert "title_match_note" in data

def test_transcribe_audio_endpoint():
    payload = {
        "audio_base64": "data:audio/webm;base64,GkXfo59ChoEBQveBAULygQ8=",
        "mime_type": "audio/webm",
        "language": "kn"
    }
    response = client.post("/api/v1/ai/transcribe-audio", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert len(data["transcript"]) > 0
    assert data["confidence"] > 0
    assert data["language"] == "kn"

def test_estimate_pricing_endpoint():
    payload = {
        "category": "Channapatna Wooden Toys",
        "materials": ["Seasoned Wood", "Vegetable Dyes"],
        "crafting_hours": 3.5,
        "size": "Medium",
        "cost_plus_base": 750.0,
        "similar_products": [{"id": "p1", "price": 850}],
        "language": "en"
    }
    response = client.post("/api/v1/ai/estimate-pricing", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["min"] > 0
    assert data["max"] >= data["min"]
    assert len(data["reason"]) > 5

def test_multilingual_elevation_endpoint():
    payload = {
        "raw_notes": "Channapatna wooden lathe craft with lac vegetable dye",
        "craft_title": "Channapatna Wooden Toy Horse",
        "category": "Channapatna Wooden Toys",
        "materials": ["Wood", "Natural dye"],
        "origin_state": "Karnataka",
        "artisan_language": "kn"
    }
    response = client.post("/api/v1/ai/multilingual-elevation", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "translations" in data
    assert "en" in data["translations"]
    assert "kn" in data["translations"]
    assert "hi" in data["translations"]
    assert isinstance(data["tags"], list)
    assert len(data["tags"]) >= 2

def test_listing_from_voice_kannada():
    payload = {
        "text_input": "ಇದು ಚನ್ನಪಟ್ಟಣ ಆಲೆ ಮರದ ಕುದುರೆ ಆಟಿಕೆ, ನೈಸರ್ಗಿಕ ಗಿಡಮೂಲಿಕೆ ಬಣ್ಣ ಬಳಸಿ ತಯಾರಿಸಲಾಗಿದೆ.",
        "category": "Channapatna Wooden Toys",
        "ui_language": "kn"
    }
    response = client.post("/api/v1/ai/listing-from-voice", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "transcript_native" in data
    assert "facts" in data
    assert "material" in data["facts"]
    assert "missing_facts" in data
    assert "title" in data
    assert "en" in data["title"]
    assert "kn" in data["title"]
    assert "hi" in data["title"]
    assert "description" in data
    assert "en" in data["description"]
    assert "kn" in data["description"]
    assert "hi" in data["description"]
    assert isinstance(data["tags"], list)

def test_listing_from_voice_hindi():
    payload = {
        "text_input": "यह जयपुर ब्लू पॉटरी फूलदान है, क्वार्ट्ज पत्थर और कोबाल्ट नीले रंग से हस्तनिर्मित।",
        "category": "Jaipur Blue Pottery",
        "ui_language": "hi"
    }
    response = client.post("/api/v1/ai/listing-from-voice", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["detected_language"] in ["hi", "en", "kn"]
    assert len(data["description"]["hi"]) > 0 or len(data["description"]["en"]) > 0

def test_listing_from_voice_english():
    payload = {
        "text_input": "This is a Madhubani painting on silk, made with natural indigo and soot pigments, took about 8 hours.",
        "category": "Madhubani Folk Paintings",
        "ui_language": "en"
    }
    response = client.post("/api/v1/ai/listing-from-voice", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "material" in data["facts"]
    assert "time_taken_hours" in data["facts"]

def test_listing_from_voice_audio():
    payload = {
        "audio_base64": "data:audio/webm;base64,GkXfo59ChoEBQveBAULygQ8=",
        "category": "Channapatna Wooden Toys",
        "ui_language": "kn"
    }
    response = client.post("/api/v1/ai/listing-from-voice", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "transcript_native" in data
    assert "facts" in data
    assert "title" in data
    assert "description" in data

