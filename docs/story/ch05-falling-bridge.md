# CH05 — FALLING BRIDGE / ҚҰЛАЙТЫН КӨПІР

The active chapter retains `ch_05_forces`, 80 XP, seven mission groups and the
existing CH04 → CH05 → CH06 catalog order. Its twelve scenes implement the
supplied bridge rescue: tilt, load placement, lever, BALANCE CORE, cable failure,
GHOST isolation, passenger rescue, infrastructure stakes, anchored counterweight,
support synchronization, interference logs and the energy-core reveal.

`StoryChapterPlayer` delegates the presentation to `FallingBridge`. The common
bookmark/outbox, authenticated completion endpoint, reward markers and unlock
transaction are reused. The endpoint adds only a CH05 evidence predicate; it
recomputes the saved control conditions before awarding the first completion.
Completed legacy CH05 records still remain completed and replay awards zero XP.
Unknown unfinished legacy scene IDs start at the opening; existing choice memory
is retained. Rescue initializes the existing `bridgeApproach` callback to
`rescue` only when it is absent. Failed attempts also emit LearningEvents.

## Gameplay and physics

Positions are metres along the deck, masses are tonnes, forces are kN, and
moments are kN·m. The common model includes a 12 t deck centered at x=0,
uses g=10 m/s² and models vertical supports/cables at x=±4 m:

- W = 10 Σm, M = 10 Σ(mx), xCM = M/W.
- RL + RR = W and 4(RR − RL) = M.
- Positive reactions are required; a cable cannot push. Reactions above rated
  capacity are unsafe even if the moment happens to balance.
- The hinge demonstrations use equal mass at different distances. The service
  actuator applies a vertical 40 kN force at a movable point; d is perpendicular
  to the force line. A 6 m arm counters the 240 kN·m load moment.
- BALANCE CORE includes the deck as well as the modules. The light moves in
  the world instead of presenting a numeric-answer form.
- The cable scene has W=200 kN, M=80 kN·m, so RL=90 and RR=110 kN.
  The remaining right cable has a 120 kN capacity.
- Emergency supports provide up to 160 kN each during the passenger crossing.
  A 2 t service load at x≤−4 m initially stabilizes a 4 t module at x=+6 m.
  Once the player enables the isolated auxiliary system, its controller
  redistributes reactions as the module crosses; every reaction along the route
  is within the emergency capacity. The blocked return path stays visible.
- The passenger route takes 30 simulation seconds within a 40-second window.
  Unsafe controls halt passage; time continues until a protective stop offers
  a retry. No people are injured and no stored reward is lost.
- The counterweight accepts both valid combinations: 4 t at −6 m, or 6 t at
  −4 m. It must be anchored. Moving/selecting the block removes its anchor.
- The chosen block and position carry into the final synchronization. For the
  4 t block, both supports require 100 kN; for the 6 t block, 110 kN each.
  Both ΣF≈0 and ΣM≈0 must hold for three seconds; equal forces alone are
  insufficient if their total does not support the weight.

The deck angle and vertical motion are visual indicators of imbalance, not a
finite-element structural-collapse calculation. The demonstrations are idealized
rigid-deck submodels; each scene states its loads and hardware limits. Spring,
friction, pressure, Pascal and Archimedes curriculum from the old CH05 remains in
`mechanicsMissions.ts`, but is not claimed as part of this statics narrative.

Controls support native pointer dragging and labelled sliders. Controls and
interaction results are bookmarked; animation frames never write bookmarks.
Pause and document visibility suspend simulation and audio. Reduced motion uses
explicit one-second steps, omits decorative motion and the brief hidden-UI
balance interlude. Reload restores controls/evidence; unfinished timed attempts
restart their clock, rather than resuming a hidden countdown.

KAI and ARIA keep the existing amber/cyan identities. Original code-native faces
include worried, shouting, focused and calm expressions with entry/pulse motion,
and both speakers appear alongside gameplay. No character voice recordings.

## Audio and asset provenance

No new externally sourced audio files or raster backgrounds are introduced.
The original SVG bridge/city, face paths and animations are authored in the
component and stylesheet. The music and effects reuse actual tracked local MP3s
from `public/story/project-zero/ch03/audio/`:

| File | Recorded author/provider | Recorded license |
| --- | --- | --- |
| dark-tension-musinova.mp3 | Musinova / Pixabay Music | Pixabay Content License |
| engine.mp3 | Mixkit; individual author not supplied | Mixkit Sound Effects Free License |
| click.mp3 | Mixkit; individual author not supplied | Mixkit Sound Effects Free License |
| warning.mp3 | Mixkit; individual author not supplied | Mixkit Sound Effects Free License |
| glitch.mp3 | Mixkit; individual author not supplied | Mixkit Sound Effects Free License |

Canonical source/download/license URLs, edits and SHA-256 hashes are retained in
the existing `sources.json`; `ch03-the-chase.md` contains the original source
review. CH05 tests check byte hashes against that manifest. No runtime hotlinks,
film/game recordings, TikTok tracks or duplicated audio binaries. Quiet scenes
use the existing procedurally synthesized wind from `storyAudio.ts`.

`bridgeAudio.ts` reuses Story mute and ambient/SFX preferences, starts only after
a gesture, stops on pause/hidden/unmount, and silences tension music after final
balance. Audio decode and playback pass in Edge. WebKit verification on this Windows
host could not complete reliably: browser crashes and host memory exhaustion
also occurred outside gameplay. Physical iPhone Safari audio and performance
remain unverified; this is a review limitation, not a passing Safari result.

## Source snapshot and CH02 scope

Based on GitHub main `5a043de663295a21207aa1a76287c72e08c022d8`.
The current main uses the legacy Golden Train for CH02. Its active catalog,
components and assets are unchanged by this CH05 branch. The earlier restoration
PR #13 was merged externally before this rebase; no restoration commit or CH02
changes are included here. CH04 PR #12 remains separate and unmerged.

## Validation

- `npx tsc --noEmit -p tests/falling-bridge.tsconfig.json` and `npm run build` pass.
  The scoped config checks application/server code and CH05 tests, excluding
  the dormant CH02 `RunawayTrain.tsx` and unrelated test roots. Root `npm run lint`
  still reports ten CH02 diagnostics caused by main removing `StoryScene.runawayTrain`.
  The same ten diagnostics reproduce on a clean checkout of main `5a043de`.
  They are left unchanged following the user's explicit CH02 scope restriction.
- `node --import tsx --test tests/falling-bridge.test.ts tests/the-chase.test.ts tests/episode-zero.test.ts tests/lost-drone.test.ts tests/chronicle.test.ts tests/safari-auth.test.ts` (31 cases).
- `node --import tsx --test --test-name-pattern="CH02 enters|40 missions|physical models" tests/story-mechanics.test.ts` (3 cases).
- `node --import tsx --test tests/p0-security.test.ts` (6 cases; run separately
  from browser suites because it resets emulator data).
- `node --import tsx tests/falling-bridge-browser.test.ts` with the demo emulator
  checks desktop 1366px and touch/reduced-motion 390px through all twelve scenes,
  wrong controls, drag, timeout/retry, pause/hidden, denied-bookmark reload,
  backend failure, lost completion response, 80 XP once, server reload and CH06.
- Set `BRIDGE_WEBKIT=1` to attempt iPhone-profile WebKit gameplay (muted on
  Windows, with a same-origin proxy to the real emulator). This attempted run
  remains unverified due to native browser crashes and insufficient host memory.
  It must not be counted as a pass or physical iPhone certification.

Browser environment: `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`,
`FIREBASE_PROJECT_ID=demo-ubt-p0`, `FIRESTORE_DATABASE_ID=(default)`;
`PLAYWRIGHT_MODULE` may point to an external installed Playwright package.
Use a Java runtime with English locale for the emulator's resource bundles.
The browser harness never bundles production Firebase configuration.

Known limitations: the existing large-bundle warning remains. The shared save
service is unchanged; the new browser suite exercises its real transport and
completion transaction. Full repository TypeScript and physical iPhone Safari
verification remain incomplete for the reasons recorded above.
