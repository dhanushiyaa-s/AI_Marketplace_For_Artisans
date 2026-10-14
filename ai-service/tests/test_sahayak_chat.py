import json
from types import SimpleNamespace
import pytest
from app.services import gemini_service
from app.services.cache_service import ai_cache

class FakeModels:
    def __init__(self, text):
        self.text = text
        self.calls = []
    def generate_content(self, **kwargs):
        self.calls.append(kwargs)
        return SimpleNamespace(text=self.text)

class FakeClient:
    def __init__(self, models):
        self.models = models


def test_chat_uses_last_eight_turns_and_only_returns_candidate_ids(monkeypatch):
    ai_cache.clear()
    models = FakeModels(json.dumps({"reply": "A fitting gift is the wood toy.", "product_ids": ["p1", "invented"], "quick_replies": ["For a child"]}))
    monkeypatch.setattr(gemini_service, "get_client", lambda: FakeClient(models))
    history = [{"role": "user", "content": f"turn {i}"} for i in range(12)]
    products = [{"id": "p1", "title": "Wood toy", "price": 400}]
    result = gemini_service.chat_sahayak("gift idea", "en", history, products=products)
    prompt = models.calls[0]["contents"]
    assert "turn 3" not in prompt and "turn 4" in prompt and "turn 11" in prompt
    assert result["product_ids"] == ["p1"]
    assert set(result) == {"reply", "product_ids", "quick_replies"}
    assert models.calls[0]["config"].response_mime_type == "application/json"


def test_chat_surfaces_gemini_errors(monkeypatch):
    ai_cache.clear()
    def fail(**kwargs):
        raise RuntimeError("provider failure")
    monkeypatch.setattr(gemini_service, "get_client", lambda: SimpleNamespace(models=SimpleNamespace(generate_content=fail)))
    with pytest.raises(RuntimeError, match="provider failure"):
        gemini_service.chat_sahayak("hello", "en")
