# Batch A production review

Base: current main `9a88296` (PR #37 merged). Branch: `codex/history-course-batch-a`.
The PR37 291-skill taxonomy and official 55-topic specification are unchanged.

## Inventory

33 activated granular scopes; 274 original Kazakh units, materialized using the existing Factory `draftUnit()` workflow. All remain `needs_review`, with no approval/publication receipts. No external model call is claimed. The private Factory base contains the original 60 pilot drafts plus these 274 records. Firestore overlays retain their existing precedence.

109 visual-bearing units; 33 original educational diagram models; 3 actual locally optimized CC BY-SA photographs (372,248 bytes). No new AI reconstruction or pending-rights asset. Photo provenance, original URLs, authors, licenses, transformation notes and file hashes are in `src/features/historySources/batchAAssets.json`.

The separate agent editorial audit covers all 274 content digests and 41 resolved issues. It is not a claim of review by an independent human historian. Founder review remains required. Editing a unit invalidates its digest receipt until it is re-audited. See `server/contentFactory/data/history-batch-a-audit.json` and `production-audit.json`.

## Compatibility

Preserve every original live skill, canonical question, bank crosswalk, evidence ID and Khanate unit. Four narrower scopes use `_a1`: `bronze_age`, `sarmatians`, `saka_tribes`, `xiongnu_huns`. Their original broader IDs remain intact. None of the 33 new scopes has a legacy evidence key. No coarse event is reassigned to narrow mastery; no question is silently remapped. Remaining batches stay in the review catalog.

## Review in the existing application

Use `/learn/history?factoryPreview=history_batch_a` while authenticated as the verified founder. The query parameter requests preview; it grants no permission. `/api/content-factory/history-batch-a/preview` uses the existing verified founder guard. Rejected access or storage failure is visible; there is no fallback to public drafts.

Topics 01, 02 and 48 contain the granular skill path. LEARN/APPLY/MAP-VISUAL/CAUSE-EFFECT/TRANSFER/RECALL/CHALLENGE use the existing LearningSession. CAUSE-EFFECT is disabled for profiles without that slot. Legacy materials remain in a separate expandable group. A review session is saved only to the server-owned `contentFactoryReviewSessions` collection; it is not founder approval and writes no student learningEvents, XP or mastery. Published learning sessions retain their existing evidence path.

Ordinary students cannot start these drafts or retrieve them from `/api/learning-content`. All Factory sources remain under protected server paths. RECALL has no visual and shows source references only after answering. Images use local paths. Maps show approximate regional centres on an orientation grid, no ancient political boundaries or precise site coordinates. Object icons are educational drawings, not excavation photographs or original artifacts.

## Representative units (17)

| Skill / stage | Actual task or learning focus |
| --- | --- |
| Paleolithic / APPLY chronology | Палеолит → мезолит → неолит |
| Mesolithic / RECALL | Микролиттерді атау |
| Neolithic / MAP-VISUAL | Ыдысты күйдіру мен пішін беруді ажырату |
| Eneolithic / MAP-VISUAL | Мыс — металл; қола — қорытпа |
| Botai / CHALLENGE | Жылқыны пайдалану мен генетикалық таралу дәлелдерін бөлу |
| Bronze / CAUSE-EFFECT | Арнайы металл өңдеу дағдысы және еңбек мамандануы |
| Andronovo / TRANSFER | Қыш ұқсастығын мерзім мен технологиямен тексеру |
| Begazy-Dandybay / TRANSFER | Әртүрлі кезеңдеу шектерін ашық салыстыру |
| Sarmatians / TRANSFER | Әйел жерлеуіндегі қару толық құқықтық теңдікті дәлелдемейді |
| Saka / MAP-VISUAL | Есік пен Бесшатыр — Жетісу |
| Wusun / RECALL | Күнби / гуньмо |
| Kangly / MAP-VISUAL | Битяньның нақты орны талқыланады |
| Huns / TRANSFER | Ұқсас атау тіл мен шығу тегінің толық бірлігін дәлелдемейді |
| Issyk / LEARN source-visual | Түпнұсқа әшекей мен киім реконструкциясын ажырату |
| Berel / TRANSFER | Ағаштың сақталмауы бастапқыда болмағанын дәлелдемейді |
| Tasmola / MAP-VISUAL | «Мұртты» оба схемасының нақты масштаб емес екенін тану |
| Ancient heritage / CHALLENGE | Түпнұсқа, көшірме және қазіргі фотоны дұрыс белгілеу |

## Verification and limits

Commands: `npm run validate:history-course`, `npm run validate:history-batch-a`, `npm run validate:curriculum`, History/Factory/Hub/curriculum tests, full TypeScript, build, existing Khanate browser regression and new Batch A browser flow.

Browser tests mount the actual Dashboard, routing adapter, SubjectHubMain, Hub, LearningSession, source UI and renderer with isolated auth/Firestore transport. Preview GET/POST uses the real Factory routes and role middleware. They check all seven stages, answer/feedback, source links, source dialogs, image decoding, disabled inapplicable stages, stale-content rejection, ordinary-user exclusion, zero draft learningEvents and 390px mobile overflow. They do not claim a production login or production Firestore write. The optional Firestore emulator test needs a configured emulator.

Final release gate: **GENERATED / VALIDATED / AGENT EDITORIALLY AUDITED / READY FOR FOUNDER REVIEW**. **NOT APPROVED / NOT PUBLISHED / NOT MERGED / NOT DEPLOYED**.

## PR #39 synchronization with Mathematics PR #38

Merged current main `2ac0cefa0615e02af5c519b10066a6af0f5edc25` into the History branch. The only Git conflict was the Factory base queue: retain the pilot, all 270 Math drafts and all 274 History drafts (604 records, unique IDs). Both Batch A content files are unchanged. Shared scripts, validation, MathML feedback, History preview and subject styles are preserved.

Regression results: 92 tests passed, one optional Firestore-emulator test skipped because no emulator is configured. Production build, TypeScript, curriculum, History course and History Batch A validation passed. Both `/learn/math` and `/learn/history` passed Chromium and WebKit desktop/mobile flows with isolated auth/storage. Math verifies 270 rendered units, 216 answers, 15 visuals and 270 acknowledged fixture learningEvents; History verifies seven stages, private receipts and zero draft learningEvents. Public providers return no private drafts for either subject.

The Math browser runner releases its browser between complete five-stage packs to bound memory on Windows; earlier cumulative WebKit runs crashed under host memory pressure. The final complete runs passed for both engines. This does not assert a production Firestore test or alter approval/publication state.
