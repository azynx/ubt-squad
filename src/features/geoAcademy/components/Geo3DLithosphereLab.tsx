import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Globe2, HelpCircle, Layers, Play, XCircle } from 'lucide-react';
import type { GeoLang } from '../types';
import '../geoAcademy.css';

type PlateMode = 'divergence' | 'subduction' | 'collision' | 'transform';

interface Geo3DLithosphereLabProps {
  language: GeoLang;
}

export const Geo3DLithosphereLab: React.FC<Geo3DLithosphereLabProps> = ({ language }) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [labTab, setLabTab] = useState<'earth3d' | 'plates'>('earth3d');

  // 3D Cutaway Earth State
  const [depthKm, setDepthKm] = useState(140);

  // Plate Tectonics Simulator State
  const [plateMode, setPlateMode] = useState<PlateMode>('collision');
  const [plateShift, setPlateShift] = useState(55);

  // Brilliant-style Interactive Check Puzzle
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const layerInfo = useMemo(() => {
    if (depthKm <= 40) {
      return {
        name: t('Жер қыртысы (Материктік: 30–80 км / Мұхиттық: 5–10 км)', 'Земная кора (Материковая: 30–80 км / Океаническая: 5–10 км)'),
        state: t('Қатты · Шөгінді + Гранит + Базальт', 'Твёрдая · Осадочный + Гранит + Базальт'),
        temp: Math.round(15 + (depthKm * 1000 / 100) * 3),
        pWave: 6.9,
        sWave: 3.8,
        color: '#84cc16',
        note: t('Тереңдеген сайын әр 100 м-де +3°C. 40 км шамасында Мохоровичич шегарасы өтеді.', 'Рост +3°C на каждые 100 м. Около 35–40 км проходит граница Мохоровичича.'),
      };
    }
    if (depthKm <= 350) {
      return {
        name: t('Астеносфера (Жоғарғы мантия, 50–350 км)', 'Астеносфера (Верхняя мантия, 50–350 км)'),
        state: t('Пластикалық-тұтқыр · Магма ошақтары', 'Пластично-вязкая · Очаги магмы'),
        temp: 1200,
        pWave: 8.1,
        sWave: 4.4,
        color: '#f97316',
        note: t('Мохо шегарасынан кейін толқын жылдамдығы 7,9–8,2 км/с-қа күрт артады. Литосфералық тақталар дәл осы қабат үстімен сырғиды!', 'После границы Мохо скорость скачет до 7,9–8,2 км/с. По астеносфере скользят плиты!'),
      };
    }
    if (depthKm <= 2900) {
      return {
        name: t('Төменгі мантия (900–2900 км · 67% масса, 83% көлем)', 'Нижняя мантия (900–2900 км · 67% массы, 83% объёма)'),
        state: t('Қатты кристалды (оливин, пироксен)', 'Твёрдо-кристаллическая (оливин, пироксен)'),
        temp: Math.round(1400 + ((depthKm - 350) / 2550) * 1100),
        pWave: 12.6,
        sWave: 6.9,
        color: '#dc2626',
        note: t('Температура 2500°C-қа жетсе де, аса жоғары қысым затты қатты күйде ұстап тұрады.', 'Несмотря на температуру до 2500°C, гигантское давление удерживает вещество твёрдым.'),
      };
    }
    if (depthKm <= 5150) {
      return {
        name: t('Сыртқы ядро (2900–5150 км)', 'Внешнее ядро (2900–5150 км)'),
        state: t('СҰЙЫҚ · Балқыған темір-никель', 'ЖИДКОЕ · Расплавленное железо-никель'),
        temp: Math.round(3600 + ((depthKm - 2900) / 2250) * 1000),
        pWave: 9.2,
        sWave: 0.0,
        color: '#fbbf24',
        note: t('НАЗАР АУДАР: 2900 км-де көлденең S-толқын 0 км/с-қа түсіп сөнеді! Бұл сыртқы ядроның СҰЙЫҚ екенінің басты дәлелі.', 'ВАЖНО: на глубине 2900 км скорость S-волн падает до 0 км/с! Это доказывает, что внешнее ядро ЖИДКОЕ.'),
      };
    }
    return {
      name: t('Ішкі ядро (5150–6371 км · орт. ядро радиусы 3500 км)', 'Внутреннее ядро (5150–6371 км · ср. радиус ядра 3500 км)'),
      state: t('ҚАТТЫ · Аса жоғары қысым мен ~5000°C', 'ТВЁРДОЕ · Сверхдавление и ~5000°C'),
      temp: 5000,
      pWave: 11.2,
      sWave: 3.5,
      color: '#fef08a',
      note: t('Ядро құрамында темір, кремний, күкірт, оттек және сутек бар; 5000°C қызу мантия конвекциясын қозғалтады.', 'Содержит Fe, Si, S, O, H; жар 5000°C питает конвекцию в мантии.'),
    };
  }, [depthKm, language]);

  const plateMeta: Record<PlateMode, { title: string; process: string; example: string; relief: string }> = {
    divergence: {
      title: t('Дивергенция (Алшақтау)', 'Дивергенция (Расхождение)'),
      process: t('Спрединг (мұхит) және Рифтинг (құрлық)', 'Спрединг (океан) и Рифтинг (суша)'),
      example: t('Ортамұхиттық жоталар (80 мың км), Ұлы Шығыс Африка жарығы (6000 км), Байкал', 'СОХ (80 тыс. км), Восточно-Африканский рифт (6000 км), Байкал'),
      relief: t('Базальт лавасы көтеріліп, жаңа мұхиттық қыртыс немесе терең рифт аңғары түзіледі.', 'Поднимается базальтовая магма, рождается новая океаническая кора или рифт.'),
    },
    subduction: {
      title: t('Конвергенция · Субдукция', 'Конвергенция · Субдукция'),
      process: t('Ауыр мұхиттық тақта материктік тақтаның астына сүңгиді', 'Тяжёлая океаническая плита погружается под материковую'),
      example: t('Наска + Оңт. Америка → Анд таулары және Перу/Мариан шұңғымалары', 'Наска + Юж. Америка → Анды и глубоководные желоба'),
      relief: t('Тереңсулы шұңғыма, жанартау доғасы және күшті жер сілкіністері.', 'Глубоководный жёлоб, вулканические хребты и сильные землетрясения.'),
    },
    collision: {
      title: t('Конвергенция · Коллизия (7 кл: обдукция)', 'Конвергенция · Коллизия (7 кл: обдукция)'),
      process: t('Екі материктік тақта бетпе-бет соқтығысып, қыртыс 70–80 км-ге қалыңдайды', 'Столкновение двух материковых плит утолщает кору до 70–80 км'),
      example: t('Үнді-Аустралия + Еуразия → Гималай және Тянь-Шаньның Альпілік жаңғыруы!', 'Индо-Австралийская + Евразийская → Гималаи и возрождение Тянь-Шаня!'),
      relief: t('Әлемдегі ең биік қатпарлы және қатпарлы-жақпарлы таулар түзіледі.', 'Формируются высочайшие складчатые и складчато-глыбовые горы.'),
    },
    transform: {
      title: t('Ығыспалы (Трансформды) шегара', 'Сдвиговая (Трансформная) граница'),
      process: t('Тақталар бір-біріне параллель үйкеліп сырғиды', 'Плиты скользят параллельно друг другу с трением'),
      example: t('Сан-Андреас жарылымы (Солтүстік Америка)', 'Разлом Сан-Андреас (Северная Америка)'),
      relief: t('Жанартаулар сирек, бірақ аса күшті жер сілкіністері мен жарылымдар болады.', 'Вулканов почти нет, но происходят сильные землетрясения и сдвиги.'),
    },
  };

  const challengeOptions = [
    t('Сыртқы ядро (2900–5150 км) — мұнда S-толқын 0 км/с-қа түседі', 'Внешнее ядро (2900–5150 км) — здесь S-волны падают до 0 км/с'),
    t('Астеносфера (100–350 км) — тек P-толқындар сөнеді', 'Астеносфера (100–350 км) — затухают только P-волны'),
    t('Ішкі ядро (5150–6371 км) — толығымен сұйық болғандықтан', 'Внутреннее ядро (5150–6371 км) — потому что оно жидкое'),
  ];

  // Depth marker position on cutaway radius (cx=210, cy=210, R=185)
  const depthFrac = depthKm / 6371;
  const markerR = 185 * (1 - depthFrac);

  return (
    <section className="geo-brilliant-card" aria-label={t('3D Жер және Плиталар зертханасы', '3D-лаборатория Земли и плит')}>
      {/* Lab Switch Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, padding: '14px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 32, height: 32, borderRadius: 10, background: '#18181b', color: '#ffe066', display: 'grid', placeItems: 'center' }}>
            {labTab === 'earth3d' ? <Globe2 size={17} /> : <Layers size={17} />}
          </span>
          <div>
            <strong style={{ fontSize: 14.5, display: 'block' }}>{t('Интерактивті 3D Зертхана', 'Интерактивная 3D-Лаборатория')}</strong>
            <span style={{ fontSize: 11.5, color: '#64748b' }}>{t('Тәжірибе жасап көр → Check бас', 'Исследуй механизм → нажми Check')}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className={`geo-mode-tab ${labTab === 'earth3d' ? 'geo-mode-tab--active' : ''}`}
            onClick={() => setLabTab('earth3d')}
          >
            <Globe2 size={14} /> {t('3D Жер қимасы & P/S толқын', '3D Разрез Земли и P/S волны')}
          </button>
          <button
            type="button"
            className={`geo-mode-tab ${labTab === 'plates' ? 'geo-mode-tab--active' : ''}`}
            onClick={() => setLabTab('plates')}
          >
            <Flame size={14} /> {t('Плиталар симуляторы', 'Симулятор плит')}
          </button>
        </div>
      </div>

      {/* MODE 1: 3D Cutaway Earth Explorer */}
      {labTab === 'earth3d' ? (
        <div style={{ padding: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 24, alignItems: 'center' }}>
          {/* 3D Shaded Cutaway Sphere SVG */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <svg viewBox="0 0 420 420" style={{ width: '100%', maxWidth: 360 }} role="img" aria-label="3D Earth Cutaway">
              <defs>
                <radialGradient id="earthOcean3d" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="58%" stopColor="#0369a1" />
                  <stop offset="100%" stopColor="#082f49" />
                </radialGradient>
                <radialGradient id="mantle3d" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="22%" stopColor="#fbbf24" />
                  <stop offset="46%" stopColor="#dc2626" />
                  <stop offset="92%" stopColor="#991b1b" />
                  <stop offset="100%" stopColor="#f97316" />
                </radialGradient>
              </defs>

              {/* Outer Globe Shell */}
              <circle cx="210" cy="210" r="185" fill="url(#earthOcean3d)" stroke="#0f172a" strokeWidth="2.5" />
              {/* Continents silhouettes on the left hemisphere */}
              <path d="M 80 120 Q 130 90 175 125 Q 160 175 125 205 Q 92 185 80 120 Z" fill="#22c55e" opacity="0.72" />
              <path d="M 105 245 Q 155 240 168 300 Q 132 340 98 310 Z" fill="#16a34a" opacity="0.68" />

              {/* 3D Cutaway Wedge (Top-Right Quadrant showing internal layers!) */}
              <path d="M 210 210 L 210 25 A 185 185 0 0 1 395 210 Z" fill="url(#mantle3d)" stroke="#18181b" strokeWidth="2" />
              {/* Asthenosphere thin orange band */}
              <path d="M 210 34 A 176 176 0 0 1 386 210" fill="none" stroke="#fb923c" strokeWidth="6" strokeOpacity="0.8" />
              {/* Crust rim */}
              <path d="M 210 25 A 185 185 0 0 1 395 210" fill="none" stroke="#84cc16" strokeWidth="5.5" />
              {/* Outer Liquid Core (2900km -> r=101) */}
              <path d="M 210 210 L 210 109 A 101 101 0 0 1 311 210 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
              {/* Inner Solid Core (5150km -> r=36) */}
              <path d="M 210 210 L 210 174 A 36 36 0 0 1 246 210 Z" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.5" />

              {/* Live Depth Probe along 45° diagonal */}
              <line x1="210" y1="210" x2="341" y2="79" stroke="#ffffff" strokeDasharray="4 3" strokeWidth="1.5" opacity="0.8" />
              <circle
                cx={210 + markerR * 0.7071}
                cy={210 - markerR * 0.7071}
                r="9"
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth="3"
              />
              <text x="218" y="42" fill="#f8fafc" fontSize="10" fontWeight="800">0 км (Қыртыс)</text>
              <text x="220" y="122" fill="#78350f" fontSize="10" fontWeight="800">2900 км (Сыртқы ядро)</text>
              <text x="214" y="198" fill="#713f12" fontSize="9.5" fontWeight="800">6371 км</text>
            </svg>

            {/* Interactive Depth Slider */}
            <div style={{ width: '100%', maxWidth: 360 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 800, marginBottom: 6 }}>
                <span>{t('Зонд тереңдігі:', 'Глубина зонда:')}</span>
                <span style={{ fontFamily: 'var(--geo-font-mono)', color: '#4f46e5' }}>{depthKm} км / 6371 км</span>
              </div>
              <input
                type="range"
                min={0}
                max={6371}
                step={25}
                value={depthKm}
                onChange={(e) => setDepthKm(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#4f46e5', cursor: 'pointer' }}
                aria-label={t('Жер тереңдігін таңдау', 'Выбрать глубину Земли')}
              />
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                {[
                  [20, t('Қыртыс 20 км', 'Кора 20 км')],
                  [140, t('Астеносфера', 'Астеносфера')],
                  [1500, t('Мантия', 'Мантия')],
                  [3500, t('Сыртқы ядро', 'Внешн. ядро')],
                  [5800, t('Ішкі ядро', 'Внутр. ядро')],
                ].map(([d, lbl]) => (
                  <button
                    key={String(d)}
                    type="button"
                    onClick={() => setDepthKm(Number(d))}
                    style={{
                      padding: '4px 9px',
                      borderRadius: 999,
                      border: '1px solid #d4d4d8',
                      background: Math.abs(depthKm - Number(d)) < 120 ? '#18181b' : '#ffffff',
                      color: Math.abs(depthKm - Number(d)) < 120 ? '#ffffff' : '#18181b',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Telemetry + Seismic Wave Proof */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ padding: 16, borderRadius: 16, background: '#f8fafc', border: `2px solid ${layerInfo.color}` }}>
              <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', color: '#64748b' }}>
                {t('Ағымдағы қабат', 'Текущий слой')}
              </span>
              <h3 style={{ margin: '4px 0 6px', fontSize: 17, fontWeight: 800 }}>{layerInfo.name}</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span style={{ padding: '4px 10px', borderRadius: 8, background: '#18181b', color: '#ffe066', fontSize: 12, fontWeight: 800 }}>
                  🌡 ~{layerInfo.temp.toLocaleString()}°C
                </span>
                <span style={{ padding: '4px 10px', borderRadius: 8, background: '#eef2ff', color: '#3730a3', fontSize: 12, fontWeight: 700 }}>
                  {layerInfo.state}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: '#334155', lineHeight: 1.55 }}>{layerInfo.note}</p>
            </div>

            {/* P-Wave & S-Wave Live Meters */}
            <div style={{ padding: 16, borderRadius: 16, background: '#0f172a', color: '#f8fafc', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#7dd3fc', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {t('Сейсмикалық толқындар жылдамдығы', 'Скорость сейсмических волн')}
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                  <span>P-толқын ({t('бойлық · қатты + сұйық', 'продольная · твёрдое + жидкое')})</span>
                  <strong style={{ fontFamily: 'var(--geo-font-mono)', color: '#38bdf8' }}>{layerInfo.pWave.toFixed(1)} км/с</strong>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
                  <div style={{ width: `${(layerInfo.pWave / 14) * 100}%`, height: '100%', background: '#38bdf8', transition: 'width 200ms' }} />
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                  <span>S-толқын ({t('көлденең · тек қатты!', 'поперечная · только твёрдое!')})</span>
                  <strong style={{ fontFamily: 'var(--geo-font-mono)', color: layerInfo.sWave === 0 ? '#f87171' : '#34d399' }}>
                    {layerInfo.sWave.toFixed(1)} км/с {layerInfo.sWave === 0 ? '⛔ СӨНДІ!' : ''}
                  </strong>
                </div>
                <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
                  <div style={{ width: `${(layerInfo.sWave / 14) * 100}%`, height: '100%', background: layerInfo.sWave === 0 ? '#ef4444' : '#34d399', transition: 'width 200ms' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* MODE 2: Interactive Plate Tectonics Simulator */
        <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(['collision', 'subduction', 'divergence', 'transform'] as PlateMode[]).map((pm) => (
              <button
                key={pm}
                type="button"
                className={`geo-mode-tab ${plateMode === pm ? 'geo-mode-tab--active' : ''}`}
                style={{ border: '1px solid #d4d4d8' }}
                onClick={() => setPlateMode(pm)}
              >
                {plateMeta[pm].title}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, alignItems: 'center' }}>
            <div style={{ borderRadius: 16, border: '1px solid #e2e8f0', background: '#f8fafc', padding: 14 }}>
              <svg viewBox="0 0 500 220" style={{ width: '100%', height: 'auto', display: 'block' }}>
                {/* Sky & Asthenosphere */}
                <rect x="0" y="0" width="500" height="145" fill="#e0f2fe" rx="10" />
                <rect x="0" y="145" width="500" height="75" fill="#ea580c" rx="6" />
                <text x="16" y="206" fill="#ffedd5" fontSize="11" fontWeight="800">АСТЕНОСФЕРА (~1200°C)</text>

                {plateMode === 'collision' && (
                  <g>
                    {/* Two continental plates pushing together -> mountain fold grows with plateShift! */}
                    <path
                      d={`M 10 110 L ${180 + plateShift * 0.45} 110 L 250 ${106 - plateShift * 0.72} L ${320 - plateShift * 0.45} 110 L 490 110 L 490 155 L 10 155 Z`}
                      fill="#92400e"
                      stroke="#451a03"
                      strokeWidth="2.5"
                    />
                    <polygon points={`226,${105 - plateShift * 0.38} 250,${106 - plateShift * 0.72} 274,${105 - plateShift * 0.38}`} fill="#f8fafc" opacity="0.88" />
                    <text x="70" y="138" fill="#fef3c7" fontSize="12" fontWeight="800">→ {t('Материк 1', 'Плита 1')}</text>
                    <text x="345" y="138" fill="#fef3c7" fontSize="12" fontWeight="800">{t('Материк 2', 'Плита 2')} ←</text>
                    <text x="180" y="28" fill="#1e293b" fontSize="12" fontWeight="800">{t('Қатпарлы тау (Гималай / Тянь-Шань)', 'Складчатые горы (Гималаи / Тянь-Шань)')}</text>
                  </g>
                )}

                {plateMode === 'divergence' && (
                  <g>
                    {/* Plates pulling apart -> magma rises in middle */}
                    <rect x={20 - plateShift * 0.15} y="105" width="185" height="44" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
                    <rect x={295 + plateShift * 0.15} y="105" width="185" height="44" fill="#64748b" stroke="#1e293b" strokeWidth="2" />
                    <path d={`M 215 160 L 250 ${125 - plateShift * 0.32} L 285 160 Z`} fill="#ef4444" />
                    <text x="54" y="132" fill="#ffffff" fontSize="12" fontWeight="800">← {t('Тақта А', 'Плита А')}</text>
                    <text x="342" y="132" fill="#ffffff" fontSize="12" fontWeight="800">{t('Тақта Б', 'Плита Б')} →</text>
                    <text x="165" y="34" fill="#b91c1c" fontSize="12" fontWeight="800">{t('Магма көтерілуі · Спрединг / Рифт', 'Подъём магмы · Спрединг / Рифт')}</text>
                  </g>
                )}

                {plateMode === 'subduction' && (
                  <g>
                    <rect x="0" y="96" width="225" height="24" fill="#0284c7" opacity="0.65" />
                    <path d={`M 10 120 L 210 120 L ${280 + plateShift * 0.4} ${188} L ${245 + plateShift * 0.4} 202 L 190 142 L 10 142 Z`} fill="#334155" stroke="#0f172a" strokeWidth="2" />
                    <path d="M 225 110 L 320 74 L 360 102 L 490 102 L 490 152 L 225 152 Z" fill="#a16207" stroke="#422006" strokeWidth="2" />
                    <path d="M 314 78 L 320 50 L 326 78 Z" fill="#ef4444" />
                    <text x="36" y="114" fill="#e0f2fe" fontSize="11" fontWeight="800">{t('Мұхит қыртысы (5–10 км) ↘', 'Океанич. кора (5–10 км) ↘')}</text>
                    <text x="278" y="34" fill="#b91c1c" fontSize="11.5" fontWeight="800">{t('Жанартау доғасы (Анд)', 'Вулканическая дуга (Анды)')}</text>
                  </g>
                )}

                {plateMode === 'transform' && (
                  <g>
                    <rect x="20" y="65" width="215" height="90" rx="8" fill="#b45309" stroke="#451a03" strokeWidth="2" transform={`translate(0, ${-plateShift * 0.25})`} />
                    <rect x="265" y="65" width="215" height="90" rx="8" fill="#78716c" stroke="#1c1917" strokeWidth="2" transform={`translate(0, ${plateShift * 0.25})`} />
                    <line x1="250" y1="30" x2="250" y2="190" stroke="#ef4444" strokeWidth="4" strokeDasharray="6 4" />
                    <text x="86" y="112" fill="#fff" fontSize="13" fontWeight="800">↑ {t('Солтүстікке', 'На север')}</text>
                    <text x="325" y="116" fill="#fff" fontSize="13" fontWeight="800">↓ {t('Оңтүстікке', 'На юг')}</text>
                  </g>
                )}
              </svg>

              <div style={{ marginTop: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  <span>{t('Қозғалыс уақыты (миллион жыл):', 'Время движения (млн лет):')}</span>
                  <span style={{ fontFamily: 'var(--geo-font-mono)' }}>{Math.round(plateShift * 0.6)} млн {t('ж.', 'лет')}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={plateShift}
                  onChange={(e) => setPlateShift(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#0f766e', cursor: 'pointer' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{plateMeta[plateMode].title}</h3>
              <div style={{ padding: '10px 13px', borderRadius: 12, background: '#f0fdfa', border: '1px solid #99f6e4', fontSize: 13.5, fontWeight: 700, color: '#115e59' }}>
                {plateMeta[plateMode].process}
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: '#334155', lineHeight: 1.55 }}>{plateMeta[plateMode].relief}</p>
              <div style={{ padding: '10px 13px', borderRadius: 12, background: '#fffbeb', border: '1px solid #fde68a', fontSize: 12.5 }}>
                <strong style={{ display: 'block', color: '#92400e', marginBottom: 3 }}>{t('Нақты географиялық мысалдар:', 'Реальные географические примеры:')}</strong>
                {plateMeta[plateMode].example}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Brilliant-Style Interactive Micro-Challenge with "▶ Check" & "Show explanation" */}
      <div style={{ padding: '18px 22px 22px', borderTop: '1px solid #e2e8f0', background: '#fafaf9' }}>
        <div style={{ fontSize: 11.5, fontWeight: 800, color: '#4f46e5', textTransform: 'uppercase', marginBottom: 6 }}>
          ⚡ {t('ЗЕРТХАНАЛЫҚ ТЕКСЕРУ (BRILLIANT ФОРМАТЫ)', 'ЛАБОРАТОРНАЯ ПРОВЕРКА')}
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 700 }}>
          {t(
            'Жоғарыдағы 3D-зондты 3500 км тереңдікке жылжытып көр: көлденең S-толқындар қай қабатта 0 км/с-қа дейін сөніп, сол қабаттың сұйық екенін дәлелдейді?',
            'Передвинь 3D-зонд выше на глубину 3500 км: в каком слое поперечные S-волны гасятся до 0 км/с, доказывая его жидкое состояние?',
          )}
        </p>

        <div style={{ display: 'grid', gap: 8, marginBottom: 14 }}>
          {challengeOptions.map((opt, idx) => {
            const isSelected = quizChoice === idx;
            const isRight = checked && idx === 0;
            const isWrong = checked && isSelected && idx !== 0;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setQuizChoice(idx);
                  setChecked(false);
                }}
                style={{
                  padding: '11px 14px',
                  borderRadius: 12,
                  textAlign: 'left',
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: `2px solid ${isRight ? '#10b981' : isWrong ? '#ef4444' : isSelected ? '#18181b' : '#e4e4e7'}`,
                  background: isRight ? '#ecfdf5' : isWrong ? '#fef2f2' : '#ffffff',
                  color: '#18181b',
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="geo-brilliant-btn-check"
            disabled={quizChoice === null}
            onClick={() => setChecked(true)}
          >
            <Play size={14} fill="#ffffff" /> {t('Тексеру · Check', 'Проверить · Check')}
          </button>
          <button
            type="button"
            className="geo-brilliant-btn-explain"
            onClick={() => setShowExplanation((v) => !v)}
          >
            <HelpCircle size={15} /> {showExplanation ? t('Түсіндіруді жасыру', 'Скрыть объяснение') : t('Түсіндіру · Show explanation', 'Показать объяснение')}
          </button>

          {checked && (
            <span style={{ fontSize: 13.5, fontWeight: 800, color: quizChoice === 0 ? '#059669' : '#dc2626', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              {quizChoice === 0 ? (
                <><CheckCircle2 size={16} /> {t('Дұрыс! Сен сейсмикалық дәлелді түсіндің.', 'Верно! Ты понял сейсмическое доказательство.')}</>
              ) : (
                <><XCircle size={16} /> {t('Қайта тексер: зондты 2900–5150 км-ге апар!', 'Проверь ещё раз: сдвинь зонд на 2900–5150 км!')}</>
              )}
            </span>
          )}
        </div>

        {showExplanation && (
          <div style={{ marginTop: 12, padding: '12px 15px', borderRadius: 12, background: '#eef2ff', border: '1px solid #c7d2fe', fontSize: 13.5, lineHeight: 1.6, color: '#1e1b4b' }}>
            {t(
              '7-сынып Алматыкітап (2025, 74 және 77 бб.): көлденең S-толқындар тек қатты ортада таралады. 2900 км тереңдіктегі мантия–ядро шегарасында S-толқындардың сөнуі сыртқы ядроның сұйық күйде екенін дәлелдеді, ал P-толқындар өте береді.',
              'Алматыкітап 7 кл. (2025, стр. 74 и 77): поперечные S-волны не распространяются в жидкостях. Их исчезновение на глубине 2900 км доказало, что внешнее ядро жидкое, тогда как продольные P-волны проходят сквозь него.',
            )}
          </div>
        )}
      </div>
    </section>
  );
};
