# CH07 — MOMENTUM: THE LAST IMPACT / СОҢҒЫ СОҚТЫҒЫС

CH07 continues the coupled 600 kg / 2 m/s pair from CH06. GHOST sends a new collision through the transport ring. Twelve Kazakh scenes use physical controls and consequences: aftershock, mass comparison, transfer, collision chain, coupling, rebound, passenger-shuttle rescue, impulse, cushion, multidirectional storm, intercept and the opening of GHOST TRIAL. There are no multiple-choice questions.

## Architecture and continuity

- `momentumLastImpact.ts` replaces only the existing `ch_07_momentum` catalog entry. Five mission groups and three checkpoints preserve the season structure. CH00–CH06 definitions and players remain intact. CH08 is unlocked as a reserved map node, not implemented as another chapter.
- `momentum.ts` is the shared client/server physics and evidence model. Signed one-dimensional restitution collisions conserve momentum; perfectly elastic collisions also conserve kinetic energy. Coupling dissipates mechanical energy. Turning rails include the equal and opposite impulse delivered to their support and Earth.
- `MomentumWorld.tsx` renders moving modules, signed momentum echoes, collision handover, coupling, rebound, thermal fragments, passenger route and braking sections over one original environment. Echo length and intensity depend on actual mass × velocity. The simulation clock stops on pause and document visibility loss. Reduced motion uses an explicit finish action.
- `MomentumChapter.tsx` uses existing bookmarks, retry outbox, shared mute/volume preferences and trusted completion. Discovery/formulas appear after the experiment. An error remains visible; retry requires server acknowledgement. Server catalog reward is 100 XP, idempotent through the existing transaction/reward marker.
- GHOST reads up to three actual saved retry records from this course, including the current chapter. A clean journal gets a truthful clean-record path. Retry counts do not identify an exact misconception: the UI does not fabricate earlier answers or beliefs.

## Physics approximations

The chapter uses ideal magnetic elastic buffers, rigid coupling and straight one-dimensional rails, with a separate ideal redirection event. Momentum conservation across an anchored turn applies to cargo + support + Earth; cargo alone is not a closed system. Screen coordinates are a scaled schematic, not a free-flying 3D simulation. A protected failed experiment resets rather than causing passenger injury.

For constant braking, `J = F Δt = Δp` uses constant/average force. The cushion's symmetric triangular force profile has `Fpeak = 2 Faverage`; both its force integral and stopping distance are calculated, and unsafe length/peak force rejects completion. The final intercept combines acceleration, displacement, velocity, drive force, kinetic energy and an inelastic capture. Storm actions advance a tactical clock in 1.5 s switch intervals and must finish before actual arrival deadlines.

## Art and audio

One background was generated with the built-in imagegen tool, then inspected and converted to 1440 px WebP: `public/story/project-zero/ch07/art/transport-ring.webp`. Original prompt:

> Use case: stylized-concept. Asset type: original atmospheric background for PROJECT ZERO CH07 browser physics story. Create a premium cinematic sci-fi NEXUS transport terminal beneath a vast circular ring, wide landscape 16:9. Long empty horizontal titanium platform in lower half where interactive game objects will be overlaid. Monumental curved ribs and concentric magnetic infrastructure, intricate deep violet architecture, amber emergency lighting, cold pearl-white luminous rail strips, distant suspended transit ring, microscopic atmospheric particles, subtle reflections and handcrafted richly painted sci-fi concept art. Mood aftermath of cascading failure, beautiful and dangerous yet readable. Composition leave lower center uncluttered, detail upper third, extremely clear atmospheric depth. No people, no vehicles in foreground, no interface, no lettering, no formulas, no logos, no copyrighted references. Original identity, not cyberpunk neon clutter.

KAI/ARIA/GHOST retain original synthetic Brodie/Rina/Benjamin identities from CH06, generated with ElevenLabs v3 through Runway. Twelve local Kazakh clips are mono MP3 96 kbps / 44.1 kHz, approximately 2–10 seconds each; no cloning or impersonation. Existing downloaded Pixabay Musinova tension and Lexin_Music space ambience are reused in place. The Mixkit metallic-lock SFX accompanies dissipative events. No Mixkit stock music is used. An original procedural instrument lowers pitch and extends resonance with |momentum|, and moves the signal between stereo positions during transfer. Music ducks around collisions and speech.

`public/story/project-zero/ch07/audio/provenance.json` records every used recording's source URL, author, license, license URL, retrieval date, local filename and SHA-256. New art/voices/provenance total approximately 0.81 MB. All runtime assets are local; no hotlinks or extraction from other games.

License verification: [Pixabay Content License](https://pixabay.com/service/license-summary/), [Mixkit Sound Effects Free License](https://mixkit.co/license/modal/sfxFree/), [Runway generated-content usage rights](https://help.runwayml.com/hc/en-us/articles/18927776141715-Usage-rights). Recordings are embedded in this private game's source and end product, not redistributed as a standalone asset pack.

## Validation

- Full TypeScript and production client/server build.
- 61 Story tests, including unchanged CH00–CH06, English and Chronicle regressions, plus collision/restitution sweeps, force-profile integration, evidence rejection, real-history selection and local asset/provenance checks.
- Six P0 security/auth/Firestore transaction tests against the local demo emulator.
- CH07 real browser walkthroughs in Edge at 1366 px and 390 px: twelve scenes, successful and failed mechanisms, formula timing, pause/visibility, real prior CH06 retry record, completion failure/retry, lost completion response, exactly 100 XP, CH08 unlock, retained prior progress and reload. All fifteen used local MP3s decode in Edge.
- Existing CH06 walkthroughs pass at 1366 px and 390 px.
- WebKit at 390 px passes the complete muted gameplay/save flow. Windows WebKit's audio backend is unavailable/unstable; physical iPhone Safari speech, music and procedural playback are **unverified** and still require an on-device test.

No merge or production deployment is part of this change.
