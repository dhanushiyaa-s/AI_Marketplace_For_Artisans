# KalaKrit — AI-Powered Artisan Marketplace

An intelligent digital marketplace connecting artisans and customers. Artisans can describe their products in Hindi, Kannada, Tamil, or Telugu, and the AI assistant handles translation and description enhancement.

## Architecture

| Service | Stack | Port |
|---|---|---|
| **`frontend/`** | React 19, Vite, Tailwind CSS v4, Zustand | 5174 |
| **`backend/`** | Node.js, Express, MongoDB (Mongoose), JWT | 5000 |
| **`ai_service/`** | Python, FastAPI, Uvicorn | 8000 |

## Default Test Credentials

Once the backend starts, it auto-seeds the following accounts:

| Role | Email | Password |
|---|---|---|
| Artisan | `artisan@test.com` | `password123` |
| Customer | `customer@test.com` | `password123` |

---

## AI Pipeline & Model Configuration

KalaKrit uses a fully open-source local machine learning pipeline inside `ai_service/`. No paid API tokens are required.

### 1. Lazy Loading & Resource Management
To ensure the microservice boots instantly and does not consume system memory when idle, all AI models are **lazy-loaded on-demand**. Models are initialized only when their respective endpoints are called for the first time and remain cached in memory for subsequent requests.

### 2. Hugging Face Models & Local Caching
The pipeline uses the following models:
- **Speech-to-Text (STT):** `Systran/faster-whisper-small` (Whisper model compiled for faster execution).
- **Translation:** Meta's `facebook/nllb-200-distilled-600M` (translates regional Indian languages to English).
- **Semantic Similarity Search:** `sentence-transformers/all-MiniLM-L6-v2` (calculates embeddings for product recommendation).
- **Text-to-Speech (TTS):** Google TTS (`gTTS`) generates spoken responses dynamically.

Models are automatically downloaded on first use and cached locally under:
- Windows: `C:\Users\<Username>\.cache\huggingface\hub\` and `C:\Users\<Username>\.cache\torch\sentence_transformers\`
- macOS/Linux: `~/.cache/huggingface/hub/` and `~/.cache/torch/sentence_transformers/`

### 3. Local LLM (Ollama Chatbot Companion)
The multilingual assistant utilizes a local LLM via **Ollama**.
- **Prerequisite:** Install [Ollama](https://ollama.com/) and run the service.
- **Model Setup:** Pull the default model by running:
  ```bash
  ollama pull llama3
  ```
- **Configuration:** By default, the service connects to `http://localhost:11434` and queries `llama3` (customizable in `ai_service/.env`).

### 4. CPU & RAM Requirements
The AI service utilizes optimized PyTorch execution pipelines tailored for CPU:
- **GPU:** Not required. Run-time compiles direct C++ bindings for inference.
- **RAM:** Minimum 8GB RAM is recommended. 16GB+ RAM is ideal when running Ollama and the FastAPI service concurrently.

---

## How to Run

Open **three terminal windows**, one for each service. Run them in this order.

### 1. Backend (Node.js)

The backend auto-starts an in-memory MongoDB database if no local MongoDB is running, so no separate database setup is required.

```bash
cd backend

# Install dependencies (first time only)
npm install

# Start the backend server (runs on http://localhost:5000)
npm run dev

# Run Jest tests
npm test
```

> **Note:** To use a persistent database, update `MONGO_URI` in `backend/.env` to point to a MongoDB Atlas connection string.

---

### 2. AI Service (Python)

```bash
cd ai_service

# Create a Python virtual environment (first time only)
python -m venv venv2

# Activate the virtual environment
# On Windows:
venv2\Scripts\activate
# On macOS/Linux:
# source env/bin/activate

# Install dependencies (first time only)
pip install -r requirements.txt

# Install test dependencies (first time only)
pip install pytest

# Start the AI service (runs on http://localhost:8000)
uvicorn main:app --reload --port 8000

# Run unit tests
pytest test_main.py
```

---

### 3. Frontend (React)

```bash
cd frontend

# Install dependencies (first time only)
npm install

# Start the development server (runs on http://localhost:5174)
npm run dev
```

Then open **http://localhost:5174** in your browser.

---

## Environment Variables

### Backend (`backend/.env`)
Create `backend/.env` based on `backend/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/artisan_marketplace
JWT_SECRET=artisan_super_secret_key_2026
JWT_EXPIRE=30d
AI_SERVICE_URL=http://localhost:8000
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
```

### AI Service (`ai_service/.env`)
Create `ai_service/.env` based on `ai_service/.env.example`:
```env
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3
```
