from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import os
import urllib.request
import json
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

class ChatRequest(BaseModel):
    message: str
    language: str

class EnhanceDescriptionRequest(BaseModel):
    raw_english: str

class TranslateRequest(BaseModel):
    text: str
    source_language: str
    target_language: str = "en"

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

@app.get("/")
def read_root():
    return {"message": "AI Microservice is running."}

@app.post("/ai/chat")
async def chat_with_artisan(request: ChatRequest):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        # Mock language translation replies
        lang_replies = {
            "hi": "नमस्ते! मैं आपकी सहायता कैसे कर सकता हूँ?",
            "kn": "ನಮಸ್ಕಾರ! ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
            "ta": "வணக்கம்! நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?",
            "te": "నమస్తే! నేను మీకు ఎలా సహాయపడగలను?",
            "en": "Hello! How can I assist you today?"
        }
        reply = lang_replies.get(request.language.lower()[:2], lang_replies["en"])
        return {
            "success": True, 
            "reply": f"{reply} (Mock mode. Add GEMINI_API_KEY in ai_service/.env to enable real chat)",
            "language": request.language
        }
    
    prompt = (
        f"You are a helpful AI assistant for KalaKrit, an artisan e-commerce marketplace. "
        f"The user prefers to communicate in language code: {request.language}. "
        f"They said: '{request.message}'. "
        f"Respond politely and helpful in that language. Help them manage products, understand orders, or answer questions."
    )
    reply = call_gemini(prompt)
    if not reply:
        reply = "Sorry, I am having trouble understanding right now. Please try again."
        
    return {
        "success": True,
        "reply": reply,
        "language": request.language
    }

@app.post("/ai/enhance-description")
async def enhance_description(request: EnhanceDescriptionRequest):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        enhanced = f"Exquisite Handcrafted Masterpiece: {request.raw_english}. Made by skilled Indian artisans using heritage methodologies. Ideal for adding a touch of traditional luxury to modern living space."
        tagline = "Handmade with legacy."
        return {
            "success": True,
            "enhancedDescription": enhanced,
            "aiTagline": tagline
        }
    
    prompt = (
        f"You are a copywriter for KalaKrit, a high-end online marketplace for authentic Indian handmade crafts. "
        f"Enhance the following raw product details into a rich, appealing description highlighting heritage and authenticity: "
        f"'{request.raw_english}'. "
        f"Format your response EXACTLY as a JSON object with two keys: 'description' (the enhanced description paragraph) and 'tagline' (a short marketing tagline). "
        f"Do not include any Markdown tags or code blocks, output only the raw JSON."
    )
    result = call_gemini(prompt)
    
    # Strip markdown code fencing if gemini returned it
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
        enhanced = result
        tagline = "Exquisitely handcrafted."
        
    return {
        "success": True,
        "enhancedDescription": enhanced,
        "aiTagline": tagline
    }

@app.post("/ai/translate")
async def translate_text(request: TranslateRequest):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        translated = f"[Simulated Translation to {request.target_language}]: {request.text}"
        return {
            "success": True,
            "translatedText": translated
        }
        
    prompt = (
        f"Translate the following text from language code {request.source_language} to {request.target_language}. "
        f"Output ONLY the direct translation, do not add introductory text. "
        f"Text: '{request.text}'"
    )
    translated = call_gemini(prompt)
    if not translated:
        translated = request.text
        
    return {
        "success": True,
        "translatedText": translated
    }

@app.post("/ai/speech-to-text")
async def speech_to_text(audio: UploadFile = File(...), language: str = Form(...)):
    # Simulating Speech-to-Text since loading local whisper model takes high RAM/GPU
    # Return translated transcription text for demo
    sample_transcriptions = {
        "hi": "यह सुंदर हस्तनिर्मित नीली मिट्टी का बर्तन है।",
        "kn": "ಇದು ಸುಂದರವಾದ ಕೈಯಿಂದ ಮಾಡಿದ ಮಣ್ಣಿನ ಪಾತ್ರೆ.",
        "ta": "இது ஒரு அழகான கைவினை மண்பாண்டம்.",
        "te": "ఇది ఒక అందమైన చేతితో తయారు చేసిన మట్టి పాత్ర.",
        "en": "This is a beautiful handcrafted pottery item."
    }
    transcribed = sample_transcriptions.get(language.lower()[:2], sample_transcriptions["en"])
    return {
        "success": True,
        "transcribedText": transcribed,
        "language": language
    }

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
