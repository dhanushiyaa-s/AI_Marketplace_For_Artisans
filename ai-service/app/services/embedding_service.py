import numpy as np
from typing import List, Dict, Any
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeoutError
from app.config import settings
from app.services.gemini_service import get_client
from app.services.cache_service import ai_cache

_executor = ThreadPoolExecutor(max_workers=4)

def generate_embeddings(texts: List[str]) -> List[List[float]]:
    """
    Generates multilingual vector embeddings with caching and a timeout; failures propagate.
    """
    if not texts:
        return []

    model_name = settings.EMBEDDING_MODEL_NAME
    embeddings: List[List[float]] = []

    for text in texts:
        clean_text = text.strip() or "Indian handcrafted artisan product"
        cache_key = ai_cache.create_key("emb", clean_text)
        cached = ai_cache.get(cache_key)
        if cached:
            embeddings.append(cached)
            continue

        def _call_gemini() -> List[float]:
            client = get_client()
            res = client.models.embed_content(
                model=model_name,
                contents=clean_text
            )
            if not res.embeddings or not res.embeddings[0].values:
                raise RuntimeError(f"Gemini embedding model returned empty values for '{clean_text[:40]}'.")
            return [round(float(val), 6) for val in res.embeddings[0].values]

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
    top_k: int = 20
) -> List[Dict[str, Any]]:
    """
    Performs vector similarity search by embedding user query and database products
    and ranking by cosine similarity.
    """
    if not query.strip() or not products:
        return products

    # 1. Embed query
    query_embeddings = generate_embeddings([query])
    if not query_embeddings:
        return products
    query_vec = query_embeddings[0]

    # 2. Embed each product
    scored: List[Dict[str, Any]] = []
    for p in products:
        p_text = f"{p.get('title', '')}. {p.get('description', '')}. Origin: {p.get('originState', '')}. Materials: {', '.join(p.get('materials', []))}"
        p_vecs = generate_embeddings([p_text])
        score = cosine_similarity(query_vec, p_vecs[0]) if p_vecs else 0.0

        p_copy = dict(p)
        p_copy["similarity_score"] = round(score, 4)
        scored.append(p_copy)

    # 3. Sort by similarity score descending
    scored.sort(key=lambda x: x.get("similarity_score", 0), reverse=True)
    return scored[:top_k]
