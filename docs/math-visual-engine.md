# SQUAD Math Visual Engine v1

This is an isolated presentation layer, not a curriculum, question generator, grader,
CAS or analytics system. It imports no skill registry, topic IDs, LearningUnits,
Content Factory data or persistence services. Existing student navigation is unchanged.

## Entry points

- `src/features/mathVisuals/index.ts`: public components and TypeScript contracts.
- `MathVisual`: validates unknown JSON before rendering; invalid definitions produce a
  bilingual status message, never broken SVG/NaN coordinates.
- `MathDisplay`: bounded expression-to-MathML notation, or a structured `MathNode`.
- `FormulaDiagram`: diagram/formula/explanation composition. A host supplies
  `explore`, `explain` or `misconception` after its own interaction/answer grading.
- `/dev/math-visuals`: Vite **development only**, dynamically loaded. Not registered in
  normal navigation, and its route/import is removed by the production build.

Start the existing app with `npm run dev`, or use Vite directly for the isolated gallery.
The gallery uses existing local Manrope fonts; no new external assets or network CDN.

## JSON contract for future LearningUnits

```tsx
import { MathVisual, type MathVisualSpec } from '../mathVisuals';

const visual: MathVisualSpec = {
  version: 1,
  type: 'triangle',
  title: 'Тікбұрышты үшбұрыш',
  description: 'B нүктесінде тік бұрыш. AB және BC — катеттер, AC — гипотенуза.',
  points: [[0, 0], [4, 0], [4, 3]],
  vertices: ['A', 'B', 'C'],
  sides: ['b', 'a', 'c'],
  rightAngle: 1,
  highlights: ['side:2'],
};

// Host may later store this as content.visual and pass the JSON to this renderer.
<MathVisual visual={visual} theme="dark" animate={true} />;
```

**This PR does not extend the existing `UnitContent.visual` union** (currently
`root_tiles`, `loop_trace`, `text_evidence`). The parallel content/curriculum branch
can add a discriminator/adapter deliberately later, without migrating generated units
or treating demo examples as published lessons. No existing renderer is replaced here.

Every spec requires `version`, `type`, localized `title` and a meaningful localized
`description`. The description is the accessible text alternative: describe relationships,
not only the appearance or color. All data is JSON; no callbacks/functions in stored specs.
Low-level typed components assume validated props; use `MathVisual` at external-data boundaries.

### Primitives and identifiers

| Type | Data and construction | Highlight IDs |
| --- | --- | --- |
| `triangle` | Three Cartesian vertices; side/vertex/angle labels; right angle; equal-side ticks; altitude, median, bisector; area; externally erected side squares | `side:0..2`, `vertex:0..2`, `angle:0..2`, `altitude`, `median`, `bisector` |
| `angle` | Degrees, optional label; two rays and angle arc | Arc uses accent stroke |
| `quadrilateral` | Four cyclic vertices, labels, diagonal, area | `side:0..3`, `diagonal` |
| `circle` | Radius label, diameter, chord, secant, tangent, arc, central/inscribed angle, sector | Corresponding property names (`radius`, `tangent`, `arc`, etc.) |
| `coordinate_plane` / `function` | Ranges, named points, projections, segments, lines, vectors, curves, distance, midpoint, affine transform and authored intersections/roots | Authored point/segment/curve `id`, `distance`, `transformation` |
| `number_line` | Finite visible range; up to four interval lanes; null endpoints mean infinity; open/closed circles | Intervals are emphasized, with bracket/inequality labels |
| `unit_circle` | Controlled angle, sine/cosine projections, cardinal angle labels plus standard-position ticks; optional tangent | `sin`, `cos`, `tangent` |
| `vector` | a/b, addition, subtraction, scalar, dot product/projection, angle arc; resultant shown | `a`, `b`, `transfer`, `result`, `projection`, `angle` |
| `solid` | Cube, rectangular prism, triangular prism, square pyramid, cylinder, cone, sphere; vertex labels, height, radius, diagonal, section placeholder | `edge:N`, `face:N` (canonical polyhedron ordering), `height`, `radius`, `diagonal` |

Triangle side index `i` means edge `points[i] → points[(i+1)%3]`, not the opposite
vertex. Construction indices refer to their starting vertex. Circle angles are degrees,
counterclockwise from positive x. A tangent at angle θ touches that radius endpoint.
Circle `radius` is a physical label; the illustration has normalized radius 85 canvas units.
Vectors are Cartesian displacements, not absolute endpoints. Zero vectors have no
defined mutual angle; the diagram displays ∄. `Point3` and `project3D` provide a shared
axonometric basis for future 3D vectors; v1 vector arithmetic is deliberately 2D.

Optional `annotations` use `{id, at:[x,y], label}` in the shared **360×280 canvas space**,
not mathematical coordinates. Keep labels short and within the canvas margins.
Highlighting changes stroke width/line treatment as well as color. The host should name
the requested relationship in its explanation. Solid hidden/construction lines are dashed.
The `section` option is explicitly a schematic plane placeholder, not a computed cross-section.

## Algebra / notation

`MathDisplay` supports roots, superscripts, subscripts, π, trigonometric/logarithmic
notation, fractions, inequalities, coordinates, vectors, and structured systems/intervals.
Examples: `sqrt(81)-sqrt(16)`, `x^2`, `a^n`, `sin(x)`, `log_a(x)`, `(a+b)/c`, `x>=2`, `vec(a)`.
Machine strings remain internal; the output is semantic MathML. Provide a spoken
`label`, rather than using the machine expression as an accessibility label.
`emphasizeTerms={['a']}` softly emphasizes matching atoms when an explanation
references a particular formula term; reduced motion disables the animation.

Use a `MathNode` for systems, mixed-boundary intervals, or notation beyond the small
parser grammar. Node `text` values should be human mathematical atoms, not machine
expressions. Unsupported/incomplete input gets a readable fallback; never raw source.
No HTML injection, eval, automatic symbolic solving or numerical answer grading.

Curves are finite parameter models: `a*x+b`, `a*x²+b*x+c`, `a*exp(x)+b`, and
`a*ln(x)+b`, with an optional `[horizontal, vertical]` shift. Each uses at most 241
samples; invalid logarithm domains split the path. Authored roots/intersections are
supplied as named points, not guessed. Both plot axes use the **same unit scale**.
Affine point transforms support translation, rotation (degrees) and uniform scaling.

## Themes, motion and mobile

- `paper` / `dark` are local CSS variable themes. Paper uses darker variants of
  gold/cyan/coral for legible strokes; dark uses the brand accent colors.
- A 360×280 viewBox scales fluidly with a 17-unit label font. Gallery cards stay at
  widths that keep labels readable at 320, 390, 768 and 1440px. Hosts should allow
  a full-width diagram on small screens rather than squeezing it into columns.
- Draw/appearance effects last 260–420ms. Side squares appear sequentially;
  the controlled unit-circle angle interpolates over 360ms. No continuous loops.
- `animate={false}` disables SVG entrance animation/interpolation. Live OS reduced
  motion disables CSS effects and cancels the angle interpolation immediately.
- Touch controls use native range inputs with 44px targets; keyboard arrows work.
  Theme/actions have focus-visible outlines and no hover dependence.
- Tangent geometry is only drawn when it fits the frame; its actual numeric value
  is still displayed outside that range. At cos θ=0 it is explicitly undefined.

## Verification

```sh
npm run lint
npm run build
npx tsx --test tests/math-visuals.test.ts
npx tsx tests/math-visuals-browser.test.ts
```

The browser harness uses actual components/CSS/fonts without Firebase or account
state. `PLAYWRIGHT_MODULE` can point to the bundled Playwright module; set
`MATH_WEBKIT=1` for WebKit. It exercises responsive SVG sizing, notation, labels,
highlight state, malformed JSON, angle/graph controls, keyboard and reduced motion.
Screenshots/reports go to the workspace `outputs/math-visuals` directory, outside git.
WebKit verifies browser behavior; it is not a claim of testing a physical iPhone.
