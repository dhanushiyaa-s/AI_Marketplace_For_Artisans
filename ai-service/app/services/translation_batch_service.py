import os
import json
import logging
from app.config import settings
from app.services.cache_service import ai_cache
from app.services.gemini_service import get_client

try:
    from google.genai import types
except ImportError:
    types = None

logger = logging.getLogger(__name__)

def translate_product_batch(products: list[dict]) -> list[dict]:
    """
    Translates product titles, descriptions, and tags into en, kn, hi in one batch with caching.
    products: list of dicts with keys: 'id', 'title', 'description', 'materials', 'category', 'originState'
    """
    cache_key = ai_cache.create_key("product_translation_batch", [p["id"] for p in products])
    cached = ai_cache.get(cache_key)
    if cached:
        logger.info("Retrieved product translation batch from cache.")
        return cached

    prompt = """You are a translation expert for Indian handicraft products in KalaKrit marketplace.
Translate each product's title, description, and generate 4-6 craft tags in 3 languages: English (en), Kannada (kn), and Hindi (hi).
Use authentic cultural phrasing and native scripts (ಕನ್ನಡ for Kannada, देवनागरी for Hindi).

Input products:
""" + json.dumps([{
        "id": p["id"],
        "title": p.get("title", ""),
        "description": p.get("description", ""),
        "materials": p.get("materials", []),
        "originState": p.get("originState", "")
    } for p in products], indent=2) + """

Output strict JSON array with each element matching:
{
  "id": "<product_id>",
  "titleTranslations": {
    "en": "<English title>",
    "kn": "<Kannada title in Kannada script>",
    "hi": "<Hindi title in Devanagari script>"
  },
  "descriptionTranslations": {
    "en": "<English description>",
    "kn": "<Kannada description in Kannada script>",
    "hi": "<Hindi description in Devanagari script>"
  },
  "tagTranslations": {
    "en": ["Tag1", "Tag2", ...],
    "kn": ["ಟ್ಯಾಗ್1", "ಟ್ಯಾಗ್2", ...],
    "hi": ["टैग1", "टैग2", ...]
  }
}
"""

    client = get_client()
    res = client.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.3
        ) if types else None
    )

    if not res.text:
        raise RuntimeError("Empty response from Gemini during product translation.")

    results = json.loads(res.text)
    ai_cache.set(cache_key, results)
    return results
