# «Пәндер» content guide

The section lives in `src/features/subjects` and reads data from `src/data/subjects/<subjectId>/`.
Each subject owns its folder, so several people (or agents) can fill different subjects at once
without touching shared files. Physics → Кинематика is the worked example.

## Files of one subject

| File | What goes there |
|---|---|
| `index.ts` | `content`: textbooks, and `topics` keyed by the official topic id |
| `questions/*.ts` | `export const questions: SubjectQuestion[]`, any number of files, loaded lazily |

Topic ids, section names and question formats come from
`src/curriculum/specifications/2026/<subjectId>.json` (the official ҰТО specification).
Never add a topic that is not in the specification.

## Sources: nothing invented

- Topics: the 2026 specification (above).
- What a lesson teaches: the books in the official «оқулықтар тізбесі» for the subject
  (links: `textbookListUrl` in each `index.ts`, and the shared notes `subjects-sources.md`).
  Put the book or URL you followed into `topic.sources`.
- Questions: original items written to the specification. Do not copy items from the
  official sample tests (үлгілік тест нұсқалары); use them only to match format and level.
- Facts you are not sure about are left out.

## Blocks (micro-lessons)

- Split each official topic into blocks that take about one minute: 4–8 steps each.
- Start with a `card` (1–3 short sentences + a `visual`), alternate cards with exercises,
  end with an exercise. Every block needs at least one exercise.
- Exercise kinds: `choice`, `truefalse`, `match` (2–5 pairs), `order` (3–6 items, listed in the
  right order), `fill` (sentence with `___`, exactly one right word).
- Visuals: `anim` presets (motion, fall, circle, wave, pendulum, orbit, atom, molecule, cell, dna,
  globe, layers, timeline, scales, graph, book, chat, code), `formula`, `icons`, `table`.
- Language: Kazakh, except Орыс тілі / Орыс әдебиеті (Russian) and Ағылшын тілі (English items,
  Kazakh explanations are fine).

## Videos

Only free YouTube lessons that exist and allow embedding. Check every id before adding:
`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json`
must return 200 with the title and channel you record. Prefer Kazakh, then Russian.
Record `checkedOn` (YYYY-MM-DD). Do not upload video files into the repo (the AI Studio
publish limit is 250 MB).

## Questions

- One topic id per question; 4–5 options; `answer` is the index of the right option
  (an array only for multiple-answer items).
- Every question needs an explanation.
- Ids are globally unique: `<subject>_<short>_<0001>`.
- For calculation subjects, prefer generators: compute the key in code (see
  `physics/questions/kinematics.ts`), so every item is right by construction.
- No two questions may have the same text and options.

## Check before every commit

```
npm run check:subjects            # all subjects
npm run check:subjects physics    # one subject
npm run build && npm run check:imports
npx tsc --noEmit -p .             # baseline 757 errors, add none
```
After `npm run build` run
`git restore server/contentFactory/.batchCatalog.cache.json server/contentFactory/batchCatalog.generated.ts src/features/historySources/batchBCResourcePin.json`.
