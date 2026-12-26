# UBT SQUAD — Design References & Visual Concepts

## 1. Design References Studied

| Reference | Key Design Principles Extracted | Application to UBT SQUAD |
|---|---|---|
| **Brilliant.org** | Bite-sized interactive lesson progression, visual diagrams before walls of text, immediate step-by-step feedback, calm serious academic aesthetic. | Lesson studio with step progress rails, interactive step reveals, and knowledge-check cards. |
| **Linear.app** | Crisp 1px borders, clear information density, restrained monochrome surfaces with surgical color accents, instant keyboard/panel ergonomics, cohesive dark & light modes. | Workspace chrome, sidebar hierarchy, contextual inspector panels, subtle fast transitions (140–220ms). |
| **Awwwards / SiteInspire** | Editorial typography hierarchy, generous negative space, intentional asymmetric grids, disciplined visual rhythm. | Course headers, Digital Library catalog cards, editorial lesson typography (`Manrope` + `Literata`). |
| **Mobbin / Land-book** | Proven onboarding step flows, crisp filter chips, clear search + facet UX, responsive mobile sheets. | Subject Profile Onboarding wizard, Library facet bar, mobile reader drawers. |
| **User Visual References (11 screens)** | (1) 3-pane PDF Reader with Study Card (`Definitions / Mindmap / Questions`), inline floating **AI Explanation** popover on highlighted text, right **Chapters (`Quiz / Summary`)** rail, bottom audio bar; (2) Dark Pearson-style **AI Tutor** with Popular Questions rail & Upgrade PRO pill; (3) **Learnify** Course Hub with pastel-tinted bordered subject progress cards (`My courses`, `My next lessons`, recommendation card); (4) **Chronomap / History Map** interactive timeline + map stage; (5) Color-coded **Highlights & Notes** drawer (`Blue / Green / Orange / Pink / Purple`); (6) **Step-by-step Math** (`1..6` vertical step indicators); (7) **Micro Atlas** dark scientific visualization canvas. | Direct structural inspiration for the PDF Reader, AI Teacher Studio, Subjects Hub, Course Architecture, and Interactive Visual Slots. |

---

## 2. Three Original Visual Concepts

### Concept A — **Steppe Editorial Studio** *(SELECTED)*
- **Philosophy:** A calm, authoritative modern academic desk — warm archival paper for long reading sessions paired with crisp dark obsidian panels for focused AI tutoring and scientific visualization.
- **Color System:**
  - Light Reading Surface: Warm Alabaster `#F9F8F4`, Crisp Paper `#FFFFFF`, Ink `#141519`, Muted Slate `#5A606E`, Precision Hairline `rgba(20, 21, 25, 0.11)`
  - Dark Studio Surface: Obsidian `#0E1117`, Elevated `#161B24`, Text `#F3F4F6`, Hairline `rgba(255, 255, 255, 0.10)`
  - Semantic Academic Accents: Amber Gold `#F5C451` (Primary/PRO), Deep Emerald `#0F766E` (Mastery/Science), Signal Coral `#E25A3B` (Action/Continue), Cobalt `#2563EB` (Citations/Links), Pastel Course Tints (`#FFF1B8`, `#E8E0FF`, `#D9F1FF`, `#DCFCE7`) framed by crisp `#141519` ink borders (echoing the Learnify reference without feeling childish).
- **Typography:** `Manrope` (UI & geometric headings, full Kazakh Cyrillic `ә, ғ, қ, ң, ө, ұ, ү, һ, і`), `Literata` (serif editorial reading prose in lessons & annotations), `JetBrains Mono` (formulas, page numbers, ҰБТ scores, token quotas).
- **Layout & Components:** Swiss-inspired 12-column grid, 3-pane reader canvas (Study Card / PDF Canvas / Chapters & Notes), flat surfaces with crisp `1px–1.5px` strokes instead of heavy drop shadows or purple gradients.
- **Motion:** Purposeful 160ms ease-out micro-interactions, smooth drawer transitions, strict `prefers-reduced-motion` support.
- **Why it fits UBT SQUAD:** Directly bridges the existing `ДӘПТЕР` paper-and-ink DNA with international EdTech polish (Brilliant + Linear + Learnify + Pearson Tutor), keeping long textbook reading effortless on eyes.

### Concept B — **Obsidian Observatory**
- **Philosophy:** Pure dark scientific workstation inspired by Linear + Micro Atlas.
- **Color System:** `#0B0D12` canvas, `#121620` panels, cyan `#22D3EE` and warm ivory `#E8E4D9` text.
- **Why not chosen as sole default:** Exceptional for AI Tutor and 3D visual labs, but pure dark mode fatigues students during 60-minute PDF textbook reading. We incorporate its obsidian aesthetic directly into the **AI Teacher Dark Mode** and **Visual Lab** panels!

### Concept C — **Swiss Typographic Index**
- **Philosophy:** Monochrome newspaper/monograph grid with strict black/white contrast and single vermilion accent.
- **Why not chosen:** Visually striking on desktop, but lacks the subject-color scannability high school students rely on when juggling 5 ҰБТ subjects (History, Math, Physics, Geography, etc.).

## 3. Selected Direction
**Concept A: Steppe Editorial Studio** with seamless **Light (Paper) & Dark (Obsidian)** theme support, pairing tactile editorial course cards with a studio-grade 3-pane PDF Reader and integrated Free/PRO AI Teacher.
