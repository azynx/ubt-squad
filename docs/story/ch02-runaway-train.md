# CH02 — Runaway Train

Twelve scenes continue CH01's Route 02 signal through observation, comparison,
speed/time diagnostics, average speed, control repair, a timed junction and
the Ghost reveal. The last scene opens the existing CH03 chapter.

The chapter retains `ch_02_velocity`, topic `velocity`, the 60 XP reward and
server-authoritative completion. Existing completion/XP is preserved. Old
unfinished scene IDs resume at the new opening; they are not deleted from storage.
The shared save service, auth, quota recovery, API and Firestore rules are unchanged.

## Motion and interaction

- Observation: 100 m in 5 s; simultaneous comparison: 120 m vs 70 m in 6 s.
- The first formula appears in scene 4, after observation and comparison.
- Diagnostic speed: 300 m / 10 s = 30 m/s.
- Station prediction: 900 m / 30 m/s = 30 s. The labelled forecast plays at ×3.
- Changing speed: 30 → 34 → 38 m/s at 0/5/10 s. Corresponding five-second
  distances are 160 m and 180 m. These replace the draft's inconsistent
  100/140 m examples; acceleration is not formally introduced before CH03.
- Average speed uses the separate full-journey log: 200+400 m over 10+10 s.
- Junction: 300 m at 30 m/s, arriving at 10 s. The route accepts a command only
  in the 7–9 s window. The train enters the side track after 10 s and completes
  its passage at 12 s. Early/late attempts can be retried without losing progress.
- Formula modules and contacts support drag, touch selection and keyboard.
  Reduced-motion mode advances one simulated second per action. Pause and hidden
  tabs stop the clock. No animation frame writes a remote bookmark.

## Raster environments

Four imagegen originals exported under `public/story/project-zero/ch02/`:
`route-02-cityline`, `train-control-room`, `emergency-junction`,
`train-safe-platform`. Each has 768/1280/1672 px WebP variants and a JPEG fallback.
The existing `public/story/environments/train/train-*` raster set supplies the
exterior scene. The player uses responsive `<picture>` and attempts JPEG if the
selected WebP fails. SVG supplies only interactive telemetry and moving markers.

## Tests

Run `npm run lint`, `npm run build`, and the `runaway-train.test.ts` unit suite.
`runaway-train-browser.test.ts` uses the actual player and completion endpoint
with Firestore Emulator, never production Firebase. Set:

```
FIRESTORE_EMULATOR_HOST=127.0.0.1:8085
FIREBASE_PROJECT_ID=demo-ubt-p0
FIRESTORE_DATABASE_ID=(default)
```

Optional `PLAYWRIGHT_MODULE` and `STORY_BROWSER_PATH` select local browser tools.
The browser suite runs desktop and touch/reduced-motion mobile flows, wrong
answers, early/late switch retries, mid-chapter reload, lost completion response,
idempotent reward, CH03 unlock/entry and asset HTTP checks. Its fixture resets are
restricted to the named user in the demo project.
