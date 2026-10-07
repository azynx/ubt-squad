# SQUAD PLANNER

Implemented on `codex/squad-planner`, based on GitHub main `17e88785a620d1aaca20233dab04a8306521c82b` (includes the existing Story chapters, auth changes, canonical Question Bank and premium landing). No merge or deployment.

## Product entry

Desktop sidebar and mobile menu: **SQUAD PLANNER**. Deep links: `?tab=planner`, `?tab=squad-planner`, `?tab=squad_planner`. The existing app handles authentication; `SquadPlannerMain` additionally rejects guests. Today is the initial view.

The isolated module lives in `src/features/planner/`. Warm Precision uses the real existing SQUAD logo, locally hosted Manrope / Unbounded fonts, a paper canvas inside the dark shell, restrained yellow path/marker strokes and coral/cyan accents. All three views share one Kazakh/Russian translation object. Dates use explicit translated month/weekday names so browsers without Kazakh ICU support still show readable dates.

## Architecture and components

| File | Responsibility |
| --- | --- |
| `SquadPlannerMain.tsx` | Existing authenticated profile boundary and account-keyed workspace |
| `PlannerWorkspace.tsx` | Adapter reads, tabs, edits, explicit move proposals, capacity, focus and exports |
| `PlannerToday.tsx` | Actual date, exam countdown, goal, total allocated minutes, up to five real blocks, one primary start action and evidence-based SQUAD THINKS |
| `PlannerCalendar.tsx` | Day/week timeline, native drag payload, pointer/keyboard resize, category colors and accessible agenda editor |
| `PlannerQuestMap.tsx` | Seven neutral roadmap milestones with explicit evidence requirements |
| `PlannerDialogs.tsx` | Native modal dialogs and validated event/goal forms |
| `PlannerFocus.tsx` | Foreground study timer; pause, manual completion and actual elapsed-second persistence |
| `domain.ts` | Pure validation, calendar arithmetic, overlap/budget checks, safe slot suggestions and evidence rules |
| `types.ts`, `adapters.ts` | Future engine contracts and current real-profile adapter |
| `storage.ts`, `usePlannerStore.ts` | Account-scoped versioned storage, error handling and cross-tab refresh |
| `copy.ts`, `planner.css` | Shared bilingual layout and scoped design system |

The only existing-code integration is lazy routing in `App.tsx`, navigation in `Sidebar.tsx` and two test commands. Firebase, auth implementation, XP, shared Story saves/unlocks, existing question data and the Personal Study Engine are untouched.

## Real data and constraints

Production has **no demo plan, fabricated score, topic weakness or recommendation reason**. The current adapter returns only the subject labels supplied by the existing profile. Students can create useful personal plans immediately. Until the future engine supplies learning evidence, SQUAD THINKS honestly shows insufficient data.

A declared capacity is an aggregate hard cap across all study blocks on that date, including completed blocks. 15 + 15 + 5 fits 35 minutes; another minute does not. Study blocks cannot overlap another study block or an event marked unavailable. Events may meet exactly at their boundaries. Categories include school, homework, tutoring, sport, rest, personal, UBT study and an explicit unavailable category. Other event categories can independently block study time.

Moves/resizes produce a proposal before saving. Conflicting Apply is disabled; when possible a valid alternative slot is offered. The student can instead open the manual editor. Lowering capacity below an existing allocation requires manual rescheduling first. No task is silently removed or shortened.

Short blocks retain their accurate timeline height and a tooltip; full titles and edit controls remain available in the agenda below. Mobile week mode uses a date strip plus a vertical day timeline. Touch users edit date, start and duration through that agenda rather than relying on drag gestures.

## Persistence

`localStorage` key: `ubt-squad:planner:v1:<encoded authenticated ownerId>`.

The schema stores personal events, study positions, task completion timestamps, goals, per-date capacity, language preference, actual timer seconds and hidden imported-task IDs. Writes happen on each accepted change, not on a later page-unload callback. The hook rereads the latest account snapshot before each mutation and observes storage events; this handles sequential multi-tab edits but is not a transactional conflict-resolution service for simultaneous writes.

A changed account remounts the workspace with a different key; an adapter response with a mismatched owner is rejected. Schema-corrupt saved content is preserved and can be exported. Unavailable/quota-limited storage shows a persistent warning, keeps the current in-memory edits and offers retry/export. No silent reset or overwrite of a corrupt backup occurs.

This persistence is local to this browser/device. Clearing site data removes it; cross-device sync and backup import are future work. JSON export is available now. These local planning records do not award XP or certify exam performance.

## Future Personal Study Engine integration

Implement the existing `PlannerAdapter` contract without adding engine imports to the UI:

```ts
interface PlannerAdapter {
  read(ownerId: string): Promise<PlannerInputs>;
  startTask?(task: PlannerEvent): Promise<void>;
}
```

`PlannerInputs` accepts `ownerId`, `selectedSubjects`, `dailyPlan`, `availability`, `examDate`, `goal` and `learningInsights`. The interfaces represent DailyPlan, SelectedSubjects, StudyAvailability, ExamDate, Goal and LearningInsights. `read` must return verified data for that authenticated account, using stable task/evidence IDs. A new adapter identity triggers a new read, so a future provider can refresh the snapshot when its engine data changes. `startTask` is an optional navigation/session hook; without it the current local focus timer works.

Imported tasks are read-only inputs. Local rescheduling/completion creates an override under the same stable task ID; hiding a task affects Planner visibility only. No engine state is written. An explicitly configured local goal takes precedence over the engine goal, including an intentionally cleared goal. Local per-date capacity takes precedence over external availability.

Recommendations require recent (last seven days), dated topic evidence with non-empty evidence IDs and valid answer counts, plus at least five known remaining minutes. A suggested review is at most fifteen minutes and never larger than that remaining budget; accepting it opens the editor and all scheduling constraints still apply.

Diagnosis requires completed diagnostic evidence. Mock / 100+ / 120+ require a dated full UNT result scored out of 140, supplied by the future trusted adapter. Partial tests and planner checkboxes cannot unlock those milestones. The 50-hour milestone uses the actual locally tracked foreground timer seconds, not planned durations or XP; it is a personal record, not server-certified study time. Final Week and exam-day markers follow the student's configured exam date. Missing/missed evidence stays neutral.

## Validation and previews

- `npm run lint`: TypeScript passes.
- `npm run build`: client and server production bundles pass; the existing large-chunk warning remains.
- 79 tests pass across Planner, Question Bank, existing Story/Chronicle chapters and public landing route checks.
- `npm run test:planner`: ten focused domain/storage/adapter/copy tests.
- `npm run test:planner:browser`: offline harness importing the **real** PlannerWorkspace, CSS, logo and local fonts. It serves on a random loopback port and performs no Firebase or production analytics writes.
- Browser checks cover empty data, strict 35-minute capacity, refresh persistence, native drag-payload conflict handling and explicit Apply, keyboard resize, foreground timer, second-account isolation, all three tabs at 320/390/768/1280 px, Russian editing/deletion, reduced motion, and actual touch-context editing/rescheduling. No page errors.

The browser harness requires Playwright and Chromium/Edge. Set `PLAYWRIGHT_MODULE` to an installed Playwright `index.mjs` when it is outside node resolution. `PLANNER_BROWSER_PATH` overrides the Edge executable, and `PLANNER_ARTIFACTS` overrides screenshot output. It does not add Playwright as a production dependency or require Firebase emulators.

[Browser check report](previews/checks.json)

All screenshot content is a **test-only student fixture entered through the UI**: goal 125, selected Chemistry/Physics, a 35-minute plan and a school event. It is never injected into the production adapter. Desktop Today is captured before completion; mobile Today after a manual completion, so the total still remains 35 minutes while its checkbox changes. The build has not been deployed. These previews exercise the isolated module, not a real authenticated browser session against production Firebase.

| View | Desktop | Mobile |
| --- | --- | --- |
| Today | [Preview](previews/desktop-today.png) | [Preview](previews/mobile-today.png) |
| Calendar | [Preview](previews/desktop-calendar.png) | [Preview](previews/mobile-calendar.png) |
| Quest Map | [Preview](previews/desktop-map.png) | [Preview](previews/mobile-map.png) |
