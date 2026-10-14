from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from app.services.gemini_service import (
    enhance_craft_description,
    generate_craft_tags,
    chat_sahayak,
    check_image_quality,
    transcribe_audio,
    estimate_pricing,
    multilingual_elevation,
    listing_from_voice
)
from app.services.embedding_service import generate_embeddings, rank_products_by_similarity

router = APIRouter()

class EnhanceDescriptionRequest(BaseModel):
    raw_notes: str = Field(..., description="Artisan craft notes or bullet points")
    craft_title: str = Field(..., description="Title of the handicraft")
    category: str = Field(default="", description="Craft category name")
    materials: List[str] = Field(default_factory=list, description="List of materials used")
    origin_state: str = Field(default="", description="Indian state of origin")
    language: str = Field(default="en", description="Target language code: en, kn, hi")

class EnhanceDescriptionResponse(BaseModel):
    success: bool = True
    title: str
    story: str
    highlights: List[str]
    provider: str
    is_ai_generated: bool

class GenerateTagsRequest(BaseModel):
    title: str
    description: str
    category: str = ""
    materials: List[str] = Field(default_factory=list)

class GenerateTagsResponse(BaseModel):
    success: bool = True
    tags: List[str]

class ChatMessageRequest(BaseModel):
    message: str = Field(..., description="User query or voice transcription")
    language: str = Field(default="en", description="User language code (en, kn, hi)")
    conversation_history: List[Dict[str, str]] = Field(default_factory=list)
    artisan_context: Optional[Dict[str, Any]] = None
    products: List[Dict[str, Any]] = Field(default_factory=list)

class ChatMessageResponse(BaseModel):
    reply: str
    product_ids: List[str] = Field(default_factory=list)
    quick_replies: List[str] = Field(default_factory=list)

class EmbeddingsRequest(BaseModel):
    texts: List[str] = Field(..., min_length=1, description="List of texts to vectorize")

class EmbeddingsResponse(BaseModel):
    success: bool = True
    count: int
    dimensions: int
    embeddings: List[List[float]]

class SemanticSearchRequest(BaseModel):
    query: str = Field(..., description="Search query string")
    products: List[Dict[str, Any]] = Field(default_factory=list, description="Database products to rank")
    top_k: int = Field(default=20)

class SemanticSearchResponse(BaseModel):
    success: bool = True
    query: str
    count: int
    results: List[Dict[str, Any]]
    model: str = "gemini-embedding-001"

class QualityCheckRequest(BaseModel):
    image_base64: str = Field(..., description="Base64 encoded JPEG/PNG craft image")
    language: str = Field(default="en", description="Artisan dialect code")
    title: str = Field(default="", description="Entered craft title to verify against photo")

class QualityCheckResponse(BaseModel):
    success: bool = True
    clear: bool
    issues: List[str]
    tip: str
    category_guess: str
    title_match: bool = True
    title_match_note: str = ""

class TranscribeAudioRequest(BaseModel):
    audio_base64: str = Field(..., description="Base64 audio recording")
    mime_type: str = Field(default="audio/webm")
    language: str = Field(default="en")

class TranscribeAudioResponse(BaseModel):
    success: bool = True
    transcript: str
    confidence: float
    language: str

class EstimatePricingRequest(BaseModel):
    category: str = Field(default="")
    materials: List[str] = Field(default_factory=list)
    crafting_hours: float = Field(default=2.0)
    size: str = Field(default="Medium")
    cost_plus_base: float = Field(default=500.0)
    similar_products: List[Dict[str, Any]] = Field(default_factory=list)
    language: str = Field(default="en")

class EstimatePricingResponse(BaseModel):
    success: bool = True
    min: float
    max: float
    reason: str

class MultilingualElevationRequest(BaseModel):
    raw_notes: str = Field(default="")
    craft_title: str = Field(default="")
    category: str = Field(default="")
    materials: List[str] = Field(default_factory=list)
    origin_state: str = Field(default="")
    artisan_language: str = Field(default="en")

class MultilingualElevationResponse(BaseModel):
    success: bool = True
    translations: Dict[str, Dict[str, Any]]
    tags: List[str]
    highlights: List[str]

@router.post("/enhance-description", response_model=EnhanceDescriptionResponse)
def api_enhance_description(req: EnhanceDescriptionRequest):
    try:
        result = enhance_craft_description(
            raw_notes=req.raw_notes,
            craft_title=req.craft_title,
            category=req.category,
            materials=req.materials,
            origin_state=req.origin_state,
            language=req.language
        )
        return EnhanceDescriptionResponse(
            success=True,
            title=result["title"],
            story=result["story"],
            highlights=result["highlights"],
            provider=result["provider"],
            is_ai_generated=result["is_ai_generated"]
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI Enhancement Error: {str(e)}")

@router.post("/generate-tags", response_model=GenerateTagsResponse)
def api_generate_tags(req: GenerateTagsRequest):
    try:
        tags = generate_craft_tags(
            title=req.title,
            description=req.description,
            category=req.category,
            materials=req.materials
        )
        return GenerateTagsResponse(
            success=True,
            tags=tags
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"AI Tag Generation Error: {str(e)}")

@router.post("/chat", response_model=ChatMessageResponse)
def api_chat(req: ChatMessageRequest):
    try:
        result = chat_sahayak(
            message=req.message,
            language=req.language,
            conversation_history=req.conversation_history,
            artisan_context=req.artisan_context,
            products=req.products
        )
        return ChatMessageResponse(
            reply=result["reply"],
            product_ids=result["product_ids"],
            quick_replies=result["quick_replies"]
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Sahayak Assistant Error: {str(e)}")

@router.post("/embeddings", response_model=EmbeddingsResponse)
def api_embeddings(req: EmbeddingsRequest):
    try:
        vectors = generate_embeddings(req.texts)
        dims = len(vectors[0]) if vectors else 0
        return EmbeddingsResponse(
            success=True,
            count=len(vectors),
            dimensions=dims,
            embeddings=vectors
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Embedding Error: {str(e)}")

@router.post("/semantic-search", response_model=SemanticSearchResponse)
def api_semantic_search(req: SemanticSearchRequest):
    try:
        ranked = rank_products_by_similarity(req.query, req.products, req.top_k)
        return SemanticSearchResponse(
            success=True,
            query=req.query,
            count=len(ranked),
            results=ranked,
            model="gemini-embedding-001"
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Semantic Search Error: {str(e)}")

@router.post("/quality-check", response_model=QualityCheckResponse)
def api_quality_check(req: QualityCheckRequest):
    try:
        res = check_image_quality(req.image_base64, req.language, req.title)
        return QualityCheckResponse(
            success=True,
            clear=res["clear"],
            issues=res["issues"],
            tip=res["tip"],
            category_guess=res["category_guess"],
            title_match=res.get("title_match", True),
            title_match_note=res.get("title_match_note", "")
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Quality Check Error: {str(e)}")

@router.post("/transcribe-audio", response_model=TranscribeAudioResponse)
def api_transcribe_audio(req: TranscribeAudioRequest):
    try:
        res = transcribe_audio(req.audio_base64, req.mime_type, req.language)
        return TranscribeAudioResponse(
            success=True,
            transcript=res["transcript"],
            confidence=res["confidence"],
            language=res["language"]
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Transcription Error: {str(e)}")

@router.post("/estimate-pricing", response_model=EstimatePricingResponse)
def api_estimate_pricing(req: EstimatePricingRequest):
    try:
        res = estimate_pricing(
            category=req.category,
            materials=req.materials,
            crafting_hours=req.crafting_hours,
            size=req.size,
            cost_plus_base=req.cost_plus_base,
            similar_products=req.similar_products,
            language=req.language
        )
        return EstimatePricingResponse(
            success=True,
            min=res["min"],
            max=res["max"],
            reason=res["reason"]
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Pricing Estimation Error: {str(e)}")

@router.post("/multilingual-elevation", response_model=MultilingualElevationResponse)
def api_multilingual_elevation(req: MultilingualElevationRequest):
    try:
        res = multilingual_elevation(
            raw_notes=req.raw_notes,
            craft_title=req.craft_title,
            category=req.category,
            materials=req.materials,
            origin_state=req.origin_state,
            artisan_language=req.artisan_language
        )
        return MultilingualElevationResponse(
            success=True,
            translations=res["translations"],
            tags=res["tags"],
            highlights=res["highlights"]
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Multilingual Elevation Error: {str(e)}")

class VoiceFacts(BaseModel):
    material: str = ""
    size: str = ""
    technique: str = ""
    time_taken_hours: Optional[float] = None
    colors: List[str] = Field(default_factory=list)
    uses: List[str] = Field(default_factory=list)
    story: str = ""
    price_hint: Optional[float] = None

class ListingFromVoiceRequest(BaseModel):
    audio_base64: Optional[str] = None
    text_input: Optional[str] = None
    image_base64: Optional[str] = None
    category: str = Field(default="")
    ui_language: str = Field(default="en")

class ListingFromVoiceResponse(BaseModel):
    success: bool = True
    transcript_native: str
    detected_language: str
    facts: VoiceFacts
    missing_facts: List[str]
    title: Dict[str, str]
    description: Dict[str, str]
    tags: List[str]

@router.post("/listing-from-voice", response_model=ListingFromVoiceResponse)
def api_listing_from_voice(req: ListingFromVoiceRequest):
    try:
        res = listing_from_voice(
            audio_base64=req.audio_base64,
            text_input=req.text_input,
            image_base64=req.image_base64,
            category=req.category,
            ui_language=req.ui_language
        )
        return ListingFromVoiceResponse(
            success=True,
            transcript_native=res["transcript_native"],
            detected_language=res["detected_language"],
            facts=VoiceFacts(**res["facts"]),
            missing_facts=res["missing_facts"],
            title=res["title"],
            description=res["description"],
            tags=res["tags"]
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Voice Listing Pipeline Error: {str(e)}")
