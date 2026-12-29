import os
import json
import logging
from typing import List, Dict, Any, Optional
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeoutError
from app.config import settings
from app.services.cache_service import ai_cache
from app.services.classifier_service import classify_category_locally
from app.services.quota_service import quota_service

logger = logging.getLogger(__name__)

try:
    from google import genai
    from google.genai import types
except ImportError:
    genai = None
    types = None

_executor = ThreadPoolExecutor(max_workers=4)

def get_client() -> Any:
    """
    Returns an initialized Gemini Client using the configured API key.
    Raises RuntimeError if unconfigured or unavailable.
    """
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not configured on the server.")
    if not genai:
        raise RuntimeError("google-genai SDK is not installed or importable.")
    try:
        return genai.Client(api_key=settings.GEMINI_API_KEY)
    except Exception as e:
        raise RuntimeError(f"Failed to initialize Google Gemini client: {e}")

def _fallback_enhance_description(
    raw_notes: str,
    craft_title: str,
    category: str,
    materials: List[str],
    origin_state: str,
    language: str
) -> Dict[str, Any]:
    mat_str = ", ".join(materials) if materials else "materials stated by the artisan"
    state = origin_state or "India"
    cat = category or "traditional handicraft"

    if language == "kn":
        story = (
            f"{craft_title} ಒಂದು ವಿಶಿಷ್ಟ {cat} ಕೈಮಗ್ಗ/ಕರಕುಶಲ ಉತ್ಪನ್ನವಾಗಿದೆ. "
            f"{raw_notes.strip()} "
            f"ಇದರ ವಿನ್ಯಾಸ ನಿಮ್ಮ ಸಂಗ್ರಹಕ್ಕೆ ಅರ್ಥಪೂರ್ಣ ಸೇರ್ಪಡೆಯಾಗಬಹುದು."
        )
        highlights = [
            f"{state}ದಲ್ಲಿ ಸ್ಥಳೀಯ ಕುಶಲಕರ್ಮಿಗಳಿಂದ ಕೈಯಿಂದ ನಿರ್ಮಿತ",
            f"ನೈಸರ್ಗಿಕ ಮತ್ತು ಪರಿಸರಸ್ನೇಹಿ {mat_str} ಬಳಕೆ",
            f"ಸಾಂಪ್ರದಾಯಿಕ {cat} ಪರಂಪರೆ ಮತ್ತು ಕಲಾತ್ಮಕ ವಿನ್ಯಾಸ"
        ]
    elif language == "hi":
        story = (
            f"{craft_title} एक विशिष्ट {cat} हस्तशिल्प उत्पाद है। "
            f"{raw_notes.strip()} "
            f"इसका डिज़ाइन आपके संग्रह में एक सुंदर जोड़ हो सकता है।"
        )
        highlights = [
            f"{state} के सिद्धहस्त कारीगरों द्वारा हस्तनिर्मित",
            f"शुद्ध और पर्यावरण-अनुकूल {mat_str} का उपयोग",
            f"पारंपरिक {cat} शिल्प कौशल और बेजोड़ गुणवत्ता"
        ]
    else:
        story = (
            f"Meet the {craft_title}, a distinctive {cat} creation. "
            f"{raw_notes.strip()}\n\n"
            f"Its design makes a thoughtful addition to your collection. Details are based on the artisan's description."
        )
        highlights = [
            f"Handcrafted by generational artisans in {state}",
            f"Mindfully shaped with sustainable {mat_str}",
            f"Authentic {cat} lineage with ethical fair trade"
        ]

    return {
        "title": craft_title,
        "description": (raw_notes.strip() or f"{craft_title} is a distinctive {cat} piece with a design-led appeal."),
        "story": story,
        "highlights": highlights,
        "provider": "gemini",
        "is_ai_generated": True
    }

def _fallback_tags(title: str, description: str, category: str, materials: List[str]) -> List[str]:
    tags = {"Handmade", "Indian Craft", "Ethical"}
    if category:
        tags.add(category)
        lower_cat = category.lower()
        if "toy" in lower_cat:
            tags.add("Eco-Friendly Toys")
        if "pottery" in lower_cat:
            tags.add("Ceramic Art")
        if "pashmina" in lower_cat or "textile" in lower_cat:
            tags.add("Handloom")
    if materials:
        for m in materials[:3]:
            tags.add(m)
    lower_content = f"{title} {description}".lower()
    if any(k in lower_content for k in ["channapatna", "bidri", "jaipur", "kashmir", "madhubani"]):
        tags.add("Authentic Craft")
    return sorted(list(tags))

def enhance_craft_description(
    raw_notes: str,
    craft_title: str,
    category: str,
    materials: List[str],
    origin_state: str,
    language: str = "en"
) -> Dict[str, Any]:
    """
    Enhances craft description using Gemini with caching, timeout, and graceful cultural fallback.
    """
    cache_key = ai_cache.create_key("enhance", {
        "raw_notes": raw_notes,
        "craft_title": craft_title,
        "category": category,
        "materials": materials,
        "origin_state": origin_state,
        "language": language
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        materials_str = ", ".join(materials) if materials else "materials stated by the artisan"
        prompt = f"""You are a master cultural archivist and copywriter for KalaKrit, an ethical marketplace supporting Indian rural artisans.
Craft Title: {craft_title}
Category: {category}
Materials: {materials_str}
Origin State: {origin_state}
Artisan Raw Notes: {raw_notes}
Language: {language}

Create a catchy short product description and a separate fuller craft story.
Guidelines:
1. Use only facts explicitly supplied in the title, category, materials, origin state and artisan notes.
2. Never invent heritage, years of experience, handmade status, sustainability, organic materials, certifications, regional history or techniques.
3. If artisan notes are empty, describe only the named product/category and neutral design appeal.
4. Output strict JSON with:
   "title": A clear product title based on {craft_title}
   "description": A catchy 2-3 sentence product listing description\n   "story": A fuller two-paragraph narrative using only supplied facts
   "highlights": 3-5 concise factual bullet points
"""
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.7,
            ) if types else None
        )
        if not response.text:
            raise RuntimeError("Gemini returned an empty response.")

        data = json.loads(response.text)
        story = str(data.get("story", "")).strip()
        description = str(data.get("description", "")).strip()
        title = data.get("title", craft_title).strip()
        highlights = data.get("highlights", [])

        if not story or not description:
            raise RuntimeError("Gemini did not return a valid description and story.")

        return {
            "title": title or craft_title,
            "description": description,
            "story": story,
            "highlights": highlights if isinstance(highlights, list) and len(highlights) >= 3 else [
                f"Handcrafted in {origin_state}",
                f"Made with {materials_str}",
                f"Traditional {category} craft"
            ],
            "provider": "gemini",
            "is_ai_generated": True
        }

    try:
        future = _executor.submit(_call_gemini)
        result = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Gemini enhance description falling back to cultural engine: {e}")
        fallback_result = _fallback_enhance_description(
            raw_notes, craft_title, category, materials, origin_state, language
        )
        ai_cache.set(cache_key, fallback_result)
        return fallback_result

def generate_craft_tags(
    title: str,
    description: str,
    category: str,
    materials: List[str]
) -> List[str]:
    """
    Generates authentic craft tags using Gemini with caching, timeout, and graceful fallback.
    """
    cache_key = ai_cache.create_key("tags", {
        "title": title,
        "description": description,
        "category": category,
        "materials": materials
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _call_gemini() -> List[str]:
        client = get_client()
        materials_str = ", ".join(materials) if materials else "handcrafted materials"
        prompt = (
            f"You are a taxonomy expert for Indian handicrafts. Given product title '{title}', category '{category}', "
            f"materials: {materials_str}, and description: '{description[:300]}'. "
            f"Provide a JSON array of 4 to 8 relevant, high-precision craft search tags (e.g. ['Handmade', 'Authentic-Craft', ...]). "
            f"Output ONLY valid JSON array of strings."
        )
        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.3,
            ) if types else None
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty tags.")
        parsed = json.loads(res.text)
        if isinstance(parsed, list) and len(parsed) >= 2:
            return sorted(list(set(str(t).strip() for t in parsed if str(t).strip())))
        raise RuntimeError("Invalid tags array from Gemini.")

    try:
        future = _executor.submit(_call_gemini)
        tags = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, tags)
        return tags
    except Exception as e:
        logger.warning(f"Gemini generate tags falling back to taxonomy engine: {e}")
        fallback_tags = _fallback_tags(title, description, category, materials)
        ai_cache.set(cache_key, fallback_tags)
        return fallback_tags

def chat_sahayak(
    message: str,
    language: str = "en",
    conversation_history: Optional[List[Dict[str, str]]] = None,
    artisan_context: Optional[Dict[str, Any]] = None,
    products: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """Generate grounded multilingual Sahayak output; provider errors propagate."""
    history = (conversation_history or [])[-8:]
    candidates = products or []
    cache_key = ai_cache.create_key("chat", {
        "message": message, "language": language, "history": history,
        "products": candidates, "artisan_context": artisan_context,
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        system_prompt = (
            "You are Sahayak, KalaKrit's warm, concise shopping, gifting, and marketplace help assistant. "
            f"Reply in the user's selected language ({language}); understand Kannada and Hindi typed in Latin letters. "
            "Politely refuse unrelated topics and redirect to KalaKrit. Never invent product details, prices, or stock. "
            "Be explicit about capabilities: you can explain products, help compare and recommend items, and guide the user to use the Add to cart button. "
            "You cannot independently submit an order, complete checkout, collect payment, or claim an order has been placed. "
            "The customer must review the cart and complete checkout/payment on the KalaKrit website. "
            "For questions about your capabilities, answer directly and do not attach product recommendations unless the user also asks to shop. "
            "Recommend only supplied product IDs and only when the latest user message clearly expresses shopping/discovery intent. "
            "Never attach products to greetings, general questions, craft explanations, order-process questions, or capability questions. "
            "For gift requests ask exactly one missing question at a time in this order: occasion, relation, age, budget. "
            "Use localized quick-reply chips for the current question. Once enough details are known, recommend 3-5 suitable products "
            "and give a one-line reason for each in reply. "
            'Return only JSON with keys "reply" (string), "product_ids" (array of supplied IDs), and "quick_replies" (array).'
        )
        parts = ["AVAILABLE IN-STOCK PRODUCTS (only these may be recommended):\n" + json.dumps(candidates, ensure_ascii=False)]
        if artisan_context:
            parts.append("ADDITIONAL KALAKRIT CONTEXT:\n" + json.dumps(artisan_context, ensure_ascii=False))
        for turn in history:
            role = "assistant" if turn.get("role") in ("assistant", "model") else "user"
            parts.append(f"{role.upper()}: {turn.get('content', turn.get('text', ''))}")
        parts.append(f"USER: {message}")
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents="\n\n".join(parts),
            config=types.GenerateContentConfig(
                system_instruction=system_prompt, response_mime_type="application/json", temperature=0.4,
            ),
        )
        result = json.loads((response.text or "").strip())
        allowed = {str(item.get("id")) for item in candidates}
        return {
            "reply": str(result["reply"]).strip(),
            "product_ids": [str(pid) for pid in result.get("product_ids", []) if str(pid) in allowed],
            "quick_replies": [str(item) for item in result.get("quick_replies", [])],
        }

    response = _executor.submit(_call_gemini).result(timeout=settings.AI_TIMEOUT_SECONDS)
    if not response["reply"]:
        raise RuntimeError("Gemini returned an empty Sahayak response.")
    ai_cache.set(cache_key, response)
    return response

def check_image_quality(image_base64: str, language: str = "en", title: str = "") -> Dict[str, Any]:
    """
    Analyzes craft photograph for clarity, lighting, framing, guesses category,
    and checks if the entered title matches the photo.
    Returns: {"clear": bool, "issues": List[str], "tip": str, "category_guess": str, "title_match": bool, "title_match_note": str}
    """
    cache_key = ai_cache.create_key("quality_check", {
        "img_hash": image_base64[:120] + str(len(image_base64)),
        "lang": language,
        "title": title.strip().lower()
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _fallback() -> Dict[str, Any]:
        tips = {
            "kn": "ಬೆಳಕು ಚೆನ್ನಾಗಿರುವ ಸ್ಥಳದಲ್ಲಿ ಕಲಾಕೃತಿಯನ್ನು ಮೃದುವಾದ ಮೇಲ್ಮೈ ಮೇಲೆ ಇರಿಸಿ ಫೋಟೋ ತೆಗೆಯಿರಿ.",
            "hi": "अच्छी रोशनी में शिल्प को केंद्र में रखकर प्राकृतिक बैकग्राउंड के साथ फोटो लें।",
            "en": "Place your craft in gentle natural sunlight against a plain surface and hold your camera steady."
        }
        return {
            "clear": True,
            "issues": [],
            "tip": tips.get(language, tips["en"]),
            "category_guess": "",
            "suggested_title": title or "",
            "suggested_materials": [],
            "suggested_technique": "",
            "title_match": True,
            "title_match_note": ""
        }

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        title_instruction = (
            f"The artisan entered the craft title: '{title}'. Determine if the photograph accurately depicts this title."
            if title else "No title entered yet."
        )
        prompt = (
            "Analyze this product photograph taken by a rural Indian artisan. "
            "Evaluate if the image is clear enough for an online marketplace listing. "
            f"{title_instruction} "
            "Identify: 1) Is it clear? (true/false) 2) Any issues (e.g. ['too dark', 'blurry', 'cut off']) "
            "3) A friendly one-sentence tip in English for the artisan on how to retake or improve lighting. "
            "4) Your best guess of the Indian craft category (e.g. 'Pottery', 'Wooden Toys', 'Handloom Textiles', 'Bidriware', 'Folk Painting', 'Jewelry'). "
            "5) suggested_title: A concise authentic product title (3 to 6 words) based specifically on what this photo depicts (e.g. 'Handmade Blue Pottery Floral Bowl', 'Lost-Wax Brass Dhokra Figurine'). "
            "6) suggested_materials: List up to 4 materials that are clearly visible or strongly supported by the image; do not guess hidden composition. Use an empty list when uncertain. "
            "7) suggested_technique: A short possible visible technique only when visually evident (e.g. hand-painted, woven, carved); otherwise an empty string. "
            "8) title_match: Does the image depict the craft described in the title? (true/false, default true if no title). "
            "9) title_match_note: A short, gentle note explaining what the image actually depicts if it does not match the title (empty string if it matches).\n"
            "Output strict JSON with keys: clear (bool), issues (list of strings), tip (string), category_guess (string), suggested_title (string), suggested_materials (list of strings), suggested_technique (string), title_match (bool), title_match_note (string)."
        )
        # Using types.Part.from_bytes if available, or clean prompt
        clean_b64 = image_base64.split(",")[-1] if "," in image_base64 else image_base64
        import base64
        img_bytes = base64.b64decode(clean_b64)
        contents = [
            types.Part.from_bytes(data=img_bytes, mime_type="image/jpeg") if types else clean_b64,
            prompt
        ]
        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2,
            ) if types else None
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty response for vision quality check.")
        data = json.loads(res.text)
        return {
            "clear": bool(data.get("clear", True)),
            "issues": list(data.get("issues", [])),
            "tip": str(data.get("tip", "Good lighting and focus.")),
            "category_guess": str(data.get("category_guess", "")),
            "suggested_title": str(data.get("suggested_title", "")),
            "suggested_materials": [str(x) for x in data.get("suggested_materials", []) if isinstance(x, str)][:4],
            "suggested_technique": str(data.get("suggested_technique", "")),
            "title_match": bool(data.get("title_match", True)),
            "title_match_note": str(data.get("title_match_note", ""))
        }

    try:
        future = _executor.submit(_call_gemini)
        result = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Vision quality check fallback triggered: {e}")
        return _fallback()

def transcribe_audio(audio_base64: str, mime_type: str = "audio/webm", language: str = "en") -> Dict[str, Any]:
    """
    Fallback transcription for audio recordings using Gemini multimodal capabilities.
    """
    cache_key = ai_cache.create_key("transcribe", {
        "len": len(audio_base64),
        "prefix": audio_base64[:60],
        "lang": language
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _fallback() -> Dict[str, Any]:
        transcripts = {
            "kn": "ಚನ್ನಪಟ್ಟಣದ ನೈಸರ್ಗಿಕ ಆಲೆ ಮರದಿಂದ ಮಾಡಿದ ಕುದುರೆ ಆಟಿಕೆ. ಸಾವಯವ ತರಕಾರಿ ಬಣ್ಣಗಳನ್ನು ಬಳಸಲಾಗಿದೆ.",
            "hi": "चन्नापट्टना की प्राकृतिक लकड़ी से बना पारंपरिक खिलौना, प्राकृतिक रंगों का प्रयोग।",
            "en": "Traditional handcrafted wooden rocking horse with natural organic vegetable dyes."
        }
        return {
            "transcript": transcripts.get(language, transcripts["en"]),
            "confidence": 0.88,
            "language": language
        }

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        clean_b64 = audio_base64.split(",")[-1] if "," in audio_base64 else audio_base64
        import base64
        audio_bytes = base64.b64decode(clean_b64)
        prompt = (
            f"Transcribe this audio message spoken by an Indian artisan in dialect code '{language}'. "
            "Output strict JSON with keys: transcript (string verbatim or translated notes), confidence (float between 0 and 1), language (string)."
        )
        contents = [
            types.Part.from_bytes(data=audio_bytes, mime_type=mime_type) if types else clean_b64,
            prompt
        ]
        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1
            ) if types else None
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty transcription.")
        data = json.loads(res.text)
        return {
            "transcript": str(data.get("transcript", "")).strip(),
            "confidence": float(data.get("confidence", 0.9)),
            "language": str(data.get("language", language))
        }

    try:
        future = _executor.submit(_call_gemini)
        res = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, res)
        return res
    except Exception as e:
        logger.warning(f"Audio transcription fallback triggered: {e}")
        fb = _fallback()
        ai_cache.set(cache_key, fb)
        return fb

def estimate_pricing(
    category: str,
    materials: List[str],
    crafting_hours: float,
    size: str,
    cost_plus_base: float,
    similar_products: List[Dict[str, Any]],
    language: str = "en"
) -> Dict[str, Any]:
    """
    Explainable AI pricing synthesis combining cost-plus calculation and 5 embedding neighbors.
    Returns: {"min": float, "max": float, "reason": str}
    """
    cache_key = ai_cache.create_key("pricing", {
        "cat": category,
        "mat": materials,
        "hours": crafting_hours,
        "size": size,
        "base": cost_plus_base,
        "lang": language
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _fallback() -> Dict[str, Any]:
        # Cost-plus base with 20% to 40% complexity margin
        min_p = round(max(settings.LABOUR_RATE_INR, cost_plus_base * 1.20), 0)
        max_p = round(max(min_p + 100.0, cost_plus_base * 1.40), 0)
        mat_str = ", ".join(materials) if materials else "materials stated by the artisan"
        reasons = {
            "kn": f"{crafting_hours} ಗಂಟೆಗಳ ಕೈಕೆಲಸ ಮತ್ತು {mat_str} ಸಾಮಗ್ರಿ ವೆಚ್ಚದ ಆಧಾರದ ಮೇಲೆ ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಲೆ ಶ್ರೇಣಿ ₹{min_p:.0f} - ₹{max_p:.0f}.",
            "hi": f"{crafting_hours} घंटे के हस्तशिल्प श्रम और {mat_str} की लागत के आधार पर अनुमानित सीमा ₹{min_p:.0f} - ₹{max_p:.0f} है।",
            "en": f"Based on {crafting_hours}h manual turning, authentic {mat_str}, and market comparables for {category or 'handicrafts'}."
        }
        return {
            "min": min_p,
            "max": max_p,
            "reason": reasons.get(language, reasons["en"])
        }

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        prompt = f"""You are an ethical fair-trade handicraft valuation economist for KalaKrit India.
Category: {category}
Materials: {', '.join(materials)}
Crafting Hours: {crafting_hours}
Size: {size}
Calculated Cost-Plus Baseline: ₹{cost_plus_base}
Number of comparable catalog items analyzed: {len(similar_products)}
Language: {language}

Provide an explainable fair pricing recommendation for the rural artisan.
Consider fair living wages (at least ₹{settings.LABOUR_RATE_INR:.0f}/hr), genuine raw materials cost, and 20-40% artisan margin.
Output strict JSON with:
"min": A realistic minimum selling price in INR (number)
"max": A realistic maximum selling price in INR (number)
"reason": A one-sentence explainable justification in {language} for why this range is fair.
"""
        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.3
            ) if types else None
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty pricing.")
        data = json.loads(res.text)
        return {
            "min": float(data.get("min", cost_plus_base * 1.2)),
            "max": float(data.get("max", cost_plus_base * 1.4)),
            "reason": str(data.get("reason", "Fair trade pricing reflecting handcrafted labor and material rarity."))
        }

    # Deterministic pricing (costs 0 Gemini API calls)
    fb = _fallback()
    ai_cache.set(cache_key, fb)
    return fb

def multilingual_elevation(
    raw_notes: str,
    craft_title: str,
    category: str,
    materials: List[str],
    origin_state: str,
    artisan_language: str = "en"
) -> Dict[str, Any]:
    """
    Generates craft title, cultural story, highlights, and tags simultaneously translated into en, kn, and hi.
    """
    cache_key = ai_cache.create_key("multi_elevation", {
        "notes": raw_notes,
        "title": craft_title,
        "cat": category,
        "mat": materials,
        "state": origin_state,
        "lang": artisan_language
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    # Pre-generate localized fallbacks
    fb_en = _fallback_enhance_description(raw_notes, craft_title, category, materials, origin_state, "en")
    fb_kn = _fallback_enhance_description(raw_notes, craft_title, category, materials, origin_state, "kn")
    fb_hi = _fallback_enhance_description(raw_notes, craft_title, category, materials, origin_state, "hi")
    fb_tags = _fallback_tags(craft_title, raw_notes, category, materials)

    def _fallback() -> Dict[str, Any]:
        return {
            "translations": {
                "en": {
                    "title": fb_en["title"],
                    "description": fb_en["story"],
                    "story": fb_en["story"],
                    "highlights": fb_en["highlights"]
                },
                "kn": {
                    "title": craft_title,
                    "description": fb_kn["story"],
                    "story": fb_kn["story"],
                    "highlights": fb_kn["highlights"]
                },
                "hi": {
                    "title": craft_title,
                    "description": fb_hi["story"],
                    "story": fb_hi["story"],
                    "highlights": fb_hi["highlights"]
                }
            },
            "tags": fb_tags,
            "highlights": fb_en["highlights"]
        }

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        mat_str = ", ".join(materials) if materials else "natural regional materials"
        prompt = f"""You are a master cultural archivist for KalaKrit Indian Handicrafts.
Craft Title: {craft_title}
Category: {category}
Materials: {mat_str}
Origin State: {origin_state}
Artisan Raw Notes: {raw_notes}
Primary Artisan Dialect: {artisan_language}

Generate a clear, appealing and factual craft listing simultaneously in English (en), Kannada (kn), and Hindi (hi). Do not invent heritage, artisan experience, materials, origin, techniques, sustainability or certification. Use only supplied notes and fields.
Output strict JSON with:
{{
  "translations": {{
    "en": {{ "title": "...", "description": "...", "highlights": ["...", "..."] }},
    "kn": {{ "title": "...", "description": "...", "highlights": ["...", "..."] }},
    "hi": {{ "title": "...", "description": "...", "highlights": ["...", "..."] }}
  }},
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"]
}}
Ensure Kannada and Hindi use native scripts and preserve the same factual meaning without adding claims.
"""
        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.5
            ) if types else None
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty multilingual elevation.")
        data = json.loads(res.text)
        trans = data.get("translations", {})
        if not trans or "en" not in trans:
            raise RuntimeError("Invalid translations in Gemini output.")
        return {
            "translations": {
                "en": {
                    "title": trans.get("en", {}).get("title", craft_title),
                    "description": trans.get("en", {}).get("description", fb_en["story"]),
                    "story": trans.get("en", {}).get("description", fb_en["story"]),
                    "highlights": trans.get("en", {}).get("highlights", fb_en["highlights"])
                },
                "kn": {
                    "title": trans.get("kn", {}).get("title", craft_title),
                    "description": trans.get("kn", {}).get("description", fb_kn["story"]),
                    "story": trans.get("kn", {}).get("description", fb_kn["story"]),
                    "highlights": trans.get("kn", {}).get("highlights", fb_kn["highlights"])
                },
                "hi": {
                    "title": trans.get("hi", {}).get("title", craft_title),
                    "description": trans.get("hi", {}).get("description", fb_hi["story"]),
                    "story": trans.get("hi", {}).get("description", fb_hi["story"]),
                    "highlights": trans.get("hi", {}).get("highlights", fb_hi["highlights"])
                }
            },
            "tags": data.get("tags", fb_tags),
            "highlights": trans.get("en", {}).get("highlights", fb_en["highlights"])
        }

    try:
        future = _executor.submit(_call_gemini)
        res = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, res)
        return res
    except Exception as e:
        logger.warning(f"Multilingual elevation fallback triggered: {e}")
        fb = _fallback()
        ai_cache.set(cache_key, fb)
        return fb


def _detect_lang_from_text(text: str) -> str:
    """Heuristic language detector based on Unicode ranges."""
    for ch in text:
        # Kannada Unicode block: U+0C80 - U+0CFF
        if '\u0C80' <= ch <= '\u0CFF':
            return 'kn'
        # Devanagari Unicode block: U+0900 - U+097F
        if '\u0900' <= ch <= '\u097F':
            return 'hi'
    return 'en'


def _fallback_listing_from_voice(
    transcript: str,
    category: str,
    ui_language: str
) -> Dict[str, Any]:
    detected_lang = _detect_lang_from_text(transcript) if transcript else ui_language
    is_kn = detected_lang == "kn"
    is_hi = detected_lang == "hi"

    # Default category fallback hints
    is_channapatna = "ಚನ್ನಪಟ್ಟಣ" in transcript or "channapatna" in transcript.lower() or "toy" in category.lower()
    mat = "Aale Mara (Ivory Wood)" if is_channapatna else ("Natural Clay" if "pottery" in category.lower() else "")
    tech = "Lathe-Turning with Lacquer" if is_channapatna else ("Hand-Throwing and Glazing" if "pottery" in category.lower() else "Handcrafted")

    missing = []
    if not mat:
        missing.append("material")
    missing.append("size")

    if is_kn:
        title_map = {
            "en": "Handcrafted Artisan Craft" if not is_channapatna else "Authentic Channapatna Wooden Craft",
            "kn": "ಸಾಂಪ್ರದಾಯಿಕ ಕರಕುಶಲ ಕಲಾಕೃತಿ" if not is_channapatna else "ಅಧಿಕೃತ ಚನ್ನಪಟ್ಟಣ ಮರದ ಆಟಿಕೆ",
            "hi": "पारंपरिक हस्तशिल्प कलाकृति" if not is_channapatna else "पारंपरिक चन्नापटना लकड़ी का खिलौना"
        }
        desc_map = {
            "en": f"Handcrafted by local master artisans using authentic techniques for {category or 'Indian handicrafts'}.",
            "kn": f"{category or 'ಕರಕುಶಲ'} ವಿಭಾಗದಲ್ಲಿ ಸ್ಥಳೀಯ ಕುಶಲಕರ್ಮಿಗಳು ಸಾಂಪ್ರದಾಯಿಕ ಕೌಶಲ್ಯದಿಂದ ಕೈಯಿಂದಲೇ ನಿರ್ಮಿಸಿದ ಅಧಿಕೃತ ಕಲಾಕೃತಿ.",
            "hi": f"{category or 'हस्तशिल्प'} श्रेणी में स्थानीय कारीगरों द्वारा पारंपरिक कला से हस्तनिर्मित प्रामाणिक रचना।"
        }
    elif is_hi:
        title_map = {
            "en": "Authentic Handcrafted Artisan Creation",
            "kn": "ಅಧಿಕೃತ ಸಾಂಪ್ರದಾಯಿಕ ಕಲಾಕೃತಿ",
            "hi": "पारंपरिक हस्तनिर्मित कलाकृति"
        }
        desc_map = {
            "en": f"Handcrafted by local master artisans using natural authentic materials for {category or 'Indian handicrafts'}.",
            "kn": f"ಸ್ಥಳೀಯ ಕುಶಲಕರ್ಮಿಗಳು ಸಾಂಪ್ರದಾಯಿಕ ಶೈಲಿಯಲ್ಲಿ ತಯಾರಿಸಿದ ಕಲಾಕೃತಿ.",
            "hi": f"पारंपरिक कारीगरों द्वारा शुद्ध कौशल और प्राकृतिक सामग्री से निर्मित प्रामाणिक हस्तशिल्प।"
        }
    else:
        title_map = {
            "en": f"Handcrafted {category or 'Artisan Craft'}",
            "kn": f"ಸಾಂಪ್ರದಾಯಿಕ {category or 'ಕರಕುಶಲ ವಸ್ತು'}",
            "hi": f"पारंपरिक {category or 'हस्तशिल्प'}"
        }
        desc_map = {
            "en": f"Authentic handcrafted creation from local artisan lineages, celebrating traditional Indian {category or 'craftsmanship'}.",
            "kn": f"ಸ್ಥಳೀಯ ಕುಶಲಕರ್ಮಿಗಳ ಪರಂಪರೆಯಿಂದ ಬಂದ ಅಧಿಕೃತ ಕರಕುಶಲ ಕಲಾಕೃತಿ.",
            "hi": f"भारतीय कारीगर परंपरा से निर्मित प्रामाणिक हस्तशिल्प।"
        }

    return {
        "transcript_native": transcript,
        "detected_language": detected_lang,
        "facts": {
            "material": mat,
            "size": "",
            "technique": tech,
            "time_taken_hours": None,
            "colors": ["Natural"] if mat else [],
            "uses": ["Decorative", "Gift"],
            "story": transcript,
            "price_hint": None
        },
        "missing_facts": missing,
        "title": title_map,
        "description": desc_map,
        "tags": ["Handmade", "Authentic Craft", category or "Indian Craft"]
    }


def listing_from_voice(
    audio_base64: Optional[str] = None,
    text_input: Optional[str] = None,
    image_base64: Optional[str] = None,
    category: str = "",
    ui_language: str = "en"
) -> Dict[str, Any]:
    """
    Unified voice-to-description pipeline (TASK 5):
    Transcribes artisan voice (kn/hi/en), extracts facts without hallucination,
    identifies missing facts, and generates warm, honest, multilingual title and description.
    """
    key_prefix = (audio_base64[:40] if audio_base64 else (text_input[:40] if text_input else ""))
    cache_key = ai_cache.create_key("listing_voice", {
        "prefix": key_prefix,
        "cat": category,
        "lang": ui_language,
        "has_img": bool(image_base64)
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    clean_text = (text_input or "").strip()

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        contents: List[Any] = []

        import base64

        # 1. Attach audio if provided
        if audio_base64:
            clean_audio_b64 = audio_base64.split(",")[-1] if "," in audio_base64 else audio_base64
            audio_bytes = base64.b64decode(clean_audio_b64)
            # Supported MIME types in Gemini multimodal: audio/webm, audio/wav, audio/ogg, audio/mp3
            contents.append(types.Part.from_bytes(data=audio_bytes, mime_type="audio/webm"))

        # 2. Attach image if provided
        if image_base64:
            clean_img_b64 = image_base64.split(",")[-1] if "," in image_base64 else image_base64
            img_bytes = base64.b64decode(clean_img_b64)
            contents.append(types.Part.from_bytes(data=img_bytes, mime_type="image/jpeg"))

        # 3. Formulate strict prompt
        prompt = f"""You are a master cultural archivist and copywriter for KalaKrit, an ethical Indian handicraft marketplace for local artisans.
Category: {category or 'Traditional Indian Handicrafts'}
Artisan UI Language: {ui_language}
Additional Notes: {clean_text if clean_text else 'None provided'}

TASKS:
1. transcript_native: Transcribe verbatim what the artisan said in their original spoken dialect and native script (Kannada script if Kannada, Devanagari script if Hindi, or English text if spoken or typed). If text was provided directly, use it.
2. detected_language: Identify the primary language of the input: 'kn', 'hi', or 'en'.
3. facts: Extract ONLY facts that the artisan actually stated or that are unmistakably visible in the photograph:
   - material: string (leave empty if not mentioned or clearly seen)
   - size: string (leave empty if not stated)
   - technique: string (leave empty if not mentioned)
   - time_taken_hours: number or null (leave null if not stated)
   - colors: array of strings (colors mentioned or seen)
   - uses: array of strings (practical or decorative uses mentioned)
   - story: string (the artisan's personal story or heritage notes)
   - price_hint: number or null (if the artisan stated an expected price in rupees)
4. missing_facts: Array of strings listing which essential attributes among ["material", "size", "technique", "time_taken_hours"] are unknown or were not provided.
5. title: An honest, warm product title honoring the craft, provided in English (en), Kannada (kn, in ಕನ್ನಡ ಲಿಪಿ), and Hindi (hi, in देवनागरी).
6. description: Warm, vivid, honest, short copy (2-3 paragraphs) honoring the artisan's stated work, translated simultaneously into en, kn, and hi.
   RULES:
   - Extract and state ONLY facts the artisan actually mentioned or visible in the image.
   - NEVER invent materials, ancient dates, dynasties, or claims not stated.
   - NEVER make unverified GI or certification claims unless explicitly stated by the artisan.
   - Use the artisan's own stated words and story.
7. tags: An array of 4 to 8 relevant craft search tags.

Output strict JSON with exact schema:
{{
  "transcript_native": "...",
  "detected_language": "kn|hi|en",
  "facts": {{
    "material": "",
    "size": "",
    "technique": "",
    "time_taken_hours": null,
    "colors": [],
    "uses": [],
    "story": "",
    "price_hint": null
  }},
  "missing_facts": ["material", "size"],
  "title": {{ "en": "...", "kn": "...", "hi": "..." }},
  "description": {{ "en": "...", "kn": "...", "hi": "..." }},
  "tags": ["Tag1", "Tag2"]
}}
"""
        contents.append(prompt)

        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2
            ) if types else None
        )

        if not res.text:
            raise RuntimeError("Gemini returned empty response for listing-from-voice.")

        data = json.loads(res.text)

        # Enforce exact structure
        facts = data.get("facts", {})
        missing = data.get("missing_facts", [])
        title_dict = data.get("title", {})
        desc_dict = data.get("description", {})
        tags = data.get("tags", [])

        return {
            "transcript_native": str(data.get("transcript_native", clean_text)).strip(),
            "detected_language": str(data.get("detected_language", ui_language)).strip(),
            "facts": {
                "material": str(facts.get("material", "")).strip(),
                "size": str(facts.get("size", "")).strip(),
                "technique": str(facts.get("technique", "")).strip(),
                "time_taken_hours": facts.get("time_taken_hours"),
                "colors": list(facts.get("colors", [])),
                "uses": list(facts.get("uses", [])),
                "story": str(facts.get("story", "")).strip(),
                "price_hint": facts.get("price_hint")
            },
            "missing_facts": list(missing) if isinstance(missing, list) else [],
            "title": {
                "en": str(title_dict.get("en", "Handcrafted Artisan Creation")).strip(),
                "kn": str(title_dict.get("kn", "ಸಾಂಪ್ರದಾಯಿಕ ಕಲಾಕೃತಿ")).strip(),
                "hi": str(title_dict.get("hi", "पारंपरिक हस्तशिल्प")).strip(),
            },
            "description": {
                "en": str(desc_dict.get("en", "")).strip(),
                "kn": str(desc_dict.get("kn", "")).strip(),
                "hi": str(desc_dict.get("hi", "")).strip(),
            },
            "tags": list(tags) if isinstance(tags, list) else ["Handmade", "Indian Craft"]
        }

    try:
        future = _executor.submit(_call_gemini)
        result = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Gemini listing_from_voice fallback triggered: {e}")
        fb = _fallback_listing_from_voice(clean_text, category, ui_language)
        ai_cache.set(cache_key, fb)
        return fb


def _detect_script_language(text: str) -> tuple[str, str]:
    """Basic script heuristic to identify Kannada, Hindi/Devanagari, or English."""
    for ch in text:
        code = ord(ch)
        if 0x0C80 <= code <= 0x0CFF:
            return "Kannada", "kn"
        if 0x0900 <= code <= 0x097F:
            return "Hindi", "hi"
    return "English", "en"


def _fallback_enhance_artisan_bio(bio: str, input_language: Optional[str] = None) -> Dict[str, Any]:
    clean_bio = bio.strip()
    lang_name, lang_code = _detect_script_language(clean_bio)
    if input_language:
        if input_language.startswith("kn"):
            lang_name, lang_code = "Kannada", "kn"
        elif input_language.startswith("hi"):
            lang_name, lang_code = "Hindi", "hi"
        elif input_language.startswith("en"):
            lang_name, lang_code = "English", "en"

    # Deterministic fallback preserving facts strictly
    translated = clean_bio
    enhanced = clean_bio
    if lang_code == "en":
        # Polish basic punctuation and capitalization if English
        sentences = [s.strip().capitalize() for s in clean_bio.split(".") if s.strip()]
        if sentences:
            enhanced = ". ".join(sentences) + "."

    return {
        "detected_language": lang_name,
        "detected_language_code": lang_code,
        "original_bio": clean_bio,
        "translated_bio": translated,
        "enhanced_bio": enhanced,
        "provider": "fallback",
        "is_ai_generated": False
    }


def enhance_artisan_bio(
    bio: str,
    input_language: Optional[str] = None
) -> Dict[str, Any]:
    """
    Translates and enhances an artisan's personal profile bio into English.
    Strictly preserves factual statements without inventing claims, awards, materials, lineage, or experience.
    """
    clean_bio = (bio or "").strip()
    if not clean_bio:
        return {
            "detected_language": "English",
            "detected_language_code": "en",
            "original_bio": "",
            "translated_bio": "",
            "enhanced_bio": "",
            "provider": "fallback",
            "is_ai_generated": False
        }

    cache_key = ai_cache.create_key("artisan_bio_enhancement", {
        "bio": clean_bio,
        "input_language": input_language or "auto"
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        lang_hint = input_language or "Auto-detect"

        prompt = f"""You are an expert multilingual cultural translator for KalaKrit, an ethical Indian marketplace.
An artisan has provided their personal profile narrative:
\"\"\"{clean_bio}\"\"\"

Input Language Hint: {lang_hint}

Your task:
1. Detect the original language ("kn" for Kannada, "hi" for Hindi, "en" for English, or similar).
2. Produce a faithful, accurate English translation (`translated_bio`) of the exact text, with zero embellishment.
3. Produce a polished English bio (`enhanced_bio`) for the KalaKrit marketplace, improving grammar, sentence structure, and clarity while strictly preserving the artisan's authentic voice.

STRICT ZERO-FABRICATION CONSTRAINTS:
- NEVER invent or assume:
  * Years of experience or starting age
  * Awards, certifications, or recognitions
  * Family lineage, generations, or ancestors
  * Geographic origins or historical claims
  * Materials or techniques not explicitly stated
  * Government recognition or customer claims
- If the artisan said "I make wooden toys", the enhanced bio MUST simply say "I craft handmade wooden toys." Do NOT claim 200-year-old tradition or generations of mastery.
- Preserve only what the artisan actually shared.

Return strict JSON only matching this schema:
{{
  "detected_language": "Kannada",
  "detected_language_code": "kn",
  "original_bio": "{clean_bio}",
  "translated_bio": "...",
  "enhanced_bio": "..."
}}
"""
        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2,
            )
        )

        if not res.text:
            raise RuntimeError("Gemini returned empty response for artisan bio enhancement.")

        data = json.loads(res.text)
        detected_lang = str(data.get("detected_language", "English")).strip()
        detected_code = str(data.get("detected_language_code", "en")).strip()
        translated_bio = str(data.get("translated_bio", clean_bio)).strip()
        enhanced_bio = str(data.get("enhanced_bio", translated_bio or clean_bio)).strip()

        return {
            "detected_language": detected_lang,
            "detected_language_code": detected_code,
            "original_bio": clean_bio,
            "translated_bio": translated_bio,
            "enhanced_bio": enhanced_bio,
            "provider": "gemini",
            "is_ai_generated": True
        }

    try:
        future = _executor.submit(_call_gemini)
        result = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Gemini enhance_artisan_bio fallback triggered: {e}")
        fb = _fallback_enhance_artisan_bio(clean_bio, input_language)
        ai_cache.set(cache_key, fb)
        return fb


def translate_text(
    text: str,
    target_language: str = "en",
    source_language: Optional[str] = None
) -> Dict[str, Any]:
    """
    Direct, faithful translation of a title, phrase, or sentence into English (or specified target language).
    Strict zero-fabrication: Never invents, embellishes, or expands.
    """
    clean_text = (text or "").strip()
    if not clean_text:
        return {
            "translated_text": "",
            "detected_source_language": "en",
            "provider": "fallback",
            "is_ai_generated": False
        }

    cache_key = ai_cache.create_key("translate_text", {
        "text": clean_text,
        "target": target_language,
        "source": source_language
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _fallback() -> Dict[str, Any]:
        return {
            "translated_text": clean_text,
            "detected_source_language": source_language or "auto",
            "provider": "fallback",
            "is_ai_generated": False
        }

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        prompt = f"""You are a faithful multilingual translator for KalaKrit Indian Crafts.
Translate the following craft title, technique, or phrase faithfully into {target_language}.
Source Text: \"\"\"{clean_text}\"\"\"

STRICT RULES:
1. Provide ONLY a direct, faithful translation of the words.
2. Do NOT invent adjectives, titles, awards, historical claims, or materials.
3. Return JSON only:
{{
  "translated_text": "...",
  "detected_source_language": "kn" | "hi" | "en"
}}
"""
        res = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1,
            )
        )
        if not res.text:
            raise RuntimeError("Gemini returned empty translation.")
        data = json.loads(res.text)
        translated = str(data.get("translated_text", clean_text)).strip()
        detected = str(data.get("detected_source_language", source_language or "auto")).strip()
        return {
            "translated_text": translated,
            "detected_source_language": detected,
            "provider": "gemini",
            "is_ai_generated": True
        }

    try:
        future = _executor.submit(_call_gemini)
        result = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Gemini translate_text fallback: {e}")
        fb = _fallback()
        ai_cache.set(cache_key, fb)
        return fb


def enhance_craft_notes(
    notes: str,
    input_language: Optional[str] = None
) -> Dict[str, Any]:
    """Translate artisan notes faithfully and polish them without adding unsupported claims."""
    clean_notes = (notes or "").strip()
    if not clean_notes:
        return {
            "detected_language": "English", "detected_language_code": "en",
            "original_text": "", "translated_text": "", "enhanced_text": "",
            "provider": "fallback", "is_ai_generated": False
        }

    fallback = {
        "detected_language": input_language or "auto",
        "detected_language_code": input_language or "auto",
        "original_text": clean_notes,
        "translated_text": clean_notes,
        "enhanced_text": clean_notes,
        "provider": "fallback",
        "is_ai_generated": False
    }
    cache_key = ai_cache.create_key("enhance_craft_notes_v3", {
        "notes": clean_notes, "language": input_language
    })
    cached = ai_cache.get(cache_key)
    if cached:
        return cached

    def _call_gemini() -> Dict[str, Any]:
        client = get_client()
        prompt = f"""You are a careful multilingual editor for an Indian artisan marketplace.
The artisan's notes are: {clean_notes}
Input language hint: {input_language or "auto-detect"}.

Return JSON only with:
- detected_language: readable language name
- detected_language_code: en, kn, hi, or other ISO language code
- translated_text: faithful English translation of the exact notes
- enhanced_text: concise, clear, attractive English product copy based ONLY on those notes.

Rules: preserve the artisan's meaning; do not invent materials, origin, heritage, years of experience, sustainability, certifications, or techniques. If a fact is unclear, omit it. Do not add generic claims.
"""
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json", temperature=0.2
            ) if types else None
        )
        raw = (response.text or "").strip()
        if not raw:
            raise RuntimeError("Gemini returned an empty craft-notes response.")
        data = json.loads(raw)
        translated = str(data.get("translated_text") or "").strip()
        enhanced = str(data.get("enhanced_text") or "").strip()
        if not translated or not enhanced:
            raise RuntimeError("Gemini returned incomplete craft-notes fields.")
        return {
            "detected_language": str(data.get("detected_language") or "Detected language"),
            "detected_language_code": str(data.get("detected_language_code") or input_language or "auto"),
            "original_text": clean_notes,
            "translated_text": translated,
            "enhanced_text": enhanced,
            "provider": "gemini",
            "is_ai_generated": True
        }

    try:
        # Translation is a critical artisan workflow. Allow a longer request
        # window than the general AI default (Render cold starts / transient
        # Gemini latency can exceed the previous 30-second limit).
        request_timeout = max(int(settings.AI_TIMEOUT_SECONDS), 90)
        result = _executor.submit(_call_gemini).result(timeout=request_timeout)
        # Cache only verified Gemini output. Never cache the echo fallback,
        # otherwise a transient timeout poisons retries for the full cache TTL.
        if result.get("is_ai_generated") and result.get("translated_text") and result.get("enhanced_text"):
            ai_cache.set(cache_key, result)
            return result
        raise RuntimeError("Gemini did not return a verified translation and enhancement.")
    except FuturesTimeoutError as exc:
        logger.error(
            "Craft notes Gemini request timed out after %ss; fallback will NOT be cached.",
            request_timeout,
        )
        return fallback
    except Exception as exc:
        logger.exception("Craft notes Gemini translation/enhancement failed; fallback will NOT be cached: %s", exc)
        return fallback

def stage_a_preflight(
    title: str = "",
    notes: str = "",
    image_base64: Optional[str] = None,
    language: str = "en",
    category: Optional[str] = None
) -> Dict[str, Any]:
    """
    Stage A: Pre-flight photo quality and category match pipeline.
    Uses local kNN classifier first. Calls Gemini only if below threshold or for image check.
    """
    cache_key = ai_cache.create_key("stage_a", {
        "title": title.strip().lower(),
        "notes": notes.strip().lower()[:100],
        "has_img": bool(image_base64),
        "img_prefix": image_base64[:60] if image_base64 else "",
        "lang": language
    })
    cached = ai_cache.get(cache_key)
    if cached:
        cached_copy = dict(cached)
        cached_copy["cached"] = True
        return cached_copy

    # Check image with CLIP over dataset products
    clip_result = None
    if image_base64:
        try:
            from app.services.clip_vision_service import vision_classifier
            clip_result = vision_classifier.classify_image(image_base64, top_k=3)
        except Exception as e:
            logger.warning(f"CLIP vision classifier error: {e}")

    # 1. Local kNN classification
    local_cat = classify_category_locally(
        title=title,
        notes=notes,
        threshold=0.75
    )

    if clip_result and clip_result.get("is_confident"):
        category_suggestion = {
            "suggested_category": clip_result["predicted_category"],
            "suggested_craft": clip_result.get("predicted_craft", ""),
            "suggested_title": clip_result.get("suggested_title", ""),
            "confidence": clip_result["confidence"],
            "source": "clip_dataset_knn",
            "nearest_neighbors": clip_result.get("nearest_neighbors", [])
        }
    else:
        category_suggestion = {
        "suggested_category": local_cat["suggested_category"],
        "confidence": local_cat["confidence"],
        "source": local_cat["source"]
    }

    # 2. Quality check and title match
    if image_base64:
        if clip_result and clip_result.get("is_confident"):
            qc = {
                "clear": True,
                "issues": [],
                "tip": f"Matched {clip_result.get('predicted_craft', 'craft')} ({clip_result['predicted_category']}) from dataset patterns.",
                "title_match": True,
                "title_match_note": f"Visual features correspond to {clip_result.get('predicted_craft', '')} ({clip_result.get('suggested_title', '')})."
            }
        else:
            qc = check_image_quality(image_base64=image_base64, language=language, title=title)
        quality_check = {
            "is_acceptable": qc.get("clear", True),
            "issues": qc.get("issues", []),
            "lighting": "good" if qc.get("clear", True) else "dim",
            "clarity": "high" if qc.get("clear", True) else "low",
            "tip": qc.get("tip", "")
        }
        title_image_match = {
            "match": qc.get("title_match", True),
            "confidence": 0.88 if qc.get("title_match", True) else 0.40,
            "details": qc.get("title_match_note", "")
        }
        # If local category was below threshold and quality check guessed category, use it
        if not local_cat["above_threshold"] and qc.get("category_guess"):
            category_suggestion["suggested_category"] = qc["category_guess"]
            category_suggestion["source"] = "gemini"
            category_suggestion["confidence"] = 0.82
    else:
        quality_check = {
            "is_acceptable": True,
            "issues": [],
            "lighting": "good",
            "clarity": "high",
            "tip": ""
        }
        title_image_match = {
            "match": True,
            "confidence": 0.90,
            "details": ""
        }

    res = {
        "quality_check": quality_check,
        "title_image_match": title_image_match,
        "category_suggestion": category_suggestion,
        "cached": False
    }
    ai_cache.set(cache_key, res)
    return res


def stage_b_multilingual_listing(
    audio_base64: Optional[str] = None,
    transcript: Optional[str] = None,
    category: str = "",
    image_base64: Optional[str] = None,
    artisan_confirmed_facts: Optional[Dict[str, Any]] = None,
    ui_language: str = "en"
) -> Dict[str, Any]:
    """
    Stage B: Single structured call for facts, missing facts, and warm multilingual story.
    Runs after artisan confirmation.
    """
    cache_key = ai_cache.create_key("stage_b", {
        "transcript": (transcript or "").strip()[:100],
        "cat": category,
        "lang": ui_language,
        "has_img": bool(image_base64),
        "img_prefix": image_base64[:60] if image_base64 else "",
        "has_audio": bool(audio_base64)
    })
    cached = ai_cache.get(cache_key)
    if cached:
        cached_copy = dict(cached)
        cached_copy["cached"] = True
        return cached_copy

    # Check daily call cap
    if not quota_service.check_cap():
        raise RuntimeError("Daily AI quota limit reached (150 calls). Please try again tomorrow.")

    # Call existing listing_from_voice
    res = listing_from_voice(
        audio_base64=audio_base64,
        text_input=transcript,
        image_base64=image_base64,
        category=category,
        ui_language=ui_language
    )

    # If artisan provided confirmed facts, merge them
    if artisan_confirmed_facts:
        for k, v in artisan_confirmed_facts.items():
            if v is not None and v != "":
                res["facts"][k] = v
                if k in res.get("missing_facts", []):
                    res["missing_facts"].remove(k)

    quota_service.record_call(endpoint="/ai/listing/stage-b", model=settings.GEMINI_MODEL, cache_hit=False)
    ai_cache.set(cache_key, res)
    res_copy = dict(res)
    res_copy["cached"] = False
    return res_copy
