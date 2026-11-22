import React from 'react';
import type { PersonaId } from '../voicePersonas';

export type AvatarState = 'idle' | 'connecting' | 'speaking' | 'listening' | 'muted';

interface VoiceAvatarProps {
  persona: PersonaId;
  state: AvatarState;
  size?: 'sm' | 'lg';
}

const WAVE_WEIGHTS = [0.35, 0.62, 0.88, 1, 0.76, 1, 0.84, 0.56, 0.36];

/** Animated 9-bar live audio spectrum driven by CSS `--lvl` or `--mic`. */
export function VoiceWave({ active, mode }: { active: boolean; mode: 'bot' | 'mic' }) {
  return (
    <div
      className={`il-wave${active ? ' is-active' : ''}`}
      data-mode={mode}
      aria-hidden="true"
    >
      {WAVE_WEIGHTS.map((weight, i) => (
        <span
          key={i}
          className="il-wave__bar"
          style={{
            ['--m' as string]: weight,
            ['--d' as string]: `${(i * 0.08).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Expressive animated AI robot/companion face reacting at 60fps via CSS audio variables. */
export function VoiceAvatar({ persona, state, size = 'lg' }: VoiceAvatarProps) {
  const uid = `${persona}-${size}`;

  return (
    <div
      className={`il-av il-av--${persona} il-av--${size}`}
      data-state={state}
      aria-hidden="true"
    >
      {size === 'lg' && (
        <>
          <span className="il-av__aura" />
          <span className="il-av__ring" />
          <span className="il-av__ring il-av__ring--2" />
          <span className="il-av__orbit" />
          <div className="il-av__sparks">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </>
      )}

      <svg className="il-av__svg" viewBox="0 0 220 220" fill="none">
        {persona === 'sweet' && <MiaFace uid={uid} />}
        {persona === 'examiner' && <GrantFace uid={uid} />}
        {persona === 'savage' && <RexFace uid={uid} />}
      </svg>
    </div>
  );
}

function MiaFace({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-shell`} cx="36%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#fff8fc" />
          <stop offset="52%" stopColor="#ffd7ea" />
          <stop offset="100%" stopColor="#f48cbe" />
        </radialGradient>
        <linearGradient id={`${uid}-visor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2c1633" />
          <stop offset="65%" stopColor="#1b0c24" />
          <stop offset="100%" stopColor="#35163f" />
        </linearGradient>
        <radialGradient id={`${uid}-cheek`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff6fa8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ff6fa8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-mouth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff94c8" />
          <stop offset="100%" stopColor="#ff478c" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <rect x="44" y="68" width="132" height="92" rx="44" />
        </clipPath>
      </defs>

      <g className="il-av__head">
        {/* Neck / chest collar */}
        <path d="M84 176 C84 188, 136 188, 136 176 L132 194 C120 202, 100 202, 88 194 Z" fill="#f7a8ce" stroke="#fff4fa" strokeWidth="2.5" />

        {/* Cute halo antenna & gem */}
        <path d="M110 42 L110 26" stroke="#ffd8eb" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="110" cy="22" rx="22" ry="7" stroke="#ffd3ea" strokeWidth="3.5" fill="none" opacity="0.9" />
        <circle cx="110" cy="20" r="7" fill="#fff6fb" stroke="#ff7fba" strokeWidth="2.5" />

        {/* Rounded ear-pods */}
        <rect x="20" y="92" width="22" height="46" rx="11" fill="#ffc2df" stroke="#fff6fb" strokeWidth="3" />
        <rect x="25" y="102" width="10" height="26" rx="5" fill="#ff73b4" />
        <rect x="178" y="92" width="22" height="46" rx="11" fill="#ffc2df" stroke="#fff6fb" strokeWidth="3" />
        <rect x="185" y="102" width="10" height="26" rx="5" fill="#ff73b4" />

        {/* Glossy pearl-rose helmet */}
        <rect x="34" y="42" width="152" height="140" rx="68" fill={`url(#${uid}-shell)`} stroke="#fff7fc" strokeWidth="3.5" />
        <path d="M62 56 C86 44, 134 44, 158 56" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" opacity="0.7" />

        {/* Dark-plum glass visor */}
        <rect x="44" y="68" width="132" height="92" rx="44" fill={`url(#${uid}-visor)`} stroke="#f5a7cf" strokeWidth="2.5" />

        {/* Rosy cheeks */}
        <ellipse className="il-av__cheek" cx="68" cy="126" rx="14" ry="8" fill={`url(#${uid}-cheek)`} />
        <ellipse className="il-av__cheek" cx="152" cy="126" rx="14" ry="8" fill={`url(#${uid}-cheek)`} />

        {/* Soft gentle brows */}
        <g className="il-av__brows">
          <path d="M68 90 Q80 84 91 90" stroke="#ffbde0" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M129 90 Q140 84 152 90" stroke="#ffbde0" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>

        {/* Expressive sparkly eyes */}
        <g className="il-av__eyes">
          <g className="il-av__eye-l">
            <rect x="67" y="96" width="26" height="26" rx="13" fill="#fff0f8" />
            <circle cx="80" cy="109" r="8.5" fill="#ff6ab2" />
            <circle cx="76" cy="104" r="3.8" fill="#ffffff" />
            <circle cx="84" cy="113" r="1.8" fill="#ffffff" opacity="0.9" />
          </g>
          <g className="il-av__eye-r">
            <rect x="127" y="96" width="26" height="26" rx="13" fill="#fff0f8" />
            <circle cx="140" cy="109" r="8.5" fill="#ff6ab2" />
            <circle cx="136" cy="104" r="3.8" fill="#ffffff" />
            <circle cx="144" cy="113" r="1.8" fill="#ffffff" opacity="0.9" />
          </g>
        </g>

        {/* Warm smile / animated voice mouth */}
        <g className="il-av__mouth">
          <rect x="94" y="131" width="32" height="16" rx="8" fill={`url(#${uid}-mouth)`} stroke="#ffd2ea" strokeWidth="2" />
          <path d="M98 135 Q110 144 122 135" stroke="#fff6fb" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>

        {/* Connecting scanner line */}
        <g clipPath={`url(#${uid}-clip)`}>
          <rect className="il-av__scan" x="44" y="68" width="132" height="14" fill="#ffb6dc" opacity="0.45" />
          <path d="M58 76 Q110 68 162 76" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.2" />
        </g>
      </g>
    </>
  );
}

function GrantFace({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-shell`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eef5ff" />
          <stop offset="50%" stopColor="#b9d1f2" />
          <stop offset="100%" stopColor="#5d83b8" />
        </linearGradient>
        <linearGradient id={`${uid}-visor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0e1c33" />
          <stop offset="100%" stopColor="#081224" />
        </linearGradient>
        <linearGradient id={`${uid}-trim`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f5c96b" />
          <stop offset="50%" stopColor="#ffe79e" />
          <stop offset="100%" stopColor="#d9a33b" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <rect x="48" y="66" width="124" height="90" rx="28" />
        </clipPath>
      </defs>

      <g className="il-av__head">
        {/* Collar & scholarly tie motif */}
        <path d="M76 176 L144 176 L136 198 L84 198 Z" fill="#172c4d" stroke="#8fb8ee" strokeWidth="2.5" />
        <polygon points="110,178 119,192 110,204 101,192" fill={`url(#${uid}-trim)`} />

        {/* Sleek side comms pods */}
        <rect x="22" y="88" width="18" height="48" rx="7" fill="#7aa6df" stroke="#dcebff" strokeWidth="2.5" />
        <rect x="26" y="98" width="8" height="28" rx="4" fill={`url(#${uid}-trim)`} />
        <rect x="180" y="88" width="18" height="48" rx="7" fill="#7aa6df" stroke="#dcebff" strokeWidth="2.5" />
        <rect x="186" y="98" width="8" height="28" rx="4" fill={`url(#${uid}-trim)`} />

        {/* Top academic crest */}
        <rect x="88" y="31" width="44" height="10" rx="5" fill={`url(#${uid}-trim)`} />

        {/* Sculpted brushed-silver / slate head */}
        <rect x="36" y="40" width="148" height="140" rx="50" fill={`url(#${uid}-shell)`} stroke="#e3efff" strokeWidth="3" />

        {/* Dark-navy visor */}
        <rect x="48" y="66" width="124" height="90" rx="28" fill={`url(#${uid}-visor)`} stroke="#7db5ff" strokeWidth="2.5" />

        {/* Poised eyebrows */}
        <g className="il-av__brows">
          <path d="M64 87 L94 85" stroke="#a6ceff" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M126 85 L156 87" stroke="#a6ceff" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* Attentive cyan-blue eyes */}
        <g className="il-av__eyes">
          <g className="il-av__eye-l">
            <rect x="66" y="96" width="26" height="22" rx="9" fill="#0d2647" stroke="#53b3ff" strokeWidth="2" />
            <circle cx="79" cy="107" r="6.5" fill="#7ce2ff" />
            <circle cx="76" cy="104" r="2.4" fill="#ffffff" />
          </g>
          <g className="il-av__eye-r">
            <rect x="128" y="96" width="26" height="22" rx="9" fill="#0d2647" stroke="#53b3ff" strokeWidth="2" />
            <circle cx="141" cy="107" r="6.5" fill="#7ce2ff" />
            <circle cx="138" cy="104" r="2.4" fill="#ffffff" />
          </g>
        </g>

        {/* Stylish rectangular examiner glasses frames */}
        <g className="il-av__glasses" opacity="0.96">
          <rect x="59" y="91" width="40" height="32" rx="9" stroke={`url(#${uid}-trim)`} strokeWidth="3" fill="rgba(124, 183, 255, 0.08)" />
          <rect x="121" y="91" width="40" height="32" rx="9" stroke={`url(#${uid}-trim)`} strokeWidth="3" fill="rgba(124, 183, 255, 0.08)" />
          <path d="M99 105 Q110 101 121 105" stroke={`url(#${uid}-trim)`} strokeWidth="3" fill="none" />
        </g>

        {/* Composed articulated voice bar mouth */}
        <g className="il-av__mouth">
          <rect x="86" y="134" width="48" height="10" rx="5" fill="#7cd8ff" stroke="#d8f2ff" strokeWidth="1.5" />
          <line x1="96" y1="139" x2="124" y2="139" stroke="#0d2442" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Connecting scanline */}
        <g clipPath={`url(#${uid}-clip)`}>
          <rect className="il-av__scan" x="48" y="66" width="124" height="12" fill="#7ce2ff" opacity="0.4" />
        </g>
      </g>
    </>
  );
}

function RexFace({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-shell`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3c1b1d" />
          <stop offset="50%" stopColor="#1e1318" />
          <stop offset="100%" stopColor="#120a0e" />
        </linearGradient>
        <linearGradient id={`${uid}-fire`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe15c" />
          <stop offset="55%" stopColor="#ff7438" />
          <stop offset="100%" stopColor="#ff2e4c" />
        </linearGradient>
        <linearGradient id={`${uid}-visor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#170b0f" />
          <stop offset="100%" stopColor="#090407" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d="M46 72 L174 72 L166 154 C164 162, 152 166, 110 166 C68 166, 56 162, 54 154 Z" />
        </clipPath>
      </defs>

      <g className="il-av__head">
        {/* Armored neck base */}
        <path d="M74 176 L146 176 L138 198 L82 198 Z" fill="#231217" stroke={`url(#${uid}-fire)`} strokeWidth="2.5" />

        {/* Glowing fiery ear vents */}
        <polygon points="18,92 38,80 38,144 18,132" fill="#291218" stroke={`url(#${uid}-fire)`} strokeWidth="2.8" />
        <line x1="25" y1="98" x2="25" y2="126" stroke="#ff9642" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="202,92 182,80 182,144 202,132" fill="#291218" stroke={`url(#${uid}-fire)`} strokeWidth="2.8" />
        <line x1="195" y1="98" x2="195" y2="126" stroke="#ff9642" strokeWidth="3.5" strokeLinecap="round" />

        {/* Bold energetic twin brow-crest / horns */}
        <polygon points="50,58 34,26 76,46" fill={`url(#${uid}-fire)`} />
        <polygon points="170,58 186,26 144,46" fill={`url(#${uid}-fire)`} />

        {/* Angular obsidian helmet */}
        <path
          d="M44 58 C64 38, 156 38, 176 58 L184 128 C182 160, 154 182, 110 182 C66 182, 38 160, 36 128 Z"
          fill={`url(#${uid}-shell)`}
          stroke={`url(#${uid}-fire)`}
          strokeWidth="3.5"
        />

        {/* Dark armored visor */}
        <path
          d="M46 72 L174 72 L166 152 C164 160, 150 165, 110 165 C70 165, 56 160, 54 152 Z"
          fill={`url(#${uid}-visor)`}
          stroke="#ff6c3d"
          strokeWidth="2.2"
        />

        {/* Fierce angled brows */}
        <g className="il-av__brows">
          <path d="M58 84 L96 96" stroke={`url(#${uid}-fire)`} strokeWidth="6" strokeLinecap="round" />
          <path d="M162 84 L124 96" stroke={`url(#${uid}-fire)`} strokeWidth="6" strokeLinecap="round" />
        </g>

        {/* Sharp glowing amber-crimson visor eyes */}
        <g className="il-av__eyes">
          <g className="il-av__eye-l">
            <polygon points="62,99 95,105 90,118 65,115" fill={`url(#${uid}-fire)`} />
            <circle cx="80" cy="108" r="3.4" fill="#fffbe6" />
          </g>
          <g className="il-av__eye-r">
            <polygon points="158,99 125,105 130,118 155,115" fill={`url(#${uid}-fire)`} />
            <circle cx="140" cy="108" r="3.4" fill="#fffbe6" />
          </g>
        </g>

        {/* Charismatic smirk & shouting fiery mouth */}
        <g className="il-av__mouth">
          <path
            d="M80 134 C94 137, 126 135, 142 128 C142 146, 128 152, 110 152 C92 152, 80 146, 80 134 Z"
            fill={`url(#${uid}-fire)`}
            stroke="#ffe88a"
            strokeWidth="2"
          />
          <line x1="94" y1="138" x2="94" y2="147" stroke="#2c0b10" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="110" y1="137" x2="110" y2="149" stroke="#2c0b10" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="126" y1="135" x2="126" y2="147" stroke="#2c0b10" strokeWidth="2.4" strokeLinecap="round" />
        </g>

        {/* Connecting scanline */}
        <g clipPath={`url(#${uid}-clip)`}>
          <rect className="il-av__scan" x="46" y="72" width="128" height="14" fill="#ff9e42" opacity="0.45" />
        </g>
      </g>
    </>
  );
}
