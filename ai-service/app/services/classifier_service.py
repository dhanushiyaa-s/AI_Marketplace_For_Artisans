import re
from typing import Dict, Any, List, Tuple

CATEGORY_TAXONOMY: Dict[str, Dict[str, Any]] = {
    "Toys & Games": {
        "traditions": ["channapatna", "kondapalli", "etikoppaka", "kinhal", "wooden toy"],
        "materials": ["ivory wood", "lacquer", "natural dye", "turned wood", "wrightia tinctoria", "wood"],
        "keywords": ["toy", "toys", "game", "games", "rocking horse", "doll", "dolls", "top", "spinning top", "flute", "train", "rattle", "puppet", "marionette", "golu", "bombe", "aata", "khilona"]
    },
    "Paintings & Art": {
        "traditions": ["warli", "madhubani", "mithila", "pattachitra", "gond", "rogan", "mysore painting", "tanjore", "kalamkari painting", "miniature"],
        "materials": ["canvas", "cloth", "natural pigment", "handmade paper", "acrylic", "mineral colors", "gold foil"],
        "keywords": ["painting", "paintings", "art", "artwork", "folk art", "wall art", "scroll", "canvas", "chitra", "kalakruti", "portrait", "village scene"]
    },
    "Jewellery & Accessories": {
        "traditions": ["bidriware", "terracotta jewellery", "meenakari", "thewa", "filigree", "tarakasi", "dokra jewellery", "temple jewellery"],
        "materials": ["silver", "brass", "zinc alloy", "clay", "beads", "copper", "terracotta", "thread"],
        "keywords": ["necklace", "pendant", "earrings", "bangle", "bangles", "bracelet", "ring", "anklet", "jewellery", "jewelry", "ornament", "bead necklace", "chappal", "kolhapuri"]
    },
    "Pottery & Ceramics": {
        "traditions": ["jaipur blue pottery", "blue pottery", "longpi", "black pottery", "nizamabad", "khurja", "terracotta pottery"],
        "materials": ["quartz", "clay", "black clay", "serpentine stone", "ceramic", "glazed clay", "earthenware"],
        "keywords": ["pottery", "ceramic", "vase", "flower vase", "pot", "planter", "plate", "pitcher", "jar", "jug", "glazed", "terracotta vase", "matka", "surahi"]
    },
    "Textiles & Embroidery": {
        "traditions": ["phulkari", "chikankari", "kalamkari", "sozni", "kashmiri sozni", "kantha", "zardozi", "bandhani", "ikat", "pochampally", "tussar silk", "kanchipuram", "pashmina", "jamdani", "chanderi"],
        "materials": ["silk", "cotton", "cashmere", "wool", "pashmina", "linen", "zari"],
        "keywords": ["dupatta", "saree", "sari", "shawl", "stole", "kurta", "kurti", "fabric", "textile", "handloom", "embroidered", "embroidery", "weave", "woven", "cushion cover", "table runner"]
    },
    "Woodcraft": {
        "traditions": ["sandalwood carving", "karnataka sandalwood", "rosewood inlay", "tarkashi", "walnut wood carving", "saharanpur woodcraft"],
        "materials": ["sandalwood", "rosewood", "teak", "walnut wood", "brass inlay", "sheesham"],
        "keywords": ["wood carving", "carved", "sculpture wood", "wooden box", "elephant carved", "camel", "inlay work", "woodcraft", "screen", "wooden panel"]
    },
    "Home Decor": {
        "traditions": ["dhokra", "dokra", "kashmiri papier-mache", "paper mache", "bastar craft", "tarkashi", "sikki grass", "bell metal", "bronze casting"],
        "materials": ["brass", "bronze", "bell metal", "papier mache", "paper pulp", "sikki grass", "bamboo", "wicker"],
        "keywords": ["bell", "table bell", "diya", "hanging diya", "lamp", "hanging lamp", "candle holder", "coaster", "coasters", "pen stand", "wall plaque", "basket", "storage basket", "home decor", "decor", "toran"]
    },
    "Kitchen & Dining": {
        "traditions": ["khurja dinnerware", "blue pottery tableware", "etikoppaka spice box", "longpi cookware", "clay cookware", "brass utensils"],
        "materials": ["ceramic", "clay", "wood", "brass", "copper", "terracotta"],
        "keywords": ["bowl", "serving bowl", "spice box", "cookie jar", "dinner set", "plate", "tray", "serving tray", "mug", "cup", "water bottle", "dinner bowl", "katori", "thali"]
    },
    "Sculptures & Figurines": {
        "traditions": ["bastar dhokra", "bastar tribal", "dokra", "molela terracotta", "swamimalai bronze", "chola bronze", "terracotta horse"],
        "materials": ["lost wax brass", "bell metal", "bronze", "terracotta", "clay"],
        "keywords": ["figurine", "figurines", "sculpture", "statue", "idol", "dancing figure", "musician figurine", "tribal figurine", "horse figurine", "elephant figurine", "murti"]
    },
    "Bags & Accessories": {
        "traditions": ["kutch embroidery", "gujarat mirror work", "bengal jute craft", "shantiniketan leather"],
        "materials": ["jute", "cotton canvas", "mirror work", "leather", "embroidered cloth"],
        "keywords": ["bag", "bags", "tote", "everyday tote", "sling bag", "shopper bag", "handbag", "pouch", "clutch", "purse", "backpack", "wallet"]
    }
}

def normalize_text(text: str) -> str:
    return re.sub(r'[^a-z0-9\s]', ' ', (text or '').lower()).strip()

def classify_category_locally(
    title: str = "",
    notes: str = "",
    materials: List[str] = None,
    threshold: float = 0.70
) -> Dict[str, Any]:
    """
    Evaluates title, notes, and materials against category taxonomy using weighted token/phrase overlap.
    Returns:
        {
            "suggested_category": str,
            "confidence": float (0.0 to 1.0),
            "source": "local_knn" or "gemini",
            "above_threshold": bool,
            "all_scores": Dict[str, float]
        }
    """
    materials = materials or []
    combined = f"{title} {notes} {' '.join(materials)}"
    norm_text = normalize_text(combined)
    tokens = set(norm_text.split())

    scores: Dict[str, float] = {}

    for cat_name, tax in CATEGORY_TAXONOMY.items():
        score = 0.0

        # 1. Tradition match (highest weight: 3.5 points)
        for trad in tax["traditions"]:
            if trad in norm_text:
                score += 3.5

        # 2. Material match (weight: 2.0 points)
        for mat in tax["materials"]:
            if mat in norm_text:
                score += 2.0

        # 3. Keyword match (weight: 1.5 points)
        for kw in tax["keywords"]:
            if " " in kw:
                if kw in norm_text:
                    score += 2.0
            elif kw in tokens:
                score += 1.2

        scores[cat_name] = score

    # Find highest scoring category
    best_cat = max(scores, key=scores.get)
    max_score = scores[best_cat]

    # Normalize score into a 0.0-1.0 confidence
    # 4.0 points or more indicates high confidence (>= 0.80)
    if max_score == 0:
        confidence = 0.10
        best_cat = "Home Decor"  # fallback default
    else:
        confidence = min(0.95, round(0.40 + (max_score / 10.0) * 0.55, 2))

    above_thresh = confidence >= threshold

    return {
        "suggested_category": best_cat,
        "confidence": confidence,
        "source": "local_knn" if above_thresh else "gemini",
        "above_threshold": above_thresh,
        "score_raw": max_score,
        "all_scores": {k: round(v, 2) for k, v in scores.items() if v > 0}
    }

