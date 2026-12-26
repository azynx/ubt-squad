# UBT SQUAD — Information Architecture & Design System (Phase 1)

## 1. Information Architecture

### Primary Navigation (Unified, Non-Breaking)
Existing UBT SQUAD routes remain 100% accessible. Phase 1 elevates the core academic workflow:

- **Басты бет (Dashboard):** Study focus today, active subject goal progress, resume last book/page, weak-topic radar, quick entry to AI Teacher & Digital Library.
- **Пәндер (Subjects Academy + Personal Onboarding):**
  1. First visit (or "Мақсатты өзгерту"): **Personal ҰБТ Goal & Subject Profile Questionnaire** — asks:
     - Mandatory + 2 Profile ҰБТ subjects (e.g., Math + Physics, Geography + Math, Biology + Chemistry, etc.)
     - Current Grade (5–11) & Interface/Textbook Language (Қазақша / Русский)
     - Target ҰБТ Score (e.g., 100 / 120 / 130+ out of 140)
     - Daily Study Commitment (30 min / 1 hr / 2 hr / 3+ hr) & Current Readiness Level
     - Saved persistently to Firebase (`users/{uid}/learningProfile/unt_goal`) + localStorage fallback.
  2. **Subject Catalog (Learnify + Swiss Editorial layout):** Personalized "My Subjects" cards with progress bars, subject filters, "My Next Lessons" queue, and full 16-subject catalog.
- **Курс иерархиясы (Course Architecture):**
  `Subject → Grade (5–11) → Module → Section → Topic → Lesson`
  - Every Topic slot supports: Lesson Content, Interactive Visualizations (Timeline/Map/Step-Math/3D), Examples, Practice Questions, Flashcards, Source References (linked to Digital Library book & page), AI Explanations, and Student Progress.
  - Includes an **Admin Course & Library Manager** for founder/admin to create/edit Modules, Sections, Topics, and Book visibility without hardcoding.
- **Цифрлық кітапхана (Digital Library + PDF Reader):**
  - Tab 1: **Official School Textbooks (Grades 5–11)** — searchable & filterable by Subject, Grade, Language (KK/RU), Publisher, Author, Year; displays book details, reading progress, bookmarks, and recently opened books.
  - Tab 2: **UBT SQUAD Author Books** — preserves the existing `LIBRARY_BOOKS` shelf & comics intact.
  - **Integrated 3-Pane PDF Reader:**
    - Left Panel: **Study Card** (`Definitions / Mindmap / Questions`) & **Highlights / Notes / Bookmarks** color-coded manager (`Blue / Green / Orange / Pink / Purple`)
    - Center Canvas: Real `pdfjs-dist` canvas + selectable text layer, zoom (`50%–200%`), page navigation, in-book text search, highlight toolbar, and **floating AI Explanation popover** directly on selected text!
    - Right Panel: **Chapters / TOC** with quick `Quiz` & `Summary` triggers, plus **Book Assistant AI** drawer.
- **ЖИ-Мұғалім (Unified AI Teacher Workspace):**
  - Clean Pearson/Linear-inspired studio with **Popular/Contextual Questions**, **Chat History**, **5 Teaching Modes**, **Explain Again style selector** (`Simple / Detailed / Step-by-step / Examples / Analogy / Exam`), **Structured Visual Output** (steps, timelines, tables, comparisons), **Verified Source Citations**, and **Free vs PRO tier indicator**.

---

## 2. Three-Layer Design Token Architecture (`src/design/eduFoundation.css`)

### Layer 1: Primitives
- Paper & Ink: `--edu-alabaster: #F9F8F4`, `--edu-white: #FFFFFF`, `--edu-obsidian: #0E1117`, `--edu-obsidian-2: #161B24`, `--edu-ink: #141519`
- Highlighters: `--edu-hl-yellow: #FEF08A`, `--edu-hl-blue: #BAE6FD`, `--edu-hl-green: #BBF7D0`, `--edu-hl-orange: #FED7AA`, `--edu-hl-pink: #FBCFE8`, `--edu-hl-purple: #E9D5FF`
- Subject Pastels: `--edu-card-amber: #FDE073`, `--edu-card-violet: #D7C2FF`, `--edu-card-sky: #BCE3FF`, `--edu-card-mint: #B9F3D0`, `--edu-card-peach: #FFD4B8`

### Layer 2: Semantic Tokens (Light & Dark Modes)
- `--edu-bg`, `--edu-surface`, `--edu-surface-muted`, `--edu-text`, `--edu-text-muted`, `--edu-border`, `--edu-border-strong`
- `--edu-accent` (`#E25A3B` Coral / `#F5C451` Gold PRO), `--edu-accent-ink`, `--edu-success`, `--edu-warning`, `--edu-danger`

### Layer 3: Component Tokens
- `--edu-card-radius: 16px`, `--edu-btn-radius: 10px`, `--edu-border-w: 1.5px`
- `--edu-font-ui: 'Manrope', system-ui, sans-serif`
- `--edu-font-reading: 'Literata', 'Georgia', serif`
- `--edu-font-mono: 'JetBrains Mono', ui-monospace, monospace`

### Responsive Breakpoints
- Desktop: `≥ 1200px` (3-pane PDF reader, full sidebar + contextual rail)
- Tablet: `768px–1199px` (2-pane reader with collapsible right drawer, 2-col course grid)
- Mobile: `< 768px` (single-column canvas, bottom sheet drawers for Notes/Chapters/AI, 44px minimum touch targets)
