# SQUAD Kazakhstan History — granular skill map v1

**Review-ready proposal, not a completed course.** Base main `cfcbba1ad70fd97060ffd0c7603a636701411ae6`. The 55-topic `history@2026` specification is byte-for-byte preserved, including IDs, section order, wording and provenance.

| Measure | Actual / planned |
| --- | ---: |
| Official topics | 55 |
| Proposed granular skills | 291 |
| Planned KK LearningUnits | 2,573 |
| Visual-heavy skills | 283 |
| Estimated visual-bearing KK units | 1,118 planned |
| Existing authored reusable unit candidates | 12 (6 KK / 6 RU), all LEARN |
| Existing reusable asset candidates | 7 unique records / 12 local files |
| Existing assets currently production-eligible | 4 |
| Existing AI assets awaiting editorial approval | 3 |
| Complete granular skill packs | 0 |
| Newly generated / approved / published units | 0 / 0 / 0 |
| Existing repository unit records marked published | 12 |
| Production Firestore publication / completion | Unknown; not queried |

Counts come from all 55 audited official containers, not a target copied from Mathematics. A visual-heavy skill needs a sourced image/object/map or substantive spatial/cultural diagram beyond a simple timeline/comparison/causal chain. Visual-unit estimates count planned slots requiring representations, not downloaded or generated files. All three pack profiles are 8–10 slots, with a separate 8-slot contextual-method profile. No pack is credited merely because a related legacy question or pilot explanation exists.

## Read the deliverable

- [Full bilingual map, exact official wording, per-topic and per-era counts](skill-map.md).
- [Machine-readable coverage, per-skill slots, prerequisites, source anchors, reuse candidates and digests](coverage.json).
- [Visual authenticity and existing renderer plan](visual-architecture.md).
- `src/curriculum/historyCourse.ts`: proposed InternalSkill-shaped catalog, recipes, era boundaries and validator.
- `src/curriculum/historySkillDefinitions.json`: 291 authored scopes, bilingual names, chronology, visual requirements and explicit concept distinctions.

Production budgets: source/object 8, contextual method 8, causal event 9, comparison/legal 10. Every skill has two LEARN, two APPLY, MAP/VISUAL, TRANSFER, RECALL and CHALLENGE. A dedicated causal slot is used where warranted; comparative packs get a second transfer. Generic slot templates are production briefs only, not generated lesson payloads. The existing History recipe/proof contracts are reused. Recall slots do not fabricate delayed evidence.

## Architecture and compatibility

The current live History Hub uses 55 coarse foundation skills plus 31 legacy skills and the Khanate pilot. `HISTORY_COURSE_SKILLS` is a **separate review catalog** at this checkpoint, deliberately not inserted into the live `INTERNAL_SKILLS` registry. This supports the later official-topic → granular-skill → action layout without a UI change or premature evidence migration. The declarative definitions + typed course adapter + deterministic report pattern follows the Mathematics architecture.

Seven proposed IDs already exist: `bronze_age`, `sarmatians`, `saka_tribes`, `xiongnu_huns`, `kipchak_khanate`, `kazakh_ethnogenesis`, `khanate_foundation`. These remain the same stable strings. The proposal does not overwrite their current live names, mapping review, topic scope or receipts. Broad legacy skills become compatibility shortlists, not duplicate active IDs or automatically remapped content.

Before later activation, an editor must confirm same-ID scope compatibility, resolve every one-to-many legacy scope, and choose an explicit version/alias strategy where scopes differ. Preserve old evidence/question/unit IDs and immutable approved payloads; a coarse legacy answer must not become narrow granular mastery. Assemble one unique live catalog only after that review. Question-level mappings need individual review: 909 canonical History question records currently yield 364 reviewed legacy mappings and 545 mapping-review entries. The bank itself has 259 published / 650 needs_review records; mapping review is distinct from question publication status. No question is assigned to a proposed new granular skill here.

Factory generation continues to use the existing live registry and validator. New unregistered proposed IDs are rejected. Existing reviewed same-ID legacy scopes retain their previous eligibility; this task neither revokes it nor approves a new scope. All proposed mapping records remain `needs_review`. No generation pipeline is invoked by report/validation commands, and no auth, Planner, Twin, Story, FLOW or learning data changes occur.

## Review decisions still required

All new pedagogical mappings await historian/founder acceptance. Additional flags are listed per skill in coverage.json and skill-map.md:

- Topic 01 lists Stone/Eneolithic/Bronze periods; Paleo/Meso/Neo, Botai, Andronovo and Begazy subdivisions are supported by existing repository taxonomy but need textbook depth alignment. They are not claimed as separately named official subtopics.
- Topic 41's heading and named camp examples require individual chronological verification; never force all camps into the heading dates.
- Topic 44 names 1954–1964 and also 1954–1965. Preserve the source discrepancy and resolve the lesson window editorially.
- Topic 45 names leaders whose careers need their own date context. Do not assume all their activity falls in 1965–1985.
- Topic 42's contribution/heroism/fates scopes need approved examples; expanded rear-front or deportation cases require separate scope review.
- Topic 47 and modern portions of 52 need a dated “present day” cutoff and approved sources. This proposal makes no current political/economic factual claims.
- Topics 53–55 are source/person/map reasoning methods across eras, not duplicate biography/date courses. Approve example choices and assessment criteria.

Exact official substring anchors prove traceability; they cannot prove all factual interpretations or semantic coverage automatically. Explicit concept groups explain repeated contexts (political versus archaeological Saka, Alash versus Soviet relations, Baitursynov politics versus education, distinct famine periods, etc.). The founder should compare the full official wording with every scope before authoring. No marker indicates founder approval or a completed lesson.

## Practical production order after approval

**H → A → B → C → D → E → F → G.** H establishes basic source/person/map methods and is practised again within each era. Review the existing Khanate pilot early as a quality/rights calibration packet, then proceed chronologically. Prerequisites are advisory, never unlock gates. Topic 52 crosses F/G without double-counting any skill; culture 48–51 sits with the era it actually covers, and 51 bridges into early XX century.

| Batch | Skills | KK units |
| --- | ---: | ---: |
| A Ancient | 33 | 274 |
| B Medieval | 40 | 355 |
| C Khanate | 36 | 318 |
| D XVIII–XIX + cultural bridge | 60 | 540 |
| E Early XX + autonomies | 23 | 206 |
| F Soviet | 67 | 599 |
| G Independent | 20 | 185 |
| H Context methods | 12 | 96 |

At most two skills / twenty KK units per later production run, then a private editorial review packet. A lesson still needs factual checking, rights review, meaningful assessment, mobile/accessibility checks and explicit approval before publication. This deliverable stops at the map.

## Verification / regeneration

```text
npm run report:history-course
npm run validate:history-course
npm run validate:curriculum
npm run test:history-course
npm run lint -- --singleThreaded
npm run build
```

Validation checks 55-topic coverage, IDs, one primary official topic, scope anchors, bilingual names, chronology labels, valid visual needs, pack budgets, explicit concept distinctions, prerequisite integrity and deterministic reports. Per-skill profile references resolve to the shared exact slot plans in coverage.json. Tests pin the official specification, live question metadata/mappings, legacy records, pilot units/assets and file digests to detect unintended changes. Text hashes normalize CRLF to LF to match Git blobs across platforms; binary media hashes use exact bytes. None of these commands generates a course or publishes content.
