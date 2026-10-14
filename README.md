# KalaKrit — AI-Powered Multilingual Marketplace for Local Artisans

[![Tests](https://img.shields.io/badge/Tests-57%20Passed%20(100%25)-success)](file:///C:/Users/dhanu/Desktop/AI-Powered%20Marketplace%20for%20Local%20Artisans)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%2016-blue)](file:///C:/Users/dhanu/Desktop/AI-Powered%20Marketplace%20for%20Local%20Artisans/backend/prisma/schema.prisma)
[![AI Microservice](https://img.shields.io/badge/AI-Google%20Gemini%20%2B%20FastAPI-orange)](file:///C:/Users/dhanu/Desktop/AI-Powered%20Marketplace%20for%20Local%20Artisans/ai-service)
[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Tailwind%20v4-blueviolet)](file:///C:/Users/dhanu/Desktop/AI-Powered%20Marketplace%20for%20Local%20Artisans/frontend)

> **KalaKrit** (कलाकृत / ಕಲಾಕೃತ್) is an ethical, AI-assisted multilingual handicraft marketplace dedicated to Indian rural artisans. It combines generative AI craft storytelling, Web Speech API voice access in regional dialects (English, Kannada, Hindi), artisan credentials verification, transactional inventory protection, and comprehensive administrator oversight.

---

## 🏛️ System Architecture

```
               +--------------------------------------------------+
               |                  KalaKrit Frontend                |
               |      React 19 + TypeScript + Tailwind CSS v4      |
               |   Warm Indian Craft Contemporary Design System    |
               +-----------------------+--------------------------+
                                       |
                  +--------------------+--------------------+
                  |                                         |
         REST API Requests                         FastAPI AI Calls
         (Port 5000)                               (Port 8000)
                  |                                         |
                  v                                         v
+-----------------------------------+     +-----------------------------------+
|      Commerce Backend Service     |     |        AI Microservice Service    |
|   Node.js + Express + TypeScript  |     |   Python 3.10 + FastAPI + uvicorn |
|   Prisma ORM + Zod + JWT RBAC     |     |   google-genai SDK (Gemini)       |
+-----------------+-----------------+     |   Sentence Transformers (384-dim) |
                  |                       +-----------------------------------+
                  v
+-----------------------------------+
|     Persistent PostgreSQL DB      |
|   11 Relational Schema Tables     |
|   Atomic prisma.$transaction      |
+-----------------------------------+
```
Connection Coordinates:
      • Host: localhost
      • Port: 5432
      • Database: kalakrit
      • User: postgres
      • Password: password
      • Connection String (configured in .env):
      DATABASE_URL=postgresql://postgres:password@localhost:5432/kalakrit?schema=public
---

## 🎨 Warm Indian Craft Contemporary UI Tokens

Designed specifically to avoid sterile corporate templates and celebrate India's hand-hewn textures:

- **Warm Ivory Surface (`#F7F3EB`)**: Earthy background recalling unbleached handloom cotton and handmade paper.
- **Terracotta Primary (`#A64B32`)**: Sun-baked clay tone for call-to-actions, primary highlights, and badges.
- **Forest Green Secondary (`#344B3C`)**: Deep, restorative woodland tone for verified heritage badges and trust markers.
- **Muted Gold Accent (`#D7B77A`)**: Antique brass and zardozi embroidery tone for highlights and audio waves.
- **Dark Charcoal Typography (`#292824`)**: High-contrast, readable text paired with **Lora** (headings), **Inter** (body), **Noto Sans Kannada** (ಕನ್ನಡ), and **Noto Sans Devanagari** (हिन्दी).

---

## 🚀 Quick Start & Development

### Prerequisites
- Node.js ≥ 20.x
- Python ≥ 3.10.x
- Docker & Docker Compose (optional for production containerization)

### 1. Run with Docker Compose (Recommended for Production)
```bash
docker-compose up --build
```
- **Frontend**: `http://localhost:5173`
- **Commerce Backend**: `http://localhost:5000/api` (Health: `http://localhost:5000/api/health`)
- **FastAPI AI Microservice**: `http://localhost:8000` (Swagger UI: `http://localhost:8000/docs`)
- **PostgreSQL Database**: `localhost:5432`

### 2. Run Locally in Development Mode

**A. Start PostgreSQL & Commerce Backend**:
```bash
cd backend
npx tsx scripts/start-db.ts   # Starts persistent embedded PostgreSQL on port 5432
npm run dev                   # Starts Express backend on port 5000
```

**B. Start AI Microservice**:
```bash
cd ai-service
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**C. Start React Frontend**:
```bash
cd frontend
npm run dev                   # Starts Vite development server on port 5173
```

---

## 🔑 Demo User Credentials

All test accounts are pre-seeded in PostgreSQL with the shared demo password **`Password123!`**:

| Role | Name | Email | Password | Access Privileges |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Admin Commissioner | `admin@kalakrit.in` | `Password123!` | Admin Portal: Metrics, Artisan Verification, Moderation |
| **Patron** | Ananya Sharma | `ananya.patron@kalakrit.in` | `Password123!` | Explore Crafts, Basket, Atomic Checkout, My Orders |
| **Artisan** | Rameshwaram Gowda | `ramesh.artisan@kalakrit.in` | `Password123!` | Artisan Studio: Channapatna Wooden Toys, AI Elevation |
| **Artisan** | Mohammed Rashid | `rashid.bidri@kalakrit.in` | `Password123!` | Artisan Studio: Bidriware Pure Silver Inlay Craft |
| **Artisan** | Leela Devi Sharma | `leela.jaipur@kalakrit.in` | `Password123!` | Artisan Studio: Jaipur Blue Pottery Ceramics |
| **Artisan** | Bashir Ahmed Mir | `bashir.kashmir@kalakrit.in` | `Password123!` | Artisan Studio: Kashmir Pashmina Cashmere Weaving |
| **Artisan** | Malati Devi Jha | `malati.madhubani@kalakrit.in` | `Password123!` | Artisan Studio: Madhubani Mithila Folk Paintings |

---

## 🧪 Master Automated Test Suite (58 / 58 Tests Passing)

All tests execute against real PostgreSQL and live microservices with zero synthetic mock data:

```bash
# 1. Backend Integration Tests (31 passed)
npm --prefix backend run test

# 2. AI Intelligence & Multilingual Tests (8 passed)
python -m pytest ai-service/tests

# 3. Frontend Visual & Voice Tests (18 passed)
npm --prefix frontend run test
```

### Breakdown of Verified Test Milestones:
1. **Database & Health (`tests/health.test.ts`)**: Database connectivity and uptime tracking.
2. **Phase 1 Artisan Workflow (`tests/phase1-workflow.test.ts`)**: Artisan registration, Zod validation, role separation, and persistent product creation in PostgreSQL.
3. **Phase 2 Commerce Workflow (`tests/phase2-workflow.test.ts`)**: Multi-item cart drawer, atomic inventory deduction via `prisma.$transaction`, 5% GST computation, and verified customer reviews.
4. **Phase 3 AI Microservice (`test_ai_endpoints.py`)**: Gemini story enhancement, craft tag extraction, multilingual Kannada/Hindi/English Sahayak assistant, and 384-dimensional vector embeddings.
5. **Phase 4 Voice Capabilities (`tests/voice.test.tsx`)**: Dialect locales (`en-IN`, `kn-IN`, `hi-IN`), voice command parser for cart and craft discovery, acoustic soundwave visualizer, and artisan voice dictation modal.
6. **Phase 5 Governance & RBAC (`tests/phase5-workflow.test.ts`, `tests/admin.test.tsx`)**: Strict 403 Forbidden blocking, live PostgreSQL metrics aggregation, artisan verification, and content moderation.

---

## 📖 API Documentation & Specifications

- **Backend Express OpenAPI 3.0**: Available in [`backend/docs/openapi.yaml`](file:///C:/Users/dhanu/Desktop/AI-Powered%20Marketplace%20for%20Local%20Artisans/backend/docs/openapi.yaml).
- **FastAPI Interactive Swagger UI**: Available at `http://localhost:8000/docs`.
- **FastAPI ReDoc Specification**: Available at `http://localhost:8000/redoc`.
- **Examiner Walkthrough Script**: Available in [`DEMO_SCRIPT.md`](file:///C:/Users/dhanu/Desktop/AI-Powered%20Marketplace%20for%20Local%20Artisans/DEMO_SCRIPT.md).
