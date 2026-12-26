# CHRONICLE pilot validation

Baseline: `main` at `e9b469ce65874ff4d63a52bfc2c34781368e3e4d`.
The remote main hash was rechecked before the final commit.

- `npm run build`: PASS (existing large-chunk warning).
- `npm run lint` (TypeScript): PASS.
- `node --import tsx --test tests/chronicle.test.ts tests/chronicle-progress.test.ts`: 3 PASS.
- `tests/p0-security.test.ts` with demo Firestore emulator: 6 PASS, no skips.
- `tests/chronicle-browser.test.ts`: PASS using Edge headless, 390×844 and 1280×900.
  Actual CoursesHub → Chronicle, six missions / ten interactions, wrong/retry,
  all four hints, refresh/resume, saved checkpoints, chapter unlock, two independent
  test accounts, correct/wrong/hint LearningEvents, denied bookmark outbox recovery,
  failed completion retry, lost server response retry, idempotent completion,
  denied cross-account read and client completion/XP write, audio toggle/pause,
  reduced-motion setting and no horizontal overflow.
- Existing `tests/story-mechanics.test.ts`: 3 PASS, 1 FAIL. Reproduced unchanged on
  an archive of baseline main: the Firebase test stub omits `isFirestoreQuotaExceeded`,
  `isQuotaExceededError`, `setFirestoreQuotaExceeded`, already imported by main.
- Existing `tests/story-browser.test.ts`: cannot compile for the same missing stub
  exports in progress and LearningEvent services. Physics content/tests were not
  changed to conceal this pre-existing limitation.

## Reproduce integration checks

Use a **local** Firestore emulator, never production data:

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8085'
$env:FIREBASE_PROJECT_ID='demo-ubt-p0'
$env:FIRESTORE_DATABASE_ID='(default)'
# Set PLAYWRIGHT_MODULE to an installed playwright/index.mjs if not locally available.
# Set STORY_BROWSER_PATH for a browser other than the Windows Edge default.
node --import tsx --test tests/p0-security.test.ts
node --import tsx tests/chronicle-browser.test.ts
```

Run these emulator suites sequentially: P0 resets demo fixtures. Browser tests use
mock authentication only within the test harness and the real Firestore rules,
progress service, LearningEvents and backend completion transaction. This is not
validation against two production accounts. The new browser test adds complete
quota stubs without editing production authentication or old Physics tests.

## Scope and content limits

Only five published canonical starter records are used (`qb_hist_med_tk_01`–`05`).
They are the seeds consumed by questionRepository, not live Firestore publication
records. Their repository publication status does not assert independent scholarly
review. Muqan, exact borders, routes and remaining curriculum await content review.
Maps are explicitly schematic. No generated portraits or historical quotations.

Course → one season → two arcs → six missions → scenes. No second Story runner.
History completion uses existing transactional reward markers with zero XP for
this pilot, checks the saved reconstruction, and ignores client reward values.
Bookmarks never grant server completion. The only rules change adds the Chronicle
course document to existing own-user read/create allowlists. No P0 redesign,
protected course changes, migration, merge, deployment or publication.
