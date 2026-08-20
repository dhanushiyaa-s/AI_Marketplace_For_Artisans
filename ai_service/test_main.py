from fastapi.testclient import TestClient
from unittest.mock import patch, MagicMock
from main import app
import pytest
import io

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "AI Microservice is running."}

@patch("main.call_llm")
def test_chat_endpoint(mock_llm):
    mock_llm.return_value = "नमस्ते! मैं आपकी सहायता कैसे कर सकता हूँ?"
    
    response = client.post("/ai/chat", json={
        "message": "Hello",
        "language": "hi"
    })
    
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "reply" in response.json()
    assert response.json()["language"] == "hi"

@patch("main.call_llm")
def test_enhance_description_endpoint(mock_llm):
    mock_llm.return_value = '{"description": "Enhanced terracotta pot.", "tagline": "Traditional pot."}'
    
    response = client.post("/ai/enhance-description", json={
        "raw_english": "clay pot"
    })
    
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "enhancedDescription" in response.json()
    assert "aiTagline" in response.json()
    assert response.json()["enhancedDescription"] == "Enhanced terracotta pot."
    assert response.json()["aiTagline"] == "Traditional pot."

@patch("main.get_translation_pipeline")
def test_translate_endpoint(mock_pipeline):
    # Mock NLLB pipeline return
    mock_pipe = MagicMock()
    mock_pipe.return_value = [{"translation_text": "नमस्ते"}]
    mock_pipeline.return_value = mock_pipe

    response = client.post("/ai/translate", json={
        "text": "Hello",
        "source_language": "en",
        "target_language": "hi"
    })
    
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["translatedText"] == "नमस्ते"

@patch("main.get_whisper_model")
def test_speech_to_text_endpoint(mock_whisper):
    # Mock whisper transcribe return
    mock_model = MagicMock()
    mock_segment = MagicMock()
    mock_segment.text = "This is terracotta."
    mock_info = MagicMock()
    mock_info.language = "en"
    mock_model.transcribe.return_value = ([mock_segment], mock_info)
    mock_whisper.return_value = mock_model

    # Mock audio file upload
    audio_file = io.BytesIO(b"dummy audio data")
    response = client.post(
        "/ai/speech-to-text",
        files={"audio": ("speech.wav", audio_file, "audio/wav")},
        data={"language": "en"}
    )
    
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert response.json()["transcribedText"] == "This is terracotta."
    assert response.json()["language"] == "en"

def test_text_to_speech_endpoint():
    # gTTS doesn't require loaded local models, we can test it directly
    response = client.post("/ai/text-to-speech", json={
        "text": "Hello world",
        "language": "en"
    })
    
    assert response.status_code == 200
    assert response.headers["content-type"] == "audio/mpeg"

@patch("main.get_embed_model")
def test_similar_products_endpoint(mock_embed):
    # Mock embed model encode returning numpy array similarity scores
    mock_model = MagicMock()
    # Mock utility cosine similarity score
    mock_model.encode.side_effect = [
        MagicMock(), # target
        MagicMock()  # candidates
    ]
    mock_embed.return_value = mock_model

    # Mock the similarity calculation directly
    with patch("sentence_transformers.util.cos_sim") as mock_cos_sim:
        mock_cos_sim.return_value = [[0.95, 0.45]]
        
        response = client.post("/ai/similar-products", json={
            "product_text": "terracotta vase blue",
            "candidates": [
                {"id": "p1", "text": "blue vase"},
                {"id": "p2", "text": "wooden box"}
            ]
        })
        
        assert response.status_code == 200
        assert response.json()["success"] is True
        results = response.json()["results"]
        assert len(results) == 2
        assert results[0]["id"] == "p1"
        assert results[0]["score"] == 0.95

@patch("main.get_embed_model")
def test_semantic_search_endpoint(mock_embed):
    mock_model = MagicMock()
    mock_model.encode.side_effect = [
        MagicMock(), # query
        MagicMock()  # candidates
    ]
    mock_embed.return_value = mock_model

    with patch("sentence_transformers.util.cos_sim") as mock_cos_sim:
        mock_cos_sim.return_value = [[0.85, 0.25]]
        
        response = client.post("/ai/semantic-search", json={
            "query": "pottery",
            "candidates": [
                {"id": "p1", "text": "clay pot"},
                {"id": "p2", "text": "saree silk"}
            ]
        })
        
        assert response.status_code == 200
        assert response.json()["success"] is True
        results = response.json()["results"]
        assert len(results) == 2
        assert results[0]["id"] == "p1"
        assert results[0]["score"] == 0.85

@patch("main.call_llm")
def test_generate_tags_endpoint(mock_llm):
    mock_llm.return_value = '["clay", "pottery", "blue", "jaipur"]'
    
    response = client.post("/ai/generate-tags", json={
        "title": "Jaipur Blue Pot",
        "description": "Floral paint terracotta jar.",
        "materials": ["Clay", "Cobalt"]
    })
    
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "tags" in response.json()
    assert response.json()["tags"] == ["clay", "pottery", "blue", "jaipur"]
