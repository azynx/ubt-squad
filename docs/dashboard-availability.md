# Dashboard availability

The home is always rendered. Private Study Profile and evidence listeners only
control personalization, never access to the home or its actions. Existing users
do not need a new account or automatic onboarding.

- No profile: permanent setup card with the Kazakh product copy and optional CTA;
  no manufactured daily plan or analytics. Loading/read errors remain inline.
- Verified profile, no evidence: initial plan based on declared subjects, goal,
  exam date, availability, study days and self-assessment. The initial label and
  explanation explicitly distinguish it from AI diagnosis.
- Real evidence: reuse the existing evidence adapter, analytics thresholds and
  bounded plan engine. Topic recommendations require observed mistakes; study
  time alone cannot diagnose mastery. A read error suppresses analytics and uses
  the verified profile's initial plan, without presenting unknown progress as zero.

Selected profile subjects precede configuration-mandatory subjects. History and
Math Literacy remain accessible for every configuration, followed by the existing
product actions. Course destinations retain their existing access checks. Boss
practice uses an actual boss question, or routes to challenges if none exists.

The global dismissible invitation stays on other screens; the home owns its setup
card. The onboarding dialog only opens on explicit request. Account IDs, auth,
Firestore paths/rules, reward handling and Study Profile persistence are unchanged.

Validation uses the actual Dashboard components with isolated auth/context and the
real planning engine. Browser coverage includes responsive KK/RU layouts, absent,
pending and denied profile/evidence states, initial and evidence-adapted plans,
ordering, routes, opening/deferring setup, account isolation and saving/retrying.
This is a local isolated browser test, not a production authenticated smoke test.
TypeScript, client/server build and the focused Study/Planner/Materials unit suite
also pass. The optional Firestore emulator test is skipped when no emulator runs;
no rules changed in this work.
