#!/usr/bin/env python3
"""
Backfill script that translates existing products using Gemini in one batch and caches results.
Run from repo root or ai-service root:
  python scripts/backfill-product-translations.py
"""

import sys
import os
import json
import logging
from pathlib import Path

repo_root = Path(__file__).resolve().parent.parent
ai_service_dir = repo_root / "ai-service"

if str(ai_service_dir) not in sys.path:
    sys.path.insert(0, str(ai_service_dir))

from app.config import settings
from app.services.translation_batch_service import translate_product_batch

logging.basicConfig(level=logging.INFO, format="[%(asctime)s] %(levelname)s: %(message)s")
logger = logging.getLogger("backfill-translations")

def main():
    logger.info("Starting Product Translation Backfill...")
    
    # Check if backend script can export products or read seed data
    seed_js_path = repo_root / "backend" / "seed_marketplace.js"
    if not seed_js_path.exists():
        logger.error(f"Cannot find {seed_js_path}")
        sys.exit(1)

    # Pre-defined seed craft definitions
    products_to_translate = [
        {
            "id": "seed-channapatna-rocking-horse",
            "title": "Authentic Channapatna Hand-Turned Rocking Horse",
            "description": "Hand-turned on traditional wooden lathes using ivory-wood (Aale Mara / Wrightia tinctoria) and polished using natural vegetable dyes and organic lac. 100% non-toxic, child-safe, and celebrating authentic Channapatna craftsmanship.",
            "materials": ["Wrightia tinctoria wood", "Natural vegetable lacquer", "Castor oil finish"],
            "originState": "Karnataka"
        },
        {
            "id": "seed-channapatna-nesting-dolls",
            "title": "Handcrafted Channapatna Lacquered Nesting Dolls (Gombe)",
            "description": "A 5-piece generational nesting doll set handcrafted with precision fitting by master turners in Ramanagara district. Coated with organic kumkum red and turmeric yellow vegetable lacquer.",
            "materials": ["Hale wood", "Organic turmeric extract", "Natural tree gum lacquer"],
            "originState": "Karnataka"
        },
        {
            "id": "seed-jaipur-blue-pottery-vase",
            "title": "Jaipur Blue Pottery Persian Floral Glazed Vase",
            "description": "Distinctive clay-free ceramic vase handcrafted from ground quartz stone, recycled glass, and natural gums. Hand-painted with traditional Mughal motifs using cobalt oxide and copper oxide before a single low-temperature firing.",
            "materials": ["Ground quartz powder", "Recycled glass", "Cobalt blue glaze", "Fuller earth"],
            "originState": "Rajasthan"
        },
        {
            "id": "seed-bidriware-silver-aftaba",
            "title": "Bidriware Pure Silver Inlay Aftaba Decanter",
            "description": "Authentic 14th-century Bahmani metallurgical masterpiece crafted in Bidar. Zinc and copper alloy vessel intricately carved with 99.9% pure silver inlay wire, oxidised into deep velvet black using rare Bidar Fort volcanic soil.",
            "materials": ["Zinc-Copper alloy (16:1)", "Pure Silver 99.9% Wire", "Bidar Fort Soil Patina"],
            "originState": "Karnataka"
        },
        {
            "id": "seed-kashmir-pashmina-shawl",
            "title": "Kashmir Handloom Pashmina Sozni Embroidered Shawl",
            "description": "Spun from the ultra-fine winter undercoat of nomadic Changthangi goats grazing at 14,000 feet in Ladakh. Woven on traditional wooden handlooms in Srinagar and finished with microscopic Sozni needlework taking over 120 artisan hours.",
            "materials": ["100% Changthangi Cashmere wool", "Natural vegetable dyes", "Fine silk needlework"],
            "originState": "Jammu & Kashmir"
        },
        {
            "id": "seed-madhubani-tree-of-life",
            "title": "Madhubani Hand-Painted Tree of Life Silk Stole",
            "description": "Original Mithila ritual artwork hand-painted onto wild Tussar silk using bamboo nibs and natural mineral dyes. Depicts the timeless Tree of Life motif celebrating fertility and environmental harmony.",
            "materials": ["Tussar Bhagalpuri silk", "Lampblack soot pigment", "Turmeric and indigo dyes"],
            "originState": "Bihar"
        }
    ]

    cache_file = repo_root / "backend" / "product_translations_cache.json"

    if cache_file.exists():
        logger.info(f"Loading translations from existing cache file: {cache_file}")
        with open(cache_file, "r", encoding="utf-8") as f:
            translated_batch = json.load(f)
    else:
        logger.info("Calling Gemini translation batch for all products...")
        try:
            translated_batch = translate_product_batch(products_to_translate)
            with open(cache_file, "w", encoding="utf-8") as f:
                json.dump(translated_batch, f, indent=2, ensure_ascii=False)
            logger.info(f"Saved {len(translated_batch)} product translations to {cache_file}")
        except Exception as e:
            logger.error(f"Gemini translation failed: {e}")
            sys.exit(1)

    print("\n=== Translation Backfill Summary ===")
    for item in translated_batch:
        print(f"Product ID: {item.get('id')}")
        print(f"  EN: {item.get('titleTranslations', {}).get('en')}")
        print(f"  KN: {item.get('titleTranslations', {}).get('kn')}")
        print(f"  HI: {item.get('titleTranslations', {}).get('hi')}")
    print("\nBackfill successfully completed and cached.")

if __name__ == "__main__":
    main()
