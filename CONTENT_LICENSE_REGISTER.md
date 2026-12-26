# CONTENT_LICENSE_REGISTER.md — Verified Source & License Compliance Ledger

- **Verification Date:** 2026-12-14 (verified via GitHub REST API, `manifest.json`, HuggingFace API, official OER license pages, and YouTube oEmbed API)
- **Strict Policy:** Zero unlicensed copying, zero attribution removal, zero commercial use of `NC` (NonCommercial) works inside paid plans, zero unverified GPL binary bundling into proprietary server bundles.

---

## 1. Open-Source Software & Codebases

| # | Project | URL | Verified License | Commercial Use | Action Policy in UBT SQUAD |
| --- | --- | --- | --- | :---: | --- |
| 1 | **BandReady / IELTS Prep** (`Luxshan2000/ielts-prep`) | https://github.com/Luxshan2000/ielts-prep | **Code: MIT / Content Pack `org.bandready.core-en`: CC0-1.0 (Public Domain)** | **Yes (100% Commercial-Safe)** | **Approved & Integrated** into `public/courses/english/` (156 CEFR A1–C1 lessons + 617 quizzes) and `public/courses/ielts-bank/` (496 Speaking Cue Cards, 156 Grammar Lessons, 102 Writing Prompts w/ Band 8–9 Models, 44 Reading Passages w/ 592 graded Qs, 4,995 Vocab Words). **Kokoro / espeak-ng GPL-3.0 Warning:** Never bundled; using Gemini Live / Web Speech. |
| 2 | **IELTS Study OS** (`aimerfeng/ists`) | https://github.com/aimerfeng/ists | **MIT** | Yes (keep notice) | Permitted for multi-user architectural adaptation (Vocabulary SRS, Analytics, Mistake Review). |
| 3 | **IELTS Speaking Practice** (`TuuuuTuu/ielts-speaking-practice`) | https://github.com/TuuuuTuu/ielts-speaking-practice | **NONE_DECLARED** (GitHub API: no LICENSE file) | **NO (All Rights Reserved by default)** | **Clean-room inspiration ONLY.** Do NOT copy code/files. Implement original UBT SQUAD Answer Bank, Material Bank, Reuse Tracker & Weak Questions Drill from scratch. |
| 4 | **IELTS Master** (`Serennity007/ielts-master`) | https://github.com/Serennity007/ielts-master | **MIT** | Yes (keep notice) | Permitted for structural reference and MIT-attributed adaptations. |
| 5 | **ExamForge** (`TheBigBossYoyo/examforge`) | https://github.com/TheBigBossYoyo/examforge | **NONE_DECLARED** | **NO** | **Clean-room architectural inspiration ONLY** (Confidence tracking, pacing analytics, weakness detection). Zero code copied. |
| 6 | **SAT Practice** (`bengreff/sat-practice`) | https://github.com/bengreff/sat-practice | **MIT** (code: `Copyright (c) 2026 Ben Greff`) / **College Board ©** (SAT Suite Question Bank) | Code: Yes / **Questions: NO** | **NEVER copy College Board questions.** Study MIT Digital SAT UI patterns (elimination, navigator, resume) only; use UBT SQUAD's 100% original procedural + curated SAT bank. |
| 7 | **SAT English** (`akatlanta/SATEnglish`) | https://github.com/akatlanta/SATEnglish | **NONE_DECLARED** | **NO** | **Clean-room inspiration ONLY.** Zero code or questions copied. |
| 8 | **TextSage** (`sunnyvucs/TextSage`) | https://github.com/sunnyvucs/TextSage | **NONE_DECLARED** | **NO** | **Clean-room RAG architecture inspiration ONLY.** Implement `server/textbookRag.ts` 100% originally. |
| 9 | **OpenEdu** (`TerraByte-Dev/OpenEdu`) | https://github.com/TerraByte-Dev/OpenEdu | **MIT** | Yes (keep notice) | Permitted for Ollama local-model gateway & AI Course Builder architectural patterns. |
| 10 | **Sprigo** (`ozerozdas/sprigo`) | https://github.com/ozerozdas/sprigo | **MIT** | Yes (keep notice) | Permitted for voice tutor / roleplay / XP patterns. Check Whisper (MIT) / Piper (MIT) / Kokoro (Apache-2.0 weights + GPL espeak-ng runtime) separately before bundling any local TTS. |
| 11 | **ts-fsrs** (`open-spaced-repetition/ts-fsrs`) | https://github.com/open-spaced-repetition/ts-fsrs | **MIT** | Yes (npm dep) | **Approved & Integrated** via official npm package `ts-fsrs` for Phase 8 FSRS engine. |
| 12 | **vLLM** (`vllm-project/vllm`) | https://github.com/vllm-project/vllm | **Apache-2.0** | Yes | **Approved** as optional OpenAI-compatible GPU backend in `server/aiGateway.ts`. |
| 13 | **Ollama** | https://ollama.com/ | **MIT** | Yes | **Approved** as local dev/test model backend in `server/aiGateway.ts`. |
| 14 | **Qwen3.5-4B** (`Qwen/Qwen3.5-4B`) | https://huggingface.co/Qwen/Qwen3.5-4B | **Apache-2.0** | Yes | **Approved** local default model target for Ollama/vLLM routing (subject to quality benchmarking on essays/math). |

---

## 2. Open Educational Resources (OER) & Datasets

| # | Resource | URL | Verified License | Commercial Use | Attribution / Usage Rule |
| --- | --- | --- | --- | :---: | --- |
| 15 | **ORCCA** (Precollege Algebra, PCC) | https://github.com/PCCMathSAC/orcca | **CC BY 4.0** (declared by Portland Community College; repo lacks GitHub LICENSE file) | **Yes** | Allowed with mandatory visible attribution (`ORCCA — Portland Community College, CC BY 4.0`) on every digital page using adapted content; do not use PCC branding. |
| 16 | **Siyavula Textbooks** (Unbranded) | https://www.siyavula.com/read | **CC BY 4.0** (unbranded editions; branded PDFs are CC-BY-ND) | **Yes (unbranded only)** | Use unbranded CC BY editions only with Siyavula attribution. |
| 17 | **BC Reads (`abealf4`)** | https://opentextbc.ca/abealf4/ | **CC BY-NC-SA 4.0** | **NO (NonCommercial)** | **DO NOT copy into paid/Pro modules.** Structural pedagogy reference only. |
| 18 | **Universal Open Textbook Initiative** | https://read.uotinitiative.org/ | **Per-book CC (varies: CC BY / CC BY-SA)** | Check per book | Verify individual book license before importing any chapter. |
| 19 | **LibreTexts: The Physical Environment** (M. E. Ritter) | https://geo.libretexts.org/Bookshelves/Geography_(Physical)/The_Physical_Environment_(Ritter) | **CC BY-SA 4.0** | Yes (**ShareAlike**) | If adapted verbatim/derivatively, derivative unit MUST be tagged & released under CC BY-SA 4.0 with Ritter attribution. |
| 20 | **Open Geography Education** (Human Geography) | https://www.opengeography.org/human-geography.html | **CC BY-NC-SA 4.0** | **NO (NonCommercial)** | **DO NOT copy into paid/Pro modules.** Reference syllabus only. |
| 21 | **Open Book World History 1** | https://open-book-project.github.io/textbooks/social-science-textbooks/world_history_1/index.html | **Check per-chapter OER notice** | Pending chapter check | Verify chapter license prior to text import. |
| 22 | **Question-Answering_Kazakh** (`kurumikz`) | https://huggingface.co/datasets/kurumikz/Question-Answering_Kazakh | **CC BY 4.0** | **Yes** | Approved with dataset attribution + automated quality/factual verification before publishing. |
| 23 | **MMLU Redux 2.0 Kazakh** (`issai`) | https://huggingface.co/datasets/issai/MMLU_Redux_2.0_Kazakh | **CC BY 4.0** | **Yes** | Approved with ISSAI attribution + editorial verification. |
| 24 | **Farabi Multiple Choice** (`farabi-lab`) | https://huggingface.co/datasets/farabi-lab/Multiple-Choice-Questions | **MIT** | **Yes** | Approved with MIT attribution + editorial verification. |
| 25 | **Kazakh UNT MC** (`kz-transformers`) | https://huggingface.co/datasets/kz-transformers/kazakh-unified-national-testing-mc | **Apache-2.0** | **Yes** | Approved with Apache-2.0 attribution + mandatory deduplication & NCT alignment review. |
| 26 | **Kazakhstan Commercial Sites** (`tutoria.kz`, `edlab.kz`, `tezzy.kz`) | https://tutoria.kz / https://edlab.kz / https://www.tezzy.kz | **Proprietary ©** | **NO** | **Strict prohibition on scraping/copying.** Syllabus structure & UX benchmarking ONLY. |
| 27 | **Desktop Official Textbook Catalog (`ҰБТ КІТАП`)** | `gov.kz` official school textbook registry (`892700`) | **State Ministry Educational Catalog (publisher copyrights apply to verbatim PDFs)** | Reference / Study Guides | Use as authoritative curriculum ground truth for structured study notes, RAG citations (`author`, `publisher`, `year`, `grade`, `pages`), original UBT practice tasks, and flashcards. Never strip author/publisher citations. |
| 28 | **Awesome Digital SAT** (`lukefinigan/awesome-digital-sat`) | https://github.com/lukefinigan/awesome-digital-sat | **CC0-1.0 (Public Domain)** | **Yes** | **Approved & Integrated** for Digital SAT Desmos workflows, domain syllabus mapping, and verified free SAT video curriculum (`src/features/sat/data/lessons.ts`). |
| 29 | **Awesome SAT Resources** (`StudentSuite/awesome-sat-resources`) | https://github.com/StudentSuite/awesome-sat-resources | **MIT** | **Yes** | **Approved** curated index of free Digital SAT study resources and official College Board Bluebook / Desmos links. |
| 30 | **Official Free YouTube Masterclasses (28 oEmbed-verified embeds)** | IELTS Advantage, E2 IELTS, Fastrack IELTS, English with Lucy, Arnel's Everyday English, Tutorllini Test Prep, LearnSATMath, James Lu SAT, Penguin SAT Prep, Jelly SAT Prep, Mr. Mousa SAT, Carmel Valley Test Prep, The SAT Gamified, juanteachesmath, The English Language Arts Guy | **Official YouTube Standard Embed (`youtube-nocookie.com/embed/`)** | **Yes (via official player embed only — never downloaded/re-hosted)** | Embedded strictly via official privacy-enhanced YouTube iframe player with channel attribution and direct YouTube watch links. Zero paywall bypassing, zero video re-hosting. |
