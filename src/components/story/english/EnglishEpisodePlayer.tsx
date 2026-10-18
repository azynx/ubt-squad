import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { UserStoryProgress } from '../../../types/story';
import { ENGLISH_EP00 } from '../../../data/story/english/episode00';
import { ENGLISH_COURSE, ENGLISH_EPISODE_ID, ENGLISH_ID } from '../../../data/story/english/courseDefinition';
import { englishEvidence, englishStepIndex, englishSubtitle, englishWords, type EnglishJournal } from '../../../utils/englishStory';
import { configureEnglishAudio, englishFoley, englishUnderstanding, englishVoice, isStoryAudioMuted, setStoryAudioMuted, stopEnglishAudio, unlockEnglishAudio } from '../../../utils/englishAudio';
import { completeChapter, saveSceneProgress } from '../../../services/storyProgressService';
import './englishStory.css';
const artRoot = '/story/english/ep00/art/';
interface Props { initialState?: UserStoryProgress['chapterStates'][string]; onExit: () => void; }
export function EnglishEpisodePlayer({ initialState, onExit }: Props) {
  const [journal, setJournal] = useState<EnglishJournal>(() => initialState?.status === 'completed' ? {} : initialState?.sceneStates || {});
  const journalRef = useRef(journal);
  const [index, setIndex] = useState(() => initialState?.status === 'completed' ? 0 : Math.max(0, ENGLISH_EP00.findIndex(scene => scene.id === initialState?.lastSceneId)));
  const [paused, setPaused] = useState(false), [hidden, setHidden] = useState(document.hidden), [muted, setMuted] = useState(isStoryAudioMuted);
  const [response, setResponse] = useState(''), [error, setError] = useState(''), [finishing, setFinishing] = useState(false), [complete, setComplete] = useState(false);
  const [soundBlocked, setSoundBlocked] = useState(false), [showWords, setShowWords] = useState(false), [imageFailed, setImageFailed] = useState(false);
  const [presentedStep, setPresentedStep] = useState(() => englishStepIndex(ENGLISH_EP00[index].id, journal));
  const scene = ENGLISH_EP00[index], step = scene.steps[presentedStep];
  const words = englishWords(journal), answered = !!journal[scene.id]?.order?.includes(step.id);
  const content = useRef<HTMLDivElement>(null);
  const focusTarget = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const app = document.getElementById('root'); const wasInert = app?.inert;
    if (app) app.inert = true;
    return () => { document.body.style.overflow = overflow; if (app) app.inert = wasInert || false; previous?.focus(); };
  }, []);
  const blocked = paused || hidden || finishing || complete;
  const mood = scene.id === 'en00_home' && step.id === 'home' ? 'clue' : scene.mood;
  useEffect(() => { const visibility = () => setHidden(document.hidden); document.addEventListener('visibilitychange', visibility); return () => document.removeEventListener('visibilitychange', visibility); }, []);
  useEffect(() => { configureEnglishAudio(mood, paused || hidden || complete, muted); }, [mood, paused, hidden, muted, complete]);
  useEffect(() => () => stopEnglishAudio(), []);
  useEffect(() => { setImageFailed(false); content.current?.scrollTo({ top: 0 }); focusTarget.current?.focus(); }, [index]);
  useEffect(() => { if (step.voice && !blocked && !muted) englishVoice(step.voice, () => setSoundBlocked(true)); }, [step.id, scene.id, blocked, muted]);
  const gesture = () => { unlockEnglishAudio(); configureEnglishAudio(mood, paused || hidden, muted); };
  const persist = async (next: EnglishJournal, sceneId = scene.id) => {
    try { await saveSceneProgress(ENGLISH_ID, ENGLISH_EPISODE_ID, sceneId, { sceneStates: next }); setError(''); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Не удалось сохранить прогресс.'); }
  };
  const choose = (id: string) => {
    if (blocked || answered) return;
    const option = step.options.find(item => item.id === id); if (!option) return;
    gesture();
    if (scene.id === 'en00_crowd' && step.id === 'listen') englishFoley('crowd');
    if (scene.id === 'en00_help' && step.id === 'come') englishFoley('steps');
    if (scene.id === 'en00_help' && step.id === 'okay') englishFoley('car-door');
    if (scene.id === 'en00_water' && step.id === 'yes') englishFoley('sip');
    if (step.prop === 'food' || step.prop === 'home') englishFoley('paper');
    const order = [...(journalRef.current[scene.id]?.order || []), step.id];
    const next = { ...journalRef.current, [scene.id]: { ...journalRef.current[scene.id], order, answer: option.id, resolved: order.length === scene.steps.length } };
    journalRef.current = next; setJournal(next); setResponse(option.response);
    if (step.words?.length) englishUnderstanding();
    void persist(next);
  };
  // Keep each response on-screen until the player deliberately turns the page.
  const displayedStep = scene.steps[presentedStep] || step;
  const displayedAnswered = !!journal[scene.id]?.order?.includes(displayedStep.id);
  const next = () => {
    if (blocked || !displayedAnswered) return;
    gesture(); englishFoley('paper'); setResponse('');
    if (presentedStep < scene.steps.length - 1) setPresentedStep(presentedStep + 1);
    else if (index < ENGLISH_EP00.length - 1) { setIndex(index + 1); setPresentedStep(englishStepIndex(ENGLISH_EP00[index + 1].id, journalRef.current)); void persist(journalRef.current, ENGLISH_EP00[index + 1].id); }
  };
  const finish = async () => {
    if (finishing || !englishEvidence(journalRef.current)) return;
    setFinishing(true); setError(''); gesture();
    try {
      await saveSceneProgress(ENGLISH_ID, ENGLISH_EPISODE_ID, scene.id, { sceneStates: journalRef.current });
      await completeChapter({ courseId: ENGLISH_ID, seasonId: ENGLISH_COURSE.seasons[0].id, chapterId: ENGLISH_EPISODE_ID, score: 100, xpEarned: 0 });
      setComplete(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Не удалось подтвердить завершение. Попробуй ещё раз.'); }
    finally { setFinishing(false); }
  };
  const currentResponse = response || (displayedAnswered ? 'Этот момент уже сохранён. Можно продолжить.' : '');
  return createPortal(<div className="english-story" role="dialog" aria-modal="true" aria-label="SQUAD ENGLISH · EPISODE 00 — NO WORDS" onKeyDown={event => {
      if (event.key === 'Escape') setPaused(true);
      if (event.key === 'Tab') {
        const scope = paused ? event.currentTarget.querySelector('.en-pause') : event.currentTarget;
        const buttons = Array.from(scope?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') || []).filter(button => button.getClientRects().length);
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === focusTarget.current)) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }}>
    <header className="en-header"><button onClick={() => { stopEnglishAudio(); onExit(); }} aria-label="Вернуться к эпизоду">←</button><div><small>SQUAD ENGLISH</small><span>NO WORDS</span></div><span className="en-page-number">{String(index + 1).padStart(2, '0')} / 10</span><button onClick={() => setPaused(!paused)} aria-label={paused ? 'Продолжить историю' : 'Пауза'}>{paused ? '▶' : 'Ⅱ'}</button><button onClick={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }} aria-label={muted ? 'Включить звук' : 'Выключить звук'}>{muted ? 'Звук выкл.' : 'Звук вкл.'}</button></header>
    <div className="en-scroll" ref={content}>
      {complete ? <section className="en-ending"><img src={artRoot + 'room-1280.webp'} alt="Тёплая безопасная комната"/><div><small>Первый мост построен</small><h1>EPISODE 00<br/>COMPLETE</h1><p>Одиннадцать слов. И целый мир стал немного понятнее.</p><div className="en-word-list">{words.map(word => <span key={word}>{word}</span>)}</div><p className="en-cliffhanger">Кто знал, где твой HOME?</p><button className="en-primary" onClick={onExit}>Вернуться к эпизоду</button><small>История продолжится.</small></div></section> : <>
        <div className={`en-stage en-mood-${scene.mood}`} key={scene.id}>
          <picture><source media="(max-width: 600px)" srcSet={artRoot + scene.background + '-768.webp'}/><img className="en-background" src={artRoot + scene.background + '-1280.webp'} alt={scene.caption} onError={() => setImageFailed(true)}/></picture>
          {imageFailed && <p className="en-art-error">Иллюстрация не загрузилась. <button onClick={() => { setImageFailed(false); setIndex(index); const image = content.current?.querySelector<HTMLImageElement>('.en-background'); if (image) image.src = artRoot + scene.background + '-1280.webp?retry=' + Date.now(); }}>Повторить</button></p>}
          <div className="en-vignette"/>
          <div className="en-scene-caption"><small>{scene.caption}</small><h1 tabIndex={-1} ref={focusTarget}>{scene.title}</h1></div>
          <div className="en-characters">{scene.characters.map(character => <img key={character} className={`en-character ${character.startsWith('ali') ? 'en-ali' : ''}`} src={artRoot + character + '.webp'} alt={character.startsWith('ali') ? 'Ali: ' + ({ confused: 'растерян', scared: 'испуган', crying: 'плачет', surprised: 'удивлён', relieved: 'чувствует облегчение' } as Record<string,string>)[character.slice(4)] : character.startsWith('sarah') ? 'Sarah, рядом и внимательна' : 'Сотрудник службы помощи'}/>)}</div>
        </div>
        <section className="en-dialogue" aria-label="Сцена и действия" key={scene.id + presentedStep}>
          <p className="en-narration">{displayedStep.narration}</p>
          {displayedStep.line && <div className="en-speech"><small>{displayedStep.speaker || 'Незнакомая речь'}</small><p lang="en" aria-label={englishSubtitle(displayedStep.line, words).map(token => token.clear ? token.text : '…').join('')}>{englishSubtitle(displayedStep.line, words).map((token, i) => <span key={i} className={token.clear ? 'en-understood' : 'en-obscured'} aria-hidden="true">{token.clear ? token.text : '━'.repeat(Math.min(5, Math.max(1, Math.ceil(token.text.length / 2))))}</span>)}</p>{displayedStep.voice && <button disabled={blocked || muted} className="en-listen" onClick={() => { gesture(); englishVoice(displayedStep.voice!, () => setSoundBlocked(true)); }}>Послушать ещё раз</button>}</div>}
          {displayedStep.prop && <div className={'en-prop en-prop-' + displayedStep.prop}>{displayedStep.prop === 'home' ? <button disabled={blocked || displayedAnswered} onClick={() => choose(displayedStep.options[0].id)} aria-label="Развернуть записку HOME"><span>⌂</span><b>{words.includes('home') ? 'HOME' : 'H ━ M ━'}</b></button> : <img src={artRoot + displayedStep.prop + '.webp'} alt={displayedStep.prop === 'water' ? 'Бутылка воды' : 'Небольшой перекус'}/>}</div>}
          {!displayedAnswered ? displayedStep.prop === 'home' ? null : <div className={'en-actions en-kind-' + displayedStep.kind}>{displayedStep.options.map(option => <button disabled={blocked} key={option.id} onClick={() => choose(option.id)}>{option.label}</button>)}</div> : <div className="en-reaction" role="status"><p>{currentResponse}</p>{displayedStep.words?.length && <div className="en-word-list" aria-label="Открытые слова">{displayedStep.words.map(word => <span key={word} lang="en">{word}</span>)}</div>}{index === 9 && presentedStep === scene.steps.length - 1 ? <button className="en-primary" disabled={blocked} onClick={() => void finish()}>{finishing ? 'Сохраняем…' : 'Завершить EPISODE 00'}</button> : <button className="en-primary" disabled={blocked} onClick={next}>Продолжить →</button>}</div>}
          {soundBlocked && <p role="status">Нажми «Послушать ещё раз», чтобы включить голос.</p>}
          {error && <div className="en-save-error" role="alert">{error}<button disabled={finishing} onClick={() => void (englishEvidence(journalRef.current) ? finish() : persist(journalRef.current))}>Повторить сохранение</button></div>}
        </section>
        <footer className="en-footer"><span>EPISODE 00</span><button onClick={() => setShowWords(!showWords)} aria-expanded={showWords}>Понятные слова · {words.length} / 11</button></footer>
        {showWords && <aside className="en-notebook" aria-label="Твои слова"><p>Слова, которые уже обрели смысл.</p><div className="en-word-list">{words.map(word => <span key={word}>{word}</span>)}</div>{!words.length && <p>Первое слово ещё впереди.</p>}</aside>}
      </>}
    </div>
    {paused && <div className="en-pause" role="dialog" aria-label="История на паузе"><h2>Можно не спешить.</h2><p>История подождёт.</p><button autoFocus className="en-primary" onClick={() => { gesture(); setPaused(false); }}>Продолжить историю</button><button onClick={onExit}>Вернуться к эпизоду</button></div>}
  </div>, document.body);
}
