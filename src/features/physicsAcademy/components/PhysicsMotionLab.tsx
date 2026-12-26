import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Compass, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { PhysLang } from '../types';

interface PhysicsMotionLabProps {
  language: PhysLang;
}

export const PhysicsMotionLab: React.FC<PhysicsMotionLabProps> = ({ language }) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [labTab, setLabTab] = useState<'linear' | 'projectile'>('linear');

  // --- SUB-LAB 1: LINEAR MOTION & LIVE GRAPHS ---
  const [v0, setV0] = useState(4);
  const [acc, setAcc] = useState(2);
  const [time, setTime] = useState(6);
  const [playingLinear, setPlayingLinear] = useState(false);
  const maxT = 8;

  useEffect(() => {
    if (!playingLinear || labTab !== 'linear') return;
    const id = window.setInterval(() => {
      setTime((prev) => {
        const next = +(prev + 0.1).toFixed(2);
        if (next >= maxT) {
          setPlayingLinear(false);
          return maxT;
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [playingLinear, labTab]);

  const linearStats = useMemo(() => {
    const vNow = v0 + acc * time;
    const sNow = v0 * time + 0.5 * acc * time * time;
    const turnT = acc !== 0 ? -v0 / acc : null;
    const hasTurn = turnT !== null && turnT > 0.05 && turnT < maxT;
    // Compute actual total path (distance) even when turning around
    let dist = Math.abs(sNow);
    if (hasTurn && turnT !== null && time > turnT) {
      const sTurn = v0 * turnT + 0.5 * acc * turnT * turnT;
      dist = Math.abs(sTurn) + Math.abs(sNow - sTurn);
    }
    const mode =
      Math.abs(acc) < 0.01
        ? t('Бірқалыпты (a = 0)', 'Равномерное (a = 0)')
        : vNow * acc > 0
          ? t('Үдемелі (v·a > 0)', 'Разгон (v·a > 0)')
          : vNow * acc < 0
            ? t('Тежелу (v·a < 0)', 'Торможение (v·a < 0)')
            : t('Бұрылыс нүктесі (v = 0)', 'Точка разворота (v = 0)');
    return { vNow, sNow, dist, turnT, hasTurn, mode };
  }, [v0, acc, time, language]);

  // SVG coordinate helpers for x(t) and v(t)
  const linearGraphPoints = useMemo(() => {
    const steps = 40;
    const xs: Array<{ t: number; x: number; v: number }> = [];
    for (let i = 0; i <= steps; i++) {
      const ti = (i / steps) * maxT;
      xs.push({ t: ti, x: v0 * ti + 0.5 * acc * ti * ti, v: v0 + acc * ti });
    }
    const xVals = xs.map((p) => p.x);
    const vVals = xs.map((p) => p.v);
    const xMin = Math.min(0, ...xVals) - 5;
    const xMax = Math.max(20, ...xVals) + 5;
    const vMin = Math.min(-10, ...vVals) - 4;
    const vMax = Math.max(15, ...vVals) + 4;

    const mapT = (ti: number) => 36 + (ti / maxT) * 244;
    const mapX = (xi: number) => 128 - ((xi - xMin) / (xMax - xMin || 1)) * 108;
    const mapV = (vi: number) => 128 - ((vi - vMin) / (vMax - vMin || 1)) * 108;

    const xPath = xs.map((p, i) => `${i === 0 ? 'M' : 'L'}${mapT(p.t).toFixed(1)},${mapX(p.x).toFixed(1)}`).join(' ');
    const vPath = xs.map((p, i) => `${i === 0 ? 'M' : 'L'}${mapT(p.t).toFixed(1)},${mapV(p.v).toFixed(1)}`).join(' ');
    const zeroVY = mapV(0);
    const zeroXY = mapX(0);

    // Shaded area polygon under v(t) from 0 to current time
    const areaPoly = [
      `${mapT(0).toFixed(1)},${zeroVY.toFixed(1)}`,
      `${mapT(0).toFixed(1)},${mapV(v0).toFixed(1)}`,
      `${mapT(time).toFixed(1)},${mapV(linearStats.vNow).toFixed(1)}`,
      `${mapT(time).toFixed(1)},${zeroVY.toFixed(1)}`,
    ].join(' ');

    return { xPath, vPath, areaPoly, zeroVY, zeroXY, mapT, mapX, mapV, xMin, xMax };
  }, [v0, acc, time, linearStats.vNow]);

  // --- SUB-LAB 2: PROJECTILE & CIRCULAR ACCELERATION ---
  const [projV0, setProjV0] = useState(25);
  const [angleDeg, setAngleDeg] = useState(45);
  const [gravity, setGravity] = useState<number>(10);
  const [flightFrac, setFlightFrac] = useState(0.5);
  const [playingProj, setPlayingProj] = useState(false);

  // Circular acceleration micro-panel
  const [circR, setCircR] = useState(0.5);
  const [circOmega, setCircOmega] = useState(2);
  const [circEps, setCircEps] = useState(2);

  useEffect(() => {
    if (!playingProj || labTab !== 'projectile') return;
    const id = window.setInterval(() => {
      setFlightFrac((prev) => {
        const next = +(prev + 0.02).toFixed(3);
        if (next >= 1) {
          setPlayingProj(false);
          return 1;
        }
        return next;
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [playingProj, labTab]);

  const proj = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const vx = projV0 * Math.cos(rad);
    const vy0 = projV0 * Math.sin(rad);
    const tTotal = (2 * vy0) / gravity;
    const hMax = (vy0 * vy0) / (2 * gravity);
    const rangeL = vx * tTotal;
    const rApex = (vx * vx) / gravity;

    const tCur = flightFrac * tTotal;
    const curX = vx * tCur;
    const curY = Math.max(0, vy0 * tCur - 0.5 * gravity * tCur * tCur);
    const curVy = vy0 - gravity * tCur;
    const curSpeed = Math.hypot(vx, curVy);

    // Complementary angle (90 - alpha) ghost trajectory
    const compRad = ((90 - angleDeg) * Math.PI) / 180;
    const compVx = projV0 * Math.cos(compRad);
    const compVy0 = projV0 * Math.sin(compRad);
    const compT = (2 * compVy0) / gravity;

    const maxRangeScale = Math.max(100, (projV0 * projV0) / Math.min(gravity, 9.8) * 1.08);
    const maxHeightScale = Math.max(45, (projV0 * projV0) / (2 * Math.min(gravity, 9.8)) * 1.15);
    const sx = (x: number) => 42 + (x / maxRangeScale) * 440;
    const sy = (y: number) => 222 - (y / maxHeightScale) * 184;

    const buildArc = (vxi: number, vyi: number, tt: number) => {
      const pts: string[] = [];
      for (let i = 0; i <= 40; i++) {
        const ti = (i / 40) * tt;
        pts.push(`${i === 0 ? 'M' : 'L'}${sx(vxi * ti).toFixed(1)},${sy(Math.max(0, vyi * ti - 0.5 * gravity * ti * ti)).toFixed(1)}`);
      }
      return pts.join(' ');
    };

    return {
      vx,
      vy0,
      tTotal,
      hMax,
      rangeL,
      rApex,
      tCur,
      curX,
      curY,
      curVy,
      curSpeed,
      mainPath: buildArc(vx, vy0, tTotal),
      compPath: buildArc(compVx, compVy0, compT),
      sx,
      sy,
    };
  }, [projV0, angleDeg, gravity, flightFrac]);

  const circ = useMemo(() => {
    const aT = circEps * circR;
    const aN = circOmega * circOmega * circR;
    const aTotal = Math.hypot(aT, aN);
    const linV = circOmega * circR;
    return { aT, aN, aTotal, linV };
  }, [circR, circOmega, circEps]);

  // --- BRILLIANT-STYLE MICRO-CHALLENGE ---
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [showExp, setShowExp] = useState(false);

  const challenges = [
    {
      q: {
        kk: 'Симуляторда v₀ = 0, a = 10 м/с² қойсақ, 1-ші, 2-ші және 3-ші секундтардағы жүрілген жолдардың қатынасы қандай болады?',
        ru: 'Если задать в симуляторе v₀ = 0 и a = 10 м/с², как относятся пути за 1-ю, 2-ю и 3-ю секунды?',
      },
      opts: [
        { kk: '1 : 2 : 3', ru: '1 : 2 : 3' },
        { kk: '1 : 3 : 5 (5 м, 15 м, 25 м)', ru: '1 : 3 : 5 (5 м, 15 м, 25 м)' },
        { kk: '1 : 4 : 9', ru: '1 : 4 : 9' },
      ],
      ans: 1,
      exp: {
        kk: '1 : 4 : 9 — бұл басынан бастап ЖИНАҚТАЛҒАН жолдар (t²). Ал ӘРБІР ЖЕКЕ секундтағы жолдар тақ сандар қатарына тең: 1 : 3 : 5 (Галилей заңы)!',
        ru: '1 : 4 : 9 — это накопленные пути с начала (t²). А пути за КАЖДУЮ ОТДЕЛЬНУЮ секунду относятся как нечётные числа 1 : 3 : 5 (закон Галилея)!',
      },
    },
    {
      q: {
        kk: 'Баллистика симуляторында 30° бұрышпен лақтырылған снарядпен БІРДЕЙ L қашықтыққа түсу үшін тағы қандай бұрышпен лақтыру керек?',
        ru: 'Под каким вторым углом нужно бросить снаряд с той же v₀, чтобы он упал на ту же дальность L, что и при 30°?',
      },
      opts: [
        { kk: '45°', ru: '45°' },
        { kk: '60° (себебі 90° − 30° = 60°)', ru: '60° (так как 90° − 30° = 60°)' },
        { kk: '75°', ru: '75°' },
      ],
      ans: 1,
      exp: {
        kk: 'L = v₀²·sin(2α) / g формуласында sin(2·30°) = sin60° және sin(2·60°) = sin120° = sin60°. Сондықтан 30° пен 60° дәл бір нүктеге түседі (пунктирлі қисықты қара)!',
        ru: 'В формуле L = v₀²·sin(2α) / g имеем sin(60°) = sin(120°). Поэтому парные углы α и 90°−α (30° и 60°) дают одинаковую дальность L!',
      },
    },
  ];

  const curChallenge = challenges[challengeIdx];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="phys-sim-shell">
        {/* Mode Switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setLabTab('linear')}
              className="phys-btn"
              style={{
                background: labTab === 'linear' ? '#1d4ed8' : 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                borderColor: labTab === 'linear' ? '#38bdf8' : 'rgba(255,255,255,0.16)',
              }}
            >
              <Activity size={15} /> {t('1-зертхана: Қозғалыс және x(t), v(t), a(t) графиктері', 'Лаборатория 1: Движение и графики x(t), v(t), a(t)')}
            </button>
            <button
              type="button"
              onClick={() => setLabTab('projectile')}
              className="phys-btn"
              style={{
                background: labTab === 'projectile' ? '#0284c7' : 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                borderColor: labTab === 'projectile' ? '#38bdf8' : 'rgba(255,255,255,0.16)',
              }}
            >
              <Compass size={15} /> {t('2-зертхана: Баллистика және Шеңбер (a_τ, a_n)', 'Лаборатория 2: Баллистика и Окружность (a_τ, a_n)')}
            </button>
          </div>
          <span style={{ fontSize: 11.5, color: '#7dd3fc', fontWeight: 700 }}>
            ✦ {t('Интерактивті физика симуляторы (нақты формулалар)', 'Интерактивный физический симулятор в реальном времени')}
          </span>
        </div>

        {/* === SUB-LAB 1: LINEAR MOTION === */}
        {labTab === 'linear' && (
          <div className="phys-sim-grid">
            <div className="phys-sim-stage" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Live 1D Motion Track */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#94a3b8', marginBottom: 4 }}>
                  <span>{t('Тірі координата осі Ox (векторлар: көк = v⃗, сары = a⃗)', 'Живая ось Ox (векторы: голубой = v⃗, жёлтый = a⃗)')}</span>
                  <strong style={{ color: '#38bdf8' }}>{linearStats.mode}</strong>
                </div>
                <svg viewBox="0 0 520 76" style={{ width: '100%', height: 76, background: '#070d1a', borderRadius: 10, border: '1px solid #1e293b' }}>
                  <line x1="28" y1="46" x2="496" y2="46" stroke="#334155" strokeWidth="2" />
                  {[0, 0.25, 0.5, 0.75, 1].map((f, idx) => {
                    const xVal = linearGraphPoints.xMin + f * (linearGraphPoints.xMax - linearGraphPoints.xMin);
                    const px = 28 + f * 468;
                    return (
                      <g key={idx}>
                        <line x1={px} y1="40" x2={px} y2="52" stroke="#475569" strokeWidth="1.5" />
                        <text x={px} y="66" fill="#64748b" fontSize="10" textAnchor="middle">{xVal.toFixed(0)} м</text>
                      </g>
                    );
                  })}
                  {/* Moving Body */}
                  {(() => {
                    const norm = (linearStats.sNow - linearGraphPoints.xMin) / (linearGraphPoints.xMax - linearGraphPoints.xMin || 1);
                    const cx = 28 + Math.max(0, Math.min(1, norm)) * 468;
                    const vLen = Math.max(-75, Math.min(75, linearStats.vNow * 2.2));
                    const aLen = Math.max(-55, Math.min(55, acc * 4.5));
                    return (
                      <g>
                        {/* Velocity arrow */}
                        {Math.abs(vLen) > 3 && (
                          <line x1={cx} y1="26" x2={cx + vLen} y2="26" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
                        )}
                        {/* Accel arrow */}
                        {Math.abs(aLen) > 3 && (
                          <line x1={cx} y1="14" x2={cx + aLen} y2="14" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 2" />
                        )}
                        <circle cx={cx} cy="46" r="10" fill="#2563eb" stroke="#93c5fd" strokeWidth="2.5" />
                        <text x={cx} y="22" fill="#38bdf8" fontSize="10" fontWeight="700" textAnchor="middle">
                          v={linearStats.vNow.toFixed(1)}
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              </div>

              {/* Synchronized x(t) and v(t) SVG Charts */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
                {/* x(t) Parabola */}
                <div style={{ background: '#070d1a', borderRadius: 12, padding: 10, border: '1px solid #1e293b' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#93c5fd', marginBottom: 4 }}>
                    x(t) = {v0}t {acc >= 0 ? '+' : '−'} {(Math.abs(acc) / 2).toFixed(1)}t²
                  </div>
                  <svg viewBox="0 0 296 146" style={{ width: '100%', height: 146 }}>
                    <line x1="36" y1="14" x2="36" y2="132" stroke="#475569" strokeWidth="1.2" />
                    <line x1="32" y1={linearGraphPoints.zeroXY} x2="286" y2={linearGraphPoints.zeroXY} stroke="#475569" strokeWidth="1.2" />
                    <path d={linearGraphPoints.xPath} fill="none" stroke="#60a5fa" strokeWidth="2.5" />
                    {linearStats.hasTurn && linearStats.turnT !== null && (
                      <circle
                        cx={linearGraphPoints.mapT(linearStats.turnT)}
                        cy={linearGraphPoints.mapX(v0 * linearStats.turnT + 0.5 * acc * linearStats.turnT * linearStats.turnT)}
                        r="4"
                        fill="#f43f5e"
                      />
                    )}
                    <circle
                      cx={linearGraphPoints.mapT(time)}
                      cy={linearGraphPoints.mapX(linearStats.sNow)}
                      r="5.5"
                      fill="#38bdf8"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text x="278" y="141" fill="#94a3b8" fontSize="10">t, c</text>
                    <text x="10" y="20" fill="#94a3b8" fontSize="10">x, м</text>
                  </svg>
                </div>

                {/* v(t) Line + Shaded Area = S */}
                <div style={{ background: '#070d1a', borderRadius: 12, padding: 10, border: '1px solid #1e293b' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: '#34d399', marginBottom: 4 }}>
                    v_x(t) = {v0} {acc >= 0 ? '+' : '−'} {Math.abs(acc)}t · {t('Аудан = s', 'Площадь = s')}
                  </div>
                  <svg viewBox="0 0 296 146" style={{ width: '100%', height: 146 }}>
                    <line x1="36" y1="14" x2="36" y2="132" stroke="#475569" strokeWidth="1.2" />
                    <line x1="32" y1={linearGraphPoints.zeroVY} x2="286" y2={linearGraphPoints.zeroVY} stroke="#475569" strokeWidth="1.2" />
                    <polygon points={linearGraphPoints.areaPoly} fill="rgba(52, 211, 153, 0.24)" stroke="#10b981" strokeWidth="1" strokeDasharray="3 2" />
                    <path d={linearGraphPoints.vPath} fill="none" stroke="#34d399" strokeWidth="2.5" />
                    <circle
                      cx={linearGraphPoints.mapT(time)}
                      cy={linearGraphPoints.mapV(linearStats.vNow)}
                      r="5.5"
                      fill="#34d399"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text x="160" y="24" fill="#6ee7b7" fontSize="10" fontWeight="700">
                      tgα = a = {acc} м/с²
                    </text>
                    <text x="278" y="141" fill="#94a3b8" fontSize="10">t, c</text>
                    <text x="6" y="20" fill="#94a3b8" fontSize="10">v, м/с</text>
                  </svg>
                </div>
              </div>

              {/* Galileo 1:3:5 Strip when v0 === 0 && acc > 0 */}
              {v0 === 0 && acc > 0 && (
                <div style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(52, 211, 153, 0.4)', fontSize: 12, color: '#a7f3d0' }}>
                  <strong>✦ {t('Галилейдің 1 : 3 : 5 : 7 заңы іске қосылды (v₀ = 0):', 'Закон Галилея 1 : 3 : 5 : 7 активен (v₀ = 0):')}</strong>{' '}
                  1-с = <b>{(0.5 * acc).toFixed(1)} м</b> · 2-с = <b>{(1.5 * acc).toFixed(1)} м</b> · 3-с = <b>{(2.5 * acc).toFixed(1)} м</b> · 4-с = <b>{(3.5 * acc).toFixed(1)} м</b>
                </div>
              )}
            </div>

            {/* Linear Controls & Live Readouts */}
            <div className="phys-sim-controls">
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="phys-btn phys-btn--primary"
                  onClick={() => {
                    if (time >= maxT) setTime(0);
                    setPlayingLinear((p) => !p);
                  }}
                >
                  {playingLinear ? <Pause size={14} /> : <Play size={14} />} {playingLinear ? t('Тоқтату', 'Пауза') : t('Іске қосу', 'Запустить')}
                </button>
                <button
                  type="button"
                  className="phys-btn"
                  style={{ background: 'rgba(255,255,255,0.08)', color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.16)' }}
                  onClick={() => {
                    setPlayingLinear(false);
                    setV0(4);
                    setAcc(2);
                    setTime(6);
                  }}
                >
                  <RotateCcw size={14} /> {t('Қалпына келтіру', 'Сброс')}
                </button>
              </div>

              {/* Quick ҰБТ Presets */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => { setPlayingLinear(false); setV0(0); setAcc(10); setTime(4); }}
                  style={{ padding: '4px 9px', borderRadius: 999, border: '1px solid #334155', background: '#1e293b', color: '#7dd3fc', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                >
                  {t('Еркін түсу (1:3:5)', 'Своб. падение (1:3:5)')}
                </button>
                <button
                  type="button"
                  onClick={() => { setPlayingLinear(false); setV0(20); setAcc(-4); setTime(5); }}
                  style={{ padding: '4px 9px', borderRadius: 999, border: '1px solid #334155', background: '#1e293b', color: '#fcd34d', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                >
                  {t('Тежелу (s = 50 м)', 'Торможение (s = 50 м)')}
                </button>
                <button
                  type="button"
                  onClick={() => { setPlayingLinear(false); setV0(12); setAcc(-4); setTime(6); }}
                  style={{ padding: '4px 9px', borderRadius: 999, border: '1px solid #334155', background: '#1e293b', color: '#fda4af', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                >
                  {t('Бұрылыс (s ≠ жол!)', 'Разворот (s ≠ путь!)')}
                </button>
              </div>

              <div className="phys-slider-row">
                <div className="phys-slider-head">
                  <span>{t('Бастапқы жылдамдық v₀', 'Начальная скорость v₀')}</span>
                  <span className="phys-slider-val">{v0} м/с</span>
                </div>
                <input type="range" min={-15} max={25} step={1} value={v0} onChange={(e) => setV0(Number(e.target.value))} />
              </div>

              <div className="phys-slider-row">
                <div className="phys-slider-head">
                  <span>{t('Үдеу a_x', 'Ускорение a_x')}</span>
                  <span className="phys-slider-val">{acc} м/с²</span>
                </div>
                <input type="range" min={-8} max={10} step={0.5} value={acc} onChange={(e) => setAcc(Number(e.target.value))} />
              </div>

              <div className="phys-slider-row">
                <div className="phys-slider-head">
                  <span>{t('Уақыт t', 'Время t')}</span>
                  <span className="phys-slider-val">{time.toFixed(1)} с</span>
                </div>
                <input type="range" min={0} max={maxT} step={0.1} value={time} onChange={(e) => setTime(Number(e.target.value))} />
              </div>

              <div className="phys-sim-readout-grid">
                <div className="phys-readout-box">
                  <span>{t('Жылдамдық v(t)', 'Скорость v(t)')}</span>
                  <strong>{linearStats.vNow.toFixed(1)} м/с</strong>
                </div>
                <div className="phys-readout-box">
                  <span>{t('Орын ауыстыру s_x', 'Перемещение s_x')}</span>
                  <strong>{linearStats.sNow.toFixed(1)} м</strong>
                </div>
                <div className="phys-readout-box">
                  <span>{t('Толық жол (скаляр)', 'Полный путь (скаляр)')}</span>
                  <strong style={{ color: '#34d399' }}>{linearStats.dist.toFixed(1)} м</strong>
                </div>
                <div className="phys-readout-box">
                  <span>{t('Δv = a · t', 'Δv = a · t')}</span>
                  <strong style={{ color: '#fbbf24' }}>{(acc * time).toFixed(1)} м/с</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === SUB-LAB 2: PROJECTILE + CIRCULAR MOTION === */}
        {labTab === 'projectile' && (
          <div className="phys-sim-grid">
            <div className="phys-sim-stage" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, fontSize: 11.5, color: '#94a3b8' }}>
                <span>{t('Баллистика параболасы (пунктир = 90° − α салыстыруы)', 'Парабола баллистики (пунктир = парный угол 90° − α)')}</span>
                <strong style={{ color: '#38bdf8' }}>α = {angleDeg}° · 90°−α = {90 - angleDeg}°</strong>
              </div>
              <svg viewBox="0 0 510 248" style={{ width: '100%', height: 248, background: '#070d1a', borderRadius: 12, border: '1px solid #1e293b' }}>
                {/* Ground & axes */}
                <line x1="42" y1="222" x2="492" y2="222" stroke="#475569" strokeWidth="2" />
                <line x1="42" y1="24" x2="42" y2="222" stroke="#475569" strokeWidth="1.5" />
                {/* Complementary angle trajectory */}
                <path d={proj.compPath} fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
                {/* Main trajectory */}
                <path d={proj.mainPath} fill="none" stroke="#38bdf8" strokeWidth="3" />
                {/* Apex height marker */}
                <line
                  x1={proj.sx(proj.rangeL / 2)}
                  y1={proj.sy(0)}
                  x2={proj.sx(proj.rangeL / 2)}
                  y2={proj.sy(proj.hMax)}
                  stroke="#f59e0b"
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                />
                <text x={proj.sx(proj.rangeL / 2) + 6} y={proj.sy(proj.hMax) + 12} fill="#fcd34d" fontSize="10.5" fontWeight="700">
                  H = {proj.hMax.toFixed(1)} м
                </text>
                {/* Projectile dot + vx / vy vectors */}
                {(() => {
                  const px = proj.sx(proj.curX);
                  const py = proj.sy(proj.curY);
                  return (
                    <g>
                      <line x1={px} y1={py} x2={px + proj.vx * 1.4} y2={py} stroke="#34d399" strokeWidth="2.4" />
                      <line x1={px} y1={py} x2={px} y2={py - proj.curVy * 1.4} stroke="#fb7185" strokeWidth="2.4" />
                      <circle cx={px} cy={py} r="6.5" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
                    </g>
                  );
                })()}
                <text x={Math.min(440, proj.sx(proj.rangeL))} y="238" fill="#7dd3fc" fontSize="11" fontWeight="800" textAnchor="middle">
                  L = {proj.rangeL.toFixed(1)} м
                </text>
                <text x="10" y="28" fill="#94a3b8" fontSize="10">y, м</text>
                <text x="480" y="216" fill="#94a3b8" fontSize="10">x, м</text>
              </svg>

              {/* Circular motion vector triangle micro-visualizer */}
              <div style={{ padding: 12, borderRadius: 12, background: '#070d1a', border: '1px solid #1e293b', display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <strong style={{ fontSize: 12.5, color: '#93c5fd' }}>
                    {t('Шеңбер бойымен қозғалыс үдеулері: a = √(a_τ² + a_n²)', 'Ускорения на окружности: a = √(a_τ² + a_n²)')}
                  </strong>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 11.5, color: '#cbd5e1' }}>
                    <label>R={circR}м <input type="range" min={0.2} max={2} step={0.1} value={circR} onChange={(e) => setCircR(Number(e.target.value))} style={{ width: 65 }} /></label>
                    <label>ω={circOmega} <input type="range" min={1} max={5} step={0.5} value={circOmega} onChange={(e) => setCircOmega(Number(e.target.value))} style={{ width: 65 }} /></label>
                    <label>ε={circEps} <input type="range" min={0} max={5} step={0.5} value={circEps} onChange={(e) => setCircEps(Number(e.target.value))} style={{ width: 65 }} /></label>
                  </div>
                  <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#e2e8f0' }}>
                    v = <b>{circ.linV.toFixed(2)}</b> м/с · <span style={{ color: '#fbbf24' }}>a_τ(a_ж) = {circ.aT.toFixed(2)}</span> · <span style={{ color: '#38bdf8' }}>a_n(a_ц.т.) = {circ.aN.toFixed(2)}</span> · <span style={{ color: '#34d399' }}>a = {circ.aTotal.toFixed(2)} м/с²</span>
                  </div>
                </div>
                <svg viewBox="0 0 92 92" style={{ width: 84, height: 84, flexShrink: 0 }}>
                  <circle cx="46" cy="46" r="32" fill="none" stroke="#334155" strokeWidth="2" />
                  <circle cx="46" cy="14" r="5" fill="#38bdf8" />
                  {/* a_n inward */}
                  <line x1="46" y1="14" x2="46" y2={14 + Math.min(34, circ.aN * 6)} stroke="#38bdf8" strokeWidth="2.5" />
                  {/* a_tau tangent */}
                  <line x1="46" y1="14" x2={46 + Math.min(34, circ.aT * 8)} y2="14" stroke="#fbbf24" strokeWidth="2.5" />
                  {/* total a */}
                  <line x1="46" y1="14" x2={46 + Math.min(34, circ.aT * 8)} y2={14 + Math.min(34, circ.aN * 6)} stroke="#34d399" strokeWidth="2.5" />
                </svg>
              </div>
            </div>

            {/* Projectile Controls */}
            <div className="phys-sim-controls">
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="phys-btn phys-btn--cyan"
                  onClick={() => {
                    if (flightFrac >= 1) setFlightFrac(0);
                    setPlayingProj((p) => !p);
                  }}
                >
                  {playingProj ? <Pause size={14} /> : <Play size={14} />} {playingProj ? t('Тоқтату', 'Пауза') : t('Ұшыру', 'Запуск')}
                </button>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {[
                    { g: 10, lbl: 'g=10' },
                    { g: 9.8, lbl: 'g=9.8' },
                    { g: 1.6, lbl: t('Ай 1.6', 'Луна 1.6') },
                  ].map((item) => (
                    <button
                      key={item.g}
                      type="button"
                      onClick={() => setGravity(item.g)}
                      style={{
                        padding: '5px 8px',
                        borderRadius: 8,
                        border: `1px solid ${gravity === item.g ? '#38bdf8' : '#334155'}`,
                        background: gravity === item.g ? '#0369a1' : '#1e293b',
                        color: '#ffffff',
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {item.lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="phys-slider-row">
                <div className="phys-slider-head">
                  <span>{t('Бастапқы жылдамдық v₀', 'Начальная скорость v₀')}</span>
                  <span className="phys-slider-val">{projV0} м/с</span>
                </div>
                <input type="range" min={10} max={40} step={1} value={projV0} onChange={(e) => setProjV0(Number(e.target.value))} />
              </div>

              <div className="phys-slider-row">
                <div className="phys-slider-head">
                  <span>{t('Лақтыру бұрышы α', 'Угол броска α')}</span>
                  <span className="phys-slider-val">{angleDeg}°</span>
                </div>
                <input type="range" min={15} max={85} step={5} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} />
              </div>

              <div className="phys-slider-row">
                <div className="phys-slider-head">
                  <span>{t('Ұшу мезеті (t / T)', 'Момент полёта (t / T)')}</span>
                  <span className="phys-slider-val">{proj.tCur.toFixed(2)} с / {proj.tTotal.toFixed(2)} с</span>
                </div>
                <input type="range" min={0} max={1} step={0.02} value={flightFrac} onChange={(e) => setFlightFrac(Number(e.target.value))} />
              </div>

              <div className="phys-sim-readout-grid">
                <div className="phys-readout-box">
                  <span>H_max</span>
                  <strong style={{ color: '#fcd34d' }}>{proj.hMax.toFixed(1)} м</strong>
                </div>
                <div className="phys-readout-box">
                  <span>{t('Қашықтық L', 'Дальность L')}</span>
                  <strong>{proj.rangeL.toFixed(1)} м</strong>
                </div>
                <div className="phys-readout-box">
                  <span>v_x = v₀cosα</span>
                  <strong style={{ color: '#34d399' }}>{proj.vx.toFixed(1)} м/с</strong>
                </div>
                <div className="phys-readout-box">
                  <span>{t('Төбе радиусы R_A', 'Радиус R_A')}</span>
                  <strong style={{ color: '#c4b5fd' }}>{proj.rApex.toFixed(1)} м</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Brilliant-Style Interactive Micro-Challenge */}
      <div className="phys-brilliant-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <Sparkles size={14} /> {t(`Зертханалық блиц-тексеру (${challengeIdx + 1}/${challenges.length})`, `Лабораторный блиц-челлендж (${challengeIdx + 1}/${challenges.length})`)}
          </span>
          <button
            type="button"
            className="phys-btn"
            onClick={() => {
              setChallengeIdx((i) => (i + 1) % challenges.length);
              setPickedOpt(null);
              setChecked(false);
              setShowExp(false);
            }}
          >
            {t('Келесі блиц →', 'Следующий блиц →')}
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 15, fontWeight: 700, lineHeight: 1.5 }}>
          {language === 'ru' ? curChallenge.q.ru : curChallenge.q.kk}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
          {curChallenge.opts.map((opt, idx) => {
            const isSel = pickedOpt === idx;
            const isCorrect = checked && idx === curChallenge.ans;
            const isWrong = checked && isSel && idx !== curChallenge.ans;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setPickedOpt(idx);
                  setChecked(false);
                }}
                style={{
                  textAlign: 'left',
                  padding: '11px 13px',
                  borderRadius: 12,
                  border: `1.5px solid ${isCorrect ? '#059669' : isWrong ? '#dc2626' : isSel ? '#1d4ed8' : '#cbd5e1'}`,
                  background: isCorrect ? '#ecfdf5' : isWrong ? '#fef2f2' : isSel ? '#eff6ff' : '#ffffff',
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  color: '#0f172a',
                }}
              >
                {language === 'ru' ? opt.ru : opt.kk}
              </button>
            );
          })}
        </div>

        <div className="phys-brilliant-actions">
          <button
            type="button"
            className="phys-brilliant-check"
            disabled={pickedOpt === null}
            style={{ opacity: pickedOpt === null ? 0.5 : 1 }}
            onClick={() => setChecked(true)}
          >
            ▶ {t('Тексеру (Check)', 'Проверить (Check)')}
          </button>
          <button
            type="button"
            className="phys-brilliant-explain"
            onClick={() => setShowExp((s) => !s)}
          >
            {showExp ? t('Түсіндірмені жасыру', 'Скрыть объяснение') : t('Түсіндірмені көрсету (Show explanation)', 'Показать объяснение (Show explanation)')}
          </button>
          {checked && (
            <span style={{ fontSize: 13.5, fontWeight: 800, color: pickedOpt === curChallenge.ans ? '#059669' : '#dc2626' }}>
              {pickedOpt === curChallenge.ans
                ? t('✓ Дұрыс! Симулятордағы заңдылықты дәл таптың.', '✓ Верно! Ты точно понял закономерность.')
                : t('✗ Қайта тексер — симулятордағы мәндерді салыстырып көр.', '✗ Попробуй ещё раз — сверь с симулятором.')}
            </span>
          )}
        </div>

        {showExp && (
          <div style={{ padding: '12px 14px', borderRadius: 12, background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: 13.5, lineHeight: 1.55, color: '#1e293b' }}>
            {language === 'ru' ? curChallenge.exp.ru : curChallenge.exp.kk}
          </div>
        )}
      </div>
    </div>
  );
};
