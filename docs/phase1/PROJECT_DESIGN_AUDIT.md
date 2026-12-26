# UBT SQUAD — Phase 1 Project & Design Audit

## 1. Repository & Runtime Stack

- **Repository:** `azynx/ubt-squad` (branch `feat/textbook-academy-5-11`)
- **Frontend:** React 19.0.1, TypeScript, Vite 8.3.0, Tailwind CSS 4.3.3, `lucide-react`, `motion`
- **Backend:** Express 4.21 (`server.ts`) running via `tsx server.ts` (port `3000`) and bundled with `esbuild`
- **Database & Auth:** Firebase 12.19 (Auth + Firestore with multi-tab IndexedDB persistent cache + `firebase-admin` 14.5 on server)
- **AI SDK:** `@google/genai` 2.4.0 (`server/aiService.ts`, `server/squadOmni.ts`)
- **PDF Tooling Already Installed:** `pdfjs-dist` (bundled via `pdf-parse` 2.4.5, with `scripts/copy-pdf-worker.mjs`)

## 2. Existing Firebase & Security Architecture

- **Client SDK (`src/lib/firebase.ts`):** Singleton Firebase App, custom `firestoreDatabaseId` from `firebase-applet-config.json`, resilient Auth persistence (`indexedDB → localStorage → inMemory`), Google Auth (`GoogleAuthProvider` with `select_account`), and Firestore quota circuit-breaker (`isFirestoreQuotaExceeded`).
- **Security Rules (`firestore.rules`):** Strict default-deny catch-all, `isSignedIn()`, `isOwner(userId)`, `isFounderAdmin()`, `profileFields()` whitelist on `users/{userId}`.
  - **Required Additions (Non-breaking):**
    - `users/{userId}/libraryAnnotations/{annotationId}` — owner read/write
    - `users/{userId}/libraryProgress/{bookId}` — owner read/write
    - `users/{userId}/learningProfile/{docId}` — owner read/write (Subject onboarding goals, target score, study hours)
    - `users/{userId}/aiTeacherHistory/{sessionId}` — owner read/write
    - `courseArchitecture/{subjectId}` & subcollections — signed-in read, founder/admin write
    - `digitalLibraryCatalog/{bookId}` — signed-in read, founder/admin write

## 3. Existing Features Preserved Intact

| Area | Files | Status |
|---|---|---|
| Auth & Profile | `src/lib/firebase.ts`, `src/context/AppContext.tsx`, `AuthModal.tsx` | Preserved untouched |
| Subscriptions & Pro Gate | `src/features/unt/gate.tsx`, `Subscription.tsx`, `server/payments.ts` | Reused for Free vs PRO AI Teacher |
| Subjects & Curriculum | `src/data/subjects/*`, `src/curriculum/specifications.ts`, `SubjectsMain.tsx`, `SubjectsFolder.tsx`, `TopicWorkspace.tsx` | Enhanced with Phase 1 Foundation, onboarding & editorial studio |
| Author Books Shelf | `src/features/library/LibraryMain.tsx`, `OpenBook.tsx`, `ComicReader.tsx` | Preserved as a tab alongside the new Official Digital Library (Grades 5–11) & PDF Reader |
| Tests / Practice / ҰБТ | `UntHub.tsx`, `TrainerMain.tsx`, `MistakeBank.tsx`, `FeynmanLab.tsx` | Preserved untouched |
| Social / Community | `SquadFlowMain.tsx`, `SquadChat.tsx`, `ClansMain.tsx`, `FriendBattle.tsx`, `StudyTogether.tsx`, `WeeklyChampionship.tsx` | Preserved untouched |
| Existing AI | `server/aiService.ts`, `server/squadOmni.ts`, `SquadOmniMain.tsx` | Preserved; unified AI Teacher added as a dedicated cost-controlled service |

## 4. Identified Gaps & Design Inconsistencies

1. **No Official School Textbook Digital Library (Grades 5–11):** Existing `LibraryMain` only holds 3 authored story books; students cannot search/filter official Kazakhstan school textbooks by Subject, Grade, Language, Publisher, Author, or Year.
2. **No Integrated PDF Reader with Persistent Annotations:** No canvas/text-layer PDF reader with zoom, in-book search, multi-color text highlighting, personal page notes, bookmarks, reading history, and inline AI explanation popups.
3. **Fragmented AI Prompts & Missing Teaching Modes:** `AskAi.tsx` and `squadOmni.ts` lack a unified 5-mode pedagogical engine (Teacher, Explain Again, Socratic, Exam Coach, Book Assistant) with response caching, token budgets, Free/PRO feature gating, cost tracking, and monthly spending cap.
4. **No Subject Profile Onboarding in «Предметы»:** Entering «Пәндер» immediately dumps all 16 subject tiles without asking the student their target ҰБТ subjects, target score (e.g., 120/140), daily study capacity, or current level to personalize their workspace.
5. **Visual Cohesion:** Mix of emoji-heavy folder cards, heavy neon gradients, and dense lists; needs a cohesive academic editorial design system inspired by Brilliant, Linear, and the 11 reference interfaces provided.

## 5. Potential Regression Risks & Mitigations

- **Auth / API middleware in `server.ts`:** All new `/api/edu/*` routes must respect `requireFirebaseAuth` (except authorized public catalog/preview metadata where appropriate) and never weaken existing middleware.
- **Firestore Quota:** Keep reads low using persistent IndexedDB cache + batching + local optimistic state synced cleanly to Firestore.
- **Bundle Size:** Lazy-load `pdfjs-dist` worker and all Phase 1 views (`React.lazy`) so initial landing paint stays fast.
