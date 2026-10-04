import React, { useEffect, useRef, useState } from 'react';
import type { StorySceneState } from '../../types/story';
import { TRAIN_ENVIRONMENT } from '../../data/story/trainEnvironment';
import { isTrainPredictionCorrect, trainTelemetry, TRAIN_GATE_OPEN_TIME } from '../../utils/goldenTrainPhysics';
import { StoryCharacterPortrait } from './StoryCharacterPortrait';
import './goldenTrain.css';

interface Props {
  mode: 'intro' | 'learn' | 'consequence'; state: StorySceneState; paused: boolean;
  onPatch: (patch: StorySceneState) => void;
  onAttempt: (step: number, answer: string, correct: boolean) => void;
  onContinue: () => void; onGesture: () => void;
  debug?: { chapter: string; scene: string; save: string; auth: string; audio: string; event: string };
}
const beats = [
  'Бірінші секундта пойыз 20 метр жүрді. Үшінші секундта қай жерде болады? Шкаладан өз болжамыңды таңда.',
  'Уақытты 1, 2, 3 секундқа ауыстыр. Әр секундтың аралығын салыстыр: орын қалай өзгерді?',
  'Әр секундта пойыз қанша метр жүріп жатыр? Қашықтық маркерлері жауапты көрсетеді.',
  'Бір секундта 20 метр. Үш секундта 60 метр. Бір секундқа келетін жолды бірге құрастырайық.',
  'Жолды s, уақытты t деп белгілейміз. Бір секундтағы жол — жылдамдық v. Енді сен ашқан қатынасты жазамыз.',
  'Шлюз бастапқы нүктеден 180 метрде. Пойыз әр секундта 20 метр жүрсе, шлюзге неше секундта жетеді?',
  'Шлюз 8 секундта ашылады. KAI: «Пойыз 9 секундта жетеді. Демек, 1 секунд қор бар». Оның шешімін тексер.',
  'Шлюзді ашу командасы жіберілді. Пойыз жылдамдығын өзгертпей өтеді. Шлюз 8-секундта ашылып, пойыз 9-секундта жетеді.',
  'CHECKPOINT · 120 метрді 6 секундта жүрді. Диспетчерге жылдамдықты жібер. Осы шешім кейін қайта жалғасады.',
];
const titles = ['БОЛЖАМ', 'ӨЛШЕУ', 'ӘР СЕКУНДТА', 'ҚАТЫНАСТЫ ҚҰРАСТЫР', 'СЕН АШҚАН ЗАҢ', 'ШЛЮЗГЕ ДЕЙІН', 'KAI МОДЕЛІ', 'ШЕШІМНІҢ САЛДАРЫ', 'БАЙЛАНЫС ҚАЛПЫНА КЕЛДІ'];
export function GoldenTrainMission({ mode, state, paused, onPatch, onAttempt, onContinue, onGesture, debug }: Props) {
  const stored = state.values || {};
  const step = state.resolved ? 8 : Math.min(8, Math.max(0, stored.step || 0));
  const [wrong, setWrong] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [clock, setClock] = useState(0);
  const clockRef = useRef(0);
  const lastFrame = useRef<number | null>(null);
  const prediction = stored.prediction ?? 100;
  const time = playing ? clock : mode === 'consequence' ? 9 : mode === 'intro' ? stored.t || 0 : step === 8 ? (state.resolved ? 9 : 6) : step === 0 ? (stored.predictionChecked ? 3 : 1) : step >= 2 && step <= 4 ? 3 : stored.t || 0;
  const telemetry = trainTelemetry(time);
  const seen = stored.seen || 1;
  const camera = mode === 'intro' ? 'wide' : mode === 'consequence' || step >= 5 ? 'gate' : step === 0 ? 'train' : 'analysis';
  const gateOpen = (mode === 'consequence' || step === 7 || state.resolved) && telemetry.time >= TRAIN_GATE_OPEN_TIME;
  const speaker = step === 6 && mode === 'learn' ? 'kai' : 'aria';
  const patchValues = (values: Record<string, number>, extra: StorySceneState = {}) => onPatch({ ...extra, values: { ...stored, ...values }, explored: true });
  const next = () => { onGesture(); setWrong(false); patchValues({ step: step + 1, t: 0 }, { answer: '' }); };
  useEffect(() => { setWrong(false); setPlaying(false); clockRef.current = 0; setClock(0); }, [mode, step]);
  useEffect(() => {
    if (!playing || paused) { lastFrame.current = null; return; }
    let frame: number;
    const tick = (now: number) => {
      if (lastFrame.current !== null) clockRef.current = Math.min(step === 7 ? 9 : 3, clockRef.current + (now - lastFrame.current) / 1000);
      lastFrame.current = now; setClock(clockRef.current);
      if (clockRef.current >= (step === 7 ? 9 : 3)) {
        setPlaying(false); patchValues({ t: clockRef.current, seen: 15 });
      } else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); lastFrame.current = null; };
  }, [playing, paused, step]);
  const play = () => { onGesture(); clockRef.current = 0; setClock(0); setPlaying(true); };
  const check = (answer: string, correct: boolean) => {
    onGesture(); onAttempt(step, answer, correct);
    const counts = { attempts: (state.attempts || 0) + 1, mistakes: (state.mistakes || 0) + (correct ? 0 : 1) };
    if (step === 0) patchValues({ predictionChecked: 1 }, counts);
    if (!correct) { setWrong(true); onPatch({ ...counts }); return; }
    setWrong(false);
    if (step === 8) onPatch({ ...counts, answer, resolved: true, values: { ...stored, step: 8 } });
    else patchValues({ step: step + 1, t: 0 }, { ...counts, answer: '' });
  };
  const numberAnswer = Number((state.answer || '').replace(',', '.'));
  const showPrediction = mode === 'learn' && step === 0;
  return <section className={'golden-mission golden-camera-' + camera + (paused ? ' golden-paused' : '')} data-golden-step={mode === 'learn' ? step : mode} aria-label="Оянған пойыз · Golden Mission">
    <div className="golden-environment">
      {!imageFailed && <picture>
        {!useFallback && <source type="image/webp" srcSet={TRAIN_ENVIRONMENT.srcSet} sizes="100vw" />}
        <img src={TRAIN_ENVIRONMENT.fallback} alt="NEXUS: пойыз бен жабық көлік шлюзі" loading="eager" decoding="async" onLoad={() => setLoaded(true)} onError={() => useFallback ? setImageFailed(true) : setUseFallback(true)} style={{ objectPosition: TRAIN_ENVIRONMENT.focus[camera] }} />
      </picture>}
      <div className="golden-shade" /><div className="golden-fog" aria-hidden="true" />
      <div className="golden-cinematic-caption"><span>NEXUS / TRANSIT 02</span><strong>{mode === 'intro' ? 'ОЯНҒАН ПОЙЫЗ' : mode === 'consequence' ? 'СЕКТОР АШЫҚ' : titles[step]}</strong></div>
      {imageFailed && <p className="golden-asset-error">Көрініс жүктелмеді. Қозғалыс моделі жұмыс істейді.</p>}
      {mode === 'intro' && <span className="golden-beacon">АВТОНОМДЫ ҚОЗҒАЛЫС / БАЙЛАНЫС ЖОҚ</span>}
      {mode === 'learn' && step >= 5 && <span className={'golden-gate-status ' + (gateOpen ? 'is-open' : '')}>{step === 8 && !state.resolved ? 'ӨЛШЕУ ЖУРНАЛЫ · 6 с' : (gateOpen ? 'ШЛЮЗ АШЫҚ' : 'ШЛЮЗ ЖАБЫҚ') + ' · 180 м'}</span>}
      <div className="golden-track-panel">
        <div className="golden-readouts"><span>УАҚЫТ <strong>{telemetry.time.toFixed(1)} с</strong></span><span>ЖОЛ <strong>{Math.round(telemetry.position)} м</strong></span>{mode === 'learn' && step >= 4 && <span>ЖЫЛДАМДЫҚ <strong>20 м/с</strong></span>}<span>ШЛЮЗГЕ <strong>{Math.round(telemetry.remaining)} м</strong></span></div>
        <svg className="golden-track" viewBox="0 0 600 142" role="img" aria-label={`Пойыз орны ${Math.round(telemetry.position)} метр, шлюзге ${Math.round(telemetry.remaining)} метр`} onPointerDown={e => {
          if (!showPrediction || paused || state.resolved) return;
          onGesture(); const rect = e.currentTarget.getBoundingClientRect(); const position = Math.round(((e.clientX - rect.left) / rect.width * 600 - 40) / 520 * 180 / 10) * 10;
          setWrong(false); patchValues({ prediction: Math.max(0, Math.min(180, position)), predictionChecked: 0 });
        }}>
          <defs><linearGradient id="trainTrackGlow"><stop stopColor="#f1ad56"/><stop offset="1" stopColor="#72dde6"/></linearGradient></defs>
          <path d="M40 86H560M40 95H560" stroke="#8ca3b5" strokeWidth="2"/>
          <path d={`M40 86H${40 + telemetry.position / 180 * 520}`} stroke="url(#trainTrackGlow)" strokeWidth="5" />
          {[0, 20, 40, 60, 120, 180].map(s => <g key={s}><path d={`M${40 + s / 180 * 520} 90v12`} stroke="#9bacbe"/><text x={40 + s / 180 * 520} y="122" textAnchor="middle" fill="#d2dee9" fontSize="14">{s} м</text></g>)}
          <g transform={`translate(${40 + telemetry.position / 180 * 520},69)`} data-testid="real-train" data-position={telemetry.position}>
            <path d="M-30 0v-14q0-7 8-7h33l18 13v8Z" fill="#dce8ef" stroke="#fbb65f" strokeWidth="2"/><path d="M-18-15h22l10 8h-32Z" fill="#18415a"/><circle cx="-18" cy="4" r="4" fill="#f2bb6e"/><circle cx="16" cy="4" r="4" fill="#f2bb6e"/>
          </g>
          <g className={gateOpen ? 'golden-gate-open' : ''} transform="translate(560,52)"><path d="M-8 37V-18H8V37" stroke={gateOpen ? '#70e6ba' : '#ed935c'} strokeWidth="4" fill="none"/><path className="golden-gate-bar" d="M-8 0H8" stroke={gateOpen ? '#70e6ba' : '#ed935c'} strokeWidth="5"/></g>
          {showPrediction && <g transform={`translate(${40 + prediction / 180 * 520},30)`} data-testid="predicted-train" data-position={prediction}><path d="M0 10v42" stroke="#ef91ab" strokeDasharray="4 4"/><circle r="7" fill="#ef91ab"/><text x={prediction > 130 ? -9 : 9} y="-8" textAnchor={prediction > 130 ? 'end' : 'start'} fill="#ffb1c4" fontSize="14">СЕН: {prediction} м</text></g>}
          {wrong && showPrediction && <text x={40 + 60 / 180 * 520} y="18" textAnchor="middle" fill="#80e4f0" fontSize="14">НАҚТЫ: 60 м</text>}
        </svg>
        <small>ТЕЛЕМЕТРИЯ · бастапқы нүктеден шлюзге дейінгі бірөлшемді модель</small>
      </div>
    </div>
    <div className="golden-dialogue" key={mode + step}>
      <StoryCharacterPortrait id={speaker} />
      <div className="golden-dialogue-body"><span className="golden-speaker">{speaker.toUpperCase()} <small>{mode === 'learn' ? `${step + 1} / 9` : 'TRANSIT CONTROL'}</small></span>
        <p>{mode === 'intro' ? 'Пойыз басқаруға жауап бермейді. Үш секунд қозғалысын бақыла: маркерлер оның жүріп өткен жолын көрсетеді.' : mode === 'consequence' ? 'Шлюз ашылды. Пойыз қауіпсіз секторға өтті. Жылдамдық тұрақты: әр секундта — 20 метр. Келесі учаскені тексерейік.' : beats[step]}</p>
        {mode === 'learn' && step === 1 && <div className="golden-samples">{[0, 1, 2, 3].map(t => <button className="story-button" aria-pressed={!!(seen & 1 << t)} key={t} disabled={paused} onClick={() => { onGesture(); patchValues({ t, seen: seen | 1 << t }); }}>{t} с → {20 * t} м</button>)}</div>}
        {mode === 'learn' && (step === 0 || step === 1) && <label className="golden-slider">{step === 0 ? `Болжам: ${prediction} м` : `Уақыт: ${telemetry.time.toFixed(1)} с`}<input aria-label={step === 0 ? 'Болжанған орын' : 'Пойыз уақыты'} type="range" min="0" max={step === 0 ? 180 : 6} step={step === 0 ? 10 : 1} value={step === 0 ? prediction : telemetry.time} disabled={paused} onChange={e => { onGesture(); const n = Number(e.target.value); setWrong(false); patchValues(step === 0 ? { prediction: n, predictionChecked: 0 } : { t: n, seen: seen | (n <= 3 ? 1 << n : 0) }); }} /></label>}
        {mode === 'learn' && step === 3 && <div className="golden-formula-build"><span>60 м</span><span>÷</span><span>3 с</span><span>= 20 м / 1 с</span></div>}
        {mode === 'learn' && step === 4 && <div className="golden-formula-build"><span>v</span><span>=</span><span>s</span><span>÷</span><span>t</span><small>жылдамдық = жол / уақыт · м/с</small></div>}
        {mode === 'learn' && step >= 2 && [2, 5, 8].includes(step) && <label className="golden-answer"><input aria-label="Пойыз жауабы" inputMode="decimal" value={state.answer || ''} disabled={paused || state.resolved} onChange={e => { setWrong(false); onPatch({ answer: e.target.value }); }} /><span>{step === 5 ? 'с' : 'м/с'}</span></label>}
        {wrong && <p className="golden-correction" role="status">{step === 0 ? `Сенің болжамың: ${prediction} м. Нақты қозғалыс: 3 × 20 = 60 м. Екі маркердің аралығын қара да, өз маркеріңді түзет.` : step === 2 ? '0→20→40→60: әр көршілес маркердің айырмасы 20 метр. Бұл жол бір секундта жүрілді.' : step === 5 ? 'Әр секундта 20 метр. 180 метрде тоғыз 20 метрлік аралық бар: 180 ÷ 20 = 9 секунд.' : step === 6 ? '8 секундта пойыз 160 метрде. Шлюзге тағы 20 метр, яғни 1 секунд қалады. KAI бұл жолы дұрыс есептеді.' : 'Алты секундта 120 метр: әр секундқа 120 ÷ 6 = 20 метр келеді.'}</p>}
        <div className="golden-actions">
          {paused ? <span>Пауза · модель тоқтатылды</span> : mode === 'intro' ? <><button className="story-button" onClick={play} disabled={playing}>Қозғалысты бақылау</button><button className="story-button story-button-primary" disabled={!state.explored} onClick={onContinue}>Талдауға өту →</button><button className="story-button" onClick={() => { patchValues({ t: 3, seen: 15 }); setPlaying(false); }}>Анимацияны өткізу</button></> : mode === 'consequence' ? <button className="story-button story-button-primary" onClick={onContinue}>Келесі учаске →</button> : state.resolved ? <><strong className="golden-checkpoint">✓ CHECKPOINT · 20 м/с</strong><button className="story-button story-button-primary" onClick={onContinue}>Оқиғаны жалғастыру →</button></> : step === 0 ? <button className="story-button story-button-primary" onClick={() => check(String(prediction), isTrainPredictionCorrect(prediction))}>Болжамды тексеру</button> : step === 1 ? <button className="story-button story-button-primary" disabled={(seen & 15) !== 15} onClick={next}>Аралықтарды салыстыру →</button> : [2, 5, 8].includes(step) ? <button className="story-button story-button-primary" disabled={!state.answer?.trim()} onClick={() => check(state.answer!, Number.isFinite(numberAnswer) && Math.abs(numberAnswer - (step === 5 ? 9 : 20)) < .01)}>Шешімді тексеру</button> : step === 3 ? <button className="story-button story-button-primary" onClick={next}>Бір секундқа бөлдік →</button> : step === 4 ? <button className="story-button story-button-primary" onClick={next}>Шлюзге қолдану →</button> : step === 6 ? <><button className="story-button" onClick={() => check('no_time', false)}>Шлюз үлгермейді</button><button className="story-button story-button-primary" onClick={() => check('one_second_margin', true)}>KAI дұрыс: 1 с қор бар</button></> : <><button className="story-button" onClick={play} disabled={playing}>Шлюзді ашу · модельді ойнату</button><button className="story-button story-button-primary" disabled={telemetry.time < 9} onClick={next}>Нәтижені бекіту →</button><button className="story-button" onClick={() => { setPlaying(false); patchValues({ t: 9 }); }}>Анимацияны өткізу</button></>}
        </div>
      </div>
    </div>
    {debug && <aside className="golden-debug">chapter: {debug.chapter} · mission: 2.1 · scene: {debug.scene}<br/>save: {debug.save} · auth: {debug.auth} · event: {debug.event}<br/>asset: {imageFailed ? 'failed' : loaded ? 'loaded' : 'loading'} · audio: {debug.audio}</aside>}
  </section>;
}
