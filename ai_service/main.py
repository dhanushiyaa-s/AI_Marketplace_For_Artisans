from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import uvicorn
import os
import urllib.request
import json
import tempfile
import io
from dotenv import load_dotenv

# Load env variables
load_dotenv()

app = FastAPI(title="Artisan Marketplace AI Service")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for lazy model loading
_whisper_model = None
_translation_pipelines = {}
_embed_model = None

# Lazy loaders
def get_whisper_model():
    global _whisper_model
    if _whisper_model is None:
        try:
            from faster_whisper import WhisperModel
            model_size = os.environ.get("WHISPER_MODEL_SIZE", "base")
            print(f"Loading Whisper model: {model_size} on CPU...")
            _whisper_model = WhisperModel(model_size, device="cpu", compute_type="float32")
        except Exception as e:
            print(f"Error loading Whisper model: {e}")
            raise RuntimeError(f"Whisper STT model failed to load: {e}")
    return _whisper_model

def get_translation_pipeline(src_lang: str, tgt_lang: str):
    # NLLB-200 language code mapping:
    # en -> eng_Latn
    # hi -> hin_Deva
    # kn -> kan_Knda
    # ta -> tam_Taml
    # te -> tel_Telu
    lang_map = {
        "en": "eng_Latn",
        "hi": "hin_Deva",
        "kn": "kan_Knda",
        "ta": "tam_Taml",
        "te": "tel_Telu"
    }
    src_code = lang_map.get(src_lang[:2].lower(), "eng_Latn")
    tgt_code = lang_map.get(tgt_lang[:2].lower(), "eng_Latn")
    
    key = f"{src_code}_{tgt_code}"
    global _translation_pipelines
    if key not in _translation_pipelines:
        try:
            from transformers import pipeline
            model_name = "facebook/nllb-200-distilled-600M"
            print(f"Loading translation pipeline: {src_code} -> {tgt_code}...")
            _translation_pipelines[key] = pipeline(
                "translation",
                model=model_name,
                src_lang=src_code,
                tgt_lang=tgt_code,
                device=-1 # CPU
            )
        except Exception as e:
            print(f"Error loading translation model: {e}")
            raise RuntimeError(f"Translation model failed to load: {e}")
    return _translation_pipelines[key]

def get_embed_model():
    global _embed_model
    if _embed_model is None:
        try:
            from sentence_transformers import SentenceTransformer
            model_name = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
            print(f"Loading multilingual sentence transformer: {model_name}...")
            _embed_model = SentenceTransformer(model_name)
        except Exception as e:
            print(f"Error loading sentence-transformer model: {e}")
            raise RuntimeError(f"Sentence-transformer model failed to load: {e}")
    return _embed_model

# API structures
class ChatRequest(BaseModel):
    message: str
    language: str

class EnhanceDescriptionRequest(BaseModel):
    raw_english: str

class TranslateRequest(BaseModel):
    text: str
    source_language: str
    target_language: str = "en"

class SimilarProductsRequest(BaseModel):
    product_text: str
    candidates: list  # list of dicts: {"id": str, "text": str}

class SemanticSearchRequest(BaseModel):
    query: str
    candidates: list  # list of dicts: {"id": str, "text": str}

class GenerateTagsRequest(BaseModel):
    title: str
    description: str
    materials: list

class TextToSpeechRequest(BaseModel):
    text: str
    language: str

# LLM call routing
def call_gemini(prompt: str) -> str:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return ""
    
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
    headers = {"Content-Type": "application/json"}
    data = {
        "contents": [{
            "parts": [{"text": prompt}]
        }]
    }
    
    try:
        req = urllib.request.Request(
            url,
            data=json.dumps(data).encode("utf-8"),
            headers=headers,
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            text = res_data["candidates"][0]["content"]["parts"][0]["text"]
            return text.strip()
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        return ""

def call_local_llm(prompt: str) -> str:
    model_name = os.environ.get("LLM_MODEL_NAME", "mistral")
    url = "http://localhost:11434/api/generate"
    data = {
        "model": model_name,
        "prompt": prompt,
        "stream": False
    }
    try:
        req = urllib.request.Request(
            url,
            data=json.dumps(data).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=20) as response:
            res_data = json.loads(response.read().decode("utf-8"))
            return res_data.get("response", "").strip()
    except Exception as e:
        print(f"Error calling local Ollama LLM: {e}")
        return ""

def call_llm(prompt: str) -> str:
    use_local = os.environ.get("USE_LOCAL_MODELS", "true").lower() == "true"
    reply = ""
    if use_local:
        reply = call_local_llm(prompt)
    if not reply and os.environ.get("GEMINI_API_KEY"):
        print("Falling back to Gemini API...")
        reply = call_gemini(prompt)
    return reply

# Endpoints
@app.get("/")
def read_root():
    return {"message": "AI Microservice is running."}

@app.post("/ai/chat")
async def chat_with_artisan(request: ChatRequest):
    prompt = (
        f"You are a helpful AI assistant for KalaKrit, an artisan e-commerce marketplace. "
        f"The user prefers to communicate in language: {request.language}. "
        f"They said: '{request.message}'. "
        f"Respond politely and helper-like in that language. Help them manage products, understand orders, or answer questions. "
        f"Keep your responses concise, clear, and authentic."
    )
    reply = call_llm(prompt)
    if not reply:
        # Emergency local fallback if both fail
        lang_replies = {
            "hi": "नमस्ते! मैं अभी व्यस्त हूँ। कृपया बाद में प्रयास करें।",
            "kn": "ನಮಸ್ಕಾರ! ನಾನು ಈಗ ಕಾರ್ಯನಿರತನಾಗಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.",
            "ta": "வணக்கம்! நான் இப்போது பிஸியாக இருக்கிறேன். பின்னர் முயற்சிக்கவும்.",
            "te": "నమస్తే! నేను ప్రస్తుతం అందుబాటులో లేను. దయచేసి తర్వాత ప్రయత్నించండి.",
            "en": "Hello! I am having trouble connecting to my brain right now. Please try again in a moment."
        }
        reply = lang_replies.get(request.language.lower()[:2], lang_replies["en"])
        
    return {
        "success": True,
        "reply": reply,
        "language": request.language
    }

@app.post("/ai/enhance-description")
async def enhance_description(request: EnhanceDescriptionRequest):
    prompt = (
        f"You are a copywriter for KalaKrit, a high-end online marketplace for authentic Indian handmade crafts. "
        f"Enhance the following raw product details into a rich, appealing description highlighting heritage and authenticity: "
        f"'{request.raw_english}'. "
        f"CRITICAL CONSTRAINT: Do not invent any new facts or specifications (such as materials, price, dimensions, or origin details) that are not already present in the prompt. "
        f"Format your response EXACTLY as a JSON object with two keys: 'description' (the enhanced description paragraph) and 'tagline' (a short marketing tagline). "
        f"Do not include any Markdown tags or code blocks, output only the raw JSON."
    )
    result = call_llm(prompt)
    
    # Strip markdown if present
    if result.startswith("```"):
        lines = result.splitlines()
        if len(lines) > 2:
            if lines[0].startswith("```json"):
                result = "\n".join(lines[1:-1])
            else:
                result = "\n".join(lines[1:-1])
    
    try:
        data = json.loads(result.strip())
        enhanced = data.get("description", result)
        tagline = data.get("tagline", "Handmade authentic craft.")
    except Exception:
        # Fallback formatting if JSON parse fails
        enhanced = result if result else f"Exquisite handcrafted item: {request.raw_english}"
        tagline = "Handmade with legacy."
        
    return {
        "success": True,
        "enhancedDescription": enhanced,
        "aiTagline": tagline
    }

@app.post("/ai/translate")
async def translate_text(request: TranslateRequest):
    src = request.source_language[:2].lower()
    tgt = request.target_language[:2].lower()
    
    if src == tgt:
        return {"success": True, "translatedText": request.text}
        
    try:
        # Try local NLLB pipeline
        pipeline_fn = get_translation_pipeline(src, tgt)
        res = pipeline_fn(request.text)
        translated = res[0]['translation_text']
    except Exception as e:
        print(f"Local translation failed: {e}. Trying Gemini API fallback...")
        prompt = (
            f"Translate the following text from language code {request.source_language} to {request.target_language}. "
            f"Output ONLY the direct translation, do not add introductory text. "
            f"Text: '{request.text}'"
        )
        translated = call_gemini(prompt)
        if not translated:
            translated = f"[Translation fallback]: {request.text}"
            
    return {
        "success": True,
        "translatedText": translated
    }

@app.post("/ai/speech-to-text")
async def speech_to_text(audio: UploadFile = File(...), language: str = Form(...)):
    try:
        # Save file to a temporary location
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as temp_file:
            temp_file.write(await audio.read())
            temp_path = temp_file.name
            
        try:
            model = get_whisper_model()
            segments, info = model.transcribe(temp_path, beam_size=5)
            transcribed = "".join([segment.text for segment in segments]).strip()
            detected_lang = info.language
        finally:
            # Clean up temp file
            if os.path.exists(temp_path):
                os.remove(temp_path)
                
        return {
            "success": True,
            "transcribedText": transcribed if transcribed else "No speech detected.",
            "language": detected_lang
        }
    except Exception as e:
        print(f"STT Error: {e}")
        raise HTTPException(status_code=500, detail=f"Speech-to-text failed: {str(e)}")

@app.post("/ai/text-to-speech")
async def text_to_speech(request: TextToSpeechRequest):
    try:
        from gtts import gTTS
        # Map to gtts language codes
        lang_map = {
            "hi": "hi",
            "ta": "ta",
            "te": "te",
            "kn": "kn",
            "en": "en"
        }
        lang = lang_map.get(request.language.lower()[:2], "en")
        
        tts = gTTS(text=request.text, lang=lang)
        fp = io.BytesIO()
        tts.write_to_fp(fp)
        fp.seek(0)
        
        return StreamingResponse(fp, media_type="audio/mpeg")
    except Exception as e:
        print(f"TTS Error: {e}")
        raise HTTPException(status_code=500, detail=f"Text-to-speech failed: {str(e)}")

@app.post("/ai/similar-products")
async def similar_products(request: SimilarProductsRequest):
    try:
        model = get_embed_model()
        from sentence_transformers import util
        
        target_emb = model.encode(request.product_text, convert_to_tensor=True)
        candidate_texts = [c["text"] for c in request.candidates]
        candidate_embs = model.encode(candidate_texts, convert_to_tensor=True)
        
        cos_scores = util.cos_sim(target_emb, candidate_embs)[0]
        
        results = []
        for i, score in enumerate(cos_scores):
            results.append({
                "id": request.candidates[i]["id"],
                "score": float(score)
            })
            
        # Sort by score descending
        results.sort(key=lambda x: x["score"], reverse=True)
        return {"success": True, "results": results}
    except Exception as e:
        print(f"Similar products error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to compute similarity: {str(e)}")

@app.post("/ai/semantic-search")
async def semantic_search(request: SemanticSearchRequest):
    try:
        model = get_embed_model()
        from sentence_transformers import util
        
        query_emb = model.encode(request.query, convert_to_tensor=True)
        candidate_texts = [c["text"] for c in request.candidates]
        candidate_embs = model.encode(candidate_texts, convert_to_tensor=True)
        
        cos_scores = util.cos_sim(query_emb, candidate_embs)[0]
        
        results = []
        for i, score in enumerate(cos_scores):
            results.append({
                "id": request.candidates[i]["id"],
                "score": float(score)
            })
            
        # Sort by score descending
        results.sort(key=lambda x: x["score"], reverse=True)
        return {"success": True, "results": results}
    except Exception as e:
        print(f"Semantic search error: {e}")
        raise HTTPException(status_code=500, detail=f"Semantic search failed: {str(e)}")

@app.post("/ai/generate-tags")
async def generate_tags(request: GenerateTagsRequest):
    prompt = (
        f"Based on the product title '{request.title}', description '{request.description}', "
        f"and materials {', '.join(request.materials)}, generate a list of 5-8 descriptive tags "
        f"for this handmade Indian craft. "
        f"Format your response EXACTLY as a JSON array of strings (e.g. [\"tag1\", \"tag2\"]). "
        f"Do not include any Markdown tags or code blocks, output only the raw JSON."
    )
    result = call_llm(prompt)
    
    # Strip markdown if present
    if result.startswith("```"):
        lines = result.splitlines()
        if len(lines) > 2:
            if lines[0].startswith("```json"):
                result = "\n".join(lines[1:-1])
            else:
                result = "\n".join(lines[1:-1])
                
    try:
        tags = json.loads(result.strip())
        if not isinstance(tags, list):
            tags = []
    except Exception:
        # Fallback rule-based tagging
        tags = [m.lower() for m in request.materials] + ["handmade", "kalakrit"]
        
    return {
        "success": True,
        "tags": tags
    }

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
