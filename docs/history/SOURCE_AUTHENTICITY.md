# Historical visual sources and authenticity

Audit date: 2026-10-09. Base: main 4879c64. This change does not alter questions, answers, XP, learning events, account data or chapter progression.

## Publication policy

`src/features/historySources/historyAssets/` contains one JSON manifest for every current history-bank topic and official Kazakhstan/world-history topic, plus an overview. Empty sections mean no approved media; they do not imply research or rights clearance. No automatic geographic crosswalk is guessed between broad official topics and legacy question topics.

Each visual has the requested provenance fields, plus a precise depiction category, map category where verified, retrieval date, renderer/local filename and review receipt. `canRenderHistoryAsset` requires allowed rights, complete metadata and a review receipt. Reference-only, unknown, rejected and pending records cannot render. AI reconstructions require manual editorial review of rights and historical content; a status string alone cannot approve them. Future licensed files go under `public/history-media/`, with original source/license links and attribution; no runtime image hotlinks are accepted.

Original existing SVG code was audited by Codex against repository provenance and the linked factual references. This is explicitly **not human historical editorial approval**. Decorative scenes assert no named monument, portrait or era. The landscape and Studio motif are labeled decorative; maps are labeled SQUAD educational diagrams. Map blobs are selectable diagram areas, not territorial borders. Coordinates and routes are not exact. There are no new AI portraits or supposedly authentic photographs.

## References and scope

- [Qazaqstan Tarihy: Political history](https://e-history.kz/en/amp/history-of-kazakhstan/show/9556): factual basis for the own schematic direction from East Desht-i-Qipchaq to West Zhetysu, Chu/Talas and Moghulistan context. No copied text, images, precise boundaries or invented route.
- [Kerey Khan](https://e-history.kz/en/biography/view/29): biographical reference only; no portrait license established or portrait imported.
- [Turkic and Turgesh Khaganates](https://e-history.kz/en/history-of-kazakhstan/show/9511) and [Kazakh educational article](https://e-history.kz/kz/educational-materials/show/12460): factual cross-check of the existing 552/603 and Suyab/Chu teaching diagrams. Image reuse is not approved; the Kazakh page expressly requires publisher/author permission for republication.
- [National Museum funds](https://nmrk.kz/en/structure/funds/): collection discovery reference only. No individually dated XV–XVI-century object or image rights have been verified; artifact arrays remain empty rather than attaching unrelated weapons or clothing.
- [UNESCO Silk Roads maps](https://whc.unesco.org/en/list/1442/maps/): site/geography context, especially Suyab/Ak-Beshim. No gallery image or official map downloaded; no blanket media license assumed.
- [Commons: Map of the Kazakh Khanate](https://commons.wikimedia.org/wiki/File:Map_of_the_Kazakh_Khanate.png): describes the **first quarter of the XVI century**, not the 1465–1466 foundation. Whole-file license is [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); the public-domain base is separately credited to naturalearthdata.com. Historical-overlay attribution is not established clearly enough in this audit. Metadata retained; no download, hotlink or student-facing image. Scientific/institutional authorship is not asserted.

## Existing cover quarantine

The old cover and duplicate had no established source, creator, type or rights. Bytes already present in the repository were moved out of `public` and importable `src` into `docs/history/quarantine/` solely for rights investigation. These paths are blocked by the existing private-artifact middleware, including Vite /@fs and encoded paths. Do not publish them, reuse them or declare them AI/authentic without evidence. Course cards now use the approved original symbolic steppe SVG. Legacy cover metadata uses `assetType: null` only because guessing its type would be dishonest; null is always denied display.

## UI and adding assets

`HistoricalVisual` consumes registry IDs, never arbitrary URLs. Native modal source dialogs expose type, source, creator, period, license, attribution, authenticity note and factual citations in KAZ/RU. Escape closes; focus returns to the trigger; opening provenance does not submit an answer. The own Khanate context diagram is used only on the matching history learning topic or post-submission feedback. No new course is created.

To add media: verify an individual institutional/file page, record author, period, license URL and exact attribution, download only when rights permit, then add a reviewed record and local file. Unknown rights stay false. A modern photograph of an artifact is not a period photograph; a later artwork/reconstruction is not a photo. Maps without established classification stay blocked. `verified_reference_only` authorizes references, not media display.

Development preview: `/dev/history-sources`; absent from production routing. An isolated fixture preview can also be started with `HISTORY_PREVIEW=1 npx tsx tests/history-sources-browser.test.ts` on localhost:4195; it has no auth or persistence. Tests validate manifest coverage, publication gates, rights/period separation, path safety, quarantine access and browser interactions.

The Khanate relationship diagram uses responsive original HTML/CSS, with readable stacked labels on mobile; it is not a geographic projection. Run `npx tsx scripts/sync-history-manifests.ts` when the topic catalog changes; existing provenance is preserved, new topics receive empty manifests.

## Validation for this change

- Full TypeScript: `npm run lint -- --singleThreaded` (native compiler constrained to one thread for this low-memory workstation).
- Production frontend/backend build: `npm run build`; passed, existing large-chunk warnings remain.
- 51 tests passed: history source policy/renderer, Chronicle, Learning Studio, Subject Hub, Story mechanics/progress, math visuals, curriculum and question bank.
- Real component browser harness: Chromium and WebKit, 320/390/768/1440 px, KAZ/RU, modal focus/Escape, reduced-motion mode, unchanged Chronicle selection/course CTA, blocked media not requested.
- WebKit is an automated Safari-engine check, not a physical iPhone device test.
- Both quarantined duplicates retain SHA-256 `38fc965c667358c009f1608cd8209ffa361dd3e05036d7aad302fe3a7f68a5df`.
- No merge or deployment performed.
