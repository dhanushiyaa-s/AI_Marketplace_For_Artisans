import pytest
from app.services.intent_service import extract_intent_rules, ExtractedIntent

def test_extract_budget_under_1000():
    q = "Affordable handmade gifts under ₹1000"
    intent = extract_intent_rules(q)
    assert intent.budget_max == 1000.0
    assert intent.purpose == "gift"

def test_extract_budget_under_1500_home_decor():
    q = "Handmade home decor under ₹1500"
    intent = extract_intent_rules(q)
    assert intent.budget_max == 1500.0
    assert intent.purpose == "home_decor"
    assert "home-decor" in (intent.target_categories or [])
    assert "bags-accessories" in (intent.excluded_categories or [])

def test_extract_jewellery_with_sarees_exclusion():
    q = "Traditional jewellery to wear with sarees"
    intent = extract_intent_rules(q)
    assert "jewellery-accessories" in (intent.target_categories or [])
    assert "textiles-embroidery" in (intent.excluded_categories or [])

def test_extract_kitchen_dining_exclusion():
    q = "Something useful for my kitchen"
    intent = extract_intent_rules(q)
    assert intent.purpose == "kitchen_dining"
    assert "kitchen-dining" in (intent.target_categories or [])
    assert "bags-accessories" in (intent.excluded_categories or [])

def test_extract_age_5_year_old():
    q = "Handmade toys for a 5-year-old"
    intent = extract_intent_rules(q)
    assert intent.age == 5.0
    assert intent.age_group == "child"
    assert "toys-games" in (intent.target_categories or [])

def test_extract_recipient_mother():
    q = "Birthday gift for my mother"
    intent = extract_intent_rules(q)
    assert intent.recipient == "mother"
    assert intent.purpose == "gift"

def test_extract_kannada_query():
    q = "ಮಕ್ಕಳಿಗೆ 1000 ರೂಪಾಯಿ ಒಳಗೆ ಸಾಂಪ್ರದಾಯಿಕ ಆಟಿಕೆಗಳು"
    intent = extract_intent_rules(q)
    assert intent.query_language == "kn"
    assert intent.recipient == "children"
    assert intent.budget_max == 1000.0
    assert "toys-games" in (intent.target_categories or [])

def test_extract_hindi_query():
    q = "बच्चों के लिए 1500 से कम में हस्तनिर्मित खिलौने"
    intent = extract_intent_rules(q)
    assert intent.query_language == "hi"
    assert intent.recipient == "children"
    assert intent.budget_max == 1500.0
    assert "toys-games" in (intent.target_categories or [])

def test_extract_infant_bracket():
    q = "Safe handcrafted toys for a 1-year-old infant"
    intent = extract_intent_rules(q)
    assert intent.age == 1.0
    assert intent.age_group == "infant"
    assert intent.recipient == "children"

def test_extract_toddler_bracket():
    q = "Handcrafted toys for a 3-year-old toddler"
    intent = extract_intent_rules(q)
    assert intent.age == 3.0
    assert intent.age_group == "toddler"

def test_extract_adult_recipient():
    q = "Handcrafted gifts for father"
    intent = extract_intent_rules(q)
    assert intent.recipient == "father"
    assert intent.age_group == "adult"
