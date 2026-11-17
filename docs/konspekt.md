# Конспект: how to add a subject's notes

Every subject in «Пәндер» has three study modes: **Конспект + Duolingo** (recommended), **Конспект** and **Duolingo стилі**. The app already shows the notes; this file explains how to add them.

Until a topic has its own notes, the app shows the theory cards from that topic's lessons. Topics with neither show «Конспект дайындалуда».

## Where the files go

```
src/data/subjects/<subject>/konspekt/<any-name>.ts
```

`<subject>` is the folder that already exists: `history`, `math`, `physics`, `chemistry`, `biology`, `geography`, `world_history`, `law`, `cs`, `english`, `kazakh_lang`, `kazakh_literature`, `russian_lang`, `russian_literature`, `math_literacy`, `reading_literacy`.

You can use one file per section (`section01.ts`, `section02.ts` …) or one per topic. The app loads every file in the folder.

## File format

```ts
import type { KonspektTopic } from '../../types';

export const konspekt: KonspektTopic[] = [
  {
    topicId: 'history@2026/topic/01',            // exact id from src/curriculum/specifications/2026/history.json
    examTips: ['…'],                              // optional: what ҰБТ asks most often on this topic
    sections: [
      {
        heading: '…',                             // short heading
        text: 'Paragraph one.\n\nParagraph two.\n\n- bullet\n- bullet',
        remember: ['…'],                          // optional «Есте сақта» facts
        terms: [['Термин', 'анықтамасы']],        // optional
        dates: [['1465', 'Қазақ хандығының құрылуы']], // optional, in time order
        formulas: ['v = s / t'],                  // optional, plain Unicode
        example: { problem: '…', solution: '…' }, // optional worked example
        // visual: { kind: 'timeline', events: [...] } — optional, same visuals as the lessons (src/data/subjects/types.ts)
      },
    ],
    sources: ['Қазақстан тарихы, 6-сынып, Атамұра, 2018, 12–19-бб.'],
  },
];
```

Rules:
- `topicId` must exist in the subject's specification file, or the notes never appear.
- Facts come only from the official textbooks named in `sources`, with the pages. Nothing invented.
- Plain text only: no HTML, no Markdown headings. Paragraphs are separated by an empty line (`\n\n`), and bullets start with `- `.
- Write in Kazakh. The Russian interface translates the notes automatically.

## Brief for Google AI Studio (copy and fill in)

> Сен UBT SQUAD платформасына ҰБТ-ға арналған конспект жазасың.
> Пән: **<пән>**. Тақырыптар: `src/curriculum/specifications/2026/<subject>.json` файлындағы **<бөлім нөмірі>-бөлімнің** барлық тақырыптары.
> Дереккөз: мен жіберген оқулық(тар) — **<оқулық, сынып, баспа, жыл>**.
>
> Әр тақырыпқа `src/data/subjects/<subject>/konspekt/section<NN>.ts` файлына `docs/konspekt.md`-дағы `KonspektTopic` форматында жаз:
> - ҰБТ-ға керектің бәрі: негізгі ұғымдар, анықтамалар, даталар, тұлғалар, формулалар, себеп-салдар;
> - 3–6 бөлім (`sections`), әрқайсысында түсінікті мәтін және «Есте сақта» тізімі;
> - тарихта — `dates` және `terms`, математика мен физикада — `formulas` және шешілген `example`;
> - `examTips` — тақырып бойынша ҰБТ-да жиі сұралатын 2–4 нәрсе;
> - `sources` — оқулық атауы мен беттері.
> Тек оқулықтағы фактілер, ойдан ештеңе қоспа. `topicId` спецификациядағыдай болсын.
> Соңында `npx tsc --noEmit` қатесіз өтуі керек.

## Check

Open the subject → «Конспект» mode. Each topic with notes shows «Конспект дайын» and opens the full text with «Есте сақта», terms, dates and formulas.
