# UBT SQUAD × IQ LAB — Geography Learning System Architecture & Source Audit

**Status:** Phase 1–7 Architecture & Benchmark Lesson 1 (`Литосфера`)  
**Audited on:** 2026-12-08  
**Scope:** Full ҰБТ/ЕНТ Geography Program (Grades 7–11), integrating real official Kazakhstan Ministry of Education textbooks with UBT SQUAD's existing curriculum, progress tracking, and downloadable study kits.

---

## 1. Audited Textbook & Source Catalog (31 Local Books + 1 Example Base)

Source directory: `C:\Users\user\Desktop\ҰБТ КІТАП\ГЕОГРАФИЯ 7-11` (820.10 MB) + `7(8) СЫНЫП 37-54 ПРИМЕР БАЗА.pdf` (11.59 MB).

### A. Full-Text Verified Primary Textbooks (23 of 31 books — directly extractable & verified)

| Grade | Lang | Track | Publisher | Year | Authors | Format | Pages/Files | Audit Notes |
| :---: | :---: | :---: | --- | :---: | --- | :---: | ---: | --- |
| 7 | KK | — | Алматыкітап баспасы | 2025 | Р.Ә. Қаратабанов, Ж.Р. Байметова, Ә.А. Саипов | PDF | 320 | Full text extracted. Used as primary Grade 7 base (`§12–16`, pp. 73–90). |
| 8 | KK | — | Алматыкітап баспасы | 2023 | Р.Ә. Қаратабанов, Г.А. Қуанышева, Ж.Р. Байметова, К.М. Джаналеева | PDF (2 pts) | 276+152 | Full text extracted (`§8–11`, pp. 63–90). |
| 8 | RU | — | Алматыкітап баспасы | 2025 | Р.А. Каратабанов, Ж.Р. Байметова, Г.А. Куанышева, Ж. Тенькебаева, А. Саипов | PDF | 320 | Full text extracted. |
| 8* | RU | — | Алматыкітап баспасы | 2023 | Р.А. Каратабанов, Г.А. Куанышева | PDF (2 pts) | 264+156 | **Upstream catalog mismatch caught:** listed under 7_CLASS RU on gov.kz, actual cover inside PDF is Grade 8 (2023). |
| 9 | KK | — | Алматыкітап баспасы | 2024 | Р.Ә. Қаратабанов, А.А. Саипов, Б.Х. Балғабаева, Қ.Т. Сапаров | PDF | 320 | Full text extracted (`§8–12`, pp. 42–56). |
| 9 | RU | — | Алматыкітап баспасы | 2024 | Р.А. Каратабанов, А.А. Саипов, Б.Х. Балгабаева, К.Т. Сапаров | PDF | 320 | Full text extracted. |
| 9 | KK | — | Мектеп | 2024 | Ш. Толыбекова, Г. Головина, С. Козина, Е. Ахметов | EPUB (2 pts) | 201+169 | Full text extracted (`§8–12`, pp. 42–69). Cross-compared with Алматыкітап 2024! |
| 9 | RU | — | Мектеп | 2024 | Ш. Толыбекова, Г. Головина, С. Козина, Е. Ахметов | EPUB (2 pts) | 201+177 | Full text extracted. |
| 10 | KK | ЖМБ | Алматыкітап баспасы | 2019 | С. Төлепбекова, А. Аманжолов, А. Жылқайдарова | PDF (2 pts) | 192+192 | Full text extracted. |
| 10 | RU | ЕМН | Алматыкітап баспасы | 2019 | С.К. Тулепбекова, Г. Жапанова, С. Былинская, Г. Чистякова | PDF (2 pts) | 200+200 | Full text extracted. |
| 10 | KK/RU | ЖМБ/ҚГБ/ОГН | Мектеп | 2019/2022/2025 | К. Каймулдинова, С. Әбілмәжінова, А. Саипов | EPUB (3 vols) | 289+257+257 | Full text extracted. |
| 11 | KK/RU | ЖМБ/ҚГБ/ЕМН/ОГН | Мектеп | 2020 | К. Каймулдинова, Б. Абдиманапов, С. Әбілмәжінова, А. Саипов | EPUB (4 vols) | 289+241+297+241 | Full text extracted. |

### B. Fixed-Layout Image-Only EPUBs (8 of 31 books — transparently flagged)

These publisher-native EPUBs store each page as a raster image (`chars = 0..70` in XHTML text layer) and require OCR/visual inspection rather than text extraction:
- `Grade7_KAZAKH_Атамұра_2025_А._Егорина.epub` (272 page images)
- `Grade7_RUSSIAN_Атамұра_2025_А._Егорина.epub` (272 page images)
- `Grade7_RUSSIAN_Мектеп_2025_Ш._Толыбекова.epub` (288 page images)
- `Grade8_KAZAKH_Мектеп_2025_С._Әбілмәжінова.epub` (272 page images)
- `Grade8_RUSSIAN_Мектеп_2025_С._Абилмажинова.epub` (272 page images)
- `Grade9_KAZAKH_Атамұра_2024_В._Усиков_1-бөлім.epub` & `2-бөлім.epub` (256+256 images)
- `Grade9_RUSSIAN_Атамұра_2024_В._Усиков.epub` (256 pages)

### C. Unavailable Upstream Source (1 link)
- Grade 10 RU ЕМН Мектеп 2019 (`https://mektep.kz/89b7`): HTTP 404 on official publisher server.

### D. Example Study Base Format (`7(8) СЫНЫП 37-54 ПРИМЕР БАЗА.pdf`)
- 60-page structured study manual featuring: Cover (subject, chapter, month/week) → Interactive clickable TOC (`§... бет`) → Concise contextual lead-in → **Numbered `01..N` high-density Fact Q&A rows** with bolded exact answers & multi-reason bullets. This exact high-retention format is built directly into every UBT SQUAD × IQ LAB downloadable Geography Knowledge Base.

### E. Existing Codebase Audit (`src/data/subjects/geography/`)
- **Specification:** `src/curriculum/specifications/2026/geography.json` (7 official sections, 21 official topics).
- **Existing brief AI-authored summaries:** `lessons/physical.ts`, `lessons/socio.ts`, `grades/g07.ts`–`g11.ts` (compact summaries without edition-comparison blocks, without interactive maps, without 3D labs, and citing older 2017–2019 textbooks without exact page numbers).
- **Existing Question Bank:** `questions/g01-methods-explorers.ts` through `g21-global-problems.ts` + `unt_hard_2026.ts` (preserved 100%).
- **Existing Export & Progress:** `src/features/subjects/pdfExport.ts`, `src/features/subjects/progress.ts`, `src/features/eduFoundation/components/DuolingoMimoPath.tsx` (preserved and extended cleanly).

---

## 2. Unified Deduplicated Curriculum & 6-Week Learning Plan

Instead of forcing students to repeat the same topic 3 times across Grades 7, 8, and 9, overlapping chapters are merged into **16 Unified Master Lessons** organized into **6 Progressive Weeks** with explicit prerequisite dependencies:

1. **Week 1 — Жердің негізі: Литосфера, карталар және зерттеу әдістері** (4 lessons · ~245 min)
   - **1.1 [BENCHMARK READY]** Литосфера: Жердің ішкі құрылысы, литосфералық плиталар және Қазақстан мен дүниежүзінің жер бедері *(Grades 7 + 8 + 9 merged)* — 75 min
   - **1.2** Географиялық зерттеу әдістері және Ұлы географиялық ашылулар *(Grades 7 + 8 + 10)* — 50 min
   - **1.3** Картография: масштаб, координаталар, азимут, жергілікті уақыт және биіктік — 65 min
   - **1.4** Геоинформатика (ГАЖ) және қашықтықтан зондтау — 55 min
2. **Week 2 — Атмосфера, климат және гидросфера** (3 lessons · ~215 min)
   - **2.1** Атмосфера құрылысы, температура, қысым, желдер және климаттық белдеулер *(depends on 1.1, 1.3)*
   - **2.2** Дүниежүзілік мұхит және құрлық сулары (Қазақстан өзендері мен көлдері) *(depends on 1.1, 2.1)*
   - **2.3** Апталық бақылау: физикалық география есептері мен карталық практикум
3. **Week 3 — Биосфера, табиғат зоналары және Қазақстанның табиғи аудандары** (3 lessons · ~195 min)
   - **3.1** Биосфера, топырақ жамылғысы және экожүйелер *(depends on 2.1, 2.2)*
   - **3.2** Дүниежүзі мен Қазақстанның табиғат зоналары және биіктік белдеулігі *(depends on 1.1, 2.1, 3.1)*
   - **3.3** Табиғатты пайдалану, геоэкология және Арал / Каспий мәселелері
4. **Week 4 — Халық географиясы және табиғи ресурстар** (2 lessons · ~140 min)
   - **4.1** Дүниежүзі және Қазақстан халқы: демография, миграция, урбандалу *(depends on 3.2)*
   - **4.2** Минералды, энергетикалық және жер-су ресурстары *(depends on 1.1, 2.2)*
5. **Week 5 — Дүниежүзілік және Қазақстан шаруашылығы, геоэкономика** (2 lessons · ~155 min)
   - **5.1** Шаруашылықтың салалық-аумақтық құрылымы және Қазақстанның экономикалық аудандары *(depends on 4.1, 4.2)*
   - **5.2** Геоэкономика, халықаралық еңбек бөлінісі және экономикалық көрсеткіштер (ЖІӨ, АДИ)
6. **Week 6 — Елтану, геосаясат және ҰБТ-ның ғаламдық мәселелері** (2 lessons · ~150 min)
   - **6.1** Дүниежүзі елдері мен аймақтарының типологиясы және салыстырмалы талдауы
   - **6.2** Геосаясат, халықаралық ұйымдар және адамзаттың ғаламдық проблемалары + Қорытынды ҰБТ сынағы
