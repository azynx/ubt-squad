# Materials / Planner permission audit

## Confirmed failure

The user supplied `Materials listener note: Missing or insufficient permissions.` The old AppContext subscribed to the entire `materials` collection, including before authentication. Rules allowed only creator-owned documents and group-visible documents, so that unrestricted query could not be authorized. The old group rule also allowed every signed-in user to read every group's shared material.

`codex/squad-planner` was updated from current GitHub main `e212651`, which already contains merged Planner PR #21 and Personal Study PR #20. This follow-up changes the existing Planner branch only.

## Path inventory

| Feature / path | Actual requests | Access |
| --- | --- | --- |
| Planner goals, events, positions, completions | No Firestore requests; account-scoped localStorage | Workspace now explicitly derives its key from `auth.currentUser.uid`, rejects guests and stale context/profile IDs |
| `materials/{materialId}` — own feed | `createdBy == auth uid` | Creator may read private and own shared materials |
| `materials/{materialId}` — current-group feed | `visibility == 'group' AND groupId == currentGroup.id` | Existing group member or group owner may read that group's shared materials |
| `groups/{groupId}/members/{uid}`, `groups/{groupId}` | Rule-side membership / ownership lookups | Existing membership helper; no new grants |
| `users/{uid}/studyProfiles/current` | Existing Personal Study Engine listener, unrelated to Materials | Existing owner-only read/write and schema checks unchanged |
| `learningEvents`, `examAttempts`, `studySessions` | Existing engine queries filtered by `userId == uid` | Existing rules unchanged; these are not Planner calendar/goal collections |
| Hypothetical `users/{uid}/planner`, `calendarEvents`, `studyPlans`, global `planner` | No current frontend requests | Remain default-denied; no unused permissions were added |

The existing app binds its profile ID to Firebase `user.uid`; the Planner now additionally checks the live auth UID against the context UID and profile ID before mounting. It never uses email/name as an owner key.

## Fix

`materialsService.ts` maintains two independently subscribed buckets. It merges by canonical Firestore document ID, sorts actual returned data, clears empty snapshots and removes only a failed bucket. Cleanup, live-UID checks and context scope checks reject stale account/group data. Signed-out clients do not subscribe.

AppContext exposes a dedicated `materialsError` and retry action. ContentCenter shows the real scoped error alongside remaining authorized materials. Materials does not set auth/profile errors or `studyError`; Planner does not consume Materials state. A denied material feed therefore cannot route either Planner or analytics to their full-page preparation-error state. A separate failure in actual study evidence still remains a real study error and is not hidden.

Removed static `initialMaterials` fallback from the live feed. No fake data replaces empty or denied responses. Material creation uses the live auth UID, checks an account change after acknowledgement and sanitizes optional undefined values.

Rules retain default deny and tighten only `materials`: group visibility additionally requires a valid groupId and membership; create/update enforce valid sharing; updates cannot transfer the creator identity or publish to a foreign group. Creator deletion remains unchanged. There is no new founder bypass, global read grant, recursive users-subcollection grant, or change to engine/XP/Story rules.

Legacy group documents without groupId are intentionally not shared with non-owners. Their real creator can read and explicitly assign an authorized group. No automatic migration or invented group membership is performed.

## Verification

- Six focused checks passed, including a real Firestore emulator test against the full checked-in rules: own and group queries load; unrestricted queries, outsiders, other-group reads, private peer reads, ownership spoofing, foreign-group publication and signed-out access are denied. Existing owner-only preparation goals and default-denied unused Planner paths were also checked.
- Three transport tests exercise the actual Materials service's queries, deduplication, empty results, per-source failures, cleanup and account-switch guards.
- TypeScript and client/server build passed; existing large-chunk warning remains.
- 33 Planner, Materials, Personal Study and P0 unit tests passed. The existing P0 backend/emulator suite was skipped in this separate unit run; the new Materials/privacy emulator test was run explicitly and passed without skips.
- Twelve existing Planner browser checks passed, including refresh, second account, touch editing and responsive views. This is isolated-module browser QA, not a production authenticated smoke test.

Run the security suite with `FIRESTORE_EMULATOR_HOST=127.0.0.1:<isolated port>` and `FIREBASE_PROJECT_ID=demo-ubt-planner`, then `npm run test:planner:security`. It refuses production projects and non-loopback emulator hosts. Rule seeding and all test data stay in the local emulator.

Production preview cannot acquire these code/rule changes without a later authorized release. The application uses the named database `ai-studio-squad-eec9c730-6425-4192-88e3-530ca9876fe5`; future rules publication must target that database. No rules or app deployment is performed here. The confirmed fix is the scoped Materials query plus membership rule, not a claim that the database binding caused this observed error.
