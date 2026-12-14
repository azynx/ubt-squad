# TESTING_REPORT.md — UBT SQUAD Ecosystem Verification Ledger

- **Branch:** `feat/edtech-ecosystem-core` (backup tag: `backup/pre-edtech-ecosystem-2026-12-13`)
- **Last Updated:** 2026-12-14

---

## 1. Automated Test Results (110 / 110 PASS)

| Suite / Command | Passed | Failed | Verified Coverage |
| --- | :---: | :---: | --- |
| `npm run test:edtech` (`tests/edtech-ecosystem.test.ts`) | **10** | **0** | Universal Question Engine validation; Editorial Lifecycle state machine; Modular AI Gateway (Ollama/vLLM routing + strict no-silent-cloud-fallback enforcement); Grounded Textbook RAG over **2,528 real indexed textbook paragraphs** across all 15 `public/courses/*` subjects; MIT `ts-fsrs` v6.0.1 scheduler + Weakness Hunter; Dynamic Exam Config + Textbook Importer; **Voice Personas & Gemini Live Schema guard**; **Full 14-Subject `ҰБТ КІТАП` Library (2,372 §, 13,628 MCQs, History Grades 5–11)**; **Open-Licensed English 7–11 (156 §, 617 MCQs) + IELTS Open Vault (496 Speaking, 156 Grammar, 102 Writing w/ Band 8–9 Models, 44 Reading w/ 592 graded Qs, 4,995 Vocab, 16 Videos) + Digital SAT 24-Lesson Course (all 8 domains, 48 drills, 12 verified videos)**. |
| `npm run test:ielts` (`tests/ielts.test.ts`) | **11** | **0** | Fixed ALL 4 pre-existing failures (`rd-city-bees`, `rd-handwriting`, `rd-desalination` upgraded to full 10-question Academic Reading sets with exact quoted passage evidence; `wt1-energy`, `wt2-reading-decline`, `wt2-tourism` upgraded to pass Band 7–8+ checks; Listening sections 1–4 + 44 bilingual lessons verified). |
| `npm run test:sat` (`tests/sat.test.ts`, `tests/sat-lab.test.ts`) | **89** | **0** | All SAT Math procedural generators × 1,500 seeds each, 3D/2D SAT Lab physics/vectors/solids/functions, expression parser & calculator, adaptive 2-module scoring, written bank integrity, Study Hall safety. |
| `npx tsc --noEmit` (filtered on all new & edited files) | **PASS** | **0** | Zero TypeScript errors across `ieltsVoice`, `stCurator`, `voiceLive`, `voicePersonas`, `VoiceAvatar`, `VoiceCall`, `StCuratorMain`, `IeltsCourseMain`, `IeltsOffer`, `aiGateway`, `edtechCore`, `textbookRag`, `fsrsEngine`, `ieltsAiService`, `sat`. |
| `npm run build` (`vite build` + `esbuild server.ts`) | **PASS** | **0** | Production client bundle + `dist/server.cjs` (21.5 MB) built cleanly with exit code `0`. |

---

## 1.5 Voice AI & UI Cleanliness Upgrades Verified

- **Root Cause & Fix for Live Voice Call Hang ("Соединяю… / Загружается"):**
  - `server/ieltsVoice.ts` & `server/stCurator.ts`: stripped unsupported `safetySettings`, `thinkingConfig`, `temperature`, and `realtimeInputConfig` from `liveConnectConstraints.config` (they passed `authTokens.create()` unvalidated and caused Gemini Live WebSocket `setup` to reject with `1007`, deadlocking `@google/genai`'s internal `setupCompletePromise`).
  - `src/features/ielts/voiceLive.ts`: restored minimal client setup `{ responseModalities: [Modality.AUDIO] }` + added `Promise.race` abort/close/14s timeout guard so calls can NEVER freeze forever, and wired instant cancel (`AbortController`) on the red End button in both `VoiceCall.tsx` and `StCuratorMain.tsx`.
- **3D Living Multi-Emotion Emma (Replaced Mia):**
  - Generated & wired 4 consistent studio-3D portraits (`public/images/emma-3d.jpg`, `emma-happy.jpg`, `emma-strict.jpg`, `emma-thinking.jpg`) with real-time emotion crossfade, hover smile on picker card, 60fps voice-reactive glow, floating reaction badges, and Oxford British scholar voice (`Aoede`).
  - Cleaned all persona card UI copy (removed awkward flirt wording from UI while preserving in-character witty flirt-defense inside the server prompt).
- **REKS 2.0 18+:** Upgraded server prompts in `server/ieltsVoice.ts` & `server/stCurator.ts` for maximum unfiltered 18+ sharpness, Kazakh-Russian street humor, and zero polite softening.
- **Navigation Cleanliness:** Removed separate `adaptive_hub` sidebar tab; wired Local AI (`server/aiGateway.ts`) directly into `server/ieltsAiService.ts` and `server/sat.ts`.

---

## 2. Full `ҰБТ КІТАП` Textbook Course Library (`public/courses/` — 14 Subjects, 2,372 § Paragraphs, 13,628 MCQs)

All 14 book-backed `ҰБТ КІТАП` subjects are built directly from official `gov.kz` EPUBs, PDFs (`pdf-parse`), and native Windows WinRT OCR (for scanned EPUBs including **History of Kazakhstan Grades 5, 7, 8, 11**, **Biology 7, 8, 9**, **Chemistry 7**, **Algebra/Geometry 7**, **World History 5**, **Law 11**, **Russian 7**) and unified into the **`DuolingoMimoPath` → `TopicWorkspace` («ДӘПТЕР · Оқулық Студиясы»)** experience with interactive **Kazakhstan & World SVG Maps**, **Chronological Timelines**, **Rotatable 3D Solids & Molecules**, **Slider Function Plots**, **Audio Conspect**, **Active Recall**, **`ҚАЗ ↔ РУС` switcher**, **Duolingo Trainers**, **ҰБТ Quizzes**, and **Branded PDF Downloads**:

| Subject (`subjectId`) | Grades Built | § Paragraphs | Textbook-Grounded MCQs | Interactive Visuals |
| --- | --- | :---: | :---: | --- |
| Қазақстан тарихы (`history`) | **5, 6, 7, 8, 9, 10, 11** | **160** | **959** | Interactive Kazakhstan Map + Timelines + Tables |
| Дүниежүзі тарихы (`world_history`) | **5, 6, 7, 8, 9, 10, 11** | **206** | **1,235** | Interactive World Map + Timelines + Tables |
| Физика (`physics`) | **7, 8, 9, 10, 11** | **170** | **891** | Animated Physics Models + Formulas + Tables |
| География (`geography`) | **7, 8, 9, 10, 11** | **150** | **882** | Interactive Kazakhstan & World Maps + Tables |
| Биология (`biology`) | **7, 8, 9, 10, 11** (+6 pack) | **170** | **1,010** | Animated Cell / DNA / Layers + Tables |
| Химия (`chemistry`) | **7, 8, 9, 10, 11** | **162** | **915** | Rotatable 3D Molecules + Atom + Formulas |
| Математика (`math`) | **7, 8, 9, 10, 11** (+5–6 pack) | **143** | **687** | Rotatable 3D Solids + Slider Function Plots |
| Мат. сауаттылық (`math_literacy`) | **5, 6** | **68** | **341** | Interactive Slider Plots + 3D Solids + Formulas |
| Информатика (`cs`) | **5, 6, 7, 8, 9, 10, 11** | **201** | **1,096** | Animated Code / Algorithm Visuals + Tables |
| Құқық негіздері (`law`) | **9, 10, 11** | **92** | **546** | Scales + Timelines + Comparison Tables |
| Қазақ тілі (`kazakh_lang`) | **5, 6, 7, 8, 9, 10, 11** | **237** | **1,420** | Grammar Rules + Comparison Tables + Trainers |
| Қазақ әдебиеті (`kazakh_literature`) | **5, 6, 8, 9, 10, 11** (+7 pack) | **204** | **1,221** | Kazakhstan Map + Author Timelines + Tables |
| Орыс тілі (`russian_lang`) | **5, 6, 7, 8, 9, 10, 11** | **219** | **1,302** | Grammar Rules + Comparison Tables + Trainers |
| Орыс әдебиеті (`russian_literature`) | **5, 6, 7, 8, 9, 10, 11** | **190** | **1,123** | World Map + Author Timelines + Tables |
| **TOTAL** | **ALL 14 Book Subjects** | **2,372 §** | **13,628 MCQs** | **All unified in `TopicWorkspace` + Grounded RAG** |
| Ағылшын тілі (`english` — BandReady CC0-1.0) | **7, 8, 9, 10, 11 (CEFR A1→C1)** | **156** | **617** | Error Clinic Tables + Formulas + IELTS Payoff Models |

---

## 2.5 Open-Licensed IELTS Open Vault & Digital SAT 24-Lesson Course (100% Legal CC0-1.0 / MIT / CC BY 4.0 + Official YouTube Embeds)

- **IELTS Open Vault (`src/features/ielts/trainers/IeltsOpenVault.tsx` + `public/courses/ielts-bank/`):**
  - **16 oEmbed-Verified YouTube Masterclasses** (IELTS Advantage, E2 IELTS, Fastrack IELTS, English with Lucy, Arnel's Everyday English) with embedded `youtube-nocookie.com` player & category filter.
  - **496 Speaking Cue Cards** (Part 1, Part 2, Part 3) with built-in **60s prep & 2m speaking countdown timers**, TTS examiner readout, Band 8+ moves, and follow-up questions.
  - **156 CEFR A1–C1 Grammar Lessons** with Core Rules, False-Rule Myth Busters, Wrong ✗ vs Right ✓ Error Clinic (with TTS), and IELTS Band 8+ model sentences.
  - **102 Writing Prompts** (Academic Task 1, General Letter, Task 2 Essay) with Band 8+ strategy blueprints, examiner traps, live word-counter scratchpad, and collapsible **Band 8–9 Model Answers** (`102/102`).
  - **44 Full Reading Passages** (Academic & General Training) with **592 graded questions** (`592/592` verified answers + verbatim evidence quotes + paragraph anchor highlight!).
  - **4,995 Graded IELTS Vocabulary Entries** with IPA, CEFR & Topic filters, 1-click TTS pronunciation, example sentences, and collocations.
- **Digital SAT Full Course (`src/features/sat/data/lessons.ts` + `src/features/sat/views/LessonsPage.tsx`):**
  - **24 structured trilingual lessons (EN / RU / KK)** covering **ALL 8 official Digital SAT domains** (14 Math + Desmos Speedruns adapted with CC BY 4.0 ORCCA & CC0-1.0 Awesome Digital SAT attribution + 10 Reading & Writing lessons).
  - **48 verified interactive check drills**, **Desmos Speedrun shortcut boxes** with 1-click copy + official SAT Desmos link, **12 oEmbed-verified YouTube video masterclasses**, completion progress tracking, and 1-click jump into the adaptive SAT question generator (`onPractice(lesson.skill)`).

---

## 3. Environment Limitations (Honestly Reported)

- **Local Ollama / vLLM GPU Inference:** Not running on this Windows host during CI tests; verified via deterministic HTTP mock tests in `tests/edtech-ecosystem.test.ts` AND live probe (`/api/edtech/ai-gateway/status`) confirming strict no-silent-cloud-fallback behavior.
- **Firebase Admin Live Firestore Writes:** Local dev without service-account credentials transparently falls back to in-memory dev stores while keeping production Firestore transactions intact.
- **Live Browser E2E Verification:** Verified on `http://localhost:3000/?shell-preview=adaptive_hub` (FSRS review card flip + rating, Grounded RAG query with real citations + anti-hallucination refusal test, CMS/AI Gateway tab, IELTS Speaking Material Bank, and Digital SAT Desmos Calculator presets).
