# Study Profile save: verification, 2026-10-08

Preview: https://squad-225532553967.asia-southeast1.run.app

Firebase project: `grand-runway-jpthm`. Named database:
`ai-studio-squad-eec9c730-6425-4192-88e3-530ca9876fe5`.
Do not target the default database or the separate remix database.

## Permission mismatch

The published rules (previous version dated October 6 in Firebase Console)
did not contain `/users/{userId}/studyProfiles/{profileId}`. The profile write
therefore fell through to default deny. The legacy user update already allowed
owner edits to `selectedSubjects`.

Published ONLY the unmodified `firestore.rules` from current main
`402f7085f1e049d8b9cbba6058c78be2aa94a1ce` to the named database through its
Security tab. Copied-back editor contents matched the repository file exactly
before publication; Console confirmed a new active rules version. Default deny,
owner checks and validation remain intact. No app, functions or hosting deploy.

## Client changes

The private profile is acknowledged first. Legacy label sync is independent,
nonblocking and best effort. Console diagnostics contain only `operation`,
`path`, and `code`; profile contents and raw error messages are excluded.
Onboarding shows a localized retry message on primary failure. The existing hook
updates local profile state and closes onboarding after acknowledgement; the
Dashboard builds its initial plan from that profile. Planner now prefers the
same authenticated user's private profile over legacy labels.

## Verification

- Real Preview, existing authenticated account: no Study Profile initially;
  Math + Informatics setup reached 12/12 and saved successfully after rules
  publication. Onboarding closed, initial plan appeared, selected subjects came
  first. Reload restored the profile from Firestore without the permission alert.
  Planner loaded and its subject choices included Math and Informatics.
- This live check used the existing deployed client. The client changes in this
  branch were checked locally and are not deployed.
- Emulator: existing legacy account seeded with historical fields and no profile;
  separate profile save and legacy sync allowed; other-user and signed-out reads
  and writes denied; invalid profile writes denied; trusted rewards preserved.
- Service tests: primary denial diagnostics, legacy denial without rollback,
  pending legacy sync without blocking, account-switch/sign-out guards.
- Browser: old-account Math + Informatics setup, friendly failure/retry, immediate
  initial plan and selected-first Dashboard ordering; Planner subject choices
  populated from the profile while legacy labels remain empty.
- TypeScript, production build, personal study tests and Planner tests passed.

The build retains the existing large-chunk warning.
