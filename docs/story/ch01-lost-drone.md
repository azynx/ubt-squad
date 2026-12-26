# CH01 — Lost Drone

Twelve scenes connect Episode 00 to CH02. The chapter retains `ch_01_motion`,
50 XP and the existing server-authoritative completion/unlock endpoint.
Normal interaction state uses the shared local-first bookmark/outbox service.
Old unfinished scene IDs fall back to the new opening; existing completion and XP
remain unchanged. Repair records `savedDrone: yes` for later story callbacks.

The player discovers position, coordinate, trajectory, path, displacement and
reference body through interaction before the corresponding short explanation.
The two routes share endpoints: 120 m straight and 190 m around the closed sector.
Both have a displacement of 120 m to the right. The drone and platform move at
12 m/s relative to the building and at zero relative velocity to each other.

## Art

Four original imagegen raster environments, generated for this chapter:

- `nexus-city-route`
- `nexus-transit-platform`
- `lost-sector`
- `drone-recovery-closeup`

Each has 768, 1280 and 1672 px WebP variants and a JPEG fallback under
`public/story/project-zero/ch01/`. The opening reuses Episode 00's actual
`zero-event-alert` environment. There are five visual environments in total.
SVG is used only for interactive drones, coordinate markers, routes and vectors.
PNG originals are retained outside the repository; exports use WebP quality 83
and JPEG quality 86. Production URLs contain no local filesystem paths.

## Verification

`npm run lint`, `npm run build`, and `node --import tsx --test tests/lost-drone.test.ts`.

`tests/lost-drone-browser.test.ts` runs the actual player and completion endpoint
against Firestore Emulator. Set `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`,
`FIREBASE_PROJECT_ID=demo-ubt-p0`, `FIRESTORE_DATABASE_ID=(default)`;
optionally set `PLAYWRIGHT_MODULE` and `STORY_BROWSER_PATH` to installed tools.
Run after building. It tests desktop and touch interaction, reload mid-route,
server persistence, CH02 unlock/entry, image loading and all asset HTTP responses.
Only its named demo-project fixtures are reset.

The 10-minute estimate is a design target, not a measured learner-study result.
