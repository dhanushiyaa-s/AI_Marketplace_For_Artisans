import json
import logging
import base64
from typing import List, Dict, Any, Optional
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeoutError
from app.config import settings
from app.services.cache_service import ai_cache
from app.services.gemini_service import get_client

logger = logging.getLogger(__name__)

try:
    from google import genai
    from google.genai import types
except ImportError:
    genai = None
    types = None

_executor = ThreadPoolExecutor(max_workers=4)

def _safe_json_parse(text: str) -> Dict[str, Any]:
    """Cleans markdown wrappers and safely parses JSON."""
    cleaned = text.strip()
    if cleaned.startswith("```json"):
        cleaned = cleaned[7:]
    elif cleaned.startswith("```"):
        cleaned = cleaned[3:]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    cleaned = cleaned.strip()
    return json.loads(cleaned)

def moderate_content(content: str, content_type: str = "text", context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Analyzes marketplace text (reviews, descriptions, comments) for safety policy issues:
    - Abusive, offensive, hateful or harassing language
    - Off-platform contact attempts (phone numbers, WhatsApp, UPI IDs, payment bypass)
    - Spam, promotional solicitations or scams
    - Misleading, fraudulent, or counterfeit claims
    
    Returns structured dict:
    {
        "is_violating": bool,
        "risk_score": float (0.0 to 1.0),
        "risk_level": "LOW" | "MEDIUM" | "HIGH",
        "categories": List[str],
        "reasons": List[str]
    }
    """
    if not content or not content.strip():
        return {
            "is_violating": False,
            "risk_score": 0.0,
            "risk_level": "LOW",
            "categories": [],
            "reasons": ["Empty content"]
        }

    cache_key = ai_cache.create_key("moderate_content", {
        "text": content.strip().lower(),
        "type": content_type
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _fallback() -> Dict[str, Any]:
        return {
            "is_violating": False,
            "risk_score": 0.50,
            "risk_level": "MEDIUM",
            "categories": ["ai_service_unavailable"],
            "reasons": ["AI moderation service unavailable; forwarded to Admin exception queue"]
        }

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        prompt = (
            "You are a strict, objective Trust & Safety content moderation AI for 'KalaKrit', "
            "an Indian artisanal marketplace connecting rural craftspeople directly with buyers.\n\n"
            f"Content Type: {content_type}\n"
            f"Context: {json.dumps(context or {})}\n"
            f"Text to evaluate:\n\"\"\"{content}\"\"\"\n\n"
            "Analyze this text against marketplace policies:\n"
            "1. Abusive, profane, derogatory, or harassing language.\n"
            "2. Off-platform transaction solicitation, phone numbers, WhatsApp links, UPI handles, or external payment bypass.\n"
            "3. Commercial spam, fake promotions, or phishing scams.\n"
            "4. Grossly misleading or fraudulent quality claims.\n\n"
            "Produce strict JSON with keys:\n"
            "- is_violating (boolean): true if clear policy breach exists\n"
            "- risk_score (float between 0.00 and 1.00): 0.0 is completely safe, 1.0 is severe breach\n"
            "- risk_level (string): 'LOW' if score < 0.30, 'MEDIUM' if 0.30 <= score <= 0.70, 'HIGH' if score > 0.70\n"
            "- categories (list of strings): matched categories like ['abuse', 'contact_leak', 'spam', 'scam', 'policy_violation']\n"
            "- reasons (list of strings): 1-2 objective, factual explanations of the evaluation\n"
        )

        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[prompt],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1,
            ) if types else None
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty moderation response.")
        
        data = _safe_json_parse(res.text)
        risk = float(data.get("risk_score", 0.0))
        level = "LOW" if risk < 0.30 else ("HIGH" if risk > 0.70 else "MEDIUM")
        
        result = {
            "is_violating": bool(data.get("is_violating", risk >= 0.5)),
            "risk_score": round(max(0.0, min(1.0, risk)), 2),
            "risk_level": data.get("risk_level", level),
            "categories": list(data.get("categories", [])),
            "reasons": list(data.get("reasons", []))
        }
        return result

    try:
        result = _executor.submit(_call_gemini).result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Gemini content moderation failed or timed out: {e}. Falling back safely to MEDIUM risk.")
        return _fallback()

def moderate_product(
    title: str,
    description: str,
    category: str,
    materials: List[str],
    origin_state: str = "",
    image_base64: Optional[str] = None
) -> Dict[str, Any]:
    """
    Evaluates a craft product listing combining text and vision:
    1. Does the image actually depict a product?
    2. Does the image reasonably match the title and category?
    3. Does the description match the visual craft piece?
    4. Does the listing contain suspicious, misleading, or industrial mass-manufactured claims?
    5. Is there inappropriate, counterfeit, or prohibited content?
    
    Returns structured dict:
    {
        "risk_score": float (0.0 to 1.0),
        "risk_level": "LOW" | "MEDIUM" | "HIGH",
        "categories": List[str],
        "reasons": List[str],
        "confidence": float
    }
    """
    cache_key = ai_cache.create_key("moderate_product", {
        "title": title.strip().lower(),
        "cat": category.strip().lower(),
        "desc_snippet": description[:100].strip().lower(),
        "has_img": bool(image_base64)
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _fallback() -> Dict[str, Any]:
        return {
            "risk_score": 0.50,
            "risk_level": "MEDIUM",
            "categories": ["ai_service_unavailable"],
            "reasons": ["AI product moderation service unavailable; routed to Admin exception review queue"],
            "confidence": 0.50
        }

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        mat_str = ", ".join(materials) if materials else "Unspecified"
        prompt = (
            "You are a Trust & Safety craft authenticity and moderation evaluator for KalaKrit, "
            "a marketplace dedicated to authentic Indian handmade crafts and artisan goods.\n\n"
            f"Product Title: {title}\n"
            f"Craft Category: {category}\n"
            f"Claimed Materials: {mat_str}\n"
            f"Origin State: {origin_state or 'India'}\n"
            f"Description: \"\"\"{description}\"\"\"\n\n"
            "Assess the following points with care:\n"
            "1. Image-Title-Category Consistency: If a photo is provided, does it depict a real product matching the craft category and title? (e.g. flagging a plastic toy submitted as 'Bidriware Silver Vase').\n"
            "2. Misleading or Prohibited Claims: False certifications, deceptive descriptions, or inappropriate content.\n"
            "3. Mass-Manufactured vs Handicraft Signals: Obvious machine factory product claimed as ancient handmade heritage.\n"
            "4. Language / Safety: Hate speech, scams, or contact information leaks.\n\n"
            "Important: Do not claim absolute certainty. Use objective terms like 'potential mismatch' or 'suspicious representation' when uncertain.\n\n"
            "Output strict JSON with keys:\n"
            "- risk_score (float between 0.00 and 1.00): 0.0 is completely safe & verified, 1.0 is clear violation/fraud\n"
            "- risk_level (string): 'LOW' if score < 0.30, 'MEDIUM' if 0.30 <= score <= 0.70, 'HIGH' if score > 0.70\n"
            "- categories (list of strings): e.g. ['image_mismatch', 'category_mismatch', 'misleading_claims', 'contact_leak', 'prohibited_content'] or empty if clean\n"
            "- reasons (list of strings): 1-3 concise factual observations explaining why it was scored this way\n"
            "- confidence (float between 0.00 and 1.00): your assessment confidence\n"
        )

        contents = []
        if image_base64:
            clean_b64 = image_base64.split(",")[-1] if "," in image_base64 else image_base64
            img_bytes = base64.b64decode(clean_b64)
            if types:
                contents.append(types.Part.from_bytes(data=img_bytes, mime_type="image/jpeg"))
            else:
                contents.append(clean_b64)
        contents.append(prompt)

        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1,
            ) if types else None
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty product moderation response.")

        data = _safe_json_parse(res.text)
        risk = float(data.get("risk_score", 0.0))
        level = "LOW" if risk < 0.30 else ("HIGH" if risk > 0.70 else "MEDIUM")

        result = {
            "risk_score": round(max(0.0, min(1.0, risk)), 2),
            "risk_level": data.get("risk_level", level),
            "categories": list(data.get("categories", [])),
            "reasons": list(data.get("reasons", [])),
            "confidence": round(float(data.get("confidence", 0.85)), 2)
        }
        return result

    try:
        result = _executor.submit(_call_gemini).result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Gemini product moderation failed or timed out: {e}. Falling back safely to MEDIUM risk.")
        return _fallback()

def moderate_artisan(
    full_name: str,
    craft_title: str,
    bio: str,
    region: str,
    state: str,
    languages: List[str]
) -> Dict[str, Any]:
    """
    Evaluates artisan registration and profile information for:
    - Craft plausibility and regional alignment
    - Generic, bot-generated, or suspicious profiles
    - Inconsistent craft claims or spam text
    
    Returns structured dict:
    {
        "risk_score": float (0.0 to 1.0),
        "risk_level": "LOW" | "MEDIUM" | "HIGH",
        "categories": List[str],
        "reasons": List[str]
    }
    """
    cache_key = ai_cache.create_key("moderate_artisan", {
        "name": full_name.strip().lower(),
        "craft": craft_title.strip().lower(),
        "bio_snip": bio[:80].strip().lower(),
        "region": region.strip().lower(),
        "state": state.strip().lower()
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _fallback() -> Dict[str, Any]:
        return {
            "risk_score": 0.40,
            "risk_level": "MEDIUM",
            "categories": ["ai_service_unavailable"],
            "reasons": ["AI artisan moderation service unavailable; profile queued for manual Admin review"]
        }

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        prompt = (
            "You are an Artisan Onboarding & Authenticity evaluator for KalaKrit.\n\n"
            f"Artisan Full Name: {full_name}\n"
            f"Craft Title: {craft_title}\n"
            f"Region: {region}, State: {state}\n"
            f"Languages: {', '.join(languages)}\n"
            f"Artisan Bio / Notes: \"\"\"{bio}\"\"\"\n\n"
            "Assess whether this profile appears to be a genuine Indian local artisan or cooperative:\n"
            "1. Is the claimed craft plausible and coherent?\n"
            "2. Does the bio contain obvious spam, phishing, nonsensical text, or commercial advertising?\n"
            "3. Are there suspicious or inconsistent signals?\n\n"
            "Note: Genuine rural artisans may have brief or simple bios; do not penalize brevity. "
            "Flag only clear spam, commercial wholesale impersonation, or suspicious inconsistencies.\n\n"
            "Output strict JSON with keys:\n"
            "- risk_score (float between 0.00 and 1.00): 0.0 is completely normal artisan, 1.0 is clear spam/bot\n"
            "- risk_level (string): 'LOW' if score < 0.30, 'MEDIUM' if 0.30 <= score <= 0.70, 'HIGH' if score > 0.70\n"
            "- categories (list of strings): e.g. ['spam_profile', 'incoherent_craft', 'commercial_impersonator'] or empty\n"
            "- reasons (list of strings): 1-2 factual reasons explaining the assessment\n"
        )

        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[prompt],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1,
            ) if types else None
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty artisan moderation response.")

        data = _safe_json_parse(res.text)
        risk = float(data.get("risk_score", 0.0))
        level = "LOW" if risk < 0.30 else ("HIGH" if risk > 0.70 else "MEDIUM")

        result = {
            "risk_score": round(max(0.0, min(1.0, risk)), 2),
            "risk_level": data.get("risk_level", level),
            "categories": list(data.get("categories", [])),
            "reasons": list(data.get("reasons", []))
        }
        return result

    try:
        result = _executor.submit(_call_gemini).result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Gemini artisan moderation failed or timed out: {e}. Falling back safely to MEDIUM risk.")
        return _fallback()
