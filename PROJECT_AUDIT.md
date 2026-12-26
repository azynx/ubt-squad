# PROJECT_AUDIT.md — UBT SQUAD Real Codebase & Ecosystem Audit

- **Audit Date:** 2026-12-13
- **Repository:** `azynx/ubt-squad` (baseline commit `f726ac2`, backup tag `backup/pre-edtech-ecosystem-2026-12-13`)
- **Working Branch:** `feat/edtech-ecosystem-core`
- **Production URL:** `https://squad-225532553967.asia-southeast1.run.app/`

---

## 1. Technology Stack & Runtime

| Layer | Actual Technology in Repository |
| --- | --- |
| **Frontend** | React 19.0.1, TypeScript, Vite 8.3.0, Tailwind CSS 4.3.3, Motion 12, Lucide React |
| **Backend** | Express 4.21.2 (`server.ts`, bundled via `esbuild` to `dist/server.cjs`, `tsx server.ts` in dev) |
| **Database & Auth** | Firebase Client SDK 12.19 + `firebase-admin` 14.5 (Cloud Firestore + Firebase Auth: Google, Facebook, Email/Password) |
| **AI & Media** | `@google/genai` 2.4.0 (Gemini Flash / Lite / `gemini-3.8-live` bidirectional voice / Gemini TTS), `pdf-parse` 2.4.5, `mammoth` 1.12.3, `@napi-rs/canvas` |
| **Testing** | Node native test runner via `tsx --test tests/*.test.ts` + Python semantic math/history audit scripts |

---

## 2. Existing Working Modules (DO NOT BREAK)

### A. ENT / ҰБТ Module (Kazakhstan)
- **16-subject catalog** (`src/data/subjects/registry.ts`, `src/features/subjects/`, `src/features/subjectHub/`, `src/features/unt/`, `src/features/untClass/`).
- **Full Textbook Paragraph Academies** (`src/features/courseAcademy/`, `src/features/physicsAcademy/`, `src/features/geoAcademy/`):
  - `public/courses/physics/` — 5 grades (7–11), **285 paragraphs** with `PhysicsMotionLab` simulator, homework sync, PDF/HTML export (`UBT SQUAD × IQ LAB`).
  - `public/courses/geography/` — 5 grades (7–11), **252 paragraphs** with `GeoEarthMapLab` & `Geo3DLithosphereLab` 3D visualizer, homework sync, PDF/HTML export.
- **Desktop Official Textbook Repository (`C:\Users\user\Desktop\ҰБТ КІТАП`)**:
  - **490 official gov.kz links** (107 PDF, 318 EPUB, 8.06 GB across 14 active subjects: Algebra 7–11, Geometry 7–11, Math Literacy, Physics 7–11, Geography 7–11, Biology, Chemistry 7–11, History of Kazakhstan, World History, Informatics, Law 7–11, Kazakh Language, Kazakh Literature, Russian Language & Literature).
  - **Gap:** Only Physics & Geography are currently compiled into `public/courses/{subject}/grade-*.json`. The remaining 12 textbook subjects still need full paragraph-by-paragraph extraction & compilation.
- **Oral Exam Live Curator («Сабақ тапсыру · СТ · РЕКС»)** (`server/stCurator.ts`, `src/features/stCurator/StCuratorMain.tsx`): Real-time Gemini Live voice call + turn-by-turn fallback with strict KK/RU lock and zero-thinking low-latency VAD.
- **Content Factory CMS** (`server/contentFactory/`, `src/features/contentFactory/`): Editorial workflow (`draft → needs_review → approved → rejected → published → archived`), deterministic math/history validation, and audit manifests (`history-a/b/c`, `math-a..e`).

### B. IELTS Module (`src/features/ielts/`, `server/ieltsAiService.ts`, `server/ieltsVoice.ts`)
- **Existing Trainers:** `ReadingTrainer`, `ListeningTrainer`, `WritingLab`, `SpeakingSim`, `VocabTrainer`, `MockTest`, `VoiceCall` (Live Gemini 3.8 Live with REKS 2.0 18+, Anime Mia, Warm Mr. Grant), `BandCalculator`, `BandVault`, `CinemaStudio`, `SongsPlayer`, `PodcastPlayer`, `IdiomsLab`, `ShadowingStudio`, `TextbookReader`, `BookReader`.
- **Gaps Found:**
  1. `SpeakingSim` currently has a small static topic bank (~15 topics) and lacks a **Cue Card Bank + Personal Answer Bank + Material Bank + Material Reuse Tracker + Practice History + Weak Questions Drill** (ideas from BandReady & IELTS Speaking Practice).
  2. `tests/ielts.test.ts` has **4 failing baseline assertions** (stale lesson count `44 !== 32`, `rd-city-bees` question count `< 10`, duplicate listening section indices `[1,2,3,4,1,3,4]`, `wt1-energy` model complex-structures count `1`).
  3. IELTS AI band feedback needs explicit non-official disclaimer labeling across all score screens.

### C. Digital SAT Module (`src/features/sat/`, `server/sat.ts`, `server/satStudyHall.ts`)
- **Existing Strengths:** 100% passing test suite (`npm run test:sat` — all math generators verified across 1,500 seeds each, 3D/2D interactive Labs: `FunctionsLab`, `FormulasLab`, `SolidsLab`, `TrigLab`, `VectorsLab`, `SwingLab`, `MissionsLab`), Bluebook-inspired `MockRunner` with timer, highlighter, reference sheet, graphing `Calculator`, Study Hall, Daily 5 leaderboard, and AI explain endpoint (`/api/ai/sat-explain`).
- **Gaps Found:**
  1. `MockRunner` lacks **Answer Elimination (strikethrough)**, **Confidence Tagging**, **Desmos Mastery quick-guide / multi-expression graphing presets**, and **Pacing & Domain Weakness Analytics** with explicit *estimated/indicative* score disclaimer.
  2. No cross-exam FSRS spaced-repetition linkage from missed SAT questions into a unified Weakness Hunter.

### D. AI Infrastructure (`server/aiService.ts`, `server/squadOmni.ts`, `server/aiTeacher.ts`, `server/aliTutor.ts`)
- **Existing Strengths:** Multi-model Gemini fallback, strict server-side Firebase auth & per-user rate limits (`server.ts`), private API key protection, live voice ephemeral tokens.
- **Gaps Found:**
  1. **Vendor lock-in to Gemini API only** — no modular **Local AI Gateway** supporting **Ollama (`Qwen3.5-4B` / local models)** or **vLLM / OpenAI-compatible GPU servers**, and no strict `AI_ALLOW_CLOUD_FALLBACK=false` guard preventing silent fallback to paid APIs.
  2. **No Grounded Textbook RAG Engine** with exact page/chapter/author/paragraph citations and strict "not found in indexed sources" honesty check.
  3. **No Unified Education Core & Content Provenance Registry** spanning ENT + IELTS + SAT + Dynamic NCT exam configuration + `DRAFT → AI_GENERATED → HUMAN_REVIEW → VERIFIED → PUBLISHED → ARCHIVED` workflow.
  4. **No `ts-fsrs` Adaptive Spaced-Repetition Engine / Weakness Hunter / Personal Learning Path** unifying mistakes across ENT, IELTS, and SAT.

### E. Security, Auth, Payments & Admin
- **Auth (`src/lib/firebase.ts`, `server/apiAuth.ts`):** Google, Facebook, Email/Password; server-side Firebase ID token verification; `requireFounder` RBAC for admin endpoints; strict `firestore.rules`.
- **Payments (`server/payments.ts`):** Server-authoritative Kaspi manual-approval plans (`pro-1`, `pro-3`, `pro-6`) with transactional entitlement writes; zero raw card storage.
- **Gap:** Need provider-agnostic subscription plan catalog supporting exam-specific tiers (`Free`, `ENT`, `IELTS`, `SAT`, `All-in-One`, monthly/yearly) while keeping existing `pro-1/3/6` 100% backward-compatible.

---

## 3. Baseline Verification Before Changes

- `npm run test:sat` — **PASS** (100% passing).
- `npm run test:ielts` — **7 PASS / 4 FAIL** (pre-existing content drift documented above; scheduled for fix in Phase 5).
- `npm run build` — **PASS** (clean production bundle on `f726ac2`).
