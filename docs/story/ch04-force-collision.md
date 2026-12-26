# CH04 — FORCE COLLISION / Күштер қақтығысы

## Current main integration (2026-10-06)

PR #13 restored CH02 on main. This branch incorporates current main `5a043de`
and resolves its subsequent Golden Train substitution in favor of the explicitly
requested RunawayTrain integration. The player retains RunawayTrain, TheChase and
ForceCollision imports, evidence counting and render paths; the active catalog
maps their stable chapter IDs to their dedicated chapters. RunawayTrain's scene
type and browser regression test are retained. Main's Story harness additions
(timers and Firebase quota helpers) are preserved, as are all auth changes.

After combining the branches, TypeScript/build and 9 auth tests pass. Story
content/model/catalog tests pass 31/31. The three older save-harness failures also
reproduce on a clean detached checkout of current main `5a043de`: Chronicle's VM
omits timers, the bookmark harness assumes an immediate remote write, and the
old completion test expects successful XP completion despite a failed backend.
The shared save/completion service is unchanged. Full harness diagnostics run
with `node --import tsx --test --test-force-exit` to avoid retry timers retaining
the Node process after failures.
After this integration, CH02, CH03 and CH04 browser flows pass at both 1366 px
and touch/reduced-motion 390 px, including save/reload, single XP awards and
entry into the next chapter. These reruns used an isolated local demo emulator
on port 18085 with a 256 MB Java heap; no production Firebase access.

Base: GitHub main `98b3873a83f0a64674d3d14a05224d992f6abd36`, after CH03 PR #11
was merged. Implementation follows the supplied twelve-scene cargo-sector story.
Stable identity: `ch_04_newton`, topic `newton_laws`, reward 80 XP, next node
`ch_05_forces`. No shared save service, Firebase rules, trusted mutation endpoint,
auth code or XP calculation changes.

## Main regression repaired

Main commit `98b3873` deleted CH02's player, chapter, model, CSS, environments,
documentation and unit tests while retaining its imports in the player/catalog.
This made main fail TypeScript and removed the implemented train chapter.
The files deleted by that commit are restored byte-for-byte from its parent
`882a5945014ab3d0bfdea9bb0ed08b355ad39f29`. Its auth changes remain intact.
This is restoration of the existing chapter, not a second implementation.

## Scenes and models

The twelve `fc_*` scene IDs form a linear chain. Six missions group two scenes
each; checkpoints follow balance, split, sabotage, rescue and the bridge reveal.
The original generic CH04 remains in `mechanicsMissions.ts`; its orbital beacon
and gravitation content are preserved there rather than claiming this cargo
sequence teaches them. Active mechanics now contains 41 missions.

1. **Impact warning:** a side magnet deflects a heavy module but does not cancel
   its forward drive. The opening HUD starts at nineteen seconds; the observation
   is a local two-second reconstruction, not a global countdown across lessons.
2. **Force lines:** 1200 N right and 600 N left leave +600 N on 1200 kg.
3. **Balance:** opposing 1200 N forces yield a=0; initial v=8 m/s remains 8 m/s.
4. **Too heavy:** a shared 600–1200 N control moves 200 kg and 1200 kg modules.
   `F=ma` appears after the pulse has been observed.
5. **Split:** 2000 N total budget. Masses 800/700/500 kg start at 4 m/s; an
   eight-metre stopping zone requires 40/35/25 percent. Maxing all controls fails.
6. **Friction:** horizontal sliding, g=10 m/s², N=mg. At v=8 m/s, mu=0.1 needs
   32 m and mu=0.4 needs 8 m. The rough twelve-metre zone is safe. Velocity
   clamps at zero rather than reversing under friction.
7. **Reaction:** +600 N acts on 1200 kg cargo and -600 N on a 150 kg drone.
   After two seconds their velocities are +1 and -8 m/s. Equal opposite forces
   act on different bodies; momentum changes cancel, their accelerations do not.
8. **Ghost:** A and B reverse from the logged +600/-300/-300 N configuration.
   Three polarity controls are available during the live observation. Restoring
   C by mistake fails even if a player marks a scene resolved in local state.
9. **Collision:** two modules approach; a lateral pulse must yield at least
   two metres clearance after three seconds, while rough ground brakes the
   other module. A 600 N pulse on 1200 kg gives 2.25 m lateral displacement.
10. **Use the world:** A uses rough ground; B takes a lateral bypass and then
    its emergency brake. C remains at 4 m/s under balanced forces for four
    seconds, then needs a separate brake. Completion requires all velocities
    zero at eight seconds and all four rescue controls.
11. **Silence:** music and engine stop. Only a local metallic cue plays when
    the log opens: `LAW BREAKER TEST // FORCE RESPONSE`.
12. **Bridge:** saving the coordinate reveals a cracking support and
    `STRUCTURAL LOAD ANOMALY`; completion offers the existing CH05 chapter.

Force arrows are SVG overlays in the moving industrial scene. They encode
direction and relative strength; sabotaged arrows pulse red. This is code-native
art, with reused original ARIA/KAI portraits. Dialogue remains text, without
recorded character voiceovers. All motion freezes on pause or a hidden tab;
reduced motion uses explicit half-second steps. Persisted evidence is written
after controls/observations rather than every animation frame. Chapter finish
revalidates evidence independently of the `resolved` UI flag.

## Local audio and licenses

Existing CH03 Pixabay music and Mixkit engine/click/boost/warning/glitch assets
are reused by local repo path. Their licenses, source URLs and hashes remain in
`public/story/project-zero/ch03/audio/sources.json`.

Two new sounds are stored in `public/story/project-zero/ch04/audio/`:

| File | Asset | Source | License |
|---|---|---|---|
| metal.mp3 | Mixkit 2858, Gear metallic lock sound | [Metal catalog](https://mixkit.co/free-sound-effects/metal/) | [SFX Free License](https://mixkit.co/license/modal/sfxFree/) |
| structure.mp3 | Mixkit 2958, Collapsing structure | [Metal catalog](https://mixkit.co/free-sound-effects/metal/) | [SFX Free License](https://mixkit.co/license/modal/sfxFree/) |

Verified 2026-10-06 using each download modal and the license page. WAV masters
were converted to MP3. `sources.json` records download URLs and original/output
SHA256 hashes. The license permits incorporation in educational/commercial games;
it forbids standalone stock/source-file redistribution. These are embedded product
assets in the private repository, not a redistributable sound pack. No hotlinks
or movie/game soundtrack samples. Audio starts only after a user gesture,
respects the existing Story mute/volume preferences, and stops on pause/exit.

## Validation

Run `npm run lint`, `npm run build`, and:

```
node --import tsx --test tests/force-collision.test.ts tests/the-chase.test.ts tests/episode-zero.test.ts tests/lost-drone.test.ts tests/runaway-train.test.ts tests/chronicle.test.ts
node --import tsx --test --test-name-pattern="CH02 enters|41 missions|physical models" tests/story-mechanics.test.ts
```

The emulator-only browser harness uses actual Story UI, save service, completion
endpoint and Firestore rules. Never production Firebase. Build first, then set
`FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`, `FIREBASE_PROJECT_ID=demo-ubt-p0`,
`FIRESTORE_DATABASE_ID=(default)` and optionally `PLAYWRIGHT_MODULE` before running
`node --import tsx tests/force-collision-browser.test.ts`. Run P0 security tests
separately because their fixtures reset emulator data.

Known older harness failures remain: one Chronicle progress test and two Story
save tests omit VM timers/quota exports or assume obsolete save transport. These
same failures were reproduced before CH04; the shared save service is unchanged.
The existing large bundle warning remains. Physical-device performance is not
measured; the browser tests use desktop Edge and a touch/reduced-motion viewport.

Verified: TypeScript and production build pass; 28 content/physics/asset tests
and 3 catalog/physics cases pass. P0 security tests pass 6/6. CH04 passes at
1366 px and touch/reduced-motion 390 px, including wrong configurations, retries,
inertia, pause/audio, denied-bookmark reload, lost completion response recovery,
80 XP once and CH05 entry. Both new audio files load and decode. CH03 browser
regression passes at both sizes, including actual entry into the new CH04 and
idempotent 70 XP. No page errors. Restored CH02 files match parent Git blob hashes
for all 23 paths.
The restored CH02 browser flow also passes at both sizes: retries, save/reload,
60 XP once, CH03 unlock/entry and all sixteen image URLs returning 200.
