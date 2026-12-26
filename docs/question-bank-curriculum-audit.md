# Curriculum and content audit

The repository, not a pasted topic list, supplies the original taxonomy and question identities. Initial main was `969f7eae1223768770bafddacd2607340c2491a0`; the branch later incorporated `a6bec98f1f5f94c22a681e25d2c15670ceac54e6` (merged CH07) by fast-forward before final checks. Question Bank and legacy bank files did not change between these main commits.

## Official curriculum references

- [NTC Kazakhstan History specification, applicable from 2026](https://testcenter.kz/wp-content/uploads/2025/10/22_%D2%9A%D0%B0%D0%B7%D0%B0%D2%9B%D1%81%D1%82%D0%B0%D0%BD-%D1%82%D0%B0%D1%80%D0%B8%D1%85%D1%8B.pdf).
- [NTC Mathematical Literacy specification, applicable from 2026](https://testcenter.kz/wp-content/uploads/2025/10/07_%D0%9C%D0%B0%D1%82%D0%B5%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0%D0%BB%D1%8B%D2%9B-%D1%81%D0%B0%D1%83%D0%B0%D1%82%D1%82%D1%8B%D0%BB%D1%8B%D2%9B.pdf).

These specify curriculum and exam structure, not the provenance of generated questions. All additions are original generated teaching items (`ai_generated`), not official samples. Context narratives are constructed teaching scenarios, not invented historical quotations.

## Taxonomy decisions

Math retains all four existing sections, corresponding to the four official sections: numeric reasoning, uncertainty, dependencies/patterns, space/shape. All ten original topic IDs remain. Four useful internal subdivisions were added:

| Internal topic | Existing section | Coverage gained |
|---|---|---|
| financial_literacy | numeric_reasoning | Budgets, tariffs, saving, interest, fees and financial decisions |
| venn_sets | uncertainty | Membership, complements, intersections, overlapping counts and data consistency |
| coordinate_graph_reasoning | dependencies_patterns | Axes, coordinates, slopes, piecewise graphs, rates and feasible points |
| volume_capacity | space_and_shape | Units, displacement, capacity, inflow/outflow and constrained packing |

Fractions, ratios, unit conversions, price changes, mixtures, motion, work, charts, combinatorics, probability, scale and spatial reasoning are covered within the retained topics and their new question modules. They were not mechanically turned into separate topics simply because they appeared in the candidate list. The custom 30/50/20 distribution is applied to the **new math questions**, not to the untouched original bank. It differs deliberately from the official exam's 50/30/20 distribution, as requested.

History retains the four repository sections (`hist_ancient`, `hist_medieval`, `hist_khanate`, `hist_modern`). The official document has six content sections plus a separate context-task section. The repository's four sections are existing navigation/storage groupings; this change does not pretend they are an exact replacement for the official seven-part classification.

| New internal topic | Curriculum reason |
|---|---|
| eneolithic_botai | Eneolithic coverage in official topic 01 was mixed into stone-age questions |
| sarmatians | An important early-nomad group in topic 02 and culture topic 48 lacked its own coverage |
| naiman_kereit_jalayir | Official topic 07 names these groups explicitly; existing medieval topics left a gap |
| kazakh_ethnogenesis | Official topic 10 requires identity, continuity, terminology and formation processes |
| jungar_wars | Official topic 19 requires the conflict, assemblies, battles, organisation and consequences |
| russian_colonial_reforms | Nineteenth-century administrative, land and colonial policies needed independent coverage |
| regional_uprisings | Sырым, Исатай–Махамбет, Жанқожа and Есет were poorly served by the broad Abылай/Кенесары topic |
| uprising_1916 | The national movement needs decree, causes, regional differences, leaders and consequences |
| famine_repressions_1920s_1930s | Official topics 39–41 require distinct economic policies, famine, repression and camps |
| postwar_kazakhstan | Official topics 43–45 require reconstruction, thaw, virgin lands, industry and stagnation |
| culture_education_science | Content topics 49–52 require thinkers, education, literature, arts and scientific institutions |
| independent_kazakhstan | Official topic 47 goes beyond the existing independence milestone questions into institutions, markets and international integration |

Western Turkic, Karakhan, Golden Horde, Moghulistan, Nogai and Abulkhair coverage was extended in the retained medieval/state modules. Those existing topics remain broad, but already supply a home for the relevant states; creating every candidate ID would have fragmented overlapping coverage. The new culture topic deliberately crosses periods while retaining the existing section structure. This is expanded coverage, not a claim that every possible examination fact has been exhausted.

## Preservation and legacy concerns

The immutable ledger records the full serialized hash of every one of the 366 original runtime items, not just its ID. Those hashes are checked on every validation run. No legacy question file, Firestore collection, publication service, auth system, Story save, reward/unlock system or security rule is modified or seeded by this work.

Existing semantic repetitions remain because deletion would violate preservation. Examples include the canonical/legacy Abылай election, Ботай, Кенесары, Томирис and Алаш facts. The number-masked audit also identifies older sequence stems, the equal-distance average-speed pattern, and the Рейхстаг flag question pair. Different sequence rules should not be mistaken for automatically identical answers; the audit lists review candidates rather than deleting them.

Original content also contains concerns requiring a separate edit request:

- The old “Бесеудің хаты” boss question describes a letter to Сталин, while its explanation distinguishes the five authors' letter from Рысқұлов's individual letters. The new famine module names Голощекин; the original is preserved.
- The original canonical and legacy “Оян, қазақ!” publication questions disagree about dates/places. These must be reconciled against bibliographic evidence before an authorised correction.
- An old bronze-age item uses an obsolete racial classification. It was not repeated in the additions.
- Some original prehistoric dating and definitive claims about horse domestication need updated archaeological review. New Botai items distinguish material evidence from stronger claims and remain needs_review.
- The existing legacy-topic migration sometimes places nineteenth-century questions in `stone_age` or a Jungar question under foundation. Counts in the report include that existing allocation. Repairing the migration would change original runtime metadata, so it is preserved here.

## Content QA and its limits

Modules were authored by topic after inspecting the original questions and existing coverage, with deterministic unique IDs, separate skill keys, four choices and worked explanations. The complete validator checks new questions against **all canonical and migrated legacy originals**, then against each other. It also checks full preservation, option equivalence, arithmetic expressions, status, public visibility, source type, exports, mapping, coverage and difficulty counts.

The automated arithmetic check compares the keyed numeric answer to the authored expression; it is not an independent solver for the word problem. Independent tests enumerate selected discrete models and verify graph constraints. Skill uniqueness and the number-masked similarity heuristic likewise do not prove semantic uniqueness. The review queue is explicit rather than labelling these checks as historical certification.

650 new historical items remain `needs_review`. The topic bibliographies are research references, not one-to-one source certificates for every sentence. Subject review should verify each stem, correct answer, all distractors, explanation, dating convention, units where relevant, natural Kazakh and overlap with adjacent topics. Disputed battle dating, ancient territorial scope and archaeological interpretation deserve particular attention. The five initial history modules supply 125 published additions; all 350 new math items are published. The existing publication gate still requires both published status and public visibility.

Question Bank validation and unit tests run locally without Firestore writes. Final build uses a single Rayon worker and a 512 MB Node heap to fit the host's memory. Existing build chunk-size notices should be distinguished from failed compilation. No browser or emulator process belonging to another task is reset or stopped.

Final local checks passed: TypeScript (`npm run lint`), production client/server build, complete Question Bank validation, and 60 tests across Question Bank plus Story mechanics and EP00/CH01–CH07. Seven of these are Question Bank tests. Browser and Firebase emulator suites were not run for this data-only expansion. The build emits the large-chunk warning; the added local dataset also increases bundle size, so passing compilation does not imply unchanged initial download cost.

For all per-topic counts, added/changed file groups and validation totals, see [the expansion report](question-bank-expansion-report.md). The JSON artifacts provide the full source manifest, review queue and similarity candidates. Regenerate them with `npm run report:question-bank`; validate with `npm run validate:question-bank` and `npm run test:question-bank`.
