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

# Start the AI service (runs on http://localhost:8000)
uvicorn main:app --reload --port 8000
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

The backend reads from `backend/.env`. The defaults work out of the box for local development:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/artisan_marketplace
JWT_SECRET=artisan_super_secret_key_2026
JWT_EXPIRE=30d
AI_SERVICE_URL=http://localhost:8000
```
