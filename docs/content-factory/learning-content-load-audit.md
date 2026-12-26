# Published content request audit — 2026-10-09

Base: current GitHub main `ed04fa4` (PR #30 merged). No content, curriculum,
design, review receipts, publication status or Firestore rules changed.

## Request trace and confirmed defects

`SubjectHubMain` → `loadReviewedContent` → `apiFetch` → same-origin
`GET /api/learning-content?subjectId=math&language=kk` → Firebase ID-token
verification → Content Factory route → `FirestoreFactoryStore.readPublished`
→ validated, explicitly released student DTOs.

The scoped query selects `contentFactoryUnits` by subjectId, language and
published status. Empty snapshots already returned `200 { units: [] }` in main.
An unpublished pilot does **not** cause a provider failure. The query and release
validation are preserved; this fix does not assume a missing composite index.

Confirmed defects fixed:

- All non-success HTTP responses previously threw the same generic error and
  discarded the HTTP status and backend cause. Malformed successful JSON also
  entered that same undiagnosed UI error state.
- Unknown API routes could reach Vite/production SPA fallback and return HTML
  with status 200. API misses now return JSON 404 before both fallbacks.
- Firebase Admin configuration could initialize before `server.ts` executed
  `dotenv.config()`, ignoring local .env project/database overrides. The Admin
  module now loads environment configuration before initialization. A fresh
  process regression test verifies both overrides, including a named database.
- Successful empty providers lacked an explicit empty-catalog message. The
  Hub now shows the empty message only for a successful zero-unit response.

## Safe diagnostics

Failure diagnostics contain only `{ operation, status, code }`. Known codes are
allowlisted; numeric gRPC codes become bounded names. No token, URL query, UID,
profile, SDK message, credentials or response body is logged by this path.

| Failure | HTTP / client classification |
| --- | --- |
| Missing/expired/invalid Firebase ID token | 401, bounded auth code; apiFetch refreshes once |
| Founder-only endpoint requested by student | 403, permission-denied |
| Unknown API endpoint | 404, api/not-found |
| Firestore permission/index/availability failure | 503, bounded SDK code |
| ADC unavailable | 503, adc-unavailable when SDK reports missing default credentials |
| HTML/null/missing units/private/out-of-scope/invalid DTO in success response | actual HTTP status, malformed-response |
| Network/token-fetch failure before a response | null status, bounded code or transport-failed |
| Successful empty published query | 200, units: []; no warning |

Firestore IAM failures are backend 503 failures, distinct from student auth 401
and founder authorization 403. Browser Firestore rules cannot authorize Admin
ADC: server access uses its deployment identity. Default project and named
database remain from `firebase-applet-config.json`, with explicit environment
overrides. No credentials or extra permissions were installed/granted.

## What was actually reproduced

- Real Express auth/route handlers with isolated verifier/store fixtures:
  200 empty, 401, 403, 404, 503 permission-denied, failed-precondition and ADC.
- Actual Firestore store query construction: scoped filters, empty snapshot,
  propagation of SDK failures without fallback units.
- Actual client `apiFetch` and reviewed provider: token header, one 401 refresh,
  empty success, transport failure, malformed responses, sanitized codes.
- Browser Hub using the real reviewed provider/apiFetch against a local HTTP
  fixture: backend error remains a warning while curriculum stays available;
  retry succeeds and renders the empty message. Existing responsive and student
  session/evidence tests remain in place.
- Direct local call to the real Admin Firestore store failed because this machine
  has no ADC. SDK metadata discovery also timed out. This is a local environment
  finding, **not confirmation of the reported production incident**.

## Production verification limitation

The provided Preview URL currently serves `assets/index-Vvzkra5S.js` and opens
the older Dashboard at `/learn/math`. The observed bundle does not contain the
learning-content endpoint, Hub error text or learn route. The user confirmed
publication has not yet been performed. No authenticated failing Hub HTTP
response or Cloud Run runtime logs for the incident were available.

Therefore the exact deployed incident cause (stale backend route, token mismatch,
IAM/ADC, database configuration, missing index, or another failure) is **not yet
confirmed**. Do not represent zero published units or local missing ADC as its
proven cause. On the affected build, the new diagnostics identify which boundary
failed without disclosing private data. No merge, deployment or pilot publication
was performed as part of this audit.

Validation: `npm run test:learning-content`, `npm run test:subject-hub`,
`npm run test:subject-hub:browser`, `npm run test:content-factory`,
`npm run test:content-factory:browser`, `npm run lint`, `npm run build`.
Firestore emulator tests skip when no emulator is configured; fixture tests are
not proof of production IAM/rules or publication.
