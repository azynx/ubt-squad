# CH06 — NEXUS жүрегі

Branch: `codex/ch06-heart-of-nexus`, based on current main `e93d2dff06cb17563946c51466127308de62f728`. Twelve Kazakh scenes replace the existing generic `ch_06_energy` entry. CH00–CH05 content and render paths remain intact; CH07 remains the existing chapter. Reward: 90 XP, awarded by the shared server transaction; next chapter: `ch_07_momentum`.

## Energy ecosystem

`EnergyCore` uses the existing `StoryChapterPlayer` journal, bookmark outbox, retry, completion acknowledgement and navigation. It adds no separate progress store or Firestore schema. Saved scene evidence consists of existing numeric `values`, cable `order` and `inspected` sensors. `energySolved` validates the actual physical controls on both frontend and server; a `resolved` flag alone does not earn completion. Previously completed legacy CH06 progress keeps its existing completion and does not earn a second reward.

Two original optimized WebP environments, copper / jade / coral conduits, a canvas particle field, physical SVG mechanisms and existing original KAI/ARIA portrait identities form a distinct living mechanical core. GHOST has an original mask portrait. Gravity, electric packets, dispersed heat and expanding sound waves have different visual behavior; energy accounting stays visible even when particles disperse. On mobile the world remains visible while the player changes controls. Cable connections support dragging, two taps and keyboard buttons. Reduced motion offers an explicit deterministic simulation step rather than skipping evidence. Animation and audio stop on pause or document visibility changes.

| Scene | Physical action / consequence |
| --- | --- |
| Лүпіл | Start an unpowered generator, then discover previously raised stored mass. Energy cannot be created. |
| Қараңғылық | Allocate a finite 60 kJ reservoir; hospital ≥30, transport ≥15, lighting ≥5. Several allocations work. |
| Құлау | Compare two release heights ≥2 m apart. Fixed spatial scale, gravitational motion and speed-dependent harmonic flow. |
| Қозғалысты сақтап қал | Compare a friction brake and regeneration of the same 20 kJ motion. |
| Ауыр қақпа | Pull a 600 N gate over 2 m directly, or use a 2:1 pulley with half the force and twice the rope distance. Excess input becomes heat. |
| Бір жұмыс. Әртүрлі уақыт. | Both drives do 1.2 kJ; choose a time that beats the 4 s deadline without exceeding 600 W. |
| GHOST-тың айласы | Experience a luminous heat trap, then bypass it. Useful energy falls; total energy is accounted for. |
| Энергия қарызы | Split a second 90 kJ accumulator between cooling, transport and core stability. Fan work is itself dissipated. |
| Дәл жеткіз | Select mass and height to deliver 10.8 kJ after 90% generator efficiency. Two configurations work. |
| Ештеңе жоғалған жоқ | Trace 100 kJ into 82 useful +15 heat +3 sound with three sensors. Friction is a transfer mechanism, not a fourth energy form. |
| NEXUS жүрегі | Connect all five systems, then hold output between 4.5 and 6 kW for 4 seconds, drawing from a finite 100 kJ store. |
| Соқтығыс | GHOST launches 200 kg at 6 m/s into stationary 400 kg. They couple at 2 m/s. Observe the conserved mass–velocity quantity; CH07 cliffhanger. |

Required comparisons (two heights, brake vs regeneration, the GHOST trap and collision observation) do not count as wrong answers while the player is gathering evidence. A retry after a lost completion response shows the existing 90 XP as saved, rather than displaying +0 or claiming a second award.

The pedagogical approximation `g ≈ 10 m/s²` is displayed. Energy is in kJ, power in kW/Watts, time in seconds. Falls play at 1.8× slower than physical time with an explicit label. Potential / kinetic totals use the same free-fall model at every time step. Formulas are revealed only after a mechanism has run, and remain revealed while controls are adjusted. The pulley trades force for distance, not free work. The final chain is efficient, never claimed to be 100% efficient. Inelastic collision energy converts to heat and sound while momentum remains conserved.

Cooling in scene 8 moves previously produced trap heat to the environment (2 kJ moved per 1 kJ accumulator work); it does not erase energy or double-count that old heat as new accumulator input. The earlier fluid continuity / Bernoulli curriculum remains in the legacy mechanics catalog, without claiming that these subjects are taught by the new energy chapter.

## Audio and provenance

`energyAudio` reuses shared Story mute and ambient/effects preferences. Music and speech are gesture gated; failures expose a retry message in audio controls. Clean system oscillators build a C-major harmonic family. The physical loss fraction reduces the harmonic layer and increases filtered noise. Each cable introduces another system tone; a stable final chain resolves all five tones into a chord. Music stays quiet and ducks under speech. No generic choice/completion beep is added to CH06.

- Twelve short original Kazakh lines: ElevenLabs `eleven_v3` through the connected Runway service, `languageCode: kk`. KAI: Brodie; ARIA: Rina; GHOST: Benjamin. These are licensed synthetic presets, with no actor impersonation or cloning. Local mono MP3, 96 kbps / 44.1 kHz.
- [Space Ambient Sci-Fi — Lexin_Music / Aleksey Chistilin](https://pixabay.com/music/suspense-space-ambient-sci-fi-121842/): 70-second excerpt with fades, stereo 96 kbps. Pixabay Content License verified on the individual track page. Its YouTube Content ID registration is recorded; this does not revoke the game license.
- Reused local [Dark Tension — Musinova](https://pixabay.com/music/suspense-dark-tension-cinematic-electronic-loopable-edit-470314/) from CH03 for GHOST / instability / impact.
- Reused local Mixkit SFX: transition, alarm, glitch (CH03) and metallic lock (CH04). **No Mixkit stock music.**

Exact source URL, author, license, license URL, retrieval date, local filename and SHA-256 are in `public/story/project-zero/ch06/audio/provenance.json`. Art direction and generation IDs are in `art/provenance.json`. Reused files reference their original retrieval date; no duplicated recordings and no runtime hotlinks. Signed provider download credentials are never committed.

Verified license references: [Pixabay terms](https://pixabay.com/service/terms/), [Mixkit Sound Effects Free License](https://mixkit.co/license/modal/sfxFree/), [Runway generated-content commercial usage rights](https://help.runwayml.com/hc/en-us/articles/18927776141715-Usage-rights).

## Validation

- Full TypeScript and production frontend/backend build.
- Physics tests cover conservation throughout descent, regeneration, friction/sound accounting, finite budgets, pulley work, power, two drop solutions, inelastic collision and malformed/incomplete completion evidence.
- Existing Story regression suites for CH00–05, English and Chronicle; shared bookmark / acknowledgement / account isolation tests.
- Local authenticated real completion endpoint + Firestore rules/emulator at `demo-ubt-p0`: desktop Edge 1366 and mobile 390. All 12 scenes, failed mechanisms, physical recovery, formula reveal, cable drag / touch, pause, reload, unavailable backend / lost response, exactly one 90 XP reward and CH07 unlock.
- Local MP3 playback and Web Audio decoding on desktop Edge. Mobile WebKit gameplay and persistence run with audio muted; navigation first terminates the harness Firestore connection to avoid the Windows WebKit emulator WebChannel cancellation error.
- A physical iPhone Safari audio test remains unverified on this Windows machine and must be performed before release. No production testing, merge or deployment is claimed.

Run unit checks with `node --import tsx --test tests/energy-core.test.ts` plus existing Story suites. For the browser harness set `FIREBASE_PROJECT_ID=demo-ubt-p0`, `FIRESTORE_DATABASE_ID=(default)`, `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`, and an installed `PLAYWRIGHT_MODULE`, then run `node --import tsx tests/energy-core-browser.test.ts`. Set `ENERGY_WEBKIT=1` for WebKit. All test authentication is confined to the local harness; production authentication is unchanged.
