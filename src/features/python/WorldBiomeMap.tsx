import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Crown, Lock, Sparkles } from 'lucide-react';
import type { BiomeIconProps } from './biomeArt';
import { BiomeArtwork } from './biomeArt';
import type { PythonLang, PythonLesson, PythonWorld } from './types';

interface Props {
  worlds: PythonWorld[];
  lessons: PythonLesson[];
  completedLessons: string[];
  pro: boolean;
  language: PythonLang;
  onSelectLesson: (lesson: PythonLesson) => void;
}

export const WorldBiomeMap: React.FC<Props> = ({
  worlds,
  lessons,
  completedLessons,
  pro,
  language,
  onSelectLesson,
}) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [selectedWorldId, setSelectedWorldId] = useState<string>('all');

  const visibleWorlds = selectedWorldId === 'all' ? worlds : worlds.filter((w) => w.id === selectedWorldId);

  return (
    <div className="py-map-wrap">
      {/* World filter selector */}
      <div className="py-world-filters" role="tablist" aria-label={tr('Әлемдер сүзгісі', 'Выбор мира')}>
        <button
          type="button"
          className="py-filter-chip"
          data-active={selectedWorldId === 'all'}
          onClick={() => setSelectedWorldId('all')}
        >
          <span>🗺 {tr('Барлық 8 әлем (20 сабақ)', 'Все 8 миров (20 уроков)')}</span>
        </button>
        {worlds.map((w) => {
          const wLessons = lessons.filter((l) => l.worldId === w.id);
          const done = wLessons.filter((l) => completedLessons.includes(l.id)).length;
          return (
            <button
              key={w.id}
              type="button"
              className="py-filter-chip"
              data-active={selectedWorldId === w.id}
              style={{ '--chip-accent': w.accent } as React.CSSProperties}
              onClick={() => setSelectedWorldId(w.id)}
            >
              <span className="py-filter-dot" style={{ background: w.accent }} />
              <span>
                {w.number}. {w.title[language].replace(/^\d+-әлем · |^Мир \d+ · /, '')}
              </span>
              <small>
                {done}/{wLessons.length}
              </small>
            </button>
          );
        })}
      </div>

      {/* Illustrated Worlds */}
      <div className="py-biomes-list">
        {visibleWorlds.map((world) => {
          const wLessons = lessons.filter((l) => l.worldId === world.id);
          const doneCount = wLessons.filter((l) => completedLessons.includes(l.id)).length;

          return (
            <section
              key={world.id}
              className="py-biome-card"
              style={
                {
                  '--world-accent': world.accent,
                  '--world-bg': world.inkBg,
                } as React.CSSProperties
              }
            >
              {/* Biome Scenery Banner */}
              <div className="py-biome-banner">
                <div className="py-biome-art" aria-hidden="true">
                  <BiomeArtwork biome={world.biome as BiomeIconProps['biome']} accent={world.accent} />
                </div>
                <div className="py-biome-head-content">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="py-world-pill" style={{ background: world.accent, color: '#111111' }}>
                      {world.badgeLabel[language]}
                    </span>
                    <span className="py-world-count">
                      {doneCount} / {wLessons.length} {tr('аяқталды', 'пройдено')}
                    </span>
                  </div>
                  <h2 className="py-biome-title">{world.title[language]}</h2>
                  <p className="py-biome-sub">{world.subtitle[language]}</p>
                  <p className="py-biome-lore">{world.lore[language]}</p>
                </div>
              </div>

              {/* Winding Stepping-Stone Trail of Lesson Nodes */}
              <div className="py-trail">
                {wLessons.map((lesson, idx) => {
                  const done = completedLessons.includes(lesson.id);
                  const locked = !lesson.free && !pro;
                  const zigOffset = idx % 2 === 0 ? 'py-node-wrap--left' : 'py-node-wrap--right';

                  return (
                    <div key={lesson.id} className={`py-node-wrap ${zigOffset}`}>
                      <button
                        type="button"
                        className="py-lesson-sticker"
                        data-done={done || undefined}
                        data-locked={locked || undefined}
                        data-boss={lesson.isBoss || undefined}
                        onClick={() => onSelectLesson(lesson)}
                      >
                        <div className="py-sticker-num" style={{ background: done ? '#5ee38f' : locked ? '#2d2d2d' : world.accent, color: locked ? '#cbd5e1' : '#111111' }}>
                          {lesson.isBoss ? '👑' : String(lesson.number).padStart(2, '0')}
                        </div>

                        <div className="py-sticker-body">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {lesson.free ? (
                              <span className="py-tag py-tag--free">{tr('ТЕГІН', 'БЕСПЛАТНО')}</span>
                            ) : locked ? (
                              <span className="py-tag py-tag--lock">
                                <Lock size={10} /> PRO
                              </span>
                            ) : (
                              <span className="py-tag py-tag--pro">
                                <Crown size={10} /> PRO
                              </span>
                            )}
                            {done && (
                              <span className="py-tag py-tag--done">
                                <CheckCircle2 size={10} /> {tr('Өтілді', 'Пройден')}
                              </span>
                            )}
                            <span className="py-tag py-tag--xp">
                              <Sparkles size={10} /> +{lesson.xp} XP
                            </span>
                            {lesson.desktopExport && (
                              <span className="py-tag py-tag--pc">💻 .py ПК</span>
                            )}
                          </div>

                          <strong className="py-sticker-title">{lesson.title[language]}</strong>
                          <p className="py-sticker-desc">{lesson.subtitle[language]}</p>

                          <div className="py-sticker-foot">
                            <span>⏱ {lesson.durationMin} {tr('мин', 'мин')} · 2 {tr('тапсырма', 'задачи')}</span>
                            <span className="py-sticker-cta">
                              {locked ? tr('Pro-мен ашу', 'Открыть с Pro') : tr('Оқу + Код жазу', 'Изучить урок')}
                              <ArrowRight size={13} />
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
