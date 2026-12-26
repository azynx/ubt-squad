# SQUAD TWIN Knowledge Map

Presentation lives in `src/features/knowledgeMap`, separate from the unchanged
Twin engine. Dashboard has one new `Білім картаң →` / `Твоя карта знаний →` action
opening the lazy `knowledge_map` screen. Dashboard, Today Mission and Planner
behavior are otherwise unchanged.

The initial maps cover Kazakhstan History and Math Literacy's existing topic
catalogs. No prerequisite metadata exists in the catalog. `mapDefinition.ts`
deterministically positions topics in section constellations and connects adjacent
members of each section with sparse, undirected lines. Lines indicate section
membership, not prerequisites, progression, personalized advice or a locked path.

Desktop supports scroll/pan, keyboard-focusable nodes, bounded zoom and fit.
Mobile shows the same real nodes in section groups with large touch targets.
Node selection opens a native dialog: a side sheet on desktop, a lower sheet on
mobile, with keyboard focus, Escape/close and focus restoration. Reduced-motion
preferences disable selection animation, panel animation and review pulses.
State labels and symbols accompany colors. Full topic names appear in the panel;
long node names truncate visually, retaining complete accessible names.

## Evidence and privacy

Only the map screen subscribes to its independent read-only feed:

- `learningEvents`, explicit `userId == auth.currentUser.uid`, capped at 2000.
- `questionBank`, under the existing signed-in read rule. Publication records,
  including archived/private records, are needed to invalidate bundled starter
  duplicates; no rules are broadened. Only published public canonical metadata
  is passed to Twin or topic practice. No private/group bank records are exposed
  by the presentation.

Live Firebase UID, context UID and profile owner ID must agree. Signed-out users
create no map requests. Account switches/disposal reject stale callbacks and clear
the map, selected topic and quiz. Maps are never stored in cross-account cache.
Materials, study profile, shared analytics and Planner are not dependencies.

Server question publication states override real bundled starter metadata by ID
or normalized text. Missing subject/topic/difficulty never receives inferred
defaults. Canonical metadata waits for a server snapshot. Empty offline evidence
cannot prove unseen state. Pending answer writes are excluded, and cached/capped/
pending evidence sets Twin's `partial` flag, preventing recall from an unknown gap.
Errors clear the map data, show retry/back actions and never publish fabricated
zero counters, percentages or fallback analytics.

`data.ts` adapts legacy events that used the **exact canonical topic name** in
topicId back to canonical topicId. It preserves IDs, hints, correctness and times;
unknown/mismatched names are not guessed. The Twin engine's decisions remain
unchanged. Map counts cover visible canonical topics in the selected subject,
and come directly from their engine states. Proof progress counts supported
proofs; observed answer accuracy is distinct from mastery and null displays `—`.

Panel reasons are deterministic engine reasons, translated by exact presentation
templates in KK/RU. Unknown future reasons remain verbatim, never replaced by an
inferred explanation. Proof details show missing requirements and metadata gaps.
The primary action opens the existing QuizModal using published public questions
from that exact topic; it never silently substitutes an unrelated topic. If none
are available, the UI says so. Existing answer/event/reward flows are reused; no
new reward, Planner or Today Mission integration is introduced.

## Validation

- Knowledge Map unit/transport tests verify all six engine-derived states,
  deterministic section definitions, metadata overrides, strict adapter behavior,
  exact reason translation, UID-scoped queries, partial flags, error isolation,
  guest denial and stale callback/disposal handling.
- Browser tests exercise the real engine and real map components: node states,
  proof counts, observed metrics and reasons, all six states including 0% versus
  null, subject/language switchers, zoom/pan, panel keyboard focus/Escape, native
  touch, widths 320/390/768/1440, reduced motion, account resets and retry.
- Real published canonical History nodes are also rendered; the topic action
  opens the existing QuizModal. Dashboard tests verify the new entry works even
  while study profile/analytics are absent or unavailable.

These are isolated local transport/browser checks, not a production authenticated
smoke test or a deployed-rule validation. No Firestore rules changed.
