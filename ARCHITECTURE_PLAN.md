# ARCHITECTURE_PLAN.md — UBT SQUAD AI-Powered EdTech Ecosystem

## 1. Guiding Architectural Principles

1. **Additive Evolution, Zero Regressions:** Extend the existing React 19 + Vite + Express + Firestore architecture (`server.ts`, `src/features/*`). Never delete existing routes, collections, user profiles, auth flows, or working trainers.
2. **Modular AI Model Gateway (Local-First + Cloud-Optional):** Centralize LLM calls behind `server/aiGateway.ts` so every module (Tutor, RAG, Course Builder, IELTS/SAT/ENT feedback) can route by task to **Ollama** (local dev/testing, e.g., `qwen3.5:4b`), **vLLM / OpenAI-compatible** (GPU inference), or **Gemini** — with a hard `AI_ALLOW_CLOUD_FALLBACK` lock that NEVER silently fails over to a paid external API when disabled.
3. **Citation-Grounded Textbook RAG:** Index real verified textbook courses (`public/courses/*`, plus Admin-approved PDF/EPUB imports) into a structured chunk store (`server/textbookRag.ts`). Every grounded answer returns exact `{ sourceTitle, author, grade, chapter, paragraph, pages, excerpt }`. When evidence is absent, the engine explicitly reports `grounded: false` instead of fabricating citations.
4. **Universal Education Core & Content Provenance:** Unify ENT / ҰБТ, IELTS, and SAT content under a single typed schema (`src/types/edtechCore.ts`, `server/edtechCore.ts`):
   - **Editorial Lifecycle:** `DRAFT → AI_GENERATED → HUMAN_REVIEW → VERIFIED → PUBLISHED → ARCHIVED` (AI drafts can NEVER auto-publish).
   - **Provenance Metadata:** `sourceUrl`, `originalAuthor`, `sourceTitle`, `license`, `copyrightOwner`, `attribution`, `importedAt`, `contentVersion`, `commercialAllowed`, `adaptationAllowed`, `verificationStatus`, `reviewer`.
   - **Dynamic NCT Exam Configuration:** Exam subjects, question counts, and weights stored in a configurable registry (backed by Firestore with safe defaults) editable by Admins without hardcoding forever.
   - **Universal Question Validator:** Programmatic integrity checks (key exists, non-ambiguous options, explanation alignment, topic match, deterministic math sanity).
5. **FSRS Adaptive Learning Engine (`ts-fsrs` MIT):** Replace ad-hoc review queues with true **FSRS (Free Spaced Repetition Scheduler)** (`src/lib/fsrsEngine.ts`) tracking `stability`, `difficulty`, `elapsed_days`, `scheduled_days`, `reps`, `lapses`, `state`, `responseTimeMs`, and `confidence`. Drives:
   - **Weakness Hunter** (detects high-error/low-retention topics → maps prerequisite lessons → spawns targeted drills → re-evaluates mastery).
   - **Personal Learning Path** ("What do I know? What's weak? What should I study today? Am I exam-ready?").
6. **Multi-Tenant Security & Privacy:**
   - All AI keys remain strictly server-side (`process.env`).
   - Student-uploaded PDFs remain strictly scoped to the uploader (`visibility: 'private' | 'group'`) and NEVER auto-merge into the global RAG knowledge base.
   - Admin CMS / Course Builder / Exam Config endpoints require `requireFounder` RBAC + audit logging.

---

## 2. Target System Architecture

```mermaid
flowchart TB
  subgraph Client["React 19 + Vite Frontend (KK / RU / EN)"]
    UI_ENT["ENT / ҰБТ Hub (16 Subjects, Full § Academies, ST REKS)"]
    UI_IELTS["IELTS Studio (R/L/W/S, Cue Card & Material Bank, Live Voice)"]
    UI_SAT["Digital SAT Simulator (Adaptive M1/M2, Elimination, Desmos/Graph, Analytics)"]
    UI_ADAPT["Adaptive Hub (ts-fsrs Reviews, Weakness Hunter, Personal Path)"]
    UI_TUTOR["Grounded AI Tutor & Textbook RAG Chat"]
    UI_ADMIN["Admin CMS (AI Course Builder, PDF/EPUB Importer, Dynamic NCT Config, Provenance)"]
  end

  subgraph Server["Express API (server.ts — Firebase Auth + RBAC + Rate Limits)"]
    CORE["server/edtechCore.ts (Question Engine, Validator, Provenance, Dynamic Exam Registry)"]
    GW["server/aiGateway.ts (Ollama / vLLM / OpenAI-Compat / Gemini + Strict No-Silent-Cloud Lock)"]
    RAG["server/textbookRag.ts (Chunk Index + Citation Retrieval over public/courses & Approved Books)"]
    CMS["server/contentFactory/* + Admin AI Course Builder & Textbook Importer"]
    IELTS_API["server/ieltsAiService.ts + server/ieltsVoice.ts"]
    SAT_API["server/sat.ts + server/satStudyHall.ts"]
    PAY["server/payments.ts (Provider-Agnostic Plans: Free / ENT / IELTS / SAT / All-in-One)"]
  end

  subgraph Storage["Data & Model Layer"]
    FS["Cloud Firestore (Users, Progress, FSRSReviews, Mistakes, Courses, Provenance, AuditLogs)"]
    BOOKS["public/courses/{subject}/grade-*.json (Real Textbook Extracts w/ Citations)"]
    LOCAL_AI["Local Models: Ollama (Qwen3.5-4B) / vLLM GPU Server"]
    CLOUD_AI["Cloud Models: Google Gemini (Optional / Explicit Opt-In)"]
  end

  Client --> Server
  UI_ADAPT --> CORE
  UI_TUTOR --> RAG
  RAG --> BOOKS
  RAG --> GW
  CORE --> FS
  CMS --> CORE
  CMS --> GW
  GW --> LOCAL_AI
  GW -. "only if AI_ALLOW_CLOUD_FALLBACK=true" .-> CLOUD_AI
```

---

## 3. Database Architecture (Additive Firestore Extensions)

All existing collections in `firebase-blueprint.json` stay untouched. Additive server-managed collections:

| Collection | Purpose | Isolation / RBAC |
| --- | --- | --- |
| `examConfigs/{examId}` | Dynamic ENT/IELTS/SAT subjects, sections, timers, scoring rules | Public read, Founder write |
| `edtechCourses/{courseId}` | Courses → Modules → Chapters → Lessons with `EditorialStatus` & `ContentProvenance` | Published = auth read; Draft/Review = Founder only |
| `edtechQuestions/{questionId}` | Unified Question Engine items with automated validation report & provenance | Server-validated; answer keys hidden during active attempts |
| `users/{uid}/fsrsCards/{cardId}` | Per-user `ts-fsrs` card state (stability, difficulty, due, reps, lapses, confidence, exam) | Strictly `uid`-scoped |
| `users/{uid}/speakingBank/{entryId}` | Personal IELTS Speaking Answer Bank, Material Bank, reuse counters & history | Strictly `uid`-scoped |
| `aiUsageLogs/{logId}` | Per-user provider, model, token/latency counters & rate-limit audit | Server-only / Founder read |
| `auditLogs/{logId}` | Admin CMS status transitions (`HUMAN_REVIEW → VERIFIED → PUBLISHED`) & exam config edits | Founder-only |
