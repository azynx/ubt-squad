# Episode 00 / ZERO EVENT — implementation plan

Baseline: main f3711cf. Scope: ch_00_prologue only, plus backward-compatible Story
presentation fields. CH01–09, Chronicle, authentication, payments and P0 rules are
out of scope. Target first-play pacing: 5–8 minutes; no forced dwell to inflate time.

## Assets

Four original raster backgrounds made with the built-in imagegen tool:
research-module-main, nexus-window-view, drone-bay-closeup, zero-event-alert.
Same laboratory, warm amber/indigo/soft cyan, no copied franchise/game assets.
The empty backgrounds are art; the moving drone, routes, contacts and hotspots are
interactive code layers. Never claim the latter are raster environment assets.
Responsive WebP exports and source prompts/asset provenance accompany the files.

## Components and integration

- EpisodeZero: a full-viewport presentation inside the existing StoryChapterPlayer;
  does not implement another progress service, reward system or chapter router.
- episodeZero model helpers: point/route geometry, contact ordering, reconstruction,
  valid saved state and required interactions; covered by tests.
- episodeZeroEnvironment: four image assets and focus points.
- prologue.ts: ten StoryScene definitions under existing chapter/mission IDs.
- StoryChapterPlayer: optional episode payload, existing journal, pause/audio,
  checkpoint, retry/finish and CH01 callback; other scene presenters unchanged.
- Optional strict bookmark write mode is used only by this episode so a failed
  save retains the existing outbox and can be retried without faking completion.

## Scene / interaction breakdown

| Scene | Interaction and teaching | Background |
|---|---|---|
| Blackout | Reboot/reveal, short KAI/ARIA lines, user may skip animation | Main room |
| Look around | Four room hotspots; city insert; tap again to return | Main + window |
| Restore power | Place 3 keyed modules in sequence; drag or tap, then power | Main |
| Activate drone | Press the physical cradle; startup lift | Bay |
| Observe motion | Start → finish; compare position, contextual correction | Bay |
| Paths | Try straight and curved paths, same endpoint; route traces | Bay |
| Drag drone | Move object to marker; arrows/keyboard/tap alternative | Bay |
| Micro challenge | Reconstruct start → finish → changed position | Bay |
| Anomaly | Rerun test; broken telemetry trace, gentle light interruption | Alert |
| ZERO EVENT | City fault reveal, save checkpoint, existing CH01 link | Alert/window |

All student instructions are short Kazakh. The story anomaly is faulty navigation/
telemetry, not a claim that real physics stops working. Audio remains opt-in/muted
by default; low hum and existing synthesized cues only. No rapid strobe. Pause and
reduced motion stop nonessential motion; explicit skip retains observed endpoints.
Touch targets >=44px, pointer capture for dragging, equivalent keyboard controls.

## Validation

TypeScript, build, Story mechanics/progress tests; Episode browser playthrough with
local emulator (mobile + desktop): hotspots, rejected module, power, position
mistake/retry, both routes, manual drag, reconstruction, pause, refresh/resume,
completion retry/replay, isolated user and reduced motion. Stop after Episode 00.
