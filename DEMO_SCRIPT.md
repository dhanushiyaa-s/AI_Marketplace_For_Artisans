# KalaKrit — End-to-End Demonstration & Evaluation Script

> **Project Title**: KalaKrit — AI-Powered Multilingual Marketplace for Local Artisans  
> **Target Audience**: Academic Reviewers, Evaluators, Engineering Auditors, and Demo Presenters  
> **Total Test Suite**: 57 / 57 Automated Tests Passing (100% Green)

---

## 🚀 Scenario 0: Environment Health & Zero-Mock Verification

Before launching the user journey, verify that all three microservices and the persistent PostgreSQL database engine are operational:

1. **Backend Test Suite (31 Tests)**:
   ```bash
   npm --prefix backend run test
   ```
   *Expected Outcome*: 100% pass across health check, Phase 1 artisan workflow, Phase 2 checkout transactions, and Phase 5 admin RBAC.

2. **AI Microservice Test Suite (8 Tests)**:
   ```bash
   python -m pytest ai-service/tests
   ```
   *Expected Outcome*: 100% pass across Gemini cultural prompts, multilingual Kannada/Hindi/English responses, and 384-dim embeddings.

3. **Frontend Test Suite (18 Tests)**:
   ```bash
   npm --prefix frontend run test
   ```
   *Expected Outcome*: 100% pass across Warm Indian Craft visual foundation, marketplace catalog, voice commands, and admin moderation.

---

## 🎭 Scenario 1: The Rural Artisan Journey ("From Mother Tongue to Global Listing")

*Persona*: **Rameshwaram Gowda**, a master lacquerware craftsman from Channapatna, Karnataka, who speaks Kannada and wants to list a traditional hand-turned rocking horse without typing complex English.

1. **Access Artisan Studio**:
   - In the top header navigation, click **"Artisan Studio"**.
   - Notice the craft cataloging form styled in Warm Indian Craft Contemporary tokens (Warm Ivory, Terracotta, Forest Green).

2. **Native Voice Dictation**:
   - In the **"Artisan Raw Craft Notes"** section, tap the **"🎤 Speak Notes"** button.
   - Select **"ಕನ್ನಡ (Kannada)"** as the speaking dialect.
   - Tap the microphone icon: observe the **Acoustic Soundwave Visualizer** pulsing in real-time.
   - Speak or test the transcription:
     > *"ಚನ್ನಪಟ್ಟಣದ ನೈಸರ್ಗಿಕ ಆಲೆ ಮರದಿಂದ ಮಾಡಿದ ಕುದುರೆ ಆಟಿಕೆ. ಸಾವಯವ ತರಕಾರಿ ಬಣ್ಣಗಳನ್ನು ಬಳಸಲಾಗಿದೆ."*
   - Tap **"Apply to Product Story"**: the spoken transcription populates the raw notes instantly.

3. **Gemini AI Story Elevation**:
   - Click the **"✨ Elevate Story with AI"** button.
   - KalaKrit calls the FastAPI AI microservice (`/api/v1/ai/enhance-description`).
   - The raw notes are elevated into an authentic, evocative cultural narrative celebrating Channapatna's lathe-turning heritage, organic Wrightia tinctoria wood, and vegetable lacquer dyes—without hallucinating synthetic materials.

4. **Automatic Craft Tag Generation**:
   - Click **"Auto-Generate Tags"**.
   - Tags like `Handcrafted`, `Eco-Friendly Toys`, `Vegetable Dyes`, and `Channapatna` appear as gold badges.

5. **Publish to PostgreSQL**:
   - Click **"Publish Craft to KalaKrit Marketplace"**.
   - The product is recorded in PostgreSQL with `status: PUBLISHED`.

---

## 🛍️ Scenario 2: The Customer Experience & Voice Navigation

*Persona*: **Ananya Sharma**, a conscious customer searching for authentic, verified Indian crafts.

1. **Multilingual Voice Search**:
   - Click the **"Ask Sahayak"** button in the top navigation.
   - Select **"ಕನ್ನಡ"** or **"हिन्दी"** or **"EN"**.
   - Click the microphone and say:
     > *"Show wooden toys"* (or *"ಚನ್ನಪಟ್ಟಣ ಆಟಿಕೆಗಳು"* / *"खिलौने दिखाओ"*).
   - **Voice Command Parser**: Sahayak responds politely in the selected dialect and automatically dispatches navigation to the **Catalog** with category filtered to Channapatna Toys!

2. **Craft Authenticity & Regional Discovery**:
   - On the Explore page, use category filters or smart semantic search.
   - Inspect the artisan origin state and workshop details on the product card.
   - Click on the product card to open the **Product Detail Modal**:
     - View the full artisan craft story, origin state (*Karnataka*), authentic materials (*Aale Mara Wood, Vegetable Lacquer*), dimensions, and verified artisan attribution.

3. **Atomic Cart & Zero-Race Condition Checkout**:
   - Click **"Add to Shopping Cart"**: the slide-over **Cart Drawer** appears.
   - Notice the transparent fee breakdown:
     - Subtotal (₹)
     - 5% Craft GST (calculated server-side)
     - Free Shipping threshold (Free for orders ≥ ₹1,000, otherwise flat ₹100).
   - Click **"Confirm & Place Order"**:
     - PostgreSQL executes an atomic `prisma.$transaction`.
     - Stock is decremented cleanly in PostgreSQL to prevent overselling.
     - Payment record `DEMO_RECORDED` is generated with a unique transaction reference.
     - Purchased items are automatically purged from the user's cart.

4. **Submitting Verified Customer Feedback**:
   - Reopen the product modal.
   - Rate the craft **5 Stars** and type: *"Exquisite handmade toy, completely safe and naturally finished."*
   - Submit review: observe the aggregated score immediately update from the database.

---

## 🏛️ Scenario 3: Platform Governance & Admin Oversight

*Persona*: **Platform Administrator**, responsible for artisan credential verification and moderating platform listings.

1. **Access Admin Portal**:
   - In the header, click **"Admin Portal"**.
   - View live PostgreSQL aggregated metrics:
     - **Gross Merchandise Value (GMV)** formatted in Indian Lakh notation (`₹1,45,000`).
     - **Artisans & Verified Total**.
     - **Catalog Size & Completed Orders**.

2. **Artisan Verification**:
   - Switch to the **"Artisan Verification"** tab.
   - Locate newly registered artisans from Ramanagara, Bidar, or Jaipur.
   - Tap **"Verify Artisan"**: updates `isVerified: true` in PostgreSQL.

3. **Content Moderation & Review Oversight**:
   - Switch to the **"Review Moderation"** tab.
   - Flag/Hide any non-compliant review: verify that flagged reviews are hidden from public shoppers.
   - Switch to **"Catalog Moderation"**: toggle any listing between `PUBLISHED` and `ARCHIVED`.

4. **Strict RBAC Security Enforcement**:
   - Attempting to query `/api/admin/stats` with a customer token returns **HTTP 403 Forbidden**.
   - Unauthenticated requests return **HTTP 401 Unauthorized**.

---

## 📋 Evaluation Checklist

| Criteria | Implementation Status | Automated Verification |
|---|:---:|---|
| **Warm Indian Craft UI Design** | ✅ Complete | `foundation.test.tsx` (6 tests) |
| **Multilingual Typography (EN, KN, HI)** | ✅ Complete | Google Fonts (Lora, Inter, Noto Sans Kannada/Devanagari) |
| **Relational Database (PostgreSQL)** | ✅ Complete | Prisma ORM with 11 relational tables & cascade rules |
| **Transactional Inventory Deduction** | ✅ Complete | `phase2-workflow.test.ts` (`prisma.$transaction`) |
| **Google Gemini AI Integration** | ✅ Complete | `test_ai_endpoints.py` (story enhancement & craft tags) |
| **Web Speech API Voice STT / TTS** | ✅ Complete | `voice.test.tsx` (locales, command parser, waveform) |
| **Artisan Voice Dictation Portal** | ✅ Complete | `VoiceArtisanDictationModal.tsx` |
| **Admin Governance & Real Metrics** | ✅ Complete | `phase5-workflow.test.ts` & `admin.test.tsx` |
| **Docker Compose Multi-Container** | ✅ Complete | `docker-compose.yml` with health checks |
| **OpenAPI 3.0 Documentation** | ✅ Complete | `backend/docs/openapi.yaml` & FastAPI `/docs` |
