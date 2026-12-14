# UBT SQUAD / Windworks

Isolated, working 3D art prototype: **Жел шеберханасы**. The working UBT SQUAD application is unchanged. No merge, deploy, auth, database writes, mastery, XP or content publication.

Read [ART_DIRECTION.md](ART_DIRECTION.md) for the concept, reference limits, scene specification, exact math, performance limits and production-art gap. The earlier ORTA direction is superseded by this cinematic direction.

## Run locally

From the repository root, with existing root development dependencies installed:

```powershell
npm --prefix prototypes/windworks ci --ignore-scripts
npm --prefix prototypes/windworks test
npm --prefix prototypes/windworks run build
npm --prefix prototypes/windworks run preview
```

Open **http://127.0.0.1:4178/**. Development mode: `npm --prefix prototypes/windworks run dev` on port 4177. Neither server binds publicly. `dist/` is generated and ignored; no deploy command is included. The root package, entrypoint, Vite configuration, routes, Firestore rules and course data are not modified.

## Try the scene

1. Scroll to approach, or tap the 3D sail rig. `Әлемді қозға` is an equivalent ordinary link.
2. Try 9 m or 14 m; inspect the mathematical feedback and optional hint.
3. Choose 10 m. A sail wipe changes the world from blue-hour lavender to warm dawn, and the cloth opens. Correct controls lock until Reset.
4. Continue scrolling to the final explanation. `Математиканы ашу` opens the existing application's mathematics route; it does not write this demo's answer to an account.
5. Reset and try the movement/quality toggles. Use `?fallback` to test the illustrated fallback while retaining the same real math controls.

## Architecture

- `lesson.mjs`: deterministic math and camera model; canonical mapping and existing app URL.
- `world.js`: real Three.js geometry, light, fabric deformation, painted texture generation, raycasting, resource lifecycle and quality policy.
- `main.js`: local UI state and scene orchestration; native scroll and accessible controls.
- `index.html`, `style.css`: KK UI, full-time course entry, responsive composition.
- `assets/`: original concept PNGs, alpha character, optimised runtime WebPs, local OFL fonts, provenance and exact generation prompts. Original artwork was generated with the built-in image tool before implementation.
- `tests/lesson.test.mjs`: exact answer, invalid inputs, physical 6/8/10 correspondence, deterministic bounded camera and safe course handoff.
- `review/`: screenshots and browser verification report. Browser tests are performed on the separate built preview, not the working application's frontend.

## Scope

The history, informatics and SQUAD notices are future art ideas, explicitly labelled as not implemented. There is one completed math scene. The character is intentionally a painted 2D cutout in a 3D environment, not a fully rigged 3D bird. See the art-direction document for the difference between concept-art fidelity and this procedural runtime.

No sound was downloaded or played; third-party reference assets were not copied. Three.js is pinned to 0.180.0 under MIT. Local Manrope fonts retain the repository's SIL OFL license.
