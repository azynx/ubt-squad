# SQUAD ENGLISH — EPISODE 00: NO WORDS

One free, playable prologue: ten illustrated scenes, 21 short interactions, eleven contextual words. No A1 chapter or future season is implemented. Russian emotional narration supports a beginner while English dialogue is initially obscured. The protagonist is Ali, seven; Sarah helps him contact support services and reach a temporary safe room. The final HOME note is a mystery, not a promise that his family has already been found.

## Architecture and integration

- `src/data/story/english/episode00.ts`: scene script, choices, voice IDs, props and vocabulary.
- `src/types/englishStory.ts`: bounded scene/step contracts; `EnglishEpisodePlayer` renders this data with soft transitions, emotion portraits, gesture/response choices, a word notebook and pause/mute controls.
- `src/utils/englishStory.ts`: pure subtitle/word/evidence helpers shared with the trusted server. Vocabulary is reconstructed from completed interactions, rather than accepting a client word counter.
- `src/utils/englishAudio.ts`: local MP3 music states, ambience, short licensed synthetic speech, contextual foley and an original quiet understanding chord. Reuses Story mute, volume and gesture unlock helpers; pauses on hidden tab and pause; releases media on exit.
- Existing Story progress/outbox, authenticated completion endpoint and reward marker remain authoritative. English bookmarks cannot write completion, unlocks or XP. Completion needs all episode interactions and valid JSON acknowledgement; errors remain visible with retry. A lost response can be retried idempotently. EP00 intentionally awards zero XP and shows the eleven discovered words.
- Courses opens the free experience through `squad_english`; `?tab=squad_english` opens its episode landing screen. One separate lazy player keeps physics chapter content and visuals intact.
- Keyboard focus stays in the player; the app behind the modal is inert. Touch choices are at least 44px, reduced motion is respected, and mobile safe-area padding is included.

## Original visual direction and provenance

Warm American street life: painted brick storefronts, crosswalks/traffic lights, deep blue backpack, mustard knitwear, terracotta scarf, cream paper and blue ink. Illustrated portrait panels enter as tactile framed story pieces. No third-party game artwork, layout, dialogue or assets were used. Assemble with Care informed only the requested quality/pacing reference; it was not supplied to the image tool.

Five backgrounds have 768px/1280px WebP exports; eleven emotion portraits and two object props use optimized WebP. All assets were generated with the OpenAI image tool, then cropped/resized for delivery. Checksums and sizes: `public/story/english/ep00/art/sources.json`.

Generation records (original PNG IDs; originals are outside the repository):

| Asset | Generation ID | Direction |
| --- | --- | --- |
| City day | `exec-2ae07f45-bca7-4a7c-b812-8b4835f9bb83` | Original warm American neighborhood, brick buildings, traffic light, crosswalk, empty bench; no UI/text/characters. |
| City evening | `exec-0eca837d-08d4-47eb-aac5-be5f29f237b4` | Same neighborhood at dusk, fewer people, warm windows and cool shadows. |
| Bench | `exec-b6a5914e-ef21-4234-800c-37d09014cc0d` | Close painted wooden bench with blue backpack, gentle evening light. |
| Car | `exec-660c2f3e-0a6a-4ea3-a761-2914f7270f32` | Calm empty vehicle interior; warm/cool city light, no characters. |
| Safe room | `exec-21aa8b29-fb24-4795-91d9-d7cb1303ebf6` | Temporary safe room at night, warm lamp, bed, window, quiet hopeful atmosphere. |
| Character sheet | `exec-6f772e71-0240-4375-a631-5c85cd3c828f` | Original Ali/Sarah/helper, consistent clothing/identity, eleven emotional poses in a 4×3 sheet. Exported as portrait panels. |
| Water/food | `exec-ebe3118b-61bd-4345-aa9d-92a5dbdd3ddc` | Original watercolor clear bottle with blue cap; plain wrapped sandwich and apple; transparent background, no brands/text. |

## Audio provenance

All runtime URLs are repository-local under `/story/english/ep00/audio/`. Original downloads and signed provider URLs are not shipped. Files are mono 44.1kHz MP3: speech 64kbps; music/ambience/foley 96kbps with quiet normalization and fades. The combined episode art/audio payload is approximately 5.4MB; assets load as encountered, not as a full episode preload.

- Three music excerpts: The_Mountain's Storytelling Piano, andriih's Hopeful Warm Music, alex-morgan's Mysterious Fog Curious Discovery (source labels this last track AI generated). Each source, creator, download URL, license URL, modifications and SHA-256 is in `audio/sources.json`. Music moods switch between mystery, city, evening piano, Sarah warmth, almost-silent Mom/Dad, safe room and a closing mystery. Hopeful/piano tracks are Content ID registered; keep provenance for any recorded trailer/upload claims.
- Mixkit: city traffic, park/traffic/birds, room tone, walking crowd, pavement footsteps, paper crinkle, sip of water, getting into a car. The catalog does not provide individual authors; credited to Mixkit explicitly, with original asset IDs. Paper also provides subtle page/food-wrapper feedback. No extracted copyrighted sounds.
- Thirteen original ElevenLabs `eleven_v3` clips generated through the connected Runway provider, using its stock Wanda synthetic preset for Sarah and Noah for the helper. No real person was cloned. Sarah has all ten requested lines plus her introduction and a help cue; the helper has a short support line. Provider, text, task IDs, voice, rights source, modifications and hashes: `audio/voice-sources.json`. Runway output usage rights apply to this generation route; this does not assert rights for a separate ElevenLabs account/tier.
- One original Web Audio understanding motif, three softly overlapping sine notes. No external file/license applies. No phonk, generic mobile-game beep loop or browser speech synthesis substitutes.

Rights sources checked during asset selection on 2026-10-07: [Pixabay Content License](https://pixabay.com/service/license-summary/), [Mixkit Sound Effects Free License](https://mixkit.co/license/modal/sfxFree/), [Runway output usage rights](https://help.runwayml.com/hc/en-us/articles/18927776141715-Usage-rights). Music and sound files are embedded in the interactive experience, not offered as a standalone asset pack.

## Validation and release boundary

Full TypeScript/build, existing Story unit regressions, P0 Firestore/emulator security and the English browser harness are required before pushing this branch. The harness uses the real player, progress service, rules and completion handler against `demo-ubt-p0`, with a mock test identity verifier; it never bundles production Firebase configuration. It tests desktop 1366px and touch 390px, reduced motion, all scenes/reveals, reload recovery, unauthorized/forged progress, backend failure, lost completion response, idempotent replay and local audio decoding/playback/pause.

Physical iPhone Safari and production playback remain unverified. Responsive Edge touch emulation is not an iPhone test. Before deployment, manually check iPhone sound unlock/replay, backgrounding/resume, pause/mute, safe-area layout and completion in an authenticated account. Deploy matching frontend/server **and** the updated Firestore rules together; old rules reject the new English progress document. No merge or deployment is authorized by this PR.

Validated on 2026-10-07 against main `929208257926eb4ad6c56f7b2c51e24c2ada65c8`: `npm run lint` and `npm run build` passed; 46 Story unit/progress tests passed (EP00, CH01–CH05, Chronicle, English); 6 P0/security tests passed with the Firestore emulator. English desktop/touch browser scenarios passed, including real media playback/pause and decoding all 24 local audio files. Existing large-bundle build warning remains. Physical iPhone Safari and production are pending.

Local browser harness:

```powershell
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8085'
$env:FIREBASE_PROJECT_ID='demo-ubt-p0'
$env:FIRESTORE_DATABASE_ID='(default)'
$env:PLAYWRIGHT_MODULE='<absolute path to playwright/index.mjs>'
node --import tsx tests/english-ep00-browser.test.ts
```

Use a local Firestore emulator with an English Java locale (`-Duser.language=en -Duser.country=US`) if the installed emulator lacks localized validation message bundles. This changes only the test runtime.
