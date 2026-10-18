# History visual architecture — planning only

This map specifies pedagogical needs, not asset permissions, downloaded media or generated lessons. Keep the existing `historySources` manifest/registry/policy, `HistoryVisual` components, `historyPilot` adapter and Subject Hub `LearningUnit` renderer. There is no new Chronicle, Story or parallel History experience.

## Requirement is not authenticity

`visualRequirements` describes what a representation teaches. A separate per-asset manifest establishes what the representation actually is. A `figure` can use an attributed historical artwork or a clearly labelled reconstruction; it never implies an authentic likeness. A `historical_map` need can be met by an explicitly labelled modern scholarly or SQUAD educational map; do not mislabel it as a surviving period map.

| Requirement | Appropriate form and task | Authenticity / source constraints |
| --- | --- | --- |
| historical_map | Period extent, route, neighboring states | Distinguish original historical / modern scholarly / modern educational / SQUAD educational; period, author, citations, approximate or source-defined boundaries |
| modern_map | Locate a site, city or landscape today | Modern cartography, not a claim that modern borders existed in the period studied |
| timeline | Place dated evidence and compare sequence | Cite dates, distinguish uncertain ranges; no exact-date invention |
| figure | Connect a person's documented decision to its context | Separate historical artwork from reconstruction/AI; no invented quote or unsupported likeness |
| historical_photo | Interpret a genuinely period photograph | Verify date, photographer/archive and depicted event; never a medieval “real photo” |
| modern_site_photo | Locate a monument, excavation or landscape | Modern capture date and place; restoration and modern elements visible in the caption |
| museum_artifact | Read a catalogued object's features and limits | Museum/catalogue record, dating, excavation context; label replicas separately; museum page access does not grant image reuse |
| archaeology | Compare sites, assemblages or settlement plans | Excavation/publication evidence; distinguish find from inference and uncertain dating |
| document | Interpret authorship, audience and context | Archival scan versus transcription/translation; document date, edition, author, cited excerpt |
| inscription | Read a sourced inscription through a translation | Object/site record, original script, edition/translation; no generated pseudo-inscription as evidence |
| reconstruction | Explain a possible historical scene | Historical reconstruction versus AI reconstruction; visible uncertainty, editorial review, never documentary evidence |
| comparison | Compare sourced features on common criteria | SQUAD table/diagram with cited inputs, no unsupported equality or causal claim |
| cause_effect | Distinguish causes, trigger, consequences and significance | Educational diagram; contested interpretations and alternatives stated |
| dynasty_tree | Explain succession or political relationships | Relationships/date ranges sourced; do not infer descent from political succession |
| territory_change | Compare dated extent/administration | State both periods, legend, uncertainty and source-defined boundaries; no precise invented border polygons |
| culture_panel | Compare cultural forms through selected examples | Each object/image retains its own provenance and date; no generic montage presented as period evidence |

## Existing asset contract and future adapters

`HistoryAsset` already separates `assetType`, `depictionKind`, `mapCategory`, `boundaries`, bilingual `dateOrPeriod`/`authenticityNote`, source URL, creator, license URL, attribution, retrieval date, local files/renditions and review receipts. `canRenderHistoryAsset` fails closed; `canPreviewHistoryAsset` has an explicit development-only allowance. Preserve these rules and the small provenance information control in existing visual components.

The current contract can express all required authenticity categories through combinations:

- Real historical photo: `real_photo` + `period_photo`; modern photo: `real_photo` + `modern_photo`.
- Historical artwork: `historical_reconstruction` + `historical_artwork`, with its real creation date, artist and description. This existing storage category must not hide that it is artwork; the authenticity note identifies it explicitly.
- Museum object: `museum_artifact`; archaeological object: catalogue/excavation context in the same object's title, period and authenticity note. Object photo capture date is distinct from object dating.
- Historical map: `historical_map` + `original_historical`; modern scholarly map: `modern_scholarly`; SQUAD map: `squad_educational` + `educational_diagram`.
- Historical reconstruction: `historical_reconstruction` + `reconstruction`; AI reconstruction: `generated_reconstruction` + `ai_reconstruction`. Generated images require manual editorial review, not an automatic rights/source audit.
- Document or inscription reproduction: `archival_document` + `archival_scan`, with precise object/document provenance. Transcriptions and translations must be labelled as text reproductions, never as scans.

The Khanate pilot renders hero, figure, map, timeline, artifact and event flow. Source reading, culture panels and dynasty trees may later need small validated adapters inside the same renderer. **Those adapters and media are not implemented here.** Timeline/compare/chronology/source_context/cause_effect recipe actions already supply assessment contracts. Future MAP/VISUAL and CAUSE-EFFECT navigation labels route to those actions; they are not newly invented proof types.

For each future slot, choose the minimum helpful representation from the skill requirements. `requiresVisual` means the planned unit uses a visual; it does not require one new file per slot. A sourced map or object can appear in several tasks with its original asset ID and attribution. Every assessment requires an observable answer/reasoning operation; merely viewing a map or image is not evidence of skill mastery.

## Existing Khanate material

The report inventories 12 authored LEARN units (6 KK, 6 RU) and 7 unique asset records across 12 local optimized files. Four assets currently pass production rendering policy; three AI images await manual editorial approval. Modern Chu/Talas photos show modern landscapes, not the historical migration event. The existing educational SVG map is schematic and approximate; its coordinates are not verified medieval borders. The Commons map is a modern educational overview, not an original period map.

Reuse candidates for topic 11 retain their original IDs, versions, digests, source citations and permissions. An editor selects relevant items for formation, founders or location; the shortlist does not make every image appropriate for every skill. The six KK explanation views do not form a complete 8–10-action pack. Their existing repository `published` status is not proof of production Firestore publication or founder approval of the three AI images.

## Production procedure after map approval

1. Review skill-to-topic scope and the particular historical claims; choose primary or scholarly factual references. Keep factual citations separate from media rights.
2. Select a period-appropriate representation and verify the individual file's rights. A reference website's contents are not automatically reusable images. Avoid using modern geography or an AI image as proof of a historical event.
3. For any later approved asset, store optimized local files and provenance: source page, creator, license/license URL, retrieval date, changes, original/object date versus capture/creation date, bilingual authenticity note, citation IDs and editorial review.
4. Author no more than two skills / twenty KK units per review packet; validate schema, recipe/proof compatibility, citations, response semantics, visual constraints and bilingual captions. Founder/editor review is per packet, not mass approval.
5. Check existing Hub presentation on mobile/desktop, keyboard access, alternative descriptions and source disclosure. Keep evidence immutable; delayed recall, strengths and mastery remain actual Twin decisions.

No downloads, remote media calls, generation, approval or publication occur in this deliverable. No existing license is rechecked or changed by taxonomy validation.
