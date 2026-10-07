import { MomentumChapter } from './MomentumChapter';
import { momentumSolved } from '../../utils/momentum';
import { ForceCollision } from './ForceCollision';
import { forceSolved } from '../../utils/forceCollision';
import { EpisodeZero } from './EpisodeZero';
import { LostDrone } from './LostDrone';
import { RunawayTrain } from './RunawayTrain';
import { TheChase } from './TheChase';
import { chaseSolved } from '../../utils/theChase';
import { EnergyCore } from './EnergyCore';
import { energySolved } from '../../utils/energyCore';
import { FallingBridge } from './FallingBridge';
import { bridgeSolved } from '../../utils/fallingBridge';
import { ChronicleInteractionView, ChronicleLandscape } from './chronicle/ChroniclePrimitives';
import { evaluateChronicle } from '../../utils/chronicle';
import './chronicle/chronicle.css';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { StoryChapter, StoryChoiceMemory, StorySceneState, UserStoryProgress } from '../../types/story';
import { StoryStage } from './StoryStage';
import { GoldenTrainMission } from './GoldenTrainMission';
import { StoryDialogueBox } from './StoryDialogueBox';
import { StoryMicroLessonView } from './StoryMicroLessonView';
import { StoryQuestionView } from './StoryQuestionView';
import { completeChapter, hasPendingStoryCompletion, markStoryCompletionPending, recordStoryQuestionAttempt, saveSceneProgress } from '../../services/storyProgressService';
import { evaluateStoryProof, formatStoryNumber, storyMetric } from '../../utils/storyPhysics';
import { getStoryVolumes, isStoryAudioMuted, playChoiceClick, playStoryEvent, setStoryAudioMuted, setStoryVolume, startStoryAmbient, stopStoryAmbient, unlockStoryAudio } from '../../utils/storyAudio';
import { useApp } from '../../context/AppContext';
import './story.css';

interface Props {
  courseId: string; seasonId: string; chapter: StoryChapter; nextChapter?: StoryChapter;
  historyStates?: UserStoryProgress['chapterStates'];
  initialSceneId?: string; initialState?: UserStoryProgress['chapterStates'][string];
  initialMemory?: StoryChoiceMemory; onExitToMap: () => void;
  onStartNextChapter?: (chapter: StoryChapter) => void;
}
const names: Record<string, string> = { v: 'v', v0: 'v₀', v2: 'v₂', t: 't', t2: 't₂', s: 's₁', s2: 's₂', a: 'a', m: 'm₁', m2: 'm₂', f: 'F', opposing: 'Fсол', h: 'h', r: 'r', k: 'k', x: 'x', mu: 'μ', length: 'ℓ₁', length2: 'ℓ₂', rho: 'ρ', volume: 'V', area: 'A₁', area2: 'A₂', angle: 'α', input: 'Aтолық', useful: 'Aпайдалы', frame: 'Санақ' };
const saveFailureMessage = (stage: string, error: unknown) => import.meta.env.DEV
  ? '[story:' + ((error as any)?.stage || stage) + '] ' + ((error as any)?.code || '') + ' ' + (error instanceof Error ? error.message : String(error))
  : 'Прогресті сақтау мүмкін болмады.';
export function StoryChapterPlayer({ courseId, seasonId, chapter, nextChapter, initialSceneId, initialState, initialMemory = {}, historyStates = {}, onExitToMap, onStartNextChapter }: Props) {
  const { addXpNotification, currentUser } = useApp();
  const isEpisodeZero = courseId === 'physics_project_zero' && chapter.id === 'ch_00_prologue' && !!chapter.scenes[0]?.episodeZero;
  const isChronicle = courseId === 'history_chronicle';
  const playerRef = useRef<HTMLDivElement>(null);
  const replay = initialState?.status === 'completed' && !hasPendingStoryCompletion(courseId, chapter.id);
  const initialIndex = replay ? 0 : Math.max(0, chapter.scenes.findIndex(s => s.id === initialSceneId));
  const [index, setIndex] = useState(initialIndex);
  const [journal, setJournal] = useState<Record<string, StorySceneState>>(() => replay ? {} : initialState?.sceneStates || {});
  const journalRef = useRef(journal);
  const [memory, setMemory] = useState<StoryChoiceMemory>({ ...initialMemory, ...initialState?.choiceMemory });
  const memoryRef = useRef(memory);
  const [feedback, setFeedback] = useState<'wrong' | 'correct' | null>(null);
  const [choiceReaction, setChoiceReaction] = useState<{ text: string; next?: string } | null>(null);
  const [hint, setHint] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(isStoryAudioMuted);
  const [audioPanel, setAudioPanel] = useState(false);
  const [volumes, setVolumes] = useState(getStoryVolumes);
  const [saveError, setSaveError] = useState('');
  const [finishing, setFinishing] = useState(false);
  const [completion, setCompletion] = useState<{ xp: number } | null>(null);
  const [lastEvent, setLastEvent] = useState('none');
  const [saveStatus, setSaveStatus] = useState('idle');
  const lastLocalSave = useRef('');
  const navigationBusy = useRef(false);
  const started = useRef(performance.now());
  const scene = chapter.scenes[index];
  const state = journal[scene.id] || {};
  const values = { ...scene.simulation?.values, ...state.values };
  // An energy transfer slider changes both forms together in the ideal closed model.
  if (values.conserve) values.v = Math.sqrt(Math.max(0, 20 * ((values.initialHeight || 10) - (values.h || 0))));
  const proofScenes = chapter.scenes.filter(s => s.proof || s.question || s.chronicle || (s.episodeZero && s.episodeZero !== 'zero') || (s.lostDrone && !['signal', 'recording', 'complete'].includes(s.lostDrone)) || s.runawayTrain || s.theChase || s.forceCollision || s.fallingBridge || s.energyCore || s.momentum);
  const proofs = proofScenes.length;
  const solved = proofScenes.filter(s => journal[s.id]?.resolved).length;
  const mistakes = proofScenes.reduce((sum, s) => sum + (journal[s.id]?.mistakes || 0), 0);
  const repaired = proofScenes.filter(s => journal[s.id]?.resolved && (journal[s.id]?.mistakes || 0) > 0).length;
  const mission = chapter.missions?.find(m => m.id === scene.missionId);
  const choiceOptions = scene.proof?.kind === 'select' ? scene.proof.options : [];
  const choiceOffset = choiceOptions.length ? scene.id.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0) % choiceOptions.length : 0;
  const orderedOptions = [...choiceOptions.slice(choiceOffset), ...choiceOptions.slice(0, choiceOffset)];
  const isResult = ['chapter_result', 'checkpoint'].includes(scene.type);
  const save = async (sceneId = scene.id) => {
    const latestCheckpoint = [...chapter.scenes].reverse().find(s => s.isCheckpoint && journalRef.current[s.id]?.resolved)?.id;
    const signature = JSON.stringify([sceneId, journalRef.current, memoryRef.current, latestCheckpoint]);
    if (lastLocalSave.current === signature) return true;
    try {
      setSaveStatus('saving');
      await saveSceneProgress(courseId, chapter.id, sceneId, { sceneStates: journalRef.current, choiceMemory: memoryRef.current, ...(latestCheckpoint ? { lastCheckpointId: latestCheckpoint } : {}) });
      lastLocalSave.current = signature;
      setSaveStatus('saved');
      setSaveError('');
      return true;
    } catch (error) {
      setSaveStatus('failed');
      console.error('[story:bookmark]', chapter.id, sceneId, error);
      setSaveError(saveFailureMessage('bookmark', error));
      return false;
    }
  };
  const update = (patch: StorySceneState) => {
    const updated = { ...journalRef.current, [scene.id]: { ...journalRef.current[scene.id], ...patch } };
    journalRef.current = updated; setJournal(updated);
  };
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; stopStoryAmbient(); };
  }, []);
  useEffect(() => {
    setFeedback(null); setHint(false); setChoiceReaction(null); started.current = performance.now();
    if (isChronicle) playerRef.current?.scrollTo({ top: 0 });
    if (!scene.theChase && !scene.forceCollision && !scene.fallingBridge && !scene.energyCore && !scene.momentum && !muted && !paused) startStoryAmbient(isChronicle ? 'steppe' : scene.world || scene.simulation?.world || 'academy');
    else stopStoryAmbient();
    return stopStoryAmbient;
  }, [scene.id, muted, paused]);
  useEffect(() => {
    if (completion) return;
    void save();
  }, [scene.id, journal, memory, completion]);
  const gesture = () => { unlockStoryAudio(); if (!scene.theChase && !scene.forceCollision && !scene.fallingBridge && !scene.energyCore && !scene.momentum && !muted && !paused) startStoryAmbient(isChronicle ? 'steppe' : scene.world || 'academy'); };
  const advance = async (target?: string) => {
    if (navigationBusy.current) return;
    navigationBusy.current = true;
    gesture(); if (!scene.energyCore && !scene.momentum) playChoiceClick();
    const next = target ? chapter.scenes.findIndex(s => s.id === target) : index + 1;
    if (next >= 0 && next < chapter.scenes.length) { const saved = await save(chapter.scenes[next].id); if (saved) setIndex(next); }
    navigationBusy.current = false;
  };
  const submitChronicle = () => {
    if (!scene.chronicle || state.resolved || feedback) return;
    gesture();
    const correct = evaluateChronicle(scene.chronicle, state);
    const attempts = (state.attempts || 0) + 1;
    update({ resolved: correct, attempts, mistakes: (state.mistakes || 0) + (correct ? 0 : 1) });
    setFeedback(correct ? 'correct' : 'wrong'); playStoryEvent(correct ? 'success' : 'warning');
    void recordStoryQuestionAttempt({ courseId, seasonId, subjectId: 'history', sectionId: 'hist_medieval', chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: (state.order || []).join(' > '), correctOptionId: scene.chronicle.answer.join(' > '), isCorrect: correct, attemptNumber: attempts, hintUsed: (state.hintLevel || 0) > 0, responseTimeMs: performance.now() - started.current });
  };
  const submit = () => {
    if (!scene.proof || state.resolved || feedback) return;
    gesture();
    const correct = evaluateStoryProof(scene.proof, values, state.answer || '', state.order || []);
    const attempts = (state.attempts || 0) + 1;
    update({ attempts, mistakes: (state.mistakes || 0) + (correct ? 0 : 1), resolved: correct, values });
    setFeedback(correct ? 'correct' : 'wrong');
    playStoryEvent(correct ? 'success' : 'warning');
    const correctAnswer = scene.proof.kind === 'numeric' ? formatStoryNumber(storyMetric(scene.proof.metric, values)) : scene.proof.kind === 'select' ? scene.proof.answer : scene.proof.kind === 'order' ? scene.proof.answer.join(' > ') : String(scene.proof.target);
    void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: scene.proof.kind === 'order' ? (state.order || []).join(' > ') : scene.proof.kind === 'calibrate' ? formatStoryNumber(storyMetric(scene.proof.metric, values)) : state.answer || '', correctOptionId: correctAnswer, isCorrect: correct, attemptNumber: attempts, hintUsed: hint, responseTimeMs: performance.now() - started.current });
  };
  const finish = async () => {
    if (finishing || completion) return;
    const missing = proofScenes.find(s => s.momentum ? !momentumSolved(s.momentum, journalRef.current[s.id] || {}, { ...historyStates, [chapter.id]: { ...historyStates[chapter.id], sceneStates: journalRef.current } }) : s.energyCore ? !energySolved(s.energyCore, journalRef.current[s.id] || {}) : s.fallingBridge ? !bridgeSolved(s.fallingBridge, journalRef.current[s.id] || {}) : s.forceCollision ? !forceSolved(s.forceCollision, journalRef.current[s.id] || {}) : s.theChase ? !chaseSolved(s.theChase, journalRef.current[s.id] || {}) : !journalRef.current[s.id]?.resolved);
    if (missing) { setIndex(chapter.scenes.indexOf(missing)); setSaveError('Алдымен қалған дәлелді тексер. Қате үшін өмір жоғалтпайсың.'); return; }
    setFinishing(true);
    try { markStoryCompletionPending(courseId, chapter.id); }
    catch (error) { console.error('[story:bookmark]', error); setSaveError(saveFailureMessage('bookmark', error)); setFinishing(false); return; }
    if (!await save()) { setFinishing(false); return; }
    try {
      const result = await completeChapter({ courseId, seasonId, chapterId: chapter.id, nextChapterId: nextChapter?.id, score: proofs ? Math.round((proofs - repaired) / proofs * 100) : 0, xpEarned: chapter.xpReward });
      setCompletion({ xp: result.xpAwarded }); if (!scene.energyCore && !scene.momentum) playStoryEvent('success');
      if (result.xpAwarded > 0) addXpNotification(result.xpAwarded, chapter.code + ': +' + result.xpAwarded + ' XP');
    } catch (error) { console.error('[story:completion-api]', chapter.id, error); setSaveError(saveFailureMessage('completion-api', error)); }
    finally { setFinishing(false); }
  };
  const exit = async () => { await save(); stopStoryAmbient(); onExitToMap(); };
  const showContinue = !scene.proof && !scene.question && !scene.choices?.length && !isResult;
  const resolved = !!state.resolved;
  if (scene.momentum) return createPortal(<div className="story-player" role="dialog" aria-modal="true" aria-label="PROJECT ZERO · CH07 MOMENTUM">
    <MomentumChapter key={scene.id} history={{ ...historyStates, [chapter.id]: { ...historyStates[chapter.id], sceneStates: journal } }} scene={scene} state={state} index={index} paused={paused} muted={muted} finishing={finishing} completion={completion} saveError={saveError}
      onPatch={update} onGesture={gesture} onContinue={() => void advance(scene.nextSceneId)} onFinish={() => void finish()}
      onRetrySave={() => void (hasPendingStoryCompletion(courseId, chapter.id) ? finish() : save())}
      onPause={() => setPaused(value => !value)} onAudio={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }}
      onExit={() => { if (completion) onExitToMap(); else void exit(); }}
      onAttempt={(answer, correct, expected) => { void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: answer, correctOptionId: expected, isCorrect: correct, attemptNumber: (state.attempts || 0) + 1, responseTimeMs: performance.now() - started.current }); }}/>
  </div>, document.body);
  if (scene.energyCore) return createPortal(<div className="story-player" role="dialog" aria-modal="true" aria-label="PROJECT ZERO · CH06 HEART OF NEXUS">
    <EnergyCore key={scene.id} scene={scene} state={state} index={index} paused={paused} muted={muted} finishing={finishing} completion={completion} saveError={saveError}
      onPatch={update} onGesture={gesture} onContinue={() => void advance(scene.nextSceneId)} onFinish={() => void finish()}
      onRetrySave={() => void (hasPendingStoryCompletion(courseId, chapter.id) ? finish() : save())}
      onPause={() => setPaused(value => !value)} onAudio={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }}
      onExit={() => { if (completion) onExitToMap(); else void exit(); }}
      onNext={completion && nextChapter?.isPlayable && onStartNextChapter ? () => onStartNextChapter(nextChapter) : undefined}
      onAttempt={(answer, correct, expected) => { void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: answer, correctOptionId: expected, isCorrect: correct, attemptNumber: (state.attempts || 0) + 1, responseTimeMs: performance.now() - started.current }); }}/>
  </div>, document.body);
  if (scene.fallingBridge) return createPortal(<div className="story-player" role="dialog" aria-modal="true" aria-label="PROJECT ZERO · CH05 FALLING BRIDGE">
    <FallingBridge key={scene.id} scene={scene} state={state} counterweight={journal.fb_counterweight} index={index} paused={paused} muted={muted} finishing={finishing} completion={completion} saveError={saveError}
      onPatch={patch => { update(patch); if (scene.fallingBridge === 'bus' && patch.resolved && !memoryRef.current.bridgeApproach) { const next = { ...memoryRef.current, bridgeApproach: 'rescue' }; memoryRef.current = next; setMemory(next); } }} onGesture={gesture} onContinue={() => void advance(scene.nextSceneId)} onFinish={() => void finish()}
      onRetrySave={() => void (hasPendingStoryCompletion(courseId, chapter.id) ? finish() : save())}
      onPause={() => setPaused(value => !value)} onAudio={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }}
      onExit={() => { if (completion) onExitToMap(); else void exit(); }}
      onNext={completion && nextChapter?.isPlayable && onStartNextChapter ? () => onStartNextChapter(nextChapter) : undefined}
      onAttempt={(answer, correct, expected) => { void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: answer, correctOptionId: expected, isCorrect: correct, attemptNumber: (state.attempts || 0) + 1, responseTimeMs: performance.now() - started.current }); }}/>
  </div>, document.body);
  if (scene.forceCollision) return createPortal(<div className="story-player" role="dialog" aria-modal="true" aria-label="PROJECT ZERO · CH04 FORCE COLLISION">
    <ForceCollision key={scene.id} scene={scene} state={state} index={index} paused={paused} muted={muted} finishing={finishing} completion={completion} saveError={saveError}
      onPatch={update} onGesture={gesture} onContinue={() => void advance(scene.nextSceneId)} onFinish={() => void finish()}
      onRetrySave={() => void (hasPendingStoryCompletion(courseId, chapter.id) ? finish() : save())}
      onPause={() => setPaused(value => !value)} onAudio={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }}
      onExit={() => { if (completion) onExitToMap(); else void exit(); }}
      onNext={completion && nextChapter?.isPlayable && onStartNextChapter ? () => { stopStoryAmbient(); onStartNextChapter(nextChapter); } : undefined}
      onAttempt={(answer, correct, expected) => { void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: answer, correctOptionId: expected, isCorrect: correct, attemptNumber: (state.attempts || 0) + 1, responseTimeMs: performance.now() - started.current }); }}/>
  </div>, document.body);
  if (scene.theChase) return createPortal(<div className="story-player" role="dialog" aria-modal="true" aria-label="PROJECT ZERO · CH03 THE CHASE">
    <TheChase key={scene.id} scene={scene} state={state} index={index} paused={paused} muted={muted} finishing={finishing} completion={completion} saveError={saveError}
      onPatch={update} onGesture={gesture} onContinue={() => void advance(scene.nextSceneId)} onFinish={() => void finish()}
      onRetrySave={() => void (hasPendingStoryCompletion(courseId, chapter.id) ? finish() : save())}
      onPause={() => setPaused(value => !value)} onAudio={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }}
      onExit={() => { if (completion) onExitToMap(); else void exit(); }}
      onNext={completion && nextChapter?.isPlayable && onStartNextChapter ? () => { stopStoryAmbient(); onStartNextChapter(nextChapter); } : undefined}
      onAttempt={(answer, correct, expected) => { void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: answer, correctOptionId: expected, isCorrect: correct, attemptNumber: (state.attempts || 0) + 1, responseTimeMs: performance.now() - started.current }); }}/>
  </div>, document.body);
  if (scene.runawayTrain) return createPortal(<div className="story-player" role="dialog" aria-modal="true" aria-label="PROJECT ZERO · CH02 RUNAWAY TRAIN">
    <RunawayTrain key={scene.id} scene={scene} state={state} index={index} paused={paused} muted={muted} finishing={finishing} completion={completion} saveError={saveError}
      onPatch={patch => {
        update(patch);
        if (patch.resolved && !state.resolved) { playStoryEvent('success'); void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: patch.answer || 'interaction-complete', correctOptionId: patch.answer || 'interaction-complete', isCorrect: true, attemptNumber: patch.attempts || 1, responseTimeMs: performance.now() - started.current }); }
      }} onGesture={gesture} onContinue={() => void advance(scene.nextSceneId)} onFinish={() => void finish()}
      onPause={() => setPaused(value => !value)} onAudio={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }}
      onExit={() => { if (completion) onExitToMap(); else void exit(); }}
      onNext={completion && nextChapter?.isPlayable && onStartNextChapter ? () => { stopStoryAmbient(); onStartNextChapter(nextChapter); } : undefined}/>
  </div>, document.body);
  if (scene.lostDrone) return createPortal(<div className="story-player" role="dialog" aria-modal="true" aria-label="PROJECT ZERO · CH01 LOST DRONE">
    <LostDrone key={scene.id} scene={scene} state={state} index={index} paused={paused} muted={muted} finishing={finishing} completion={completion} saveError={saveError}
      onPatch={patch => {
        update(patch);
        if (patch.resolved && !state.resolved && scene.lostDrone === 'repair') { const next = { ...memoryRef.current, savedDrone: 'yes' }; memoryRef.current = next; setMemory(next); }
        if (patch.resolved && !state.resolved && !['signal', 'recording'].includes(scene.lostDrone!)) void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: patch.answer || 'interaction-complete', correctOptionId: patch.answer || 'interaction-complete', isCorrect: true, attemptNumber: patch.attempts || 1, responseTimeMs: performance.now() - started.current });
      }} onGesture={gesture} onContinue={() => void advance(scene.nextSceneId)} onFinish={() => void finish()}
      onPause={() => setPaused(value => !value)} onAudio={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }}
      onExit={() => { if (completion) onExitToMap(); else void exit(); }}
      onNext={completion && nextChapter?.isPlayable && onStartNextChapter ? () => { stopStoryAmbient(); onStartNextChapter(nextChapter); } : undefined}/>
  </div>, document.body);
  if (isEpisodeZero && scene.episodeZero) return createPortal(<div className="story-player story-episode-zero" role="dialog" aria-modal="true" aria-label="PROJECT ZERO · EPISODE 00">
    <EpisodeZero key={scene.id} scene={scene} state={state} index={index} paused={paused} muted={muted} finishing={finishing} completion={completion} saveError={saveError}
      onPatch={update} onGesture={gesture} onContinue={() => void advance(scene.nextSceneId)} onFinish={() => void finish()} onRetrySave={() => void (hasPendingStoryCompletion(courseId, chapter.id) ? finish() : save())}
      onPause={() => setPaused(value => !value)} onAudio={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); }}
      onExit={() => { if (completion) onExitToMap(); else void exit(); }}
      onNext={completion && nextChapter?.isPlayable && onStartNextChapter ? () => { stopStoryAmbient(); onStartNextChapter(nextChapter); } : undefined}
      onAttempt={(answer, correct, expected) => { playStoryEvent(correct ? 'success' : 'warning'); void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId: scene.id, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: answer, correctOptionId: expected, isCorrect: correct, attemptNumber: (state.attempts || 0) + 1, responseTimeMs: performance.now() - started.current }); }}/>
  </div>, document.body);
  return createPortal(<div ref={playerRef} className={'story-player ' + (isChronicle ? 'chronicle ' : '') + (scene.goldenTrain ? 'story-golden ' : '') + (paused ? 'story-paused' : '')} role="dialog" aria-modal="true" aria-label="SQUAD STORY">
    <div className="story-shell">
      <header className="story-hud">
        <button className="story-button" onClick={() => void exit()}>← Карта</button>
        <div><h1>{chapter.code} · {chapter.title}</h1><small>{mission ? 'МИССИЯ ' + mission.id : (isChronicle ? 'ҰЛЫ ДАЛА ХРОНИКАСЫ' : 'PROJECT ZERO')} · {index + 1}/{chapter.scenes.length}</small></div>
        <div className="story-progress"><span style={{ width: ((index + 1) / chapter.scenes.length * 100) + '%' }} /></div>
        <button className="story-button" aria-label="Пауза" onClick={() => { gesture(); setPaused(!paused); }}> {paused ? '▶' : 'Ⅱ'} </button>
        <button className="story-button" aria-label="Дыбыс баптаулары" onClick={() => setAudioPanel(!audioPanel)}>{isChronicle ? (muted ? 'Дыбыс: өшірулі' : 'Дыбыс: қосулы') : (muted ? 'Дыбыс: off' : 'Дыбыс: on')}</button>
      </header>
      {audioPanel && <div className="story-audio">
        <button className="story-button" onClick={() => { gesture(); setStoryAudioMuted(!muted); setMuted(!muted); if (muted) { startStoryAmbient(isChronicle ? 'steppe' : scene.world || 'academy'); playStoryEvent('chapter'); } }}>{muted ? 'Дыбысты қосу' : 'Өшіру'}</button>
        {(['ambient', 'sfx'] as const).map(kind => <label key={kind}>{kind === 'ambient' ? 'Атмосфера' : 'Эффект'}<input aria-label={isChronicle ? (kind === 'ambient' ? 'Атмосфера дыбысы' : 'Әсер дыбысы') : kind + ' volume'} type="range" min="0" max="1" step=".05" value={volumes[kind]} onChange={e => { gesture(); const value = Number(e.target.value); setStoryVolume(kind, value); setVolumes({ ...volumes, [kind]: value }); }} /></label>)}
      </div>}
      {saveError && <div className="story-save-error" role="alert">{saveError} <button disabled={finishing} onClick={() => void (hasPendingStoryCompletion(courseId, chapter.id) ? finish() : save())}>Қайта сақтау</button></div>}
      {isChronicle && !isResult ? <>
        {paused ? <section className="chronicle-intro"><h2>Пауза</h2><button onClick={() => setPaused(false)}>Жалғастыру</button></section> : <>
          {scene.chronicle ? <><div className="chronicle-label">ЗЕРДЕ · МҰРАҒАТ КӨМЕКШІСІ · {mission?.title}</div><h2>{scene.title}</h2><ChronicleInteractionView key={scene.id} task={scene.chronicle} state={state} feedback={feedback} onPatch={patch => { gesture(); update(patch); }} onSubmit={submitChronicle} onRetry={() => { setFeedback(null); update({ order: [] }); }} onContinue={() => void advance()}/></> : <><ChronicleLandscape/><section className="chronicle-intro"><span className="chronicle-label">ЗЕРДЕ · МҰРАҒАТ КӨМЕКШІСІ</span><h2>{scene.title}</h2>{scene.narration?.map(line => <p key={line}>{line}</p>)}<p>{scene.speakerText}</p><button className="chronicle-primary" onClick={() => void advance()}>Дәлелдерді зерттеу →</button></section></>}
        </>}
      </> : scene.goldenTrain ? <GoldenTrainMission key={scene.id} mode={scene.goldenTrain} state={state} paused={paused} onPatch={update} onGesture={gesture} onContinue={() => void advance()} onAttempt={(step, answer, correct) => {
        gesture(); playStoryEvent(correct ? 'success' : 'warning');
        const questionId = step === 8 ? scene.id : scene.id + '_step_' + step;
        setLastEvent(questionId + ':' + (correct ? 'correct' : 'retry'));
        void recordStoryQuestionAttempt({ chapterId: chapter.id, questionId, topicId: chapter.topicId, skillIds: mission?.skillIds, selectedOptionId: answer, correctOptionId: step === 0 ? '60' : step === 5 ? '9' : step === 6 ? 'one_second_margin' : '20', isCorrect: correct, attemptNumber: (state.attempts || 0) + 1, responseTimeMs: performance.now() - started.current });
      }} debug={import.meta.env.DEV && new URLSearchParams(location.search).get('storyDebug') === '1' ? { chapter: chapter.id, scene: scene.id, save: finishing ? 'saving completion' : saveStatus, auth: currentUser ? 'signed-in' : 'guest', audio: muted ? 'off' : 'on', event: lastEvent } : undefined} /> : <>
      <div className="story-location">{chapter.locationName} {mission?.checkpoint ? (isChronicle ? ' / БАҚЫЛАУ НҮКТЕСІ' : ' / CHECKPOINT') : ''}</div>
      {!isChronicle && <StoryStage scene={scene} values={values} memory={memory} running={!paused && !completion} failed={feedback === 'wrong'} onInteract={next => { if (paused || resolved || feedback) return; gesture(); update({ values: next, explored: true }); }} />}
      {paused ? <div className="story-dialogue"><h2>Пауза</h2><p>Миссия осы жерден жалғасады.</p><button className="story-button story-button-primary" onClick={() => { gesture(); setPaused(false); }}>Жалғастыру</button></div> :
      isResult ? <section className="story-result">
        <span className="story-speaker">{isChronicle ? 'МҰРАҒАТ ҚАЛПЫНА КЕЛДІ' : 'MISSION COMPLETE'}</span><h2>{chapter.title}</h2><p>{scene.speakerText}</p>
        <ul className="story-summary"><li>Дәлелденген шешімдер: {solved}/{proofs}</li><li>Бірінші әрекетте дұрыс: {solved - repaired}</li><li>Түзетілген тапсырмалар: {repaired} · қате әрекеттер: {mistakes}</li><li>Түйіндер: {chapter.missions?.map(m => m.title).join(' · ')}</li></ul>
        <p className="story-values">{isChronicle ? 'Тарих өзгермеді. Мұрағаттағы байланыстар қалпына келді.' : 'Бұл миссия нәтижесі. Меңгеру деңгейін SQUAD PROOF бөлек тексереді.'}</p>
        {completion ? <div className="story-actions"><strong>{isChronicle ? '✓ Мұрағат сақталды' : <>+{completion.xp} XP {completion.xp === 0 ? '· қайта ойнау' : ''}</>}</strong>{nextChapter?.isPlayable && onStartNextChapter && <button className="story-button story-button-primary" onClick={() => { stopStoryAmbient(); onStartNextChapter(nextChapter); }}>Келесі тарау →</button>}<button className="story-button" onClick={onExitToMap}>{isChronicle ? 'Хроника картасы' : 'NEXUS картасы'}</button></div> : <button className="story-button story-button-primary" disabled={finishing} onClick={() => void finish()}>{finishing ? 'Сақталуда…' : 'Тарауды сақтау'}</button>}
      </section> :
      <section className="story-dialogue" key={scene.id}>
        <div className="story-speaker">{scene.characterId?.toUpperCase() || 'ARIA'} {mission ? ' / ' + mission.title : ''}</div>
        {scene.title && <h2>{scene.title}</h2>}
        {scene.narration?.map((line, i) => <p key={i}>{line}</p>)}
        {scene.type !== 'dialogue' && scene.type !== 'choice' && scene.speakerText && <p>{scene.speakerText}</p>}
        {scene.simulation && <>
          <div className="story-values">{Object.entries(values).filter(([key]) => key in names && key !== 'frame').map(([key, value]) => <span key={key}>{names[key]} = {formatStoryNumber(value)}</span>)}</div>
          <div className="story-controls">{scene.simulation.controls.map(control => <label key={control.key}>{control.label}: {formatStoryNumber(values[control.key])} {control.unit}<input aria-label={control.label} type="range" min={control.min} max={control.max} step={control.step} value={values[control.key]} disabled={resolved || !!feedback} onChange={e => { gesture(); update({ values: { ...values, [control.key]: Number(e.target.value) }, explored: true }); }} /></label>)}</div>
          {(state.explored && !scene.proof || hint || resolved || feedback === 'wrong') && <div className="story-formula">{scene.simulation.formula}{(!scene.proof || resolved) && <span> → {formatStoryNumber(storyMetric(scene.simulation.metric, values))} {scene.simulation.unit}</span>}</div>}
          <small className="story-values">{scene.simulation.note}</small>
        </>}
        {scene.proof && <>
          <p>{scene.proof.prompt}</p>
          {scene.proof.kind === 'numeric' && <label className="story-answer"><input aria-label="Есеп жауабы" inputMode="decimal" autoComplete="off" value={state.answer || ''} disabled={resolved || !!feedback} onChange={e => update({ answer: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') submit(); }} /><span>{scene.proof.unit}</span></label>}
          {scene.proof.kind === 'select' && <div className="story-options">{orderedOptions.map(option => <button key={option.id} className="story-button" aria-pressed={state.answer === option.id} disabled={resolved || !!feedback} onClick={() => { gesture(); update({ answer: option.id }); }}>{option.text}</button>)}</div>}
          {scene.proof.kind === 'order' && <><div className="story-options">{scene.proof.items.map(item => <button key={item.id} className="story-button" disabled={resolved || !!feedback || state.order?.includes(item.id)} onClick={() => { gesture(); update({ order: [...(state.order || []), item.id] }); }}>{item.text}</button>)}</div><p>{(state.order || []).map(id => scene.proof?.kind === 'order' ? scene.proof.items.find(item => item.id === id)?.text : '').join(' → ')}</p>{!resolved && !feedback && <button className="story-button" onClick={() => update({ order: [] })}>Ретті тазарту</button>}</>}
          {(feedback || resolved) && <div className={'story-feedback ' + (resolved ? 'story-feedback-success' : 'story-feedback-error')} role="status"><strong>{resolved ? scene.successText : scene.failureText}</strong><p>{scene.explanation}</p></div>}
          <div className="story-actions">{resolved ? <button className="story-button story-button-primary" onClick={() => void advance(scene.nextSceneId)}>Оқиғаны жалғастыру →</button> : feedback === 'wrong' ? <button className="story-button story-button-primary" onClick={() => { setFeedback(null); setHint(true); update({ answer: '', order: [] }); }}>Қайта тексеру ↺</button> : <><button className="story-button" onClick={() => setHint(!hint)}>ARIA көмегі</button><button className="story-button story-button-primary" onClick={submit} disabled={scene.proof.kind === 'numeric' || scene.proof.kind === 'select' ? !state.answer?.trim() : scene.proof.kind === 'order' ? state.order?.length !== scene.proof.items.length : !state.explored}>Шешімді сынау</button></>}</div>
        </>}
        {(scene.type === 'dialogue' || scene.type === 'choice' || scene.type === 'decision') && (choiceReaction ? <div className="story-feedback"><p>{choiceReaction.text}</p><button className="story-button story-button-primary" onClick={() => void advance(choiceReaction.next)}>Жалғастыру →</button></div> : <StoryDialogueBox characterId={scene.characterId} speakerText={scene.callback && memory[scene.callback.key] === scene.callback.equals ? scene.callback.text : scene.speakerText} choices={scene.choices} onContinue={() => void advance(scene.nextSceneId)} onSelectChoice={choice => {
          gesture(); const next = { ...memoryRef.current, ...choice.memory }; memoryRef.current = next; setMemory(next); playChoiceClick(); setChoiceReaction({ text: choice.consequenceText || 'Шешім қабылданды.', next: choice.nextSceneId });
        }} />)}
        {scene.type === 'micro_lesson' && scene.microLesson && <StoryMicroLessonView microLesson={scene.microLesson} onContinue={() => void advance(scene.nextSceneId)} />}
        {scene.question && <StoryQuestionView key={scene.id} question={scene.question} onAnswerResolved={(answer, correct) => { update({ resolved: correct, answer }); if (correct) void advance(scene.nextSceneId); }} />}
        {showContinue && !['dialogue', 'choice', 'decision', 'micro_lesson'].includes(scene.type) && <div className="story-actions"><button className="story-button story-button-primary" disabled={scene.type === 'observation' && !state.explored} onClick={() => void advance(scene.nextSceneId)}>{scene.type === 'observation' && !state.explored ? 'Алдымен көрініске тиіп, параметрді өзгерт' : 'Жалғастыру →'}</button></div>}
      </section>}
      </>}
    </div>
  </div>, document.body);
}
