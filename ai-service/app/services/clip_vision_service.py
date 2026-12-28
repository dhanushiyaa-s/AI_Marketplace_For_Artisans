import json
import os
import io
import base64
import numpy as np
from PIL import Image
from typing import Dict, Any, List, Optional
from sentence_transformers import SentenceTransformer
from app.config import settings

MODEL_NAME = "clip-ViT-B-32"
_model: Optional[SentenceTransformer] = None

def get_clip_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)
    return _model

class DatasetVisionClassifier:
    """
    Learns directly from real dataset photographs via CLIP image-to-image kNN,
    fused with sanitized zero-shot visual attribute descriptors (no category/craft name leakage).
    Routes to Gemini Vision when confidence falls below the calibrated Settings threshold.
    """
    def __init__(self, dataset_json_path: Optional[str] = None):
        repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        if dataset_json_path is None:
            candidate = os.path.join(repo_root, "datasets", "full_parsed_products.json")
            self.dataset_json_path = candidate if os.path.exists(candidate) else "datasets/full_parsed_products.json"
        else:
            self.dataset_json_path = dataset_json_path
            
        self.img_dir = os.path.join(repo_root, "frontend", "public", "products")
        self.products: List[Dict[str, Any]] = []
        self.image_embeddings: Optional[np.ndarray] = None
        self.fused_embeddings: Optional[np.ndarray] = None
        self._initialize_index()

    def _initialize_index(self):
        if not os.path.exists(self.dataset_json_path):
            return

        with open(self.dataset_json_path, "r", encoding="utf-8") as f:
            all_items = json.load(f)

        seen = set()
        deduped = []
        for item in all_items:
            key = f"{item['name'].lower()}|{item['category'].lower()}"
            if key not in seen:
                seen.add(key)
                deduped.append(item)

        self.products = deduped
        model = get_clip_model()

        # 1. Load real photographs from disk
        images = []
        valid_indices = []
        for idx in range(len(self.products)):
            code = f"kk{idx+1:03d}"
            path = os.path.join(self.img_dir, f"{code}.jpg")
            if os.path.exists(path):
                try:
                    img = Image.open(path).convert("RGB")
                    images.append(img)
                    valid_indices.append(idx)
                except Exception:
                    pass

        # 2. Extract visual embeddings over real dataset photographs
        img_embs = model.encode(images, convert_to_numpy=True, normalize_embeddings=True)
        self.image_embeddings = img_embs

        # 3. Extract sanitized attribute text (NO category names, NO craft names)
        sanitized_texts = []
        for idx in valid_indices:
            p = self.products[idx]
            region = p.get("region", "India")
            material = p.get("material", "natural traditional materials")
            # Strictly sanitized visual attributes without label leakage
            sanitized_texts.append(f"An authentic handcrafted item made of {material} from {region}. Traditional heritage craft.")

        txt_embs = model.encode(sanitized_texts, convert_to_numpy=True, normalize_embeddings=True)

        # 4. Fused visual representation: 85% image-to-image + 15% attribute text
        fused = 0.85 * img_embs + 0.15 * txt_embs
        self.fused_embeddings = fused / np.linalg.norm(fused, axis=1, keepdims=True)
        print(f"Indexed {len(self.products)} real dataset photographs into CLIP feature space (image-to-image + sanitized attributes).")

    def get_confidence_threshold(self) -> float:
        """Dynamic threshold from Settings (calibrated baseline: 0.60 for image-to-image)."""
        if getattr(settings, "PHOTO_MATCH_CONFIDENCE_THRESHOLD", None) is not None:
            return float(settings.PHOTO_MATCH_CONFIDENCE_THRESHOLD)
        return 0.60

    def classify_image(self, image_input: Any, top_k: int = 3) -> Dict[str, Any]:
        if self.fused_embeddings is None or len(self.products) == 0:
            self._initialize_index()

        if isinstance(image_input, Image.Image):
            pil_img = image_input
        elif isinstance(image_input, str):
            if os.path.exists(image_input):
                pil_img = Image.open(image_input).convert("RGB")
            else:
                clean_b64 = image_input.split(",")[-1] if "," in image_input else image_input
                img_bytes = base64.b64decode(clean_b64)
                pil_img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        else:
            raise ValueError("Unsupported image input type")

        model = get_clip_model()
        # Visual encoding of query image
        q_img_emb = model.encode(pil_img, convert_to_numpy=True, normalize_embeddings=True)

        # Direct Image-to-Image and Fused Cosine Similarity against all dataset photos
        img_sims = np.dot(self.image_embeddings, q_img_emb)
        fused_sims = np.dot(self.fused_embeddings, q_img_emb)

        top_indices = np.argsort(fused_sims)[::-1][:top_k]

        nearest_neighbors = []
        for idx in top_indices:
            prod = self.products[idx]
            raw_sim = float(fused_sims[idx])
            img_only_sim = float(img_sims[idx])
            nearest_neighbors.append({
                "productCode": f"KK{idx+1:03d}",
                "name": prod["name"],
                "category": prod["category"],
                "craftTradition": prod.get("craftTradition", ""),
                "region": prod.get("region", ""),
                "material": prod.get("material", ""),
                "fused_similarity_score": round(raw_sim, 4),
                "image_to_image_score": round(img_only_sim, 4)
            })

        top_match = nearest_neighbors[0]
        confidence = top_match["fused_similarity_score"]
        threshold = self.get_confidence_threshold()
        is_confident = confidence >= threshold

        return {
            "predicted_category": top_match["category"],
            "predicted_craft": top_match["craftTradition"],
            "suggested_title": top_match["name"],
            "confidence": confidence,
            "threshold": threshold,
            "is_confident": is_confident,
            "routing_action": "LOCAL_KNN_ACCEPTED" if is_confident else "ROUTED_TO_GEMINI_VISION",
            "source": "clip_image_to_image_knn",
            "nearest_neighbors": nearest_neighbors
        }

vision_classifier = DatasetVisionClassifier()
