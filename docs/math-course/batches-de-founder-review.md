# Mathematics D + E — founder review

2026-10-11. All 580 units are private **needs_review**. This is an assistant editorial audit, not founder approval. Approve and publish remain separate explicit operations against the current content digests.

| Batch | Official codes | Skills | Units | Visual units | Independently recomputed assessments |
|---|---|---:|---:|---:|---:|
| D: planimetry | 14–15 | 30 | 300 | 68 | 240 |
| E: stereometry and spatial vectors | 16–18 | 28 | 280 | 69 | 224 |

Every skill has the existing ten slots: concept, worked example, direct apply, error diagnosis, variation, medium transfer, hard transfer, easy recall, medium recall and challenge. LEARN introduces the concept; assessment slots use separate prompts, contexts and plausible mistakes. Assessment diagrams contain givens, not computed answers.

## Scope and source resolutions

The official math specification, topic IDs and skill definitions remain unchanged. All 58 mappings have explicit bounded scope in `src/curriculum/mathGeometryScope.ts`, recorded in `batches-de-scope-review.json` against the pinned specification SHA.

The two textbook requirements were resolved by inspecting [the publisher's Geometry 11 textbook](https://expert.keleshek-2030.kz/pdfs/geo_11kz.pdf), printed pages 16, 58, 65 and 78. `polyhedron_sections` under topic 16 covers structural base-parallel/diagonal sections; topic 17 `section_metric_relations` handles their numerical metrics, axial cone/cylinder sections and sphere-plane sections. Arbitrary oblique constructions and conic-section algorithms are outside these packs. Source hashes and precise restrictions are retained in the scope ledger.

## Editorial corrections and representative checks

| Unit ID | Check or correction |
|---|---|
| `cf_math_d_triangle_similarity_07_v1` | Scale lengths by 5 and area by 25: 12 × 25 = 300. Distractor 60 detects linear area scaling. |
| `cf_math_d_triangle_special_lines_04_v1` | Error diagnosis concerns a 60° proposed altitude; the defining perpendicular angle is 90°. |
| `cf_math_d_angle_relationships_10_v1` | Supplementary equations give x = 30, then the vertical angle is 70°. The answer is not x. |
| `cf_math_d_pythagorean_theorem_10_v1` | Derive the missing leg from area: 2 × 30 / 5 = 12; then hypotenuse 13. |
| `cf_math_d_triangle_area_07_v1` | Find initial area 10, then apply squared scale factor 9: area 90. |
| `cf_math_d_circle_metric_relations_07_v1` | Radius 10 and distance 8 give half-chord 6, full chord 12. |
| `cf_math_d_coordinate_distance_midpoint_04_v1` | Diagnose forgotten division by two: x = (−2 + 6) / 2 = 2. |
| `cf_math_e_polyhedron_sections_07_v1` | A plane strictly between apex and base cuts all seven lateral edges; stays structural under topic 16. |
| `cf_math_e_space_parallelism_10_v1` | Middle plane z = 7; gap from z = 3 is 4; travelling twice that gap gives z = 11. |
| `cf_math_e_prism_surface_04_v1` | Restore the second base: lateral area 60 plus two bases 12 gives 72. |
| `cf_math_e_pyramid_surface_06_v1` | Explicitly states a regular square pyramid; roof covering excludes the base and has area 240. |
| `cf_math_e_cylinder_surface_volume_04_v1` | Diameter 6 means radius 3; V/π = 90, not 360. |
| `cf_math_e_cone_surface_volume_07_v1` | Slant 17 and radius 8 give height 15; V/π = 320. The diagram does not display the derived height. |
| `cf_math_e_sphere_surface_volume_04_v1` | Diameter 6 means radius 3; surface S/π = 36. |
| `cf_math_e_vector_3d_angle_10_v1` | Feasible parameter problem: cos 45° = t/√(t²+1), t > 0, hence t² = 1. |
| `cf_math_e_vector_space_relations_07_v1` | Magnitude gives t = 3; verify c = 3b and a·c = 0. |

Additional visual corrections include exact chord angles, consistent worked-triangle heights and parallelogram diagonals, separate original-point coordinates in assessment diagrams, and paired 3D vector labels. The common 3D projection preserves independent directions and explicitly warns against measuring spatial angles from the projection.

## Reproducible audit and review artifacts

- `batch-d-review/review-packet.md` and `batch-e-review/review-packet.md`: every prompt, choice, explanation, diagram and current content digest.
- Per-unit editorial ledgers: 300/300 and 280/280, bound to the exact current revisions.
- Independent arithmetic validation: all 464 answer keys, exactly one correct option each.
- Independent problem-fact recomputation: SymPy/reference geometry derived separately from answer models, bound to prompt hashes.
- Visual invariant audit: all 137 diagrams, givens, labels, nondegeneracy and pre-answer safety.
- Cross-catalog exact/near duplicates: zero D/E blockers. No A/B/C payloads, manifests or audit files were regenerated.
- `batches-de-readiness.json`: actual generic workflow counts, digest matches, changed-since-audit and approval readiness. Frozen manifests enumerate every required unit and skill.

Local browser smoke verification traverses the real Hub, provider and session service with isolated authenticated fixtures. All 580 units render, all 464 assessments grade, all 137 visuals render, and all 580 evidence writes receive acknowledgements. Private and approved-only fixtures remain student-invisible. Completion grants no mastery or XP; Knowledge Twin remains authoritative. These fixtures do not publish repository content or write production Firestore.

Founder action is required next. Nothing is approved, published, deployed or merged by this work.
