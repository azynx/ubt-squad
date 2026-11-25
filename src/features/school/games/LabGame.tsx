import React, { useEffect, useRef, useState } from 'react';
import { audio, noise, out, sfx, tone } from './sound';
import './games.css';

/**
 * The lab: calm, hands-on experiments. Each step is something to do with your hands: drag a part
 * to where it belongs, hold to pour, tap to add drops, flip a switch. The apparatus changes as you
 * go and every step explains what just happened. Facts follow the school physics and chemistry
 * course (closed circuit; phenolphthalein in alkali; zinc with hydrochloric acid and the pop test).
 */

type Bi = [kk: string, ru: string];
type StepKind = 'place' | 'hold' | 'tap' | 'switch';
interface Step { kind: StepKind; item?: string; icon?: string; target: string; times?: number; say: Bi; fact: Bi }
interface Exp { id: string; icon: string; subject: Bi; title: Bi; steps: Step[]; outro: Bi; formula?: string }

const EXPS: Exp[] = [
  {
    id: 'circuit', icon: '💡', subject: ['Физика', 'Физика'], title: ['Тұйық тізбек: шамды жақ', 'Замкни цепь: зажги лампочку'],
    steps: [
      { kind: 'place', item: 'battery', icon: '🔋', target: 'battery', say: ['Батареяны ұяшыққа апар.', 'Перетащи батарейку в держатель.'], fact: ['Батарея — ток көзі. Оның «+» және «−» полюсі бар.', 'Батарейка — источник тока. У неё есть полюса «+» и «−».'] },
      { kind: 'place', item: 'bulb', icon: '💡', target: 'bulb', say: ['Шамды патронға бұра.', 'Вкрути лампочку в патрон.'], fact: ['Шам — тұтынушы: ток өткенде қылы қызып, жарық шығарады.', 'Лампа — потребитель: ток нагревает нить, и она светится.'] },
      { kind: 'place', item: 'switch', icon: '🎚️', target: 'switch', say: ['Кілтті орнат.', 'Поставь ключ (выключатель).'], fact: ['Кілт тізбекті жабады немесе ашады.', 'Ключ замыкает или размыкает цепь.'] },
      { kind: 'place', item: 'wire', icon: '〰️', target: 'w1', say: ['Сымды жалға: батарея → шам.', 'Соедини проводом: батарейка → лампа.'], fact: ['Сымдар — өткізгіштер, олар арқылы ток жүреді.', 'Провода — проводники, по ним идёт ток.'] },
      { kind: 'place', item: 'wire', icon: '〰️', target: 'w2', say: ['Енді шам → кілт.', 'Теперь лампа → ключ.'], fact: ['Тізбек әлі ашық: бір жерде үзік бар.', 'Цепь ещё разомкнута: где-то есть разрыв.'] },
      { kind: 'place', item: 'wire', icon: '〰️', target: 'w3', say: ['Соңғы сым: кілт → батарея.', 'Последний провод: ключ → батарейка.'], fact: ['Барлық бөлшек бір тізбекке қосылды.', 'Все элементы соединены в одну цепь.'] },
      { kind: 'switch', target: 'switch', say: ['Кілтті бас — тізбекті жап.', 'Нажми на ключ — замкни цепь.'], fact: ['Тізбек тұйықталды — ток жүрді, шам жанды!', 'Цепь замкнута — пошёл ток, лампа зажглась!'] },
    ],
    outro: ['Ток тек тұйық тізбекте жүреді. Кілтті тағы басып көр: тізбек ашылса, шам сөнеді.', 'Ток идёт только по замкнутой цепи. Нажми на ключ ещё раз: цепь разомкнётся, и лампа погаснет.'],
  },
  {
    id: 'neutral', icon: '🧪', subject: ['Химия', 'Химия'], title: ['Бейтараптану реакциясы', 'Реакция нейтрализации'], formula: 'NaOH + HCl → NaCl + H₂O',
    steps: [
      { kind: 'place', item: 'goggles', icon: '🥽', target: 'face', say: ['Алдымен қорғаныш көзілдірігін ки.', 'Сначала надень защитные очки.'], fact: ['Қышқыл мен сілтімен жұмыста көзді әрқашан қорғау керек.', 'С кислотами и щелочами глаза защищают всегда.'] },
      { kind: 'place', item: 'beaker', icon: '🥛', target: 'mat', say: ['Стақанды төсенішке қой.', 'Поставь стакан на подставку.'], fact: ['Химиялық стақан — ерітінділерді араластыруға арналған.', 'Химический стакан — для смешивания растворов.'] },
      { kind: 'hold', icon: '🧴', target: 'naoh', say: ['NaOH ерітіндісін құй: бөтелкені басып тұр.', 'Налей раствор NaOH: зажми бутылку.'], fact: ['NaOH — сілті (күшті негіз). Ерітіндісі түссіз.', 'NaOH — щёлочь (сильное основание). Раствор бесцветный.'] },
      { kind: 'tap', icon: '💧', target: 'phph', times: 2, say: ['Фенолфталеиннен 2 тамшы тамыз.', 'Добавь 2 капли фенолфталеина.'], fact: ['Фенолфталеин сілтілі ортада таңқурай түске боялады.', 'Фенолфталеин в щелочной среде становится малиновым.'] },
      { kind: 'tap', icon: '🧪', target: 'hcl', times: 6, say: ['HCl қышқылын тамшылатып қос, түсін бақыла.', 'Добавляй кислоту HCl по каплям и следи за цветом.'], fact: ['Қышқыл сілтіні бейтараптады: орта бейтарап, фенолфталеин түссіз болды.', 'Кислота нейтрализовала щёлочь: среда нейтральная, фенолфталеин обесцветился.'] },
    ],
    outro: ['Қышқыл + негіз → тұз + су. Бұл — бейтараптану реакциясы. Индикатор реакцияның аяқталғанын көрсетті.', 'Кислота + основание → соль + вода. Это реакция нейтрализации. Индикатор показал, когда она закончилась.'],
  },
  {
    id: 'hydrogen', icon: '🫧', subject: ['Химия', 'Химия'], title: ['Сутекті алу және тану', 'Получение и распознавание водорода'], formula: 'Zn + 2HCl → ZnCl₂ + H₂↑',
    steps: [
      { kind: 'place', item: 'goggles', icon: '🥽', target: 'face', say: ['Көзілдірікті ки.', 'Надень очки.'], fact: ['Қауіпсіздік бірінші.', 'Безопасность прежде всего.'] },
      { kind: 'place', item: 'tube', icon: '🧪', target: 'rack', say: ['Сынауықты штативке орнат.', 'Поставь пробирку в штатив.'], fact: ['Сынауықпен аз мөлшердегі заттармен жұмыс істейміз.', 'В пробирке работают с небольшими количествами веществ.'] },
      { kind: 'place', item: 'zinc', icon: '🪨', target: 'tubeIn', say: ['Сынауыққа мырыш түйіршіктерін сал.', 'Положи в пробирку гранулы цинка.'], fact: ['Мырыш — белсенді металл, қышқылдан сутекті ығыстырады.', 'Цинк — активный металл, он вытесняет водород из кислоты.'] },
      { kind: 'hold', icon: '🧴', target: 'hclBottle', say: ['Тұз қышқылын құй: бөтелкені басып тұр.', 'Налей соляную кислоту: зажми бутылку.'], fact: ['Көпіршіктер шықты — бұл бөлінген сутек газы.', 'Пошли пузырьки — это выделяется газ водород.'] },
      { kind: 'place', item: 'splint', icon: '🔥', target: 'tubeTop', say: ['Жанып тұрған шақпақты сынауық аузына жақында.', 'Поднеси горящую лучинку к отверстию пробирки.'], fact: ['«Пыс!» — сутек ауамен шағын жарылыспен жанады. Бұл — сутекке сапалық реакция.', '«Пах!» — водород сгорает с хлопком. Это качественная реакция на водород.'] },
    ],
    outro: ['Белсенді металл + қышқыл → тұз + сутек. Сутекті «пыс» дыбысымен танимыз.', 'Активный металл + кислота → соль + водород. Водород узнают по хлопку.'],
  },
];

/* ---------- The apparatus for each experiment, drawn in SVG ---------- */
function Scene({ exp, step, done, on, fill, drops }: { exp: Exp; step: number; done: boolean; on: boolean; fill: number; drops: number }) {
  const T = (id: string) => (exp.steps[step]?.target === id && !done ? 'lab-target is-on' : 'lab-target');
  const has = (i: number) => step > i || done;
  if (exp.id === 'circuit') {
    const lit = on && done;
    return (
      <svg viewBox="0 0 400 260" className="lab-svg">
        <rect x="20" y="30" width="360" height="200" rx="16" className="lab-board" />
        {([['w1', 'M110 190 L110 70 L190 70', [90, 50, 120, 150]], ['w2', 'M250 70 L320 70 L320 140', [232, 50, 108, 104]], ['w3', 'M320 200 L320 210 L110 210', [92, 190, 246, 40]]] as [string, string, number[]][]).map(([id, d, [hx, hy, hw, hh]], i) => (
          <g key={id}>
            {/* A generous invisible drop area around each wire: dropping near the line is enough. */}
            <rect data-target={id} x={hx} y={hy} width={hw} height={hh} className="lab-hit" />
            <path d={d} className={has(3 + i) ? 'lab-wire' : 'lab-wire is-empty'} />
            {lit && <path d={d} className="lab-current" />}
            <path d={d} className={T(id)} strokeWidth="26" fill="none" pointerEvents="none" />
          </g>
        ))}
        <g data-target="battery">
          <rect x="80" y="170" width="60" height="44" rx="8" className={T('battery')} />
          {has(0) && <g className="lab-snap"><rect x="84" y="176" width="52" height="32" rx="6" fill="#2b2b33" /><rect x="84" y="176" width="20" height="32" rx="4" fill="#d1a23a" /><text x="125" y="197" className="lab-t">+</text></g>}
        </g>
        <g data-target="bulb">
          <circle cx="220" cy="62" r="30" className={T('bulb')} />
          {has(1) && <g className="lab-snap">
            {lit && <circle cx="220" cy="56" r="42" fill="url(#glow)" />}
            <circle cx="220" cy="56" r="18" fill={lit ? '#fff3a0' : '#eef3f7'} stroke="#9aa5b1" strokeWidth="2" />
            <path d="M213 58 q7 -10 14 0" stroke={lit ? '#ff9a1f' : '#7a7f88'} strokeWidth="2" fill="none" />
            <rect x="210" y="72" width="20" height="12" rx="2" fill="#a8adb5" />
          </g>}
        </g>
        <g data-target="switch">
          <rect x="295" y="130" width="50" height="80" rx="8" className={T('switch')} />
          {has(2) && <g className="lab-snap"><rect x="305" y="150" width="30" height="40" rx="5" fill="#3a3f55" /><rect x="312" y={on ? 154 : 172} width="16" height="14" rx="3" fill={on ? '#7dff8a' : '#ff5f7a'} style={{ transition: 'y .15s' }} /></g>}
        </g>
        <defs><radialGradient id="glow"><stop offset="0" stopColor="#fff6a0" stopOpacity=".9" /><stop offset="1" stopColor="#ffd24a" stopOpacity="0" /></radialGradient></defs>
      </svg>
    );
  }
  if (exp.id === 'neutral') {
    // Colour of the solution: clear → crimson after the indicator → back to clear as acid neutralises it.
    const pink = drops >= 2 ? Math.max(0, 1 - Math.max(0, drops - 2) / 6) : 0;
    const mix = (clear: number, crimson: number) => Math.round(clear + (crimson - clear) * pink);
    const liquid = `rgba(${mix(214, 225)},${mix(234, 30)},${mix(250, 130)},0.85)`;
    return (
      <svg viewBox="0 0 400 260" className="lab-svg">
        <g data-target="face"><circle cx="350" cy="50" r="30" className={T('face')} /><text x="350" y="62" textAnchor="middle" fontSize="34">{has(0) ? '😎' : '🙂'}</text></g>
        <g data-target="mat"><rect x="140" y="200" width="120" height="16" rx="6" className={T('mat')} /></g>
        {has(1) && <g className="lab-snap">
          <path d="M160 110 L160 198 Q160 204 166 204 L234 204 Q240 204 240 198 L240 110" fill="rgba(220,240,255,0.25)" stroke="#cfe3f2" strokeWidth="3" />
          <rect x="163" y={200 - 86 * Math.min(1, fill)} width="74" height={86 * Math.min(1, fill)} fill={liquid} style={{ transition: 'fill .6s' }} />
          {[130, 150, 170].map((y) => <line key={y} x1="160" y1={y} x2="170" y2={y} stroke="#cfe3f2" strokeWidth="2" />)}
        </g>}
        <g data-target="naoh"><rect x="40" y="110" width="70" height="100" rx="10" className={T('naoh')} /><text x="75" y="160" textAnchor="middle" fontSize="40">🧴</text><text x="75" y="200" textAnchor="middle" className="lab-t">NaOH</text></g>
        <g data-target="phph"><rect x="280" y="100" width="60" height="70" rx="10" className={T('phph')} /><text x="310" y="140" textAnchor="middle" fontSize="30">💧</text><text x="310" y="162" textAnchor="middle" className="lab-t s">ФФ</text></g>
        <g data-target="hcl"><rect x="280" y="176" width="60" height="70" rx="10" className={T('hcl')} /><text x="310" y="216" textAnchor="middle" fontSize="30">🧪</text><text x="310" y="238" textAnchor="middle" className="lab-t s">HCl</text></g>
      </svg>
    );
  }
  // hydrogen
  const bubbling = has(3);
  return (
    <svg viewBox="0 0 400 260" className="lab-svg">
      <g data-target="face"><circle cx="350" cy="50" r="30" className={T('face')} /><text x="350" y="62" textAnchor="middle" fontSize="34">{has(0) ? '😎' : '🙂'}</text></g>
      <g data-target="rack"><rect x="150" y="170" width="100" height="50" rx="6" className={T('rack')} /><rect x="150" y="200" width="100" height="14" rx="4" fill="#a0683a" /></g>
      {has(1) && <g className="lab-snap" data-target="tubeIn">
        <path d="M185 70 L185 190 Q200 214 215 190 L215 70" fill="rgba(220,240,255,0.25)" stroke="#cfe3f2" strokeWidth="3" />
        {has(3) && <rect x="187" y="150" width="26" height="45" fill="rgba(210,235,255,0.7)" />}
        {has(2) && [192, 200, 207, 196, 204].map((x, i) => <circle key={i} cx={x} cy={190 - (i % 2) * 6} r="4" fill="#9aa3ad" />)}
        {bubbling && [0, 1, 2, 3, 4, 5].map((i) => <circle key={`b${i}`} cx={190 + (i * 5) % 22} cy="185" r="2.5" className="lab-bubble" style={{ animationDelay: `${i * 0.25}s` }} />)}
        <rect x="180" y="60" width="40" height="40" className={T('tubeIn')} />
      </g>}
      {has(1) && <g data-target="tubeTop"><circle cx="200" cy="62" r="22" className={T('tubeTop')} /></g>}
      {done && <text x="200" y="40" textAnchor="middle" className="lab-pop">ПЫС!</text>}
      <g data-target="hclBottle"><rect x="40" y="110" width="70" height="100" rx="10" className={T('hclBottle')} /><text x="75" y="160" textAnchor="middle" fontSize="40">🧴</text><text x="75" y="200" textAnchor="middle" className="lab-t">HCl</text></g>
    </svg>
  );
}

export function LabGame({ lang, onClose }: { lang: 'kk' | 'ru'; onClose: () => void }) {
  const L = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const t = (b: Bi) => (lang === 'ru' ? b[1] : b[0]);
  const [exp, setExp] = useState<Exp | null>(null);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [fact, setFact] = useState<Bi | null>(null);
  const [on, setOn] = useState(false);
  const [fill, setFill] = useState(0);
  const [drops, setDrops] = useState(0);
  const [taps, setTaps] = useState(0);
  const [drag, setDrag] = useState<{ x: number; y: number; icon: string } | null>(null);
  const [shake, setShake] = useState(false);
  const [music, setMusic] = useState(true);
  const holdRef = useRef<{ raf: number; src: AudioBufferSourceNode | null } | null>(null);

  // Soft background music: a slow pentatonic arpeggio, very quiet.
  useEffect(() => {
    if (!music) return;
    audio();
    const notes = [261.63, 293.66, 329.63, 392, 440, 523.25];
    let i = 0;
    const id = window.setInterval(() => { tone(notes[(i * 3 + (i >> 2)) % notes.length], { dur: 1.6, vol: 0.035, type: 'sine', attack: 0.3 }); i++; }, 700);
    return () => window.clearInterval(id);
  }, [music]);

  const cur = exp && !done ? exp.steps[step] : null;
  const advance = () => {
    if (!exp || !cur) return;
    setFact(cur.fact);
    setTaps(0);
    if (step + 1 >= exp.steps.length) { setDone(true); sfx.win(); if (exp.id === 'circuit') setOn(true); if (exp.id === 'hydrogen') { noise({ dur: 0.25, vol: 0.6, freq: 700, type: 'lowpass' }); tone(140, { to: 60, dur: 0.25, vol: 0.4 }); } }
    else { setStep(step + 1); sfx.good(); }
  };
  const open = (e: Exp) => { setExp(e); setStep(0); setDone(false); setFact(null); setOn(false); setFill(0); setDrops(0); setTaps(0); };

  // Dragging a part from the tray onto its place in the scene.
  const startDrag = (ev: React.PointerEvent) => {
    if (!cur || cur.kind !== 'place') return;
    ev.preventDefault();
    sfx.click();
    setDrag({ x: ev.clientX, y: ev.clientY, icon: cur.icon || '•' });
    const move = (e: PointerEvent) => setDrag((d) => (d ? { ...d, x: e.clientX, y: e.clientY } : d));
    const up = (e: PointerEvent) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      setDrag(null);
      const hitIds = document.elementsFromPoint(e.clientX, e.clientY).map((el) => (el as Element).closest?.('[data-target]')?.getAttribute('data-target'));
      if (hitIds.includes(cur.target)) { sfx.snap(); advance(); }
      else { setShake(true); window.setTimeout(() => setShake(false), 400); }
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };

  // Clicking the scene: switches, droppers, and pouring by holding.
  const sceneDown = (ev: React.PointerEvent) => {
    const id = (ev.target as Element).closest?.('[data-target]')?.getAttribute('data-target');
    if (!exp || !id) return;
    if (done && exp.id === 'circuit' && id === 'switch') { setOn((o) => !o); sfx.click(); return; }
    if (!cur || id !== cur.target) return;
    if (cur.kind === 'switch') { setOn(true); tone(120, { dur: 0.4, vol: 0.06, type: 'sawtooth' }); advance(); return; }
    if (cur.kind === 'tap') {
      const n = taps + 1; setTaps(n);
      setDrops((d) => d + 1);
      tone(1200 - n * 60, { to: 600, dur: 0.12, vol: 0.12 });
      if (n >= (cur.times || 1)) advance();
      return;
    }
    if (cur.kind === 'hold') {
      ev.preventDefault();
      const ac = audio(), dest = out();
      let src: AudioBufferSourceNode | null = null;
      if (ac && dest) {
        const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
        src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700;
        const g = ac.createGain(); g.gain.value = 0.18;
        src.connect(f); f.connect(g); g.connect(dest); src.start();
      }
      const t0 = performance.now(), base = fill;
      const tick = () => {
        const k = Math.min(1, base + (performance.now() - t0) / 1800);
        setFill(k);
        if (k >= 1) { stopHold(); advance(); return; }
        holdRef.current = { raf: requestAnimationFrame(tick), src };
      };
      holdRef.current = { raf: requestAnimationFrame(tick), src };
      const up = () => { window.removeEventListener('pointerup', up); stopHold(); };
      window.addEventListener('pointerup', up);
    }
  };
  const stopHold = () => { const h = holdRef.current; if (!h) return; cancelAnimationFrame(h.raf); try { h.src?.stop(); } catch { /* stopped */ } holdRef.current = null; };
  useEffect(() => () => stopHold(), []);

  // Bubbles keep fizzing quietly in the hydrogen experiment.
  useEffect(() => {
    if (exp?.id !== 'hydrogen' || step < 4) return;
    const id = window.setInterval(() => tone(900 + Math.random() * 900, { dur: 0.04, vol: 0.03 }), 180);
    return () => window.clearInterval(id);
  }, [exp?.id, step]);

  return (
    <div className="gm-root lab-root" role="dialog" aria-label={L('Зертхана', 'Лаборатория')}>
      <div className="gm-bar">
        {exp && <button className="gm-icon" onClick={() => setExp(null)} aria-label={L('Тәжірибелер', 'Опыты')}>←</button>}
        <h2>🔬 {exp ? t(exp.title) : L('Зертхана', 'Лаборатория')}</h2>
        <button className="gm-icon" onClick={() => setMusic((m) => !m)} aria-label="music">{music ? '🎵' : '🔇'}</button>
        <button className="gm-x" onClick={onClose} aria-label={L('Жабу', 'Закрыть')}>×</button>
      </div>
      {!exp ? (
        <div className="gm-stage"><div className="gm-center"><div className="gm-card lab-card">
          <h3>{L('Не зерттейміз?', 'Что исследуем?')}</h3>
          <p>{L('Асықпа: бөлшектерді орнына апар, құй, тамызып көр. Әр қадамда не болғанын түсіндіреміз.', 'Не спеши: перетаскивай детали на места, наливай, капай. На каждом шаге объясним, что произошло.')}</p>
          <div className="party-list">
            {EXPS.map((e) => <button key={e.id} className="party-game" onClick={() => open(e)}><b>{e.icon} {t(e.title)}</b><span>{t(e.subject)} · {e.steps.length} {L('қадам', 'шагов')}</span></button>)}
          </div>
        </div></div></div>
      ) : (
        <div className="gm-stage lab-stage">
          <div className="lab-scene" onPointerDown={sceneDown} data-shake={shake}>
            <Scene exp={exp} step={step} done={done} on={on} fill={fill} drops={drops} />
          </div>
          <div className="lab-panel">
            <div className="lab-dots">{exp.steps.map((_, i) => <i key={i} data-s={i < step || done ? 'done' : i === step ? 'now' : ''} />)}</div>
            {!done && cur && <p className="lab-say"><b>{step + 1}.</b> {t(cur.say)}{cur.kind === 'tap' && cur.times ? ` (${taps}/${cur.times})` : ''}</p>}
            {fact && <p className="lab-fact" key={fact[0]}>✨ {t(fact)}</p>}
            {done && <>
              {exp.formula && <p className="lab-formula">{exp.formula}</p>}
              <p className="lab-say">{t(exp.outro)}</p>
              <div className="gm-row"><button className="gm-btn" onClick={() => open(exp)}>{L('Қайталау', 'Повторить')}</button><button className="gm-btn gm-btn--ghost" onClick={() => setExp(null)}>{L('Басқа тәжірибе', 'Другой опыт')}</button></div>
            </>}
            {cur?.kind === 'place' && (
              <div className="lab-tray">
                <button className="lab-item" onPointerDown={startDrag}>{cur.icon}<small>{L('Сүйреп апар', 'Перетащи')}</small></button>
              </div>
            )}
            {(cur?.kind === 'hold' || cur?.kind === 'tap' || cur?.kind === 'switch') && <p className="gm-tip">{cur.kind === 'hold' ? L('Жарқырап тұрған затты басып ұста', 'Зажми светящийся предмет') : L('Жарқырап тұрған затты бас', 'Нажми на светящийся предмет')}</p>}
          </div>
          {drag && <div className="lab-ghost" style={{ left: drag.x, top: drag.y }}>{drag.icon}</div>}
        </div>
      )}
    </div>
  );
}
