from app.config import settings
from fastapi import APIRouter, HTTPException, status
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
    listing_from_voice,
    enhance_artisan_bio,
    translate_text,
    enhance_craft_notes,
    stage_a_preflight,
    stage_b_multilingual_listing
)
from app.services.quota_service import quota_service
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
    description: str = ""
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
    success: bool = True
    language: str = "en"

class EmbeddingsRequest(BaseModel):
    texts: List[str] = Field(..., min_length=1, description="List of texts to vectorize")
    task_type: str = Field(default="RETRIEVAL_DOCUMENT", description="Task type: RETRIEVAL_DOCUMENT or RETRIEVAL_QUERY")
    dimensions: Optional[int] = Field(default=None, description="Output dimensionality, defaults to settings.EMBEDDING_DIMENSIONS (768)")

class EmbeddingsResponse(BaseModel):
    success: bool = True
    count: int
    dimensions: int
    model: str = "gemini-embedding-001"
    task_type: str = "RETRIEVAL_DOCUMENT"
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
    intent: Optional[Dict[str, Any]] = None
    total_candidates: Optional[int] = None
    passed_candidates: Optional[int] = None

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
    suggested_title: Optional[str] = ""
    suggested_materials: List[str] = Field(default_factory=list)
    suggested_technique: str = ""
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
            description=result.get("description", result["story"]),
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
            quick_replies=result["quick_replies"],
            success=True,
            language=req.language
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Sahayak Assistant Error: {str(e)}")

@router.post("/embeddings", response_model=EmbeddingsResponse)
def api_embeddings(req: EmbeddingsRequest):
    try:
        target_dim = req.dimensions or settings.EMBEDDING_DIMENSIONS
        vectors = generate_embeddings(
            req.texts,
            task_type=req.task_type,
            output_dimensionality=target_dim
        )
        dims = len(vectors[0]) if vectors else target_dim
        return EmbeddingsResponse(
            success=True,
            count=len(vectors),
            dimensions=dims,
            model=settings.EMBEDDING_MODEL_NAME,
            task_type=req.task_type,
            embeddings=vectors
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Embedding Error: {str(e)}")

@router.post("/semantic-search", response_model=SemanticSearchResponse)
def api_semantic_search(req: SemanticSearchRequest):
    try:
        ranked, intent, total_cand, passed_cand = rank_products_by_similarity(
            req.query, req.products, req.top_k, return_meta=True
        )
        return SemanticSearchResponse(
            success=True,
            query=req.query,
            count=len(ranked),
            results=ranked,
            model="gemini-embedding-001",
            intent=intent,
            total_candidates=total_cand,
            passed_candidates=passed_cand
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Semantic Search Error: {str(e)}")

@router.post("/quality-check", response_model=QualityCheckResponse)
def api_quality_check(req: QualityCheckRequest):
    # Payload size and MIME limit validation (P3.o)
    raw_b64 = req.image_base64
    MAX_IMAGE_BASE64_LEN = 14 * 1024 * 1024
    if len(raw_b64) > MAX_IMAGE_BASE64_LEN:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image payload exceeds maximum allowed size of 10MB."
        )

    valid_mime_prefixes = ("data:image/jpeg", "data:image/png", "data:image/webp", "data:image/jpg")
    if raw_b64.startswith("data:"):
        if not any(raw_b64.startswith(p) for p in valid_mime_prefixes):
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail="Unsupported image media type. Only JPEG, PNG, or WebP images are supported."
            )

    try:
        res = check_image_quality(req.image_base64, req.language, req.title)
        return QualityCheckResponse(
            success=True,
            clear=res["clear"],
            issues=res["issues"],
            tip=res["tip"],
            category_guess=res["category_guess"],
            suggested_title=res.get("suggested_title", ""),
            title_match=res.get("title_match", True),
            title_match_note=res.get("title_match_note", "")
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Quality Check Error: {str(e)}")

@router.post("/transcribe-audio", response_model=TranscribeAudioResponse)
def api_transcribe_audio(req: TranscribeAudioRequest):
    # Payload size and MIME limit validation (P3.o)
    raw_b64 = req.audio_base64
    MAX_AUDIO_BASE64_LEN = 20 * 1024 * 1024
    if len(raw_b64) > MAX_AUDIO_BASE64_LEN:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Audio payload exceeds maximum allowed size of 15MB."
        )

    allowed_audio_mimes = ["audio/webm", "audio/mp4", "audio/wav", "audio/mpeg", "audio/ogg", "audio/x-m4a"]
    if req.mime_type.lower() not in allowed_audio_mimes:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported audio MIME type '{req.mime_type}'. Supported types: {', '.join(allowed_audio_mimes)}."
        )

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

# Trust & Safety Moderation Endpoints
from app.services.moderation_service import (
    moderate_content,
    moderate_product,
    moderate_artisan
)

class ModerateContentRequest(BaseModel):
    content: str = Field(..., description="Text content to evaluate (review, comment, description)")
    content_type: str = Field(default="text", description="Type of content: review, comment, description, note")
    context: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Metadata or author context")

class ModerateContentResponse(BaseModel):
    is_violating: bool
    risk_score: float
    risk_level: str
    categories: List[str] = Field(default_factory=list)
    reasons: List[str] = Field(default_factory=list)

@router.post("/moderate/content", response_model=ModerateContentResponse)
def api_moderate_content(req: ModerateContentRequest):
    try:
        res = moderate_content(
            content=req.content,
            content_type=req.content_type,
            context=req.context
        )
        return ModerateContentResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Content Moderation Error: {str(e)}")

class ModerateProductRequest(BaseModel):
    title: str = Field(..., description="Product title")
    description: str = Field(default="", description="Product description")
    category: str = Field(default="", description="Craft category name")
    materials: List[str] = Field(default_factory=list, description="List of materials")
    origin_state: str = Field(default="", description="Origin state")
    image_base64: Optional[str] = Field(default=None, description="Primary product photo in base64")

class ModerateProductResponse(BaseModel):
    risk_score: float
    risk_level: str
    categories: List[str] = Field(default_factory=list)
    reasons: List[str] = Field(default_factory=list)
    confidence: float = 0.85

@router.post("/moderate/product", response_model=ModerateProductResponse)
def api_moderate_product(req: ModerateProductRequest):
    try:
        res = moderate_product(
            title=req.title,
            description=req.description,
            category=req.category,
            materials=req.materials,
            origin_state=req.origin_state,
            image_base64=req.image_base64
        )
        return ModerateProductResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Product Moderation Error: {str(e)}")

class ModerateArtisanRequest(BaseModel):
    full_name: str = Field(..., description="Artisan or guild name")
    craft_title: str = Field(..., description="Claimed craft title")
    bio: str = Field(default="", description="Artisan bio or background narrative")
    region: str = Field(default="", description="Cluster region")
    state: str = Field(default="", description="State of origin")
    languages: List[str] = Field(default_factory=list, description="Languages spoken")

class ModerateArtisanResponse(BaseModel):
    risk_score: float
    risk_level: str
    categories: List[str] = Field(default_factory=list)
    reasons: List[str] = Field(default_factory=list)

@router.post("/moderate/artisan", response_model=ModerateArtisanResponse)
def api_moderate_artisan(req: ModerateArtisanRequest):
    try:
        res = moderate_artisan(
            full_name=req.full_name,
            craft_title=req.craft_title,
            bio=req.bio,
            region=req.region,
            state=req.state,
            languages=req.languages
        )
        return ModerateArtisanResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Artisan Moderation Error: {str(e)}")


class EnhanceArtisanBioRequest(BaseModel):
    bio: str = Field(..., description="Artisan raw or spoken bio text")
    input_language: Optional[str] = Field(default=None, description="Optional hinted language code: kn, hi, en")


class EnhanceArtisanBioResponse(BaseModel):
    success: bool = True
    detected_language: str
    detected_language_code: str
    original_bio: str
    translated_bio: str
    enhanced_bio: str
    provider: str = "gemini"
    is_ai_generated: bool = True


@router.post("/ai/enhance-artisan-bio", response_model=EnhanceArtisanBioResponse)
@router.post("/enhance-artisan-bio", response_model=EnhanceArtisanBioResponse)
def api_enhance_artisan_bio(req: EnhanceArtisanBioRequest):
    try:
        res = enhance_artisan_bio(
            bio=req.bio,
            input_language=req.input_language
        )
        return EnhanceArtisanBioResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Artisan Bio Enhancement Error: {str(e)}")


class TranslateTextRequest(BaseModel):
    text: str = Field(..., description="Text to translate faithfully")
    target_language: str = Field(default="en", description="Target language code: en, kn, hi")
    source_language: Optional[str] = Field(default=None, description="Optional source language")


class TranslateTextResponse(BaseModel):
    success: bool = True
    translated_text: str
    detected_source_language: str = "en"
    provider: str = "gemini"
    is_ai_generated: bool = True


@router.post("/ai/translate-text", response_model=TranslateTextResponse)
@router.post("/translate-text", response_model=TranslateTextResponse)
def api_translate_text(req: TranslateTextRequest):
    try:
        res = translate_text(
            text=req.text,
            target_language=req.target_language,
            source_language=req.source_language
        )
        return TranslateTextResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Text Translation Error: {str(e)}")


class EnhanceCraftNotesRequest(BaseModel):
    notes: str = Field(..., description="Artisan raw or spoken product description / craft notes")
    input_language: Optional[str] = Field(default=None, description="Optional hinted language code: kn, hi, en")


class EnhanceCraftNotesResponse(BaseModel):
    success: bool = True
    detected_language: str
    detected_language_code: str
    original_text: str
    translated_text: str
    enhanced_text: str
    provider: str = "gemini"
    is_ai_generated: bool = True


@router.post("/ai/enhance-craft-notes", response_model=EnhanceCraftNotesResponse)
@router.post("/enhance-craft-notes", response_model=EnhanceCraftNotesResponse)
def api_enhance_craft_notes(req: EnhanceCraftNotesRequest):
    try:
        res = enhance_craft_notes(
            notes=req.notes,
            input_language=req.input_language
        )
        return EnhanceCraftNotesResponse(**res)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Craft Notes Enhancement Error: {str(e)}")




class StageAListingRequest(BaseModel):
    title: Optional[str] = Field(default="", description="Entered craft title")
    notes: Optional[str] = Field(default="", description="Artisan craft notes or spoken keywords")
    image_base64: Optional[str] = Field(default=None, description="Craft photograph in base64")
    language: str = Field(default="en", description="UI language code: kn, hi, en")
    category: Optional[str] = Field(default=None, description="Optional hinted craft category")


class StageAListingResponse(BaseModel):
    success: bool = True
    quality_check: Dict[str, Any]
    title_image_match: Dict[str, Any]
    category_suggestion: Dict[str, Any]
    cached: bool = False


class StageBListingRequest(BaseModel):
    audio_base64: Optional[str] = Field(default=None, description="Spoken voice audio base64")
    transcript: Optional[str] = Field(default=None, description="Transcribed or typed artisan notes")
    category: str = Field(..., description="Confirmed craft category")
    image_base64: Optional[str] = Field(default=None, description="Craft photograph")
    artisan_confirmed_facts: Optional[Dict[str, Any]] = Field(default=None, description="Confirmed facts from artisan")
    ui_language: str = Field(default="en", description="UI language code: kn, hi, en")


class StageBListingResponse(BaseModel):
    success: bool = True
    transcript_native: str
    detected_language: str
    facts: VoiceFacts
    missing_facts: List[str]
    title: Dict[str, str]
    description: Dict[str, str]
    tags: List[str]
    cached: bool = False


class AIUsageResponse(BaseModel):
    success: bool = True
    data: Dict[str, Any]


@router.post("/listing/stage-a", response_model=StageAListingResponse)
def api_listing_stage_a(req: StageAListingRequest):
    try:
        res = stage_a_preflight(
            title=req.title or "",
            notes=req.notes or "",
            image_base64=req.image_base64,
            language=req.language,
            category=req.category
        )
        return StageAListingResponse(
            success=True,
            quality_check=res["quality_check"],
            title_image_match=res["title_image_match"],
            category_suggestion=res["category_suggestion"],
            cached=res.get("cached", False)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Listing Stage A Error: {str(e)}")


@router.post("/listing/stage-b", response_model=StageBListingResponse)
def api_listing_stage_b(req: StageBListingRequest):
    try:
        res = stage_b_multilingual_listing(
            audio_base64=req.audio_base64,
            transcript=req.transcript,
            category=req.category,
            image_base64=req.image_base64,
            artisan_confirmed_facts=req.artisan_confirmed_facts,
            ui_language=req.ui_language
        )
        return StageBListingResponse(
            success=True,
            transcript_native=res["transcript_native"],
            detected_language=res["detected_language"],
            facts=VoiceFacts(**res["facts"]),
            missing_facts=res["missing_facts"],
            title=res["title"],
            description=res["description"],
            tags=res["tags"],
            cached=res.get("cached", False)
        )
    except RuntimeError as re:
        if "quota" in str(re).lower():
            raise HTTPException(status_code=429, detail=str(re))
        raise HTTPException(status_code=500, detail=str(re))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Listing Stage B Error: {str(e)}")


@router.get("/usage", response_model=AIUsageResponse)
def api_get_ai_usage():
    return AIUsageResponse(
        success=True,
        data=quota_service.get_stats()
    )
