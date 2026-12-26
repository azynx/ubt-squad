# Mathematics course geometry architecture

This foundation is based on current main `4879c64`, including merged PR #33.
The existing Math Visual Engine is reused; this branch does not replace its
renderers, models, gallery, formula notation or geometry calculations.

## Pipeline

```text
official math@2026 topic
  → proposed granular SQUAD skill (mapping needs_review)
  → bounded Factory draft (future controlled batches)
  → deterministic envelope/diagram checks
  → needs_review packet → founder review → explicit publish
  → existing authenticated published-only provider
  → ContentRenderer → GeometryVisual → existing MathVisual
  → original grader / acknowledged learningEvents / unchanged Twin
```

The only LearningUnit addition is an optional discriminator:

```ts
content.visual = {
  kind: "geometry",
  diagram: {
    version: 1,
    type: "triangle",
    title: "Тікбұрышты үшбұрыш",
    description: "A нүктесінде тік бұрыш. AB және AC — катеттер.",
    points: [[0, 0], [4, 0], [0, 3]],
    vertices: ["A", "B", "C"],
    sides: ["4", "?", "3"],
    rightAngle: 0,
  },
};
```

Existing explanation/example/single_select/multi_select/short_answer/interactive
types remain sufficient. Subject/topic/skill IDs, action, proofType, difficulty,
status, immutable versions and grading remain in the original unit envelope.
Old root_tiles, loop_trace and text_evidence models remain compatible.
No units are embedded in React and no demo fixture becomes course content.

## Reused capabilities and boundaries

| Requirement | Existing PR #33 presentation |
| --- | --- |
| Triangle relations | Sides/angles, right angle, congruence marks, median, altitude, bisector |
| Plane figures | Quadrilaterals, diagonals and area zones |
| Circles | Chord, tangent, secant, central/inscribed angles, arcs and sectors |
| Coordinates/analysis | Equal-axis scales, point/segment models, closed function families |
| Inequalities/trigonometry | Number lines, intervals, unit circle |
| Planar vectors | Given vectors, plus worked operations for LEARN |
| Solids | Cube, rectangular/triangular prism, pyramid, cylinder, cone, sphere |
| 3D vectors | Small course adapter using GeometryCanvas, Edge, Vertex and fit |

The 3D adapter retains authored endpoints and projects them deterministically.
A nonzero vector aligned with the default view switches to a visible coordinate
projection. Projection is expressly schematic: screen distances/angles are not
metric givens. No vector norm, dot product, angle, volume or mastery is invented.

PR #33's section plane is a **placeholder**, not a computed cross-section.
This is not claimed as finished cross-section teaching coverage. True section
tasks require mathematically defined intersections and an editorially checked
diagram in a later content batch. Proposed section skills remain scope-pending.

## Safety and interaction

The host lazily loads the existing renderer and its CSS only when a geometry unit
is present. It does not modify the development gallery or general Dashboard.
Both Factory validation and student DTO validation use the bounded diagram guard.
The guard calls the canonical Math Visual validator and rejects extra top-level
fields, executable/external-source fields, nonfinite coordinates, overlong arrays,
excessive nesting and invalid flags. No SVG/HTML strings or evaluable formulas.

Authored titles and descriptions are the accessible text alternatives. Visual
givens/labels must match the exact question; unknown quantities should be labelled
`?`, not supplied as a numeric answer. KK/RU units carry their own localized text.

LEARN permits keyboard/touch angle exploration and named side/relationship
highlighting. Assessment units show a fixed authored diagram; no sliders or
exploration buttons. Worked vector results, computed distance/midpoint/transformation
displays, computed unit-circle tangent readouts and schematic section placeholders
are rejected as pre-answer assessment visuals. The guard does not silently remove
authored content; invalid content requires an editorial correction.

All feedback remains authored and the original grader decides correctness.
Geometry interaction has no persistence callback. Finished sessions still use
the original save/acknowledgement flow. Content progress remains separate from
Knowledge Twin proof; new split skills cannot inherit coarse proof receipts.

## What is still required before a complete course

- Editorial review of all proposed mappings and prerequisites.
- Textbook alignment for the 14 explicitly scope-pending skills.
- Granular learning packs in batches A–E; all 145 are currently incomplete.
- Case-specific diagrams for median/bisector/metric relations and true sections.
- Reviewed language, answers, plausible misconception distractors and feedback.
- Founder approve/publish through the existing trusted workflow.

## Verification

Commands: `npm run report:math-course`, `npm run test:math-course`,
`npm run test:math-course:browser`, existing Curriculum/Hub/Factory/Twin tests,
TypeScript and production build. Diagram browser checks use actual renderer and
player code at 320/390/1440 px with isolated fixture callbacks. They do not test a
production account or write Firestore.

Screenshots are test scenes, not published lessons:
[320 px](screenshots/geometry-320.png) ·
[390 px](screenshots/geometry-390.png) ·
[1440 px](screenshots/geometry-1440.png).
