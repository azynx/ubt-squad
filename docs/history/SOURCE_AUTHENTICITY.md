# Kazakhstan History: foundation visual pilot

Base: CURRENT main `4879c64`. Audit/retrieval date: 2026-10-09. PR #34 updates the existing Subject Learning Hub at `/learn/history`, its TopicWorkspace and LearningSession/ContentRenderer. Only `history@2026/topic/11` / reviewed legacy `khanate_foundation` is populated. No Chronicle, Story, course cards, Dashboard, world-history or question-bank changes remain relative to main.

## What the student sees

Historical subject hero; foundation hero; two named, explicitly synthetic reconstructions; an actual local rendered geography map with four keyboard/touch hotspots; cause/event/result; a three-entry timeline; a horizontally browsable image gallery and full-image lightbox; a memory summary. Six authored LEARN steps exist in Kazakh and Russian and use the existing session saving/evidence system. Opening images, sources or hotspots records no answer correctness. Completed LEARN creates explanation events, not question attempts or mastery.

Seven unique media assets, twelve optimized local files. There are no imported museum objects, medieval photographs or authenticated historical likenesses. Two modern river photos satisfy the locality/context requirement and are labeled modern photographs, never artifacts from the founding period.

## Exact asset provenance

| ID | Type / depiction | Creator | Rights | Local filename(s) | Individual source |
|---|---|---|---|---|---|
| foundation-hero | generated_reconstruction / ai_reconstruction | UBT SQUAD — original synthetic educational illustration | [Original generated output — OpenAI terms; no CC license claimed](https://openai.com/policies/terms-of-use/) | `public/history-media/foundation-hero-1600.webp` (181240 bytes)<br>`public/history-media/foundation-hero-768.webp` (54006 bytes) | [source](https://openai.com/policies/terms-of-use/) |
| kerey-reconstruction | generated_reconstruction / ai_reconstruction | UBT SQUAD — original synthetic educational illustration | [Original generated output — OpenAI terms; no CC license claimed](https://openai.com/policies/terms-of-use/) | `public/history-media/kerey-reconstruction-960.webp` (122868 bytes)<br>`public/history-media/kerey-reconstruction-480.webp` (36544 bytes) | [source](https://openai.com/policies/terms-of-use/) |
| janibek-reconstruction | generated_reconstruction / ai_reconstruction | UBT SQUAD — original synthetic educational illustration | [Original generated output — OpenAI terms; no CC license claimed](https://openai.com/policies/terms-of-use/) | `public/history-media/janibek-reconstruction-960.webp` (176154 bytes)<br>`public/history-media/janibek-reconstruction-480.webp` (57834 bytes) | [source](https://openai.com/policies/terms-of-use/) |
| foundation-context-map | historical_map / educational_diagram | UBT SQUAD — original SVG educational cartography | [UBT SQUAD original artwork — in-project use](https://github.com/azynx/ubt-squad) | `public/history-media/foundation-context.svg` (2472 bytes) | [source](https://e-history.kz/en/amp/history-of-kazakhstan/show/9556) |
| khanate-overview | historical_map / reconstruction | Dimash Kenesbek | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | `public/history-media/khanate-overview-1800.webp` (216492 bytes) | [source](https://commons.wikimedia.org/wiki/File:Map_of_Kazakh_khanate_(kk-cyrillic).png) |
| chu-river | real_photo / modern_photo | Vmenkov | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | `public/history-media/chu-river-1280.webp` (73672 bytes)<br>`public/history-media/chu-river-640.webp` (24422 bytes) | [source](https://commons.wikimedia.org/wiki/File:E8119-Chu-River.jpg) |
| talas-river | real_photo / modern_photo | Thermokarst | [Public Domain (author dedication)](https://commons.wikimedia.org/wiki/File:TALAS_RIVER.JPG) | `public/history-media/talas-river-1280.webp` (73386 bytes)<br>`public/history-media/talas-river-640.webp` (19556 bytes) | [source](https://commons.wikimedia.org/wiki/File:TALAS_RIVER.JPG) |

The JSON manifest is the machine-readable source of truth for bilingual authenticity notes, dates/periods, attribution, changes, citation IDs and review receipts. `HistoryMedia` accepts registered asset IDs and local paths only. Source links open from secondary ⓘ controls; no runtime media hotlinks.

### Adaptation / attribution

- **Chu**: original Vmenkov photograph, 14 September 2007, looking from Kyrgyzstan toward Kazakhstan's Korday district. The file is multi-licensed; this project chooses CC BY-SA 3.0. WebP copies were resized; gallery/hero display can crop. Adapted copies retain CC BY-SA 3.0. Credit includes Vmenkov, the individual Commons page, license, and changes. No claim that the photograph depicts a medieval event.
- **Talas**: Thermokarst's modern river photo near Taraz; author dedicated it to the public domain on its individual Commons page. Do not call it CC0. Source upload is 14 December 2010; EXIF is 4 April 2010 and is metadata rather than conclusive capture-date verification. Resized/WebP, display crop indicated.
- **Commons overview**: Dimash Kenesbek, own work, 2 March 2025, CC BY 4.0. Resized/WebP. The complete map opens uncropped in the lightbox. It includes modern Kazakhstan outlines and conditional jüz divisions, and has no exact year independently established. It is labeled a modern author/educational overview, **not** exact 1465 borders or an institutional scholarly map. Its original labels are not presented as a verified chronology. The founding-period teaching map is separate.
- **Own foundation map**: original SQUAD SVG educational diagram, source-informed geographic context. Schematic, not to scale, without state borders, exact coordinates or an asserted historical migration route. The dotted movement direction is illustrative. It renders as a real local image with separate accessible hotspots, not an HTML box placeholder.
- **Generated images**: original OpenAI imagegen output, under the linked OpenAI terms; no Creative Commons or public-domain status claimed. Faces, costume details, camp and landscape are speculative teaching reconstructions, not authenticated portraits or a reconstruction of an exact site. Historic accuracy requires founder editorial review.

## Factual references

- [Qazaqstan Tarihy: Political history](https://e-history.kz/en/amp/history-of-kazakhstan/show/9556): migration context, East Desht-i-Qipchaq, Western Zhetysu, Moghulistan, Chu/Talas and the traditional 1465–1466 dating. Facts are paraphrased; no publisher images or long passages copied.
- [Qazaqstan Tarihy: Kerey Khan](https://e-history.kz/en/prominent-figures/show/12725), redirected from [the user's supplied biography URL](https://e-history.kz/en/biography/view/29): Kerey and Janibek cofounding context. Does not authenticate the generated likenesses or grant reuse rights to publisher portraits.

No museum/UNESCO image license is assumed from an institution's collection landing page. No unrelated artifact was inserted to make the pilot look fuller.

## Review gate

`canRenderHistoryAsset` fails closed on missing rights, metadata, receipt, unsafe local paths or source/license URLs. Generated media additionally needs a manual editorial receipt and historical approval. Current generated assets deliberately have `usageAllowed:false` and `historicalApproved:false`.

`canPreviewHistoryAsset` allows those three assets only with explicit per-asset `draftPreviewAllowed:true` and a **development build** (`import.meta.env.DEV`). There is no query parameter, user-role or URL-based production bypass. The Draft development preview includes the synthetic hero and portraits. Production builds use the approved modern Chu photo for the subject hero; the unapproved lesson reconstructions show review notices and do not request synthetic image files. The publishing restriction affects only pending media, not factual LEARN text or real licensed media. Founder review has not been fabricated or completed by Codex.

After founder review, a separate authorized change can record a truthful manual receipt, approval date, method, reviewer and approved usage. This PR is not merged or deployed.

## Image generation record

Mode: built-in `image_gen`, no CLI fallback, no external reference images. Three original outputs were inspected then optimized into the repository. The following is the final reproducible prompt set/art direction for the selected assets:

### Foundation hero

Create an original premium cinematic historical educational illustration for the formation of the Kazakh Khanate, interpreted mid-fifteenth-century Western Zhetysu. Wide landscape composition: vast river valley and distant mountains at warm dusk, a small group travelling on horses toward a felt-tent camp, physically plausible natural textures, muted olive greens, parchment, deep ink and warm gold. People remain small in the scene. Leave darker clear space on the left for an interface title. No text, banners, logos, modern flags, modern objects, fantasy fortress or copied artwork. This is an explicitly labeled speculative AI teaching reconstruction, not an authentic period photograph or an exact historical site.

Selected original: `C:/Users/user/.codex/generated_images/01a11114-5868-7b33-aba7-ca9d54a3bf89/exec-f9dd7b56-8245-4d5b-8ec3-e2f3ad5c53b1.png`.

### Kerei reconstruction

Create an original cinematic editorial portrait for a clearly labeled speculative educational AI reconstruction of Kerei Khan. Mature Central Asian man with a natural weathered face, short salt-and-pepper beard, modest felt cap and muted olive wool outer coat. Calm, thoughtful, authoritative expression, three-quarter portrait, tactile fabric, natural warm side light and soft steppe/camp background. Portrait composition suited to a premium museum-style learning page. No words, crown, modern flag, exaggerated fantasy armor, copied painting or authenticated-likeness claim. Face and costume are interpretive, not established historical evidence.

Selected original: `C:/Users/user/.codex/generated_images/01a11114-5868-7b33-aba7-ca9d54a3bf89/exec-a937bc37-52ba-4e7e-91ea-85efa8d4c428.png`.

### Janibek reconstruction

Create a distinct original cinematic editorial portrait for a clearly labeled speculative educational AI reconstruction of Janibek Khan. Younger Central Asian man with a different natural face from Kerei, dark beard, sand-colored robe with a muted teal garment, natural felt headwear, calm determined expression. Three-quarter portrait with handcrafted tactile fabrics, warm sunset lighting and softly focused felt camp. Harmonize with the Kerei portrait in olive, parchment and gold without duplicating the face. No text, crown, modern flags, copied art, fantasy armor or claim of authenticated historical likeness. Face and costume details remain interpretive.

Selected original: `C:/Users/user/.codex/generated_images/01a11114-5868-7b33-aba7-ca9d54a3bf89/exec-f145717a-b618-4ff7-8422-65a505ffd89b.png`.

## Verification / reproduction

Final result: full TypeScript PASS; client/server build PASS; 48 Node regression tests PASS; actual-Hub Chromium and WebKit browser flows PASS; production media-gate flow PASS. Existing large-chunk build warnings remain.

- `npm run lint -- --singleThreaded` (full TypeScript; single-thread mode suits this workstation)
- `npm run build` (client and server)
- `npx tsx --test tests/history-sources.test.ts tests/chronicle.test.ts tests/learning-studio.test.tsx tests/subject-hub.test.ts tests/story-mechanics.test.ts tests/math-visuals.test.ts tests/curriculum.test.ts tests/question-bank.test.ts`
- `npx tsx tests/history-sources-browser.test.ts`; repeat with `HISTORY_WEBKIT=1`, and `HISTORY_PRODUCTION=1` for production gating.

Browser harness mounts the actual Dashboard route adapter, SubjectHubMain, TopicWorkspace, ContentRenderer, LearningSession and sessionEvidence, while isolating only auth/Firestore transport. It is not a dev gallery or a cloned topic UI. Preview: `HISTORY_PREVIEW=1 npx tsx tests/history-sources-browser.test.ts`, then `/learn/history` on port 4195. This fixture does not access a real student's data.

Screenshots/reports are saved outside the repository under `../../outputs/history-pilot/`: subject main, topic workspace and LEARN at 1440, 768 and 390 pixels. Reduced motion, source-dialog focus restoration, hotspot selection, local-only media, gallery lightbox, both languages, complete LEARN save and production denial are checked. WebKit is an emulated browser check, not physical iPhone hardware.
