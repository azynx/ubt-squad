# UBT SQUAD — Жел шеберханасы / Windworks

24.10.2026. This direction supersedes the ORTA/DALA/QURA proposal. It is an isolated playable art prototype, not a redesign or release of the working application.

## The film we are making

A question has been caught in the wind. On a weather-worn meadow cliff, a courier is trying to open a patched canvas sail. He has wind, tools and patience of questionable length. He does not have the right rope.

The visitor approaches the workbench, solves a real geometric relationship, and sees the sail fill. The same lavender landscape becomes warm and golden. Understanding changes how the world behaves. The product identity is **curiosity with consequences**, not a collection of decorative 3D props.

This is a small completed scene, not a claim to have built a complete game or a premium studio's full production asset pipeline.

## Style bible

- Audience: 15–18. Angular silhouettes, tactile materials, restrained deadpan humour; no oversized cute eyes, baby proportions or reward confetti.
- World: weather-cut red earth, desaturated sage grass, crooked wood, rope spools, brushes, ceramic pots, a used field notebook. Everything belongs to a workshop; nothing is an arbitrary orbiting shape.
- Character: **Сыз / Syz**, an original charcoal marsh-bird courier with uneven feather tufts, long legs and a worn saffron utility cape. The image is AI-generated for this prototype, not copied from a film/game. The game character is deliberately a depth-tested painted 2D cutout inside a real 3D set, not a rigged 3D model.
- Signature object: a repaired canvas sail. Its patches, seams and uneven edge are more memorable than a glass sphere or a futuristic building.
- Rendering: sculpted continuous terrain meshes, toon light bands, selected ink shells, original procedural brush textures, painted character, 2D linework for wind. The code textures are procedural, not human hand-painted assets.
- Cold palette: lavender `#BCB6CA`, charcoal `#292C3E`, sage `#748C85`, rust `#9F604D`.
- Open-world palette: coral atmosphere `#EFC5AA`, warm canvas `#D8C5A0`, saffron accents and pale golden wind.
- UI: editorial credits and an ink-like wordmark around the scene; an irregular field-note surface for the experiment, rather than a dashboard/card grid. Primary copy is Kazakh.

## Concept artwork before implementation

1. [Two-state environment concept](assets/concept-world.png): the same workshop in the lavender waiting state and the warm open-sail state.
2. [Original Syz character cutout](assets/syz.png): original character asset with alpha.

Both were produced with the built-in `image_gen` tool before implementing the scene. Exact prompts are saved in [generation-prompts.json](assets/generation-prompts.json). Runtime WebP derivatives preserve the originals. No reference-site assets were downloaded or reused.

## Reference research and limits

| Reference | What informs this scene | What is deliberately excluded | Verification |
|---|---|---|---|
| [The Monolith Project](https://themonolithproject.net/) | Authored illustration translated to 3D; camera as narrative; transition as an event | Monoliths, architecture, its story, characters, models, music, source code and custom deferred renderer | The live site produced a media-playback failure in the available browser. We did not experience its scenes end to end. Its developer describes 2D→3D art and wipes/matching/masks in [this primary interview](https://www.commarts.com/webpicks/the-monolith-project-1). This is the basis for the technical observations, not a claim of direct playback. |
| [Meroë](https://artsexperiments.withgoogle.com/meroe/) | Education centred on objects and narrative, with explicit factual sources | Pyramids, archaeology scenery, its historical claims and assets | Official content and source/credits sections read. AR and phone performance were not tested. |
| [Bruno Simon](https://bruno-simon.com/) | Optional exploration plus direct controls, clear quality settings | Car controls, vehicle, world layout, borrowed assets/music; obligatory wandering to find a course | Official project page, controls and technical notes read; its full game was not benchmarked. |
| [Fade / Event Horizon](https://fade.run/) | User-requested reference for the feeling of a continuous journey | No unverified frame descriptions, effects or copied visual motifs | Direct request returned HTTP 402; it was not treated as a successfully reviewed animation. No substitute mirror/assets were copied. |

The original concept is the response to the user's artistic brief, not a reproduction of inaccessible reference footage. No screenshots of unavailable pages are presented as research evidence.

## One finished scene: three beats, two world states

1. **Approach.** Free native scroll, no hijacked wheel/touch input. A slow dolly/orbit brings the viewer toward the rig. Main learning CTA is already available in the header.
2. **Investigate.** Tap/click the actual rig, or use its keyboard-accessible equivalent, to enter the experiment. Choose the rope and receive operation-specific feedback.
3. **Reveal.** Correct answer → one canvas-sail wipe across the lens → fabric unfolds and lighting warms. The scene retains its physical place; the change is causally connected to the answer. Reset returns to the first state.

The camera is scroll-controlled; answering controls world state. These are separate systems. The wipe is a 1.4-second authored overlay with stitched lines, coordinated with the 3D cloth/light update. It is not an expensive full-screen postprocessing stack. Reduced motion skips the wipe and fixes the camera while preserving the state change.

## Educational object and honest handoff

Subject: mathematics. Canonical topic `math@2026/topic/15`, skill `math@2026/skill/pythagorean_theorem`, checked against the current repository definitions. No official IDs or curriculum data changed.

The height is 8 m, the perpendicular horizontal interval is 6 m, and the joining tension rope is the hypotenuse. The 3D rig uses the same 6:8 ratio, scaled by 0.6. `sqrt(6² + 8²) = 10`.

- 9 m: its square is 81, not 100. The rope is too short.
- 14 m: adding the legs is not the Pythagorean relationship.
- 10 m: the rope becomes straight and the sail opens.
- A separate diagram specifies the right angle and givens. Perspective is not a ruler.

This is an original explanatory demonstration, **not** a Content Factory publication, a diagnostic test or proof of mastery. No auth, Firestore, analytics, learningEvents, XP, account storage or user data is accessed. All local interaction state disappears on reload. Completion does not grant knowledge state.

The persistent `Оқуды бастау` and final `Математиканы ашу` anchors lead to the existing `/learn/math` route on the application URL supplied earlier by the owner. The route exists in the current source. This prototype does not certify the deployed site's curriculum/content readiness or claim that it opens this exact granular skill; the existing main has separate known integration issues.

History, informatics and SQUAD are labelled as directions not implemented in this scene. Future history episodes must use real pinned sources and object provenance; informatics can make a traceable algorithm alter a mechanism; SQUAD can visualise real membership/session data. No fictitious live users, historical artefacts, progress percentages or course availability are shown.

## Mobile, accessibility and resource policy

- Portrait framing is authored separately: the world is below introductory text, then shifts above the field note when approaching the exercise.
- Native touch scroll remains available; a short tap is distinguished from a drag before raycasting.
- The 3D hit target has a wider invisible picking plane around the actual rig. A separate button provides an equivalent keyboard path; nothing essential depends on guessing a 3D pixel.
- Mobile defaults to low mode: DPR 1, at most 180 grass instances, no realtime shadows or ink shells. Manual full mode remains available.
- Desktop DPR cap 1.65; mobile full cap 1.25; low/mobile draw loop capped at about 30 fps, desktop about 60. Reduced motion is capped at 15 fps and disables idle movement. Rendering pauses in a hidden document; resources are disposed on final navigation.
- One 1024 shadow map on full desktop; no bloom, SSAO, physics engine, 4K textures, audio autoplay or external render service.
- `prefers-reduced-motion` is read at startup and on change. A visible movement toggle uses the same camera/animation reduction. Automatic OS preference was inspected in code; manual reduced-mode behaviour is checked in-browser.
- If WebGL cannot initialise or loses its context, an explicitly labelled **illustrated fallback** replaces the canvas; the real math controls and course link still work. `?fallback` provides a deterministic QA path. This fallback is not mislabelled as working 3D.

## Delivery cost and remaining art-production work

Observed local build: renderer + Three.js about **136.1 kB gzip**, bootstrap about **3.4 kB gzip**, lesson module **0.43 kB gzip**, CSS **6.08 kB gzip**. Syz WebP **93,914 B**. Fallback concept WebP **196,884 B**, requested only in fallback mode. Active Latin/Cyrillic font files total about 39 kB, plus the small extended subset. These are build/resource sizes, not measured field CWV or guaranteed phone FPS.

The 3D renderer is isolated in a dynamically loaded module. The prototype has its own package/lockfile and never adds Three.js to the production app's dependency graph. Vite warns about the >500 kB raw renderer chunk; the actual gzip amount is recorded rather than silencing that warning.

The concept art sets a richer production target than this procedural playable set. A shipped cinematic world would require authored meshes/UVs, more controlled brush textures, rigged character animation if needed, a broader real-device matrix, and measured interaction/thermal/GPU budgets. This prototype establishes the composition, character, educational interaction and state transition; it does not claim a finished feature-film asset standard or production performance certification.
