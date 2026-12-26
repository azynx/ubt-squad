import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Crosshair,
  Layers,
  MapPin,
  Mountain,
  Pickaxe,
  Plus,
  Minus,
  Radio,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { GeoLang, GeoMapLayer, GeoMapPoint } from '../types';
import '../geoAcademy.css';

interface GeoEarthMapLabProps {
  points: GeoMapPoint[];
  language: GeoLang;
  onSelectPoint?: (point: GeoMapPoint) => void;
}

const LAYERS: Array<{ id: GeoMapLayer; kk: string; ru: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'relief', kk: 'Физикалық рельеф', ru: 'Физический рельеф', icon: Mountain },
  { id: 'tectonics', kk: 'Тектоника & Платформалар', ru: 'Тектоника и платформы', icon: Layers },
  { id: 'seismic', kk: 'Сейсмика (35% ҚР)', ru: 'Сейсмика (35% РК)', icon: Radio },
  { id: 'minerals', kk: 'Пайдалы қазбалар', ru: 'Полезные ископаемые', icon: Pickaxe },
];

const MAP_MISSIONS: Array<{
  id: string;
  targetId: string;
  kk: string;
  ru: string;
  hintKk: string;
  hintRu: string;
}> = [
  {
    id: 'm1',
    targetId: 'karagiye',
    kk: 'Қазақстанның ең төмен нүктесін (−132 м, Маңғыстау түбегі) картадан тап!',
    ru: 'Найдите на карте самую низкую точку Казахстана (−132 м, п-ов Мангыстау)!',
    hintKk: 'Каспий теңізінің шығыс жағалауына қара (оңтүстік-батыс).',
    hintRu: 'Посмотрите на восточный берег Каспия (юго-запад).',
  },
  {
    id: 'm2',
    targetId: 'khan-tengri',
    kk: 'Қазақстан, Қырғызстан және Қытай түйіскен жердегі ең биік нүктені (6995/7010 м) бас!',
    ru: 'Найдите высшую точку Казахстана (6995/7010 м) на стыке 3 границ!',
    hintKk: 'Оңтүстік-шығыстағы Орталық Тянь-Шань аймағы.',
    hintRu: 'Юго-восток страны, Центральный Тянь-Шань.',
  },
  {
    id: 'm3',
    targetId: 'caspian-lowland',
    kk: 'Шөгінді тысы 10 км-ден асатын ЕЖЕЛГІ платформалық ойпатты тап!',
    ru: 'Найдите низменность на ДРЕВНЕЙ платформе с чехлом >10 км!',
    hintKk: 'Қиыр батыста — Шығыс Еуропа платформасының бөлігі.',
    hintRu: 'Крайний запад — юго-восток Восточно-Европейской платформы.',
  },
  {
    id: 'm4',
    targetId: 'aksoran',
    kk: 'Ежелгі мүжілген Сарыарқаның ең биік нүктесін (1565 м) көрсет!',
    ru: 'Покажите высшую точку древнего мелкосопочника Сарыарка (1565 м)!',
    hintKk: 'Орталық Қазақстанның шығысына таман Қызыларай массиві.',
    hintRu: 'Восточная часть Центрального Казахстана (массив Кызыларай).',
  },
];

export const GeoEarthMapLab: React.FC<GeoEarthMapLabProps> = ({ points, language, onSelectPoint }) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [activeLayer, setActiveLayer] = useState<GeoMapLayer>('relief');
  const [selectedId, setSelectedId] = useState<string>(points[0]?.id || 'khan-tengri');
  const [zoom, setZoom] = useState(1);
  const [missionMode, setMissionMode] = useState(false);
  const [missionIdx, setMissionIdx] = useState(0);
  const [missionStatus, setMissionStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [solvedMissions, setSolvedMissions] = useState<string[]>([]);

  const visiblePoints = useMemo(
    () => (missionMode ? points : points.filter((p) => p.layers.includes(activeLayer))),
    [points, activeLayer, missionMode],
  );

  const selected = useMemo(
    () => points.find((p) => p.id === selectedId) || points[0],
    [points, selectedId],
  );

  const currentMission = MAP_MISSIONS[missionIdx % MAP_MISSIONS.length];

  const handlePinClick = (pt: GeoMapPoint) => {
    setSelectedId(pt.id);
    onSelectPoint?.(pt);

    if (missionMode) {
      if (pt.id === currentMission.targetId) {
        setMissionStatus('correct');
        setSolvedMissions((prev) => (prev.includes(currentMission.id) ? prev : [...prev, currentMission.id]));
      } else {
        setMissionStatus('wrong');
      }
    }
  };

  const pinColor = (pt: GeoMapPoint) => {
    if (pt.category === 'seismic') return '#ef4444';
    if (pt.category === 'depression') return '#f59e0b';
    if (pt.category === 'peak') return '#38bdf8';
    if (pt.category === 'crater') return '#c084fc';
    if (pt.category === 'plain') return '#34d399';
    return '#fbbf24';
  };

  const cameraKm = Math.round(2400 / zoom);

  return (
    <section className="geo-earth-shell" aria-label={t('Интерактивті рельеф картасы', 'Интерактивная карта рельефа')}>
      {/* Top GIS Toolbar */}
      <div className="geo-earth-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: 12.5, color: '#7dd3fc', marginRight: 6 }}>
            <Compass size={16} /> {t('ҚАЗАҚСТАН · 3D РЕЛЬЕФ ЖӘНЕ ТЕКТОНИКА КАРТАСЫ', 'КАЗАХСТАН · КАРТА РЕЛЬЕФА И ТЕКТОНИКИ')}
          </span>
          {LAYERS.map((l) => {
            const Icon = l.icon;
            return (
              <button
                key={l.id}
                type="button"
                className={`geo-earth-layer-btn ${activeLayer === l.id && !missionMode ? 'geo-earth-layer-btn--active' : ''}`}
                onClick={() => {
                  setMissionMode(false);
                  setActiveLayer(l.id);
                }}
              >
                <Icon size={12} /> {t(l.kk, l.ru)}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`geo-earth-layer-btn ${missionMode ? 'geo-earth-layer-btn--active' : ''}`}
          style={missionMode ? { background: '#ffe066', borderColor: '#ffe066', color: '#18181b' } : { borderColor: '#fbbf24', color: '#fde68a' }}
          onClick={() => {
            setMissionMode((v) => !v);
            setMissionStatus('idle');
          }}
        >
          <Crosshair size={13} /> {t(`Картадан тап! (${solvedMissions.length}/${MAP_MISSIONS.length})`, `Найди на карте! (${solvedMissions.length}/${MAP_MISSIONS.length})`)}
        </button>
      </div>

      {/* Interactive Mission Banner */}
      {missionMode && (
        <div
          style={{
            padding: '10px 18px',
            background: missionStatus === 'correct' ? 'rgba(16, 185, 129, 0.2)' : missionStatus === 'wrong' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(251, 191, 36, 0.14)',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ fontSize: 13.5, fontWeight: 700 }}>
            <span style={{ color: '#ffe066', marginRight: 8 }}>🎯 #{missionIdx + 1}:</span>
            {t(currentMission.kk, currentMission.ru)}
            {missionStatus === 'wrong' && (
              <span style={{ color: '#fca5a5', marginLeft: 10, fontSize: 12.5 }}>
                {t(`Кеңес: ${currentMission.hintKk}`, `Подсказка: ${currentMission.hintRu}`)}
              </span>
            )}
            {missionStatus === 'correct' && (
              <span style={{ color: '#6ee7b7', marginLeft: 10 }}>
                <CheckCircle2 size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t('Дәл таптың!', 'Верно!')}
              </span>
            )}
          </div>
          <button
            type="button"
            className="geo-earth-layer-btn"
            onClick={() => {
              setMissionIdx((i) => (i + 1) % MAP_MISSIONS.length);
              setMissionStatus('idle');
            }}
          >
            {t('Келесі тапсырма →', 'Следующее задание →')}
          </button>
        </div>
      )}

      {/* Viewport: Topographic SVG Terrain Canvas + Google Earth Floating Detail Card */}
      <div className="geo-earth-viewport">
        <div style={{ position: 'relative', overflow: 'hidden', minHeight: 450, display: 'grid', placeItems: 'center' }}>
          <svg
            viewBox="0 0 1000 560"
            style={{
              width: '100%',
              height: '100%',
              transform: `scale(${zoom})`,
              transformOrigin: '52% 52%',
              transition: 'transform 220ms ease',
            }}
            role="img"
            aria-label={t('Қазақстанның физикалық және тектоникалық картасы', 'Физическая и тектоническая карта Казахстана')}
          >
            <defs>
              {/* Terrain Hypsometric Gradients */}
              <linearGradient id="kzTerrainGrad" x1="0%" y1="30%" x2="100%" y2="75%">
                <stop offset="0%" stopColor="#1b4332" />
                <stop offset="28%" stopColor="#2d4a3e" />
                <stop offset="56%" stopColor="#5c4d32" />
                <stop offset="78%" stopColor="#7c4f2b" />
                <stop offset="100%" stopColor="#8b3e2f" />
              </linearGradient>
              <radialGradient id="highlandGlow" cx="82%" cy="66%" r="28%">
                <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.45" />
                <stop offset="45%" stopColor="#b45309" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="seismicGlow" cx="77%" cy="76%" r="24%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.48" />
                <stop offset="60%" stopColor="#f97316" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>
              <pattern id="gridLines" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M 80 0 L 0 0 0 80" fill="none" stroke="rgba(148,163,184,0.11)" strokeWidth="1" />
              </pattern>
            </defs>

            {/* Coordinate Graticule */}
            <rect width="1000" height="560" fill="url(#gridLines)" />
            <text x="16" y="88" fill="#64748b" fontSize="10" fontFamily="monospace">54°N</text>
            <text x="16" y="248" fill="#64748b" fontSize="10" fontFamily="monospace">48°N</text>
            <text x="16" y="408" fill="#64748b" fontSize="10" fontFamily="monospace">43°N</text>
            <text x="180" y="544" fill="#64748b" fontSize="10" fontFamily="monospace">50°E</text>
            <text x="480" y="544" fill="#64748b" fontSize="10" fontFamily="monospace">66°E</text>
            <text x="780" y="544" fill="#64748b" fontSize="10" fontFamily="monospace">80°E</text>

            {/* Caspian Sea & Aral & Balkhash (Water Context) */}
            <path
              d="M 118 295 C 142 308, 178 334, 184 374 C 190 426, 174 475, 146 520 L 92 520 C 98 446, 98 358, 118 295 Z"
              fill="#0c3452"
              stroke="#38bdf8"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <text x="115" y="420" fill="#7dd3fc" fontSize="11" fontWeight="700" opacity="0.8">КАСПИЙ</text>

            {/* Kazakhstan Realistic Macro Silhouette */}
            <path
              d="M 140 245 L 210 198 L 285 205 L 352 162 L 430 148 L 520 112 L 620 120 L 708 148 L 795 162 L 882 212 L 906 276 L 866 324 L 832 372 L 814 434 L 748 468 L 664 468 L 598 486 L 545 502 L 496 472 L 424 446 L 348 444 L 274 472 L 204 456 L 176 418 L 194 370 L 172 325 L 132 292 Z"
              fill="url(#kzTerrainGrad)"
              stroke="#94a3b8"
              strokeWidth="2"
              strokeOpacity="0.65"
            />
            <path
              d="M 140 245 L 210 198 L 285 205 L 352 162 L 430 148 L 520 112 L 620 120 L 708 148 L 795 162 L 882 212 L 906 276 L 866 324 L 832 372 L 814 434 L 748 468 L 664 468 L 598 486 L 545 502 L 496 472 L 424 446 L 348 444 L 274 472 L 204 456 L 176 418 L 194 370 L 172 325 L 132 292 Z"
              fill="url(#highlandGlow)"
            />

            {/* Aral Sea & Lake Balkhash & Zaysan */}
            <ellipse cx="330" cy="402" rx="22" ry="16" fill="#0ea5e9" fillOpacity="0.48" stroke="#7dd3fc" strokeWidth="1" />
            <text x="308" y="428" fill="#bae6fd" fontSize="9.5" opacity="0.8">Арал</text>
            <path d="M 622 376 C 660 364, 706 364, 738 378 C 722 390, 668 394, 622 376 Z" fill="#0ea5e9" fillOpacity="0.58" stroke="#7dd3fc" strokeWidth="1" />
            <text x="652" y="400" fill="#bae6fd" fontSize="9.5" opacity="0.85">Балқаш</text>
            <ellipse cx="834" cy="272" rx="18" ry="8" fill="#0ea5e9" fillOpacity="0.55" />

            {/* Tectonic Overlay Layer */}
            {activeLayer === 'tectonics' && (
              <g opacity="0.85">
                <ellipse cx="215" cy="285" rx="76" ry="56" fill="rgba(52,211,153,0.18)" stroke="#34d399" strokeDasharray="6 4" strokeWidth="1.8" />
                <text x="158" y="254" fill="#6ee7b7" fontSize="11" fontWeight="800">{t('ШЫҒЫС ЕУРОПА (ЕЖЕЛГІ)', 'ВОСТ.-ЕВРОПЕЙСКАЯ (ДРЕВН.)')}</text>

                <ellipse cx="560" cy="175" rx="145" ry="44" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeDasharray="6 4" strokeWidth="1.8" />
                <text x="466" y="176" fill="#7dd3fc" fontSize="11" fontWeight="800">{t('БАТЫС СІБІР ТАҚТАСЫ (ЖАС)', 'ЗАП.-СИБИРСКАЯ ПЛИТА (МОЛ.)')}</text>

                <ellipse cx="385" cy="396" rx="145" ry="56" fill="rgba(251,191,36,0.14)" stroke="#fbbf24" strokeDasharray="6 4" strokeWidth="1.8" />
                <text x="315" y="382" fill="#fde68a" fontSize="11" fontWeight="800">{t('ТҰРАН ТАҚТАСЫ (ЖАС)', 'ТУРАНСКАЯ ПЛИТА (МОЛ.)')}</text>

                <ellipse cx="605" cy="292" rx="125" ry="52" fill="rgba(249,115,22,0.18)" stroke="#fb923c" strokeWidth="1.8" />
                <text x="536" y="274" fill="#fed7aa" fontSize="11" fontWeight="800">{t('САРЫАРҚА (КАЛЕДОН+ГЕРЦИН)', 'САРЫАРКА (ПАЛЕОЗОЙ)')}</text>

                <path d="M 650 470 Q 790 420 885 225" fill="none" stroke="#f43f5e" strokeWidth="4" strokeDasharray="8 5" />
                <text x="720" y="340" fill="#fda4af" fontSize="11" fontWeight="800">{t('АЛЬПІ ЖАҢҒЫРУ БЕЛДЕУІ', 'АЛЬПИЙСКОЕ ВОЗРОЖДЕНИЕ')}</text>
              </g>
            )}

            {/* Seismic Danger Belt Overlay */}
            {activeLayer === 'seismic' && (
              <g>
                <ellipse cx="772" cy="410" rx="150" ry="96" fill="url(#seismicGlow)" />
                <path d="M 595 478 C 685 456, 785 385, 882 225" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeDasharray="7 4" />
                <text x="646" y="492" fill="#fca5a5" fontSize="11.5" fontWeight="800">
                  {t('ЖЕРОРТА ТЕҢІЗІ–АЗИЯ СЕЙСМИКАЛЫҚ БЕЛДЕУІ (8–11 БАЛЛ)', 'СРЕДИЗЕМНОМОРСКО-АЗИАТСКИЙ СЕЙСМОПОЯС (8–11 БАЛЛОВ)')}
                </text>
              </g>
            )}

            {/* Topographic Elevation Contours (Subtle Relief Feel) */}
            <path d="M 510 278 Q 615 245 715 292 Q 620 335 510 278 Z" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
            <path d="M 730 432 Q 795 395 832 340 Q 860 275 882 225" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.6" />

            {/* Interactive Map Pins */}
            {visiblePoints.map((pt) => {
              const isSel = selected?.id === pt.id;
              const col = pinColor(pt);
              return (
                <g
                  key={pt.id}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handlePinClick(pt)}
                >
                  {isSel && (
                    <circle r="19" fill={col} fillOpacity="0.22" stroke={col} strokeWidth="2" />
                  )}
                  <circle r={isSel ? 8.5 : 6.5} fill={col} stroke="#0f172a" strokeWidth="2.5" />
                  <rect
                    x="12"
                    y="-12"
                    width={Math.max(82, Math.min(182, (language === 'ru' ? pt.name.ru : pt.name.kk).length * 6.5 + 18))}
                    height="22"
                    rx="6"
                    fill={isSel ? '#f8fafc' : 'rgba(15, 23, 42, 0.86)'}
                    stroke={isSel ? col : 'rgba(255,255,255,0.18)'}
                    strokeWidth="1"
                  />
                  <text
                    x="19"
                    y="3"
                    fill={isSel ? '#0f172a' : '#f1f5f9'}
                    fontSize="10.5"
                    fontWeight="800"
                    fontFamily="Manrope, sans-serif"
                  >
                    {(language === 'ru' ? pt.name.ru : pt.name.kk).slice(0, 24)}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Google Earth Zoom Controls (Bottom-Right of Map Canvas) */}
          <div
            style={{
              position: 'absolute',
              right: 14,
              bottom: 14,
              display: 'flex',
              gap: 6,
              background: 'rgba(15, 23, 42, 0.85)',
              padding: 5,
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.15)',
            }}
          >
            <button type="button" className="geo-earth-layer-btn" style={{ padding: '0 8px' }} onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.2).toFixed(2)))} aria-label="Zoom out">
              <Minus size={13} />
            </button>
            <button type="button" className="geo-earth-layer-btn" style={{ padding: '0 8px' }} onClick={() => setZoom(1)} aria-label="Reset zoom">
              <RotateCcw size={12} />
            </button>
            <button type="button" className="geo-earth-layer-btn" style={{ padding: '0 8px' }} onClick={() => setZoom((z) => Math.min(1.65, +(z + 0.2).toFixed(2)))} aria-label="Zoom in">
              <Plus size={13} />
            </button>
          </div>
        </div>

        {/* Google Earth-Style Floating Right Detail Card */}
        {selected && (
          <aside className="geo-earth-info-card">
            {/* Top Terrain Visual Swatch */}
            <div
              style={{
                height: 112,
                padding: '14px 16px',
                background: `linear-gradient(155deg, ${selected.terrainPalette[0]} 0%, ${selected.terrainPalette[1]} 52%, ${selected.terrainPalette[2]} 100%)`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
              }}
            >
              <span
                style={{
                  alignSelf: 'flex-start',
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: 'rgba(10, 14, 24, 0.72)',
                  color: '#f8fafc',
                  fontSize: 11,
                  fontWeight: 800,
                  fontFamily: 'var(--geo-font-mono)',
                }}
              >
                <MapPin size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }} />
                {selected.elevationLabel}
              </span>
              <div style={{ textShadow: '0 2px 10px rgba(0,0,0,0.65)' }}>
                <strong style={{ fontSize: 17, display: 'block', color: '#ffffff' }}>{t(selected.name.kk, selected.name.ru)}</strong>
                <span style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.9)' }}>{t(selected.subtitle.kk, selected.subtitle.ru)}</span>
              </div>
            </div>

            <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 11, fontSize: 12.5 }}>
              <p style={{ margin: 0, color: '#e2e8f0', lineHeight: 1.55 }}>{t(selected.description.kk, selected.description.ru)}</p>

              <div style={{ display: 'grid', gap: 7, padding: '10px 12px', borderRadius: 12, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div>
                  <span style={{ color: '#94a3b8', fontSize: 10.5, textTransform: 'uppercase', fontWeight: 800 }}>{t('Тектоника', 'Тектоника')}</span>
                  <div style={{ color: '#7dd3fc', fontWeight: 700 }}>{t(selected.tectonicZone.kk, selected.tectonicZone.ru)}</div>
                </div>
                <div>
                  <span style={{ color: '#94a3b8', fontSize: 10.5, textTransform: 'uppercase', fontWeight: 800 }}>{t('Геологиялық жасы', 'Геологический возраст')}</span>
                  <div style={{ color: '#e2e8f0' }}>{t(selected.geologicalAge.kk, selected.geologicalAge.ru)}</div>
                </div>
                <div>
                  <span style={{ color: '#94a3b8', fontSize: 10.5, textTransform: 'uppercase', fontWeight: 800 }}>{t('Пайдалы қазбалар', 'Полезные ископаемые')}</span>
                  <div style={{ color: '#fde68a' }}>{t(selected.minerals.kk, selected.minerals.ru)}</div>
                </div>
              </div>

              <div style={{ padding: '10px 12px', borderRadius: 12, background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(52, 211, 153, 0.3)', color: '#a7f3d0', fontSize: 12 }}>
                <strong style={{ display: 'block', marginBottom: 3, color: '#6ee7b7' }}>
                  <Sparkles size={12} style={{ display: 'inline', marginRight: 4 }} /> {t('ҰБТ кілті', 'Ключ для ҰБТ')}
                </strong>
                {t(selected.untFact.kk, selected.untFact.ru)}
              </div>

              <div style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'var(--geo-font-mono)' }}>
                📖 {selected.sourceRef}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Google Earth Telemetry Bar */}
      <footer className="geo-earth-telemetry">
        <span>UBT SQUAD × IQ LAB · GEO ATLAS</span>
        <span>
          Camera: {cameraKm.toLocaleString()} km · {selected ? `${selected.lat} ${selected.lon}` : '48°N 68°E'} · Elev: {selected ? `${selected.elevationM} m` : '0 m'}
        </span>
      </footer>
    </section>
  );
};
