# How to Run KalaKrit

This guide provides step-by-step instructions to set up and run the entire KalaKrit multilingual artisan marketplace platform locally or using Docker.

---

## 🏛️ System Overview & Ports

| Service | Technology | Port | URL / Health Check |
| :--- | :--- | :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4 | `5173` | [http://localhost:5173](http://localhost:5173) |
| **Commerce Backend** | Node.js, Express, Prisma ORM | `5000` | [http://localhost:5000/api/health](http://localhost:5000/api/health) |
| **AI Microservice** | Python 3.10+, FastAPI, Google GenAI | `8000` | [http://localhost:8000/docs](http://localhost:8000/docs) · [Health](http://localhost:8000/api/v1/health) |
| **PostgreSQL Database** | PostgreSQL 16 (or Embedded Postgres) | `5432` | `localhost:5432` (db: `kalakrit`) |

---

## 📋 Prerequisites

Before you begin, ensure you have installed:
1. **Node.js** (v20.x or higher) & **npm**
2. **Python** (v3.10.x, v3.12.x, or v3.13.x) & **pip**
3. **Git**
4. *(Optional)* **Docker & Docker Compose** (for containerized setup)

---

## 🚀 Option A: Run with Docker Compose (Recommended)

The simplest way to start all services (PostgreSQL, Commerce Backend, AI Service, and React Frontend) together:

```bash
docker-compose up --build
```

Once running:
- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)
- **AI Docs (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)

To stop the containers:
```bash
docker-compose down
```

---

## 🛠️ Option B: Run Locally in Development Mode

Run each service in a separate terminal window.

### Step 1: Environment Variables Setup

Configure the `.env` files from their templates:

1. **Root / Backend**:
   ```bash
   cp .env.example backend/.env
   ```
   *(Ensure `DATABASE_URL="postgresql://postgres:password@localhost:5432/kalakrit?schema=public"`)*

2. **AI Microservice**:
   ```bash
   cp ai-service/env.example ai-service/.env
   ```
   *(Set your `GEMINI_API_KEY` in `ai-service/.env`)*

---

### Step 2: Start PostgreSQL & Commerce Backend

Open **Terminal 1**:

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Generate Prisma Client
npx prisma generate

# 3. Start persistent embedded PostgreSQL (if not using an external Postgres instance)
npx tsx scripts/start-db.ts
```

In another terminal (or background tab), start the Express server:

```bash
cd backend
npm run dev
```

*Expected output:*
```
[KalaKrit Commerce] Server listening on port 5000 in development mode
```
Verify health: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

### Step 3: Start FastAPI AI Microservice

Open **Terminal 2**:

```bash
cd ai-service

# 1. (Recommended) Create and activate a virtual environment
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Launch FastAPI server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

*Expected output:*
```
INFO: Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```
Verify interactive docs: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Step 4: Start React Frontend

Open **Terminal 3**:

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev
```

*Expected output:*
```
  VITE ready in ... ms
  ➜  Local:   http://localhost:5173/
```
Open [http://localhost:5173](http://localhost:5173) in your browser!

---

## 🔑 Demo User Accounts

All test accounts are pre-seeded in the database with the shared password **`Password123!`**:

| Role | Email | Password | What You Can Explore |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@kalakrit.in` | `Password123!` | Admin Portal: Live GMV metrics, artisan verification, catalog moderation |
| **Patron (Buyer)** | `ananya.patron@kalakrit.in` | `Password123!` | Explore Crafts, voice search with Sahayak, cart drawer, atomic checkout |
| **Artisan (Channapatna)** | `ramesh.artisan@kalakrit.in` | `Password123!` | Artisan Studio: Channapatna wooden toys, voice dictation, Gemini AI story elevation |
| **Artisan (Bidriware)** | `rashid.bidri@kalakrit.in` | `Password123!` | Artisan Studio: Pure silver inlay crafts |
| **Artisan (Jaipur)** | `leela.jaipur@kalakrit.in` | `Password123!` | Artisan Studio: Blue pottery ceramics |

---

## 🧪 Running the Test Suite

KalaKrit includes an automated test suite across all three layers:

```bash
# 1. Backend Integration Tests (Express + Prisma + PostgreSQL)
npm --prefix backend run test

# 2. AI Service Tests (Gemini Prompts + Multilingual Schemas)
cd ai-service && pytest tests/

# 3. Frontend Tests (React Testing Library + Vitest)
npm --prefix frontend run test
```

---

## 💡 Troubleshooting

- **PostgreSQL Port 5432 In Use**: If you already have PostgreSQL running locally, update `DATABASE_URL` in `backend/.env` with your Postgres credentials, or shut down the existing instance before running `scripts/start-db.ts`.
- **Gemini API Key**: If the AI story elevation or Sahayak voice returns fallback responses, verify that a valid `GEMINI_API_KEY` is provided in `ai-service/.env`.
- **Node Modules Missing Binaries**: If `tsx` or `vitest` command is not recognized, run `npm install` inside `backend/` and `frontend/`.
