import React from 'react';
import type { StorySeason, StoryChapter, UserStoryProgress } from '../../../types/story';
import { ChronicleLandscape } from './ChroniclePrimitives';
import './chronicle.css';
export function ChronicleSeasonMap({ season, progress, onSelectChapter, onBackToCourses }: { season: StorySeason; progress: UserStoryProgress; onSelectChapter: (chapter: StoryChapter) => void; onBackToCourses: () => void }) {
  const count = progress.completedChapterIds.length;
  return <main className="chronicle chronicle-home">
    <div><button onClick={onBackToCourses}>← Курстар</button><p className="chronicle-label">SQUAD STORY · ҚАЗАҚСТАН ТАРИХЫ · ТЕГІН</p><h1>ҰЛЫ ДАЛА<br/>ХРОНИКАСЫ</h1><p>Тарихты өзгертпе. Байланысын қалпына келтір.</p></div>
    <ChronicleLandscape/>
    <div><span className="chronicle-label">{season.title} · Пилот · 6 миссия</span><p>Хроника сақшысы, мұрағат үзінділерін зертте. Билеушілерді оқиғалармен, уақытты мекенмен байланыстыр.</p><div className="chronicle-meter" aria-label={`Аяқталған тараулар: ${count}/2`}><span style={{width: `${count / 2 * 100}%`}}/></div></div>
    <div className="chronicle-arcs">{season.chapters.map((chapter, i) => {
      const complete = progress.completedChapterIds.includes(chapter.id);
      const unlocked = i === 0 || progress.completedChapterIds.includes(season.chapters[i - 1].id);
      const started = !!progress.chapterStates[chapter.id]?.sceneStates;
      const resolved = progress.chapterStates[chapter.id]?.sceneStates || {};
      return <article className="chronicle-arc" key={chapter.id}><span className="chronicle-label">{chapter.code} · {chapter.estimatedMinutes} минут</span><h2>{chapter.title}</h2><ul>{chapter.missions?.map(m => <li key={m.id}>{complete || m.sceneIds.every(id => resolved[id]?.resolved) ? '✓ ' : ''}{m.title}</li>)}</ul><button disabled={!unlocked} onClick={() => onSelectChapter(chapter)}>{complete ? 'Қайта зерттеу' : !unlocked ? 'Алдыңғы тарауды аяқта' : started ? 'Жалғастыру' : 'Хрониканы бастау'}</button></article>;
    })}</div>
    <p className="chronicle-fact-note">ЗЕРДЕ — ойдан шығарылған мұрағат көмекшісі. Тарихи мәліметтер жоба сұрақтар банкіндегі жарияланған оқу деректеріне сүйенеді. Көріністер — көркем сызба, портрет не түпнұсқа дерек емес.</p>
    {count === 2 && <p role="status">Пилот аяқталды. Қалған дәуірлер әзірге ашылмаған.</p>}
  </main>;
}
