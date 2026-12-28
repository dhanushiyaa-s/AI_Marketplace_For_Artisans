import numpy as np
from typing import List, Dict, Any, Optional
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeoutError
from app.config import settings
from app.services import gemini_service
from app.services.cache_service import ai_cache
from app.services.intent_service import extract_intent, ExtractedIntent

try:
    from google.genai import types
except ImportError:
    types = None

_executor = ThreadPoolExecutor(max_workers=4)

def l2_normalize(vec: List[float]) -> List[float]:
    """
    Computes strict L2 normalization so that the Euclidean norm equals 1.0 within floating tolerance.
    Shared by both RETRIEVAL_DOCUMENT and RETRIEVAL_QUERY paths.
    """
    arr = np.array(vec, dtype=np.float32)
    norm = float(np.linalg.norm(arr))
    if norm == 0.0 or np.isnan(norm):
        return vec
    normalized = (arr / norm).tolist()
    return [round(float(v), 6) for v in normalized]

def generate_embeddings(
    texts: List[str],
    task_type: str = "RETRIEVAL_DOCUMENT",
    output_dimensionality: Optional[int] = None
) -> List[List[float]]:
    """
    Generates multilingual vector embeddings with explicit dimensionality,
    correct task_type (RETRIEVAL_DOCUMENT or RETRIEVAL_QUERY), and post-truncation L2 normalization.
    """
    if not texts:
        return []

    target_dim = output_dimensionality or settings.EMBEDDING_DIMENSIONS
    model_name = settings.EMBEDDING_MODEL_NAME
    embeddings: List[List[float]] = []

    for text in texts:
        clean_text = text.strip() or "Indian handcrafted artisan product"
        cache_key = ai_cache.create_key("emb", f"{clean_text}:{task_type}:{target_dim}:{model_name}")
        cached = ai_cache.get(cache_key)
        if cached:
            embeddings.append(cached)
            continue

        def _call_gemini() -> List[float]:
            client = gemini_service.get_client()
            embed_config = None
            if types:
                embed_config = types.EmbedContentConfig(
                    output_dimensionality=target_dim,
                    task_type=task_type
                )
            res = client.models.embed_content(
                model=model_name,
                contents=clean_text,
                config=embed_config
            )
            if not res.embeddings or not res.embeddings[0].values:
                raise RuntimeError(f"Gemini embedding model returned empty values for '{clean_text[:40]}'.")
            raw_vals = [float(val) for val in res.embeddings[0].values[:target_dim]]
            normalized_vals = l2_normalize(raw_vals)
            return normalized_vals

        future = _executor.submit(_call_gemini)
        vec = future.result(timeout=settings.AI_TIMEOUT_SECONDS)
        ai_cache.set(cache_key, vec)
        embeddings.append(vec)

    return embeddings

def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    """
    Computes mathematical cosine similarity between two float vectors.
    """
    a = np.array(v1, dtype=np.float32)
    b = np.array(v2, dtype=np.float32)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    dot = np.dot(a, b)
    return float(dot / (norm_a * norm_b))

def rank_products_by_similarity(
    query: str,
    products: List[Dict[str, Any]],
    top_k: int = 20,
    return_meta: bool = False
) -> Any:
    """
    Intent-Aware Hybrid Semantic Search & Ranking Engine.
    1. Extracts structured intent (budget, recipient, category, age, material) in EN/KN/HI.
    2. Applies strict hard constraints (eliminates budget, age, and conflicting category violations).
    3. Computes 768-dim L2-normalized embeddings via Gemini gemini-embedding-001.
    4. Calculates calibrated explainable relevance scores factoring in semantic cosine similarity,
       category relevance, recipient suitability, purpose, and material match.
    5. Returns ranked products along with intent metadata and match explanations.
    """
    if not query.strip():
        if return_meta:
            return products, {}, len(products), len(products)
        return products

    # 1. Extract Structured Intent (EN/KN/HI)
    intent = extract_intent(query)
    clean_query = intent.cleaned_semantic_query.strip() or query.strip()

    if not products:
        if return_meta:
            return [], intent.model_dump(), 0, 0
        return []

    # 2. Strict Hard Constraints Filtering
    eligible_products: List[Dict[str, Any]] = []
    
    for p in products:
        try:
            p_price = float(p.get("price") or 0.0)
        except (ValueError, TypeError):
            p_price = 0.0

        p_cat_info = p.get("category") or {}
        cat_slug = str(p_cat_info.get("slug") or "").lower().strip()
        cat_name = str(p_cat_info.get("name") or "").lower().strip()
        title_lower = str(p.get("title") or "").lower()
        desc_lower = str(p.get("description") or "").lower()

        # Hard Constraint A: Budget Max
        if intent.budget_max is not None and p_price > intent.budget_max:
            continue

        # Hard Constraint B: Budget Min
        if intent.budget_min is not None and p_price < intent.budget_min:
            continue

        # Hard Constraint C: Category Exclusions
        if intent.excluded_categories:
            is_excluded = False
            for ex in intent.excluded_categories:
                ex_clean = ex.lower().replace("-", " ")
                if ex in cat_slug or ex_clean in cat_name:
                    is_excluded = True
                    break
            if is_excluded:
                continue

        # Hard Constraint D: Restrictive Category Enforcement
        # If user explicitly requested jewellery, kitchen, or toys, exclude non-matching categories
        if intent.target_categories:
            # Check if this query is category-restrictive
            is_restrictive_query = bool(
                intent.excluded_categories or
                any(t in ["jewellery-accessories", "kitchen-dining", "toys-games"] for t in intent.target_categories)
            )
            if is_restrictive_query:
                matches_target = False
                for tc in intent.target_categories:
                    tc_clean = tc.lower().replace("-", " ")
                    if tc in cat_slug or tc_clean in cat_name:
                        matches_target = True
                        break
                # If target is specified and restrictive, only allow matching products
                if not matches_target:
                    continue

        # Hard Constraint E: Multi-Bracket Age Suitability
        # If query specifies an infant (< 2 yo): only verified non-toxic baby products are allowed;
        # fragile ceramics, heavy metalcraft, and choking hazards are strictly eliminated.
        if (intent.age is not None and intent.age < 2) or intent.age_group == "infant":
            is_verified_infant = (
                ("rattle" in title_lower or "teether" in title_lower or "baby" in title_lower or "baby" in desc_lower) and
                not any(fragile in cat_slug for fragile in ["pottery", "ceramics", "sculptures", "metalcraft", "jewellery", "textiles"])
            )
            if not is_verified_infant:
                continue

        # If query specifies a toddler (2-4 yo):
        elif (intent.age is not None and 2 <= intent.age < 4) or intent.age_group == "toddler":
            # Exclude baby rattles and fragile breakables
            if "rattle" in title_lower or any(fragile in cat_slug for fragile in ["pottery", "ceramics", "metalcraft"]):
                continue

        # If query specifies a child aged 4 or older: eliminate infant rattles/teethers
        elif (intent.age is not None and intent.age >= 4) or intent.age_group == "child":
            if "rattle" in title_lower or "teether" in title_lower or "baby rattle" in desc_lower:
                continue

        # If query specifies adult: eliminate infant items
        elif intent.age_group == "adult" or intent.recipient in ["mother", "father", "women", "men"]:
            if "rattle" in title_lower or "teether" in title_lower:
                continue

        eligible_products.append(p)

    total_candidates = len(products)
    passed_candidates = len(eligible_products)

    if not eligible_products:
        if return_meta:
            return [], intent.model_dump(), total_candidates, 0
        return []

    # 3. Embed Query with RETRIEVAL_QUERY
    query_embeddings = generate_embeddings(
        [clean_query],
        task_type="RETRIEVAL_QUERY",
        output_dimensionality=settings.EMBEDDING_DIMENSIONS
    )
    if not query_embeddings:
        if return_meta:
            return eligible_products[:top_k], intent.model_dump(), total_candidates, passed_candidates
        return eligible_products[:top_k]
    query_vec = query_embeddings[0]

    # 4. Multi-Factor Calibrated Relevance Scoring
    scored: List[Dict[str, Any]] = []
    for p in eligible_products:
        p_title = str(p.get("title") or "")
        p_desc = str(p.get("description") or "")
        p_origin = str(p.get("originState") or "")
        raw_mats = p.get("materials") or []
        p_materials = [str(m) for m in raw_mats if m is not None]
        p_cat_info = p.get("category") if isinstance(p.get("category"), dict) else {}
        cat_slug = str(p_cat_info.get("slug") or "").lower()
        cat_name = str(p_cat_info.get("name") or "").lower()
        title_lower = p_title.lower()
        desc_lower = p_desc.lower()
        try:
            p_price = float(p.get("price") or 0.0)
        except (ValueError, TypeError):
            p_price = 0.0

        # Check if product already has pre-computed 768-dim vectorData from DB
        p_vec = None
        emb_obj = p.get("embedding")
        if isinstance(emb_obj, dict) and isinstance(emb_obj.get("vectorData"), list):
            candidate_vec = emb_obj.get("vectorData")
            if len(candidate_vec) == settings.EMBEDDING_DIMENSIONS:
                p_vec = candidate_vec
        elif isinstance(p.get("vectorData"), list) and len(p.get("vectorData")) == settings.EMBEDDING_DIMENSIONS:
            p_vec = p.get("vectorData")

        if not p_vec:
            # Fall back to text embedding (via ai_cache or Gemini)
            p_text = f"{p_title}. {p_desc}. Origin: {p_origin}. Materials: {', '.join(p_materials)}"
            p_vecs = generate_embeddings(
                [p_text],
                task_type="RETRIEVAL_DOCUMENT",
                output_dimensionality=settings.EMBEDDING_DIMENSIONS
            )
            p_vec = p_vecs[0] if p_vecs else None

        sim_score = cosine_similarity(query_vec, p_vec) if p_vec else 0.0

        match_reasons: List[str] = []

        # A. Category Alignment Score (0.0 to 1.0)
        category_score = 0.5
        if intent.target_categories:
            for tc in intent.target_categories:
                tc_clean = tc.lower().replace("-", " ")
                if tc in cat_slug or tc_clean in cat_name:
                    category_score = 1.0
                    match_reasons.append(f"Matches category {p_cat_info.get('name') or tc}")
                    break
        elif intent.purpose == "home_decor":
            if any(c in cat_slug for c in ["home-decor", "paintings-art", "pottery-ceramics", "sculptures-figurines"]):
                category_score = 0.9
                match_reasons.append("Home decor handcrafted art")
        elif intent.purpose == "kitchen_dining":
            if "kitchen-dining" in cat_slug:
                category_score = 1.0
                match_reasons.append("Kitchen & dining craft")

        # B. Recipient Suitability Score (0.0 to 1.0)
        recipient_score = 0.5
        if intent.recipient == "mother" or intent.recipient == "women":
            # Highly suitable: shawls, stoles, jewelry, handcrafted decor, pashminas
            if any(k in cat_slug for k in ["jewellery", "textiles", "home-decor", "pottery"]):
                recipient_score = 0.95
                match_reasons.append(f"Thoughtful craft for {intent.recipient}")
            elif "toys" in cat_slug:
                recipient_score = 0.1
        elif intent.recipient == "children":
            # Highly suitable: toys, games, pull-back train, wooden flute, spinning tops
            if "toys" in cat_slug or any(k in title_lower for k in ["toy", "game", "train", "top", "flute", "doll", "rattle"]):
                recipient_score = 1.0
                match_reasons.append("Designed for children")
            elif any(k in cat_slug for k in ["kitchen", "textiles"]):
                recipient_score = 0.1

        # C. Age Suitability
        if intent.age is not None:
            if intent.age >= 4:
                if any(k in title_lower for k in ["train", "top", "game", "puzzle", "toy set"]):
                    recipient_score = min(1.0, recipient_score + 0.1)
                    match_reasons.append(f"Suitable for {int(intent.age)}-year-olds")

        # D. Purpose Alignment
        purpose_score = 0.5
        if intent.purpose == "gift":
            purpose_score = 0.85
            match_reasons.append("Ideal artisan gift")

        # E. Material Preference
        material_boost = 0.0
        if intent.material:
            mat_clean = intent.material.lower()
            if any(mat_clean in m.lower() for m in p_materials) or mat_clean in title_lower or mat_clean in desc_lower:
                material_boost = 0.15
                match_reasons.append(f"Handcrafted in {intent.material}")

        # Budget match reason
        if intent.budget_max is not None:
            match_reasons.append(f"Within budget (₹{int(p_price)} ≤ ₹{int(intent.budget_max)})")

        # Calibrated Hybrid Relevance Formula
        # Avoid phantom baseline points if query has no explicit category/intent matches
        has_explicit_match = bool(match_reasons)
        if not has_explicit_match:
            raw_relevance = sim_score
        else:
            raw_relevance = (
                0.50 * sim_score +
                0.25 * category_score +
                0.15 * recipient_score +
                0.10 * purpose_score +
                material_boost
            )
        relevance_score = min(1.0, max(0.0, raw_relevance))

        p_copy = dict(p)
        p_copy["similarity_score"] = round(sim_score, 4)
        p_copy["relevance_score"] = round(relevance_score, 4)
        p_copy["match_reasons"] = match_reasons[:3]
        scored.append(p_copy)

    # 5. Filter by calibrated relevance threshold (reject irrelevant/unsupported queries)
    RELEVANCE_THRESHOLD = 0.35
    MIN_SIMILARITY_FLOOR = 0.20

    filtered = [
        p for p in scored
        if (p["relevance_score"] >= RELEVANCE_THRESHOLD and p["similarity_score"] >= MIN_SIMILARITY_FLOOR)
        or (bool(p.get("match_reasons")) and p["relevance_score"] >= RELEVANCE_THRESHOLD)
    ]
    filtered.sort(key=lambda x: (x.get("relevance_score", 0), x.get("similarity_score", 0)), reverse=True)
    results = filtered[:top_k]

    if return_meta:
        return results, intent.model_dump(), total_candidates, passed_candidates
    return results
