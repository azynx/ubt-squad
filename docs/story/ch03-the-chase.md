# CH03 — THE CHASE / ҚУҒЫН / GHOSTLINE

Twelve scenes continue CH02's external override and moving Ghost signal. The
chapter retains `ch_03_acceleration`, `acceleration`, 70 XP and the existing
server-authoritative completion/CH04 unlock. The shared bookmark/outbox service,
Firebase auth, API and Firestore rules are unchanged. StoryChapterPlayer delegates
CH03 presentation to TheChase and checks its interaction evidence before finishing.
Existing unfinished legacy scene IDs fall back to the opening; their stored state
is retained. Existing completions/rewards remain completed; replay awards zero XP.

## Playable sequence

1. Launch the NEXUS Interceptor from Route 02.
2. Compare equal-time traces of three targets, separating speed from speed change.
3. Watch a 31 m/s interceptor lose its advantage to 27 → 30 → 33 → 36 m/s.
4. Balance DRIVE/STABILITY/COOLING within 100 power units, then observe speed growth.
5. Extend the one-second trace 18 → 22 → 26 → 30 → 34 m/s.
6. Select the speed-growth curve for a 96 m shortcut in four seconds, starting
   at 18 m/s and ending at no more than 30 m/s. Correct constant acceleration: 3 m/s².
7. Regulate thrust while approaching the gate: 90 m away at 24 m/s; its opening
   is 3.0–3.2 seconds. Constant 4 m/s² arrives at exactly 3 seconds. Variable
   thrust integrates the same kinematics per step and solves crossing inside the
   final step; early/late arrivals are retryable.
8. Brake at −5 m/s²: 34 → 29 → 24 → 19 m/s. The interceptor stops at zero and
   cannot accidentally reverse when a braking preview runs longer.
9. Recognize Ghost's +4 m/s-per-second pattern within a four-second decoy scan.
   Timeout pauses the pursuit for a retry; there is no penalty to stored progress.
10. Predict the signal's tunnel position: 20 m/s initially, +2 m/s per second,
    four seconds elapsed → 96 m. Touch/click the map or use its accessible slider.
11. Synchronize route crossings: interceptor travels 80 m from 16 m/s at 2 m/s²
    in four seconds; Ghost travels 120 m at a constant 30 m/s in the same time.
12. Open an empty transport/transmitter, save PROJECT // LAW BREAKER, then watch
    the twenty-second force-system cliffhanger and enter existing CH04.

The equation `a = Δv / Δt` appears in the closing recap. The main sequence uses
telemetry, controls and consequences. Free fall/projectile content from the old
generic CH03 is still in `mechanicsMissions.ts` but is not part of this new chase
sequence; no claim of complete school-mechanics coverage is made. The catalog
regression test reflects that scope. The 12-minute estimate is a design target.

Pause and hidden tabs stop simulation/audio. Reduced motion uses explicit steps
(0.5 s at the gate, 1 s elsewhere). Controls/evidence are bookmarked through the
shared service; animation frames do not write bookmarks. Reload restarts an
unfinished preview and preserves its controls and completed interactions.

## Audio

All playable audio is local under `public/story/project-zero/ch03/audio/`.
`sources.json` records titles, providers, source/download/license URLs, edits,
verification date and SHA-256 hashes. No runtime hotlinks or film/game samples.
Audio starts only after interaction, defaults muted and reuses remembered Story
mute/ambient/SFX levels. The chase music persists through scene transitions;
NO SIGNAL and EMPTY silence it. EMPTY retains rain ambience. Ghost's speech is
displayed as text with an anonymous silhouette; no cloned or movie voice is used.

| File | Source asset | License |
| --- | --- | --- |
| dark-tension-musinova.mp3 | [Musinova — Dark Tension Cinematic Electronic - Loopable Edit](https://pixabay.com/music/suspense-dark-tension-cinematic-electronic-loopable-edit-470314/) | [Pixabay Content License](https://pixabay.com/service/terms/) |
| engine.mp3 | Mixkit 2745, Low drone engine hum | [Mixkit SFX Free License](https://mixkit.co/license/#sfxFree) |
| boost.mp3 | Mixkit 3114, Fast sci fi transition sweep | Same |
| warning.mp3 | Mixkit 905, Scanning sci fi alarm | Same |
| glitch.mp3 | Mixkit 1030, Small sci fi glitch | Same |
| rain.mp3 | Mixkit 1242, Driving in the rain | Same |
| click.mp3 | Mixkit 900, Sci fi click | Same |

Mixkit files were downloaded from their download-modal WAV links, converted to
128 kbps MP3, with the engine/rain trimmed to 16/20 seconds. The sweep also marks
route confirmation. Pixabay music is unchanged. The license pages were checked
on 2026-10-06: use is embedded in this educational game, not a standalone stock
asset offering. Keep these assets within the product/private development storage;
the provider restrictions on standalone redistribution still apply.

## Art

Three original raster environments generated with the built-in imagegen tool:
`nexus-expressway`, `ghostline-tunnel`, `empty-transmitter`. Each is exported to
768/1280/1672 px WebP and JPEG fallback in `public/story/project-zero/ch03/`.
Generated PNG masters stay outside the repository; these production exports are
tracked locally. SVG supplies interactive cars, traces, markers and route lines.
Character identity reuses the existing ARIA/KAI silhouette registry; HUD mood
changes are scoped to CH03.

Prompt set:

- **nexus-expressway:** Original raster environment for PROJECT ZERO CH03 THE
  CHASE. Wide cinematic science fiction NEXUS city in year 2147 at night, wet
  elevated expressway bending between enormous dark towers, cyan road edge lights
  and restrained amber warning lights, distant red light trail, rain haze. Low
  pursuit camera, open central foreground for interactive vehicle overlays.
  Detailed industrial architecture, dark navy/teal; no text, UI, logos, people,
  close-up cars or franchise designs.
- **ghostline-tunnel:** Original wide cinematic NEXUS 2147 industrial service
  tunnel beneath the city, descending ramp toward a segmented gate and narrow
  bend, cyan strip lights on wet pavement, amber gate edges, pipework and haze.
  Low forward chase camera, open foreground for vehicle overlays. Detailed
  realistic painterly art; no people, vehicles, text, UI, logos or franchise designs.
- **empty-transmitter:** Original wide NEXUS 2147 environment after the chase.
  Empty angular black autonomous transport stopped on a closed service platform
  in heavy rain, open side hatch, no driver, one cyan transmitter on the interior
  console, safety gate and immense city structure behind it. Vehicle in right
  midground, open lower foreground for overlays, subdued cyan/amber lights.
  Realistic painterly industrial art; no faces, people, text, UI or franchise designs.

## Validation

Commands: `npm run lint`, `npm run build`, and
`node --import tsx --test tests/the-chase.test.ts tests/episode-zero.test.ts tests/lost-drone.test.ts tests/runaway-train.test.ts tests/chronicle.test.ts`.
The relevant catalog/physics regression cases run with
`node --import tsx --test --test-name-pattern="CH02 enters|40 missions|physical models" tests/story-mechanics.test.ts`.

`tests/the-chase-browser.test.ts` bundles the actual player with demo-only Firebase
transport and uses the actual backend completion endpoint/rules. Set
`FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`, `FIREBASE_PROJECT_ID=demo-ubt-p0`,
`FIRESTORE_DATABASE_ID=(default)` and optionally `PLAYWRIGHT_MODULE` /
`STORY_BROWSER_PATH`. Build before running. Emulator fixtures never use production
Firebase. The P0 security suite should run separately because it resets demo data.

Baseline issues reproduced on pristine main `5942cfd`: four TypeScript errors
for missing `SquadMember.currentGroupId` (fixed here with an optional string field,
no runtime auth change); Chronicle progress test VM omits timers; two old Story
save tests omit timers/quota exports and retain obsolete transport assumptions.
The three old save-harness failures are preserved/documented rather than changing
the shared save service. The existing large client bundle warning remains.

Verified on this branch: TypeScript and production build pass; 20 content/physics/
asset tests plus 3 catalog/physics regression cases pass; Firestore P0 security
suite passes 6/6. CH03 browser flow passes at 1366 px and touch/reduced-motion
390 px, including wrong answers, decoy timeout, early gate retry, pause/audio,
touch map prediction, denied-bookmark reload, lost completion response recovery,
idempotent 70 XP, server reload and CH04 entry. All twelve raster URLs return 200;
all seven local audio files return 200 and decode in the browser. No page errors.
CH02 browser regression also passes at 1366 px and 390 px: twelve scenes,
wrong-answer and early/late route retries, progress reload, idempotent 60 XP,
and CH03 unlock/entry. Its sixteen image URLs return 200 with no page errors.
Physical-device performance and measured learner timing remain unverified.
