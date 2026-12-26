# Study Room visual and sound resources

## Direction and scope

Reference 1: framed dark call, generous tiles, independent chat rail, compact bottom controls.
Reference 2: question-first composition, lettered answers, restrained illuminated selection and reveal.
Reference 3: readable mobile hierarchy, distinct game states and score treatment.
The implementation retains SQUAD amber and introduces slate surfaces with restrained violet, mint and coral game accents. No reference images or third-party artwork were copied into the app.

Desktop: device preview -> join -> two-column video grid -> optional right chat/people/activity panel. Starting an activity keeps participants in a filmstrip above the game. Pinning and Hot Seat/Teacher selection emphasize the relevant participant.
Mobile: prominent selected participant, compact secondary tiles, reachable sticky controls; sidebar becomes a bottom panel. Games use full-width answers. Portrait and landscape layouts, safe-area padding and reduced motion are supported.

## Resources

- Main room font: existing Plus Jakarta Sans, Google Fonts import already in index.html. No extra font families, dependency or download added. Cyrillic uses the system sans fallback where unavailable. Source: https://fonts.google.com/specimen/Plus+Jakarta+Sans
- Font license: SIL OFL 1.1, https://github.com/google/fonts/blob/main/ofl/plusjakartasans/OFL.txt
- Icons: existing lucide-react, consistent 1.8 stroke in the room. ISC; Feather-derived icons MIT. Existing package license retained. https://lucide.dev/license
- Palette roles informed by https://www.radix-ui.com/colors ; values are custom SQUAD tokens, no Radix dependency or copied stylesheet.
- `--sr-bg`, `--sr-panel`, `--sr-raised`, `--sr-line`, `--sr-text`, `--sr-muted`, `--sr-accent`, `--sr-good`, `--sr-bad`, `--sr-radius`, `--sr-motion` live in studyRoom.css, scoped to the room.
- Normal transitions 220ms, participant entrance 250ms. Room CSS disables animations/transitions for reduced motion.
- No external audio, generated image, new remote asset or new production dependency.

## SQUAD sound

`src/utils/soundFx.ts` owns Web Audio synthesis and settings. `mediaUtils.ts` re-exports compatibility methods, retaining SpeechRecognizer. All social call sites use `safePlaySound`.

Sounds: call join, participant join, countdown tick/final tick/go, quiz correct/wrong, buzzer win, battle start, focus start/complete, notification. Existing chime/success/wrong/bip/fanfare aliases continue working. Sounds are short original sine/triangle envelopes; no samples or attribution needed.

AudioContext is unlocked only by a user gesture. Construction, resume rejection and playback errors never interrupt product logic. Remote WebRTC audio is separate; muting effects does not mute calls. Missing sound methods and rejected optional promises are guarded. ON/OFF and 0–100% volume persist only in localStorage under `squad.sound.v1`; no Firestore writes. Muting stops pending voices. A short throttle prevents overlapping burst notifications.

## Functionality

Existing room membership, presence, messages, game data, Firestore mutations and WebRTC signaling implementation remain in use. The UI now preserves remote audio when a camera is off, cleans up preview streams, shows connection/permission errors, prevents duplicate joins and synchronizes the screen-share indicator with browser stop events. A failed answer save displays an error and enables retry; pending submission prevents double clicks. Mode selection, existing scoring/XP and question logic are retained.

Focus Sprint presents the existing synchronized room timer; it does not create a second timer service. Battle is included in the room mode type alongside the new timer presentation mode.

## Validation

- `npm run lint` (TypeScript), `npm run build`.
- `node --import tsx --test tests/sound-fx.test.ts`: no-browser, missing method, throwing method, settings bounds, AudioContext constructor error and autoplay rejection.
- `node tests/study-room-browser.mjs`: requires Playwright (or PLAYWRIGHT_MODULE pointing to its module), optional STORY_BROWSER_PATH. Uses actual room/game components, an in-memory Firestore/signaling fixture and browser fake media devices; never production data.
- Browser coverage: 1440x1000, 390x844, 844x390; preview/join/leave, stopped media on leave, mic/camera tracks, hand raise, screen-share stop event, chat, participant pin, five game modes, reveal and answer distribution, failed answer retry, focus, results, sound settings, no page errors or horizontal overflow.
- Real two-user cross-network WebRTC, actual screen capture permission dialog, production Firestore rules and physical mobile Safari are NOT validated by the fixture. STUN-only connectivity constraints of the existing transport remain. Active participant emphasis is based on pin/turn, not microphone loudness detection.

Bundle measurement against the existing CH02 build: approximately +8.0 kB JS / +3.7 kB gzip and +13.7 kB CSS / +3.3 kB gzip (minor final adjustments may vary). No production dependencies added. Existing Vite large-chunk warning remains.

## Changed files

- src/components/social/StudyRoomView.tsx
- src/components/social/StudyRoomChrome.tsx (new)
- src/components/social/studyRoom.css (new)
- src/components/social/StudyRoomGameSuite.tsx
- src/components/social/StudyRoomQuizEngine.tsx
- src/components/social/StudyRoomActivities.tsx
- src/types.ts (room modes)
- src/utils/soundFx.ts (new)
- src/utils/mediaUtils.ts (sound compatibility export)
- Safe sound invocation only: DebateView.tsx, FriendQuestionsView.tsx, HotSeatView.tsx, SixtySecondFeynmanView.tsx, SquadMissionsView.tsx, WhoKnowsView.tsx, YouAreTeacherView.tsx under src/components/social/.
- tests/sound-fx.test.ts, tests/study-room-browser.mjs (new)
- docs/design/study-room-resources.md (this file)

Story chapters, shared Story save, Firebase rules, API auth and deployment files are unchanged. Work is on codex/study-room-experience (Draft PR #46). See study-room-merge-validation.md for the latest main integration and current validation limitations.
