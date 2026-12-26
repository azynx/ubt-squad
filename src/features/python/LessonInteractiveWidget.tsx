import React, { useState } from 'react';
import { CheckCircle2, Play, Plus, RotateCcw, Sliders } from 'lucide-react';
import type { InteractiveWidgetKind, PythonLang } from './types';

interface Props {
  kind: InteractiveWidgetKind;
  language: PythonLang;
  onOpenSetup?: () => void;
}

const SLICE_WORD = ['P', 'Y', 'T', 'H', 'O', 'N'];

export const LessonInteractiveWidget: React.FC<Props> = ({ kind, language, onOpenSetup }) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  // State across interactive labs
  const [pathOn, setPathOn] = useState(true);
  const [ramStep, setRamStep] = useState(0);
  const [gateScore, setGateScore] = useState(128);
  const [rStart, setRStart] = useState(1);
  const [rStop, setRStop] = useState(8);
  const [rStep, setRStep] = useState(2);
  const [sStart, setSStart] = useState(1);
  const [sStop, setSStop] = useState(5);
  const [heroHp, setHeroHp] = useState([100, 100]);
  const [raceN, setRaceN] = useState(100000);
  const [loopPhase, setLoopPhase] = useState(0);
  const [mlW, setMlW] = useState(15);
  const [mlB, setMlB] = useState(30);

  if (kind === 'path_installer') {
    return (
      <div className="py-widget-box">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider">⚡ {tr('Интерактив: PATH тексеруі', 'Интерактив: Зачем нужен PATH?')}</span>
          {onOpenSetup && (
            <button type="button" className="py-mini-btn" onClick={onOpenSetup}>
              {tr('Толық ПК нұсқаулығы →', 'Полный гайд ПК →')}
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="py-mini-btn"
            data-on={pathOn}
            onClick={() => setPathOn((p) => !p)}
          >
            {pathOn ? '☑ Add python.exe to PATH' : '☐ Add python.exe to PATH (Выкл)'}
          </button>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-300">
            {pathOn ? '$ python --version -> Python 3.12.7 ✓' : "$ 'python' не найден ❌"}
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ram_boxes') {
    const steps = [
      { label: 'name = "Ali" | xp = 100', boxes: [{ name: 'name', val: '"Ali"', type: 'str', col: '#5ee38f' }, { name: 'xp', val: '100', type: 'int', col: '#ffe14d' }] },
      { label: 'xp = xp + 40', boxes: [{ name: 'name', val: '"Ali"', type: 'str', col: '#5ee38f' }, { name: 'xp', val: '140', type: 'int', col: '#ffe14d' }] },
      { label: 'raw = "50" -> n = int(raw)', boxes: [{ name: 'raw', val: '"50"', type: 'str', col: '#ff7ac6' }, { name: 'n', val: '50', type: 'int', col: '#7cb7ff' }] },
    ];
    const cur = steps[ramStep % steps.length];
    return (
      <div className="py-widget-box">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase">📦 {tr('Жады қораптары (RAM)', 'Живая память RAM: пошагово')}</span>
          <button type="button" className="py-mini-btn" onClick={() => setRamStep((s) => (s + 1) % steps.length)}>
            <Play size={12} /> {tr('Келесі қадам', 'Шаг далее')}
          </button>
        </div>
        <div className="text-xs font-mono font-bold text-slate-700">{cur.label}</div>
        <div className="grid grid-cols-2 gap-2">
          {cur.boxes.map((b) => (
            <div key={b.name} className="rounded-xl bg-slate-900 text-white p-2.5 border-2 border-slate-950">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>{b.name}</span>
                <span style={{ color: b.col }}>{b.type}</span>
              </div>
              <div className="font-mono font-extrabold text-sm mt-0.5">{b.val}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'if_gate') {
    const active =
      gateScore >= 125 ? 'ALASH GRANT' : gateScore >= 95 ? 'GRANT' : gateScore >= 50 ? 'PASSED' : 'RETRY';
    return (
      <div className="py-widget-box">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase">🚦 {tr('Шартты ауыстырғыш', 'Интерактив if / elif / else')}</span>
          <strong className="text-xs font-mono">score = {gateScore} → {active}</strong>
        </div>
        <input
          type="range"
          min={20}
          max={140}
          value={gateScore}
          onChange={(e) => setGateScore(Number(e.target.value))}
          className="w-full accent-emerald-600"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] font-mono">
          {[
            ['>= 125', 'ALASH GRANT'],
            ['>= 95', 'GRANT'],
            ['>= 50', 'PASSED'],
            ['else', 'RETRY'],
          ].map(([cond, lbl]) => (
            <div
              key={lbl}
              className="px-2 py-1.5 rounded-lg border-2 font-bold text-center"
              style={{
                background: active === lbl ? '#111111' : 'rgba(17,17,17,0.06)',
                color: active === lbl ? '#5ee38f' : '#4b463e',
                borderColor: active === lbl ? '#111111' : 'transparent',
              }}
            >
              {cond}: {lbl}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'loop_stepper') {
    const nums: number[] = [];
    if (rStep !== 0) {
      for (let i = rStart; rStep > 0 ? i < rStop : i > rStop; i += rStep) {
        nums.push(i);
        if (nums.length >= 16) break;
      }
    }
    return (
      <div className="py-widget-box">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase">⚙️ range({rStart}, {rStop}, {rStep})</span>
          <span className="text-xs font-bold">{nums.length} {tr('қадам', 'итераций')}</span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <label className="flex flex-col font-bold">
            start: {rStart}
            <input type="range" min={0} max={5} value={rStart} onChange={(e) => setRStart(Number(e.target.value))} />
          </label>
          <label className="flex flex-col font-bold">
            stop: {rStop}
            <input type="range" min={2} max={14} value={rStop} onChange={(e) => setRStop(Number(e.target.value))} />
          </label>
          <label className="flex flex-col font-bold">
            step: {rStep}
            <input type="range" min={1} max={4} value={rStep} onChange={(e) => setRStep(Number(e.target.value))} />
          </label>
        </div>
        <div className="flex flex-wrap gap-1 font-mono text-xs">
          {nums.map((n, idx) => (
            <span key={idx} className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-bold">
              {n}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'slice_explorer') {
    return (
      <div className="py-widget-box">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase">🔪 word[{sStart}:{sStop}]</span>
          <span className="font-mono text-xs font-extrabold">
            &quot;{SLICE_WORD.slice(sStart, sStop).join('')}&quot;
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1 text-center font-mono">
          {SLICE_WORD.map((ch, idx) => {
            const inside = idx >= sStart && idx < sStop;
            return (
              <div
                key={idx}
                className="rounded-lg p-1.5 border-2"
                style={{
                  background: inside ? '#111111' : 'rgba(17,17,17,0.06)',
                  color: inside ? '#5ee38f' : '#334155',
                  borderColor: inside ? '#111111' : 'rgba(17,17,17,0.2)',
                }}
              >
                <div className="text-[10px] opacity-65">+{idx} / {idx - 6}</div>
                <div className="font-black text-sm">{ch}</div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
          <label>start={sStart} <input type="range" min={0} max={5} value={sStart} onChange={(e) => setSStart(Number(e.target.value))} className="w-full" /></label>
          <label>stop={sStop} <input type="range" min={1} max={6} value={sStop} onChange={(e) => setSStop(Number(e.target.value))} className="w-full" /></label>
        </div>
      </div>
    );
  }

  if (kind === 'oop_blueprint') {
    return (
      <div className="py-widget-box">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase">🏰 {tr('Тәуелсіз нысандар (self)', 'Два независимых объекта Hero')}</span>
          <button type="button" className="py-mini-btn" onClick={() => setHeroHp([100, 100])}>
            <RotateCcw size={11} /> Reset
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {['hero_1', 'hero_2'].map((name, i) => (
            <div key={name} className="rounded-xl bg-slate-900 text-white p-2.5 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-cyan-300">{name}</span>
                <span>HP: {heroHp[i]}</span>
              </div>
              <button
                type="button"
                className="py-mini-btn w-full justify-center"
                onClick={() =>
                  setHeroHp((arr) => arr.map((v, idx) => (idx === i ? Math.max(0, v - 25) : v)))
                }
              >
                .take_damage(25)
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'binary_race') {
    const binSteps = Math.ceil(Math.log2(raceN));
    return (
      <div className="py-widget-box">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase">🏎️ O(N) vs O(log₂ N)</span>
          <span className="text-xs font-mono font-bold">N = {raceN.toLocaleString('ru-RU')}</span>
        </div>
        <input
          type="range"
          min={100}
          max={1000000}
          step={1000}
          value={raceN}
          onChange={(e) => setRaceN(Number(e.target.value))}
          className="w-full"
        />
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="rounded-lg bg-rose-950/85 text-rose-200 p-2 font-bold">
            Linear O(N): ~{raceN.toLocaleString('ru-RU')} {tr('қадам', 'шагов')}
          </div>
          <div className="rounded-lg bg-emerald-950/90 text-emerald-300 p-2 font-bold">
            Binary O(log N): ≤ {binSteps} {tr('қадам', 'шагов')} 🚀
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'game_loop') {
    const phases = [
      tr('1. Input: пернетақтаны оқу', '1. Input: опрос клавиш W/A/S/D'),
      tr('2. Update: координата мен соқтығысу', '2. Update: сдвиг и столкновения'),
      tr('3. Render: экранға кадр салу', '3. Render: отрисовка 60 FPS кадра'),
    ];
    return (
      <div className="py-widget-box">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase">🎮 60 FPS Game Loop</span>
          <button type="button" className="py-mini-btn" onClick={() => setLoopPhase((p) => (p + 1) % 3)}>
            <Plus size={11} /> {tr('Келесі фаза', 'Шаг кадра')}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px] font-bold">
          {phases.map((label, i) => (
            <div
              key={label}
              className="rounded-lg px-2 py-1.5 border-2"
              style={{
                background: loopPhase === i ? '#111111' : 'rgba(17,17,17,0.06)',
                color: loopPhase === i ? '#ff7ac6' : '#4b463e',
                borderColor: loopPhase === i ? '#111111' : 'transparent',
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 'ml_line'
  const pts = [
    { x: 2, y: 60 },
    { x: 4, y: 90 },
    { x: 6, y: 120 },
  ];
  const err = Math.round(
    pts.reduce((acc, p) => acc + Math.abs(p.y - (mlW * p.x + mlB)), 0) / pts.length,
  );
  return (
    <div className="py-widget-box">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-black uppercase flex items-center gap-1">
          <Sliders size={12} /> y = {mlW}*x + {mlB}
        </span>
        <span className="text-xs font-extrabold">
          {tr('Орташа қате:', 'Ошибка MAE:')} {err} {err === 0 && <CheckCircle2 size={12} className="inline text-emerald-700" />}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
        <label>weight={mlW} <input type="range" min={5} max={25} value={mlW} onChange={(e) => setMlW(Number(e.target.value))} className="w-full" /></label>
        <label>bias={mlB} <input type="range" min={0} max={50} value={mlB} onChange={(e) => setMlB(Number(e.target.value))} className="w-full" /></label>
      </div>
    </div>
  );
};
