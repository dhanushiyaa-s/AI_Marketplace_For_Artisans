# KalaKrit: project context (read before every task)

KalaKrit is an AI-powered multilingual marketplace for local artisans who cannot read or type English. Artisans list products using only photo + voice in Kannada/Hindi/English; customers discover and buy in their own language.

## Stack (already built, never rewrite)
- backend/: Node, Express, TypeScript, Prisma, PostgreSQL
- ai-service/: Python 3.10, FastAPI, Google GenAI SDK
- frontend/: React 19, Vite, Tailwind v4, "Warm Indian Craft" design system
Existing tests: backend 31, frontend 19, AI 9. They must pass after every phase.

## Rules
1. Read the relevant code first. Summarize what exists before changing anything.
2. Extend existing code. No rewrites of working modules. No new frameworks unless I approve.
3. Always propose a short plan first and wait for my "go" before editing files.
4. Work on ONE phase at a time. Do not start the next phase.
5. After each phase: run all tests, fix failures, add tests for new logic, list changed files.
6. API keys never in frontend code. All Gemini calls go through ai-service.
7. Every AI call: structured JSON output, timeout, graceful fallback, and a response cache.
8. All user-facing text goes through react-i18next with en, kn, hi files. No hard-coded strings.
9. Pin the Gemini model to a specific version via env, never a "-latest" alias.
10. Do not touch .env files or print secret values.

## Out of scope
Blockchain, real courier integration, Cloudinary, training custom models.

## Definition of done
An artisan goes from photo to published listing in under 2 minutes using only Kannada voice. A customer finds and buys it using Hindi voice search. All tests pass and the build is clean.

R## TASK 4: Product name and image mismatch
- Write a script scripts/audit-product-images: for every product send its image and its name/category to Gemini vision and get JSON {"match": bool, "image_shows": "...", "confidence": 0-1}. Output a CSV report of mismatches. Do not auto-delete anything.
- Find why mismatches happen in the seed script (random or index-based image assignment) and fix it so each image file is named by product slug and linked deterministically.
- After my review of the report, fix the mismatched ones (rename the product or regenerate/replace the image).
- At artisan upload time, also warn the artisan if the entered title does not seem to match the photo.

## TASK 5: Voice to description pipeline (most important)
Flow the artisan sees: speak in mother tongue -> text appears in the text box -> AI extracts facts -> artisan confirms -> AI writes the description in all languages -> publish.

Capture (make it reliable):
- Primary: record audio in the browser with MediaRecorder (with a waveform and a 60-second limit) and send it to ai-service, which transcribes with Gemini audio input. Check the current Gemini docs for supported audio MIME types; if the browser's webm/opus is not supported, convert to wav or ogg server-side with ffmpeg before sending.
- Optional live preview: Web Speech API with correct language codes (kn-IN, hi-IN, en-IN), continuous and interimResults on, restart on unexpected end, handle permission denied and unsupported browsers. If it fails or is low quality, fall through to the Gemini path silently. It must never be the only path.
- The transcript (in the original language) goes into an EDITABLE text box. The artisan can also just type.

One ai-service endpoint, POST /ai/listing-from-voice, input: audio or text, image (optional), category, UI language. It returns structured JSON only (use a response schema):
{
 "transcript_native": "...", "detected_language": "kn|hi|en",
 "facts": {"material": "", "size": "", "technique": "", "time_taken_hours": null, "colors": [], "uses": [], "story": "", "price_hint": null},
 "missing_facts": ["material", "size"],
 "title": {"en": "", "kn": "", "hi": ""},
 "description": {"en": "", "kn": "", "hi": ""},
 "tags": []
}
Rules for the prompt: extract ONLY facts the artisan actually said or that are clearly visible in the image; never invent materials, dates, or claims; leave unknown fields empty and list them in missing_facts. Write warm, vivid, honest, short copy (no exaggeration, no GI or certification claims). Use the artisan's own stated story where possible.

UI:
- After transcription show extracted facts as editable chips/fields (in the artisan's language). If missing_facts is not empty, ask a short follow-up question in their language (voice or text) before generating the description.
- Then show the generated description with a language toggle (kn/hi/en), editable, and a "Regenerate" button.
- Feed the confirmed facts (material, size, hours) into the existing pricing step.
- Cache AI results, add timeouts and graceful errors in the user's language, and add tests with mocked Gemini responses for kn, hi, and en.

Finally, give me a manual test script: one Kannada voice sample, one Hindi, and what I should see at each step.