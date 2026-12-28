import re
import json
import logging
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeoutError
from app.config import settings
from app.services import gemini_service
from app.services.cache_service import ai_cache

logger = logging.getLogger(__name__)

try:
    from google.genai import types
except ImportError:
    types = None

_executor = ThreadPoolExecutor(max_workers=4)

# Available marketplace category slugs and names
MARKETPLACE_CATEGORIES = {
    "toys-games": ["Toys & Games", "Channapatna Wooden Toys", "toys", "games", "dolls", "rattles"],
    "jewellery-accessories": ["Jewellery & Accessories", "jewellery", "jewelry", "ornaments", "necklaces", "earrings", "bangles"],
    "kitchen-dining": ["Kitchen & Dining", "kitchenware", "dining", "bowls", "spice box", "cookware", "plates"],
    "home-decor": ["Home Decor", "decor", "vase", "diya", "wall hanging", "coasters", "lamps"],
    "textiles-embroidery": ["Textiles & Embroidery", "Kashmir Pashmina Shawls", "sarees", "shawls", "stoles", "fabrics", "cushion cover"],
    "pottery-ceramics": ["Pottery & Ceramics", "Jaipur Blue Pottery", "Terracotta & Clay Art", "pottery", "ceramics", "clay items"],
    "paintings-art": ["Paintings & Art", "Madhubani Folk Paintings", "paintings", "folk art", "wall art", "pattachitra"],
    "woodcraft": ["Woodcraft", "wooden items", "carvings", "wooden boxes"],
    "sculptures-figurines": ["Sculptures & Figurines", "Bidriware Metalcraft", "figurines", "statues", "metal craft", "sculptures"],
    "bags-accessories": ["Bags & Accessories", "bags", "totes", "pouches", "jute bags"]
}

class ExtractedIntent(BaseModel):
    purpose: Optional[str] = None  # 'gift', 'personal_use', 'home_decor', 'kitchen_dining'
    recipient: Optional[str] = None  # 'children', 'mother', 'father', 'women', 'men'
    target_categories: Optional[List[str]] = None  # category slugs e.g. ['toys-games']
    excluded_categories: Optional[List[str]] = None  # category slugs to strictly eliminate
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    currency: str = "INR"
    age: Optional[float] = None
    age_group: Optional[str] = None  # 'infant', 'toddler', 'child', 'teen', 'adult'
    material: Optional[str] = None
    style_preferences: Optional[str] = None
    explicit_requirements: List[str] = Field(default_factory=list)
    query_language: str = "en"
    cleaned_semantic_query: str = ""

def extract_intent_rules(query: str) -> ExtractedIntent:
    """
    Fast rule-based regex and keyword intent extraction.
    Acts as instant zero-latency analyzer and safe fallback for Gemini.
    """
    q_lower = query.lower().strip()
    intent = ExtractedIntent(
        cleaned_semantic_query=query.strip(),
        currency="INR"
    )

    # 1. Detect language (heuristic)
    has_kannada = bool(re.search(r'[\u0C80-\u0CFF]', query))
    has_hindi = bool(re.search(r'[\u0900-\u097F]', query))
    if has_kannada:
        intent.query_language = "kn"
    elif has_hindi:
        intent.query_language = "hi"
    else:
        intent.query_language = "en"

    # 2. Extract Budget (Max and Min)
    # Under / Below / Less than patterns
    # English: under 1000, under ₹1000, below Rs 1500, under 1,000, max 1000
    under_en = re.search(r'(?:under|below|less than|max|within)\s*(?:rs\.?|inr|₹)?\s*([0-9,]+)', q_lower)
    if under_en:
        val = float(under_en.group(1).replace(',', ''))
        intent.budget_max = val

    # Kannada: 1000 ಒಳಗೆ, 1000 ರೂಪಾಯಿ ಒಳಗೆ, 1000 ರೂಪಾಯಿಗಿಂತ ಕಡಿಮೆ
    under_kn = re.search(r'([0-9,]+)\s*(?:ರೂ\.?|ರೂಪಾಯಿ)?\s*(?:ಕ್ಕಿಂತ ಕಡಿಮೆ|ಕ್ಕಿಂತ ಒಳಗಿನ|ಒಳಗೆ)', query)
    if under_kn:
        val = float(under_kn.group(1).replace(',', ''))
        intent.budget_max = val

    # Hindi: 1000 से कम, 1000 रुपये तक, 1000 के अंदर
    under_hi = re.search(r'([0-9,]+)\s*(?:रुपये|रुपए|₹)?\s*(?:से कम|तक|के अंदर|से नीचे)', query)
    if under_hi:
        val = float(under_hi.group(1).replace(',', ''))
        intent.budget_max = val

    # Range: between 500 and 1500
    range_en = re.search(r'between\s*(?:rs\.?|inr|₹)?\s*([0-9,]+)\s*(?:and|to|-)\s*(?:rs\.?|inr|₹)?\s*([0-9,]+)', q_lower)
    if range_en:
        intent.budget_min = float(range_en.group(1).replace(',', ''))
        intent.budget_max = float(range_en.group(2).replace(',', ''))

    # Range Hindi: 500 से 1500
    range_hi = re.search(r'([0-9,]+)\s*(?:से|to|-)\s*([0-9,]+)\s*(?:रुपये|रुपए)', query)
    if range_hi:
        intent.budget_min = float(range_hi.group(1).replace(',', ''))
        intent.budget_max = float(range_hi.group(2).replace(',', ''))

    # 3. Extract Age
    age_match = re.search(r'(\d+)\s*(?:-| )?(?:year|yr)s?[- ]*old', q_lower)
    if not age_match:
        age_match = re.search(r'(?:age|aged)\s*(\d+)', q_lower)
    if not age_match:
        age_match = re.search(r'(\d+)\s*ವರ್ಷದ', query)
    if not age_match:
        age_match = re.search(r'(\d+)\s*साल', query)

    if age_match:
        age_val = float(age_match.group(1))
        intent.age = age_val
        if age_val < 2:
            intent.age_group = "infant"
        elif age_val < 4:
            intent.age_group = "toddler"
        elif age_val < 13:
            intent.age_group = "child"
        else:
            intent.age_group = "adult"

    # 4. Extract Recipient & Age Bracket
    if any(k in q_lower for k in ["baby", "infant", "newborn"]) or \
       any(k in query for k in ["ಶಿಶು", "ಚಿಕ್ಕ ಮಗು", "शिशु", "नवजात"]):
        intent.recipient = "children"
        intent.age_group = "infant"
    elif any(k in q_lower for k in ["toddler"]) or any(k in query for k in ["ಚಿಕ್ಕ ಮಕ್ಕಳು"]):
        intent.recipient = "children"
        intent.age_group = "toddler"
    elif any(k in q_lower for k in ["children", "child", "kid", "kids", "boy", "girl", "son", "daughter"]) or \
         any(k in query for k in ["ಮಕ್ಕಳಿಗೆ", "ಮಕ್ಕಳ", "ಮಗುವಿಗೆ", "ಹುಡುಗ", "ಹುಡುಗಿ", "बच्चे", "बच्चों", "बच्चा", "बालक"]):
        intent.recipient = "children"
        if not intent.age_group:
            intent.age_group = "child"

    if any(k in q_lower for k in ["mother", "mom", "mommy", "amma"]) or \
       any(k in query for k in ["ಅಮ್ಮ", "ತಾಯಿ", "ಅಮ್ಮನಿಗೆ", "माँ", "माताजी", "मम्मी"]):
        intent.recipient = "mother"
        intent.age_group = "adult"

    if any(k in q_lower for k in ["father", "dad", "daddy", "appa"]) or \
       any(k in query for k in ["ಅಪ್ಪ", "ತಂದೆ", "ಅಪ್ಪನಿಗೆ", "पिताजी", "पापा"]):
        intent.recipient = "father"
        intent.age_group = "adult"

    if any(k in q_lower for k in ["women", "woman", "wife", "sister", "girlfriend"]) or \
       any(k in query for k in ["ಮಹಿಳೆ", "ಮಹಿಳೆಯರಿಗೆ", "ಹೆಣ್ಣು", "महिला", "स्त्री"]):
        intent.recipient = "women"

    if any(k in q_lower for k in ["men", "man", "husband", "brother", "boyfriend"]) or \
       any(k in query for k in ["ಪುರುಷ", "ಪುರುಷರಿಗೆ", "ಗಂಡಸು", "पुरुष"]):
        intent.recipient = "men"

    # 5. Extract Purpose
    if any(k in q_lower for k in ["gift", "gifts", "gifting", "present", "birthday", "anniversary"]) or \
       any(k in query for k in ["ಉಡುಗೊರೆ", "ಕೊಡುಗೆ", "ಹುಟ್ಟುಹಬ್ಬ", "उपहार", "भेंट", "तोहफा", "जन्मदिन"]):
        intent.purpose = "gift"
    elif any(k in q_lower for k in ["home decor", "decoration", "living room", "wall decor", "home"]) or \
         any(k in query for k in ["ಮನೆ ಅಲಂಕಾರ", "ಅಲಂಕಾರ", "गृह सज्जा", "सजावट"]):
        intent.purpose = "home_decor"
    elif any(k in q_lower for k in ["kitchen", "cooking", "dining", "cookware"]) or \
         any(k in query for k in ["ಅಡುಗೆಮನೆ", "ಅಡುಗೆ", "रसोई", "रसोईघर"]):
        intent.purpose = "kitchen_dining"

    # 6. Category Target & Exclusion Disambiguation
    # Special Case: "jewellery to wear with sarees" -> Target is Jewellery, Exclude Sarees/Textiles!
    if any(k in q_lower for k in ["jewellery", "jewelry", "necklace", "earrings", "bangles", "pendant"]) or \
       any(k in query for k in ["ಆಭರಣ", "ಒಡವೆ", "ಗಹನೆ", "गहने", "आभूषण", "झुमके", "हार"]):
        intent.target_categories = ["jewellery-accessories"]
        # If sarees or dress was mentioned as pairing context
        if any(k in q_lower for k in ["saree", "sarees", "dress", "kurta", "outfit"]) or \
           any(k in query for k in ["ಸೀರೆ", "ಉಡುಗೆ", "साड़ी", "साड़ियां"]):
            intent.excluded_categories = ["textiles-embroidery"]

    elif any(k in q_lower for k in ["kitchen", "dining", "spice box", "cookware", "dinner bowl", "serving bowl", "cookie jar"]) or \
         any(k in query for k in ["ಅಡುಗೆಮನೆ", "ಅಡುಗೆ", "ರಸೋಯಿ", "रसोई", "रसोईघर"]):
        intent.target_categories = ["kitchen-dining"]
        # Strict exclusion of bags or clothing when specifically searching for kitchen items
        intent.excluded_categories = ["bags-accessories", "jewellery-accessories", "textiles-embroidery"]

    elif any(k in q_lower for k in ["toy", "toys", "game", "games", "rattle", "spinning top", "bullock cart"]) or \
         any(k in query for k in ["ಆಟಿಕೆ", "ಆಟಿಕೆಗಳು", "ಆಟ", "ಖಿಲೌನೆ", "खिलौने", "खिलौना"]):
        intent.target_categories = ["toys-games"]
        intent.excluded_categories = ["kitchen-dining", "bags-accessories", "jewellery-accessories"]

    elif any(k in q_lower for k in ["home decor", "wall decor", "coaster", "elephant family", "wall plaque"]) or \
         any(k in query for k in ["ಮನೆ ಅಲಂಕಾರ", "ಸಜಾವಟ", "सजावट", "गृह सज्जा"]):
        intent.target_categories = ["home-decor", "paintings-art", "sculptures-figurines", "pottery-ceramics"]
        # When specifically asking for home decor, exclude bags or wearable accessories
        intent.excluded_categories = ["bags-accessories", "toys-games"]

    # 7. Material Preferences
    for mat in ["wood", "wooden", "silk", "cotton", "clay", "terracotta", "brass", "metal", "ceramic", "pashmina", "wool"]:
        if mat in q_lower:
            intent.material = mat
            break

    return intent

def extract_intent_gemini(query: str, client: Any) -> Optional[ExtractedIntent]:
    """
    Extracts deep nuanced intent from user queries in English, Kannada, or Hindi
    using Gemini with a strict JSON response schema.
    """
    system_prompt = (
        "You are an intent extraction engine for KalaKrit, an AI marketplace for Indian handicrafts. "
        "Analyze the user query and extract explicit search intent attributes into JSON.\n\n"
        "Rules:\n"
        "1. Do not invent missing attributes. Use null when not mentioned or implied.\n"
        "2. Categories must use KalaKrit category slugs: 'toys-games', 'jewellery-accessories', 'kitchen-dining', "
        "'home-decor', 'textiles-embroidery', 'pottery-ceramics', 'paintings-art', 'woodcraft', "
        "'sculptures-figurines', 'bags-accessories'.\n"
        "3. CATEGORY EXCLUSION: If the user says 'jewellery to wear with sarees', target is ['jewellery-accessories'] "
        "and excluded is ['textiles-embroidery']. DO NOT return sarees for a jewellery search.\n"
        "4. If searching 'kitchen' items, exclude unrelated categories like 'bags-accessories'.\n"
        "5. If searching 'toys for a 5-year-old', note age=5 and age_group='child'. Exclude infant baby rattles.\n"
        "6. If budget is specified (e.g. 'under ₹1000', '1500 se kam', '1000 ರೂಪಾಯಿ ಒಳಗೆ'), set budget_max.\n"
        "7. Support queries in English, Kannada, and Hindi. Clean the semantic query so embeddings retrieve relevant craft items.\n\n"
        "Output ONLY a valid JSON object matching this schema:\n"
        "{\n"
        '  "purpose": "gift" | "personal_use" | "home_decor" | "kitchen_dining" | null,\n'
        '  "recipient": "children" | "mother" | "father" | "women" | "men" | null,\n'
        '  "target_categories": ["toys-games"] | null,\n'
        '  "excluded_categories": ["textiles-embroidery"] | null,\n'
        '  "budget_min": number | null,\n'
        '  "budget_max": number | null,\n'
        '  "currency": "INR",\n'
        '  "age": number | null,\n'
        '  "age_group": "infant" | "toddler" | "child" | "teen" | "adult" | null,\n'
        '  "material": string | null,\n'
        '  "style_preferences": string | null,\n'
        '  "query_language": "en" | "kn" | "hi",\n'
        '  "cleaned_semantic_query": string\n'
        "}"
    )

    try:
        config = None
        if types:
            config = types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                temperature=0.1
            )

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=f"Analyze this search query: \"{query}\"",
            config=config
        )

        if not response.text:
            return None

        data = json.loads(response.text.strip())
        return ExtractedIntent(**data)
    except Exception as e:
        logger.warning(f"Gemini intent extraction failed: {e}")
        return None

def extract_intent(query: str) -> ExtractedIntent:
    """
    Main intent extraction entry point.
    First checks cache, runs fast rule engine, and invokes Gemini for deep semantic understanding.
    Merges rule extraction with Gemini extraction so critical budget and category constraints are never dropped.
    """
    clean_q = query.strip()
    if not clean_q:
        return ExtractedIntent(cleaned_semantic_query="")

    cache_key = ai_cache.create_key("intent", clean_q)
    cached = ai_cache.get(cache_key)
    if cached:
        try:
            return ExtractedIntent(**cached)
        except Exception:
            pass

    # Step 1: Run fast rule extractor
    rule_intent = extract_intent_rules(clean_q)

    # Step 2: Call Gemini for deep multilingual comprehension
    gemini_result = None
    try:
        client = gemini_service.get_client()
        future = _executor.submit(extract_intent_gemini, clean_q, client)
        gemini_result = future.result(timeout=4.0)
    except Exception as e:
        logger.warning(f"Gemini intent call skipped/timed out: {e}")

    # Step 3: Merge results (Preserve hard budget & age from rules if detected, enrich with Gemini)
    if gemini_result:
        merged = gemini_result
        # Ensure budget_max from rules is not lost if rule detected it with higher precision
        if rule_intent.budget_max is not None and merged.budget_max is None:
            merged.budget_max = rule_intent.budget_max
        if rule_intent.budget_min is not None and merged.budget_min is None:
            merged.budget_min = rule_intent.budget_min
        if rule_intent.age is not None and merged.age is None:
            merged.age = rule_intent.age
            merged.age_group = rule_intent.age_group
        if rule_intent.excluded_categories:
            existing_excluded = set(merged.excluded_categories or [])
            existing_excluded.update(rule_intent.excluded_categories)
            merged.excluded_categories = list(existing_excluded)
        if not merged.target_categories and rule_intent.target_categories:
            merged.target_categories = rule_intent.target_categories
        if not merged.cleaned_semantic_query:
            merged.cleaned_semantic_query = clean_q
        final_intent = merged
    else:
        final_intent = rule_intent

    # Cache successful extraction
    ai_cache.set(cache_key, final_intent.model_dump())
    return final_intent
