/** Six drawn anime heroes. Each is a small SVG, stored on the profile as a data URL like an uploaded photo. */

interface Hero {
  id: string;
  name: string;
  hero: string;
  skin: string;
  hair: string;
  shine: string;
  eye: string;
  outfit: string;
  trim: string;
  bg: [string, string];
  back: string;
  front: string;
  extra?: string;
}

const LASH = '#1c1424';
const BOY_FACE = 'M63 90 C62 60 78 46 100 46 C122 46 138 60 137 90 C136 112 120 133 100 140 C80 133 64 112 63 90Z';
const GIRL_FACE = 'M64 90 C63 62 79 48 100 48 C121 48 137 62 136 90 C135 110 118 130 100 137 C82 130 65 110 64 90Z';

const HEROES: Hero[] = [
  {
    id: 'aibar', name: 'Айбар', hero: 'Дала сақшысы', skin: '#f6cfa8', hair: '#5a1a22', shine: '#a33a3f', eye: '#b3261e', outfit: '#8f1d1d', trim: '#f6b73c',
    bg: ['#b3261e', '#f6b73c'],
    back: 'M60 96 L46 62 L66 66 L58 34 L84 46 L98 18 L112 44 L142 32 L134 64 L154 62 L140 96Z',
    front: 'M60 92 C58 54 80 38 102 38 C128 38 144 56 140 92 L130 72 L122 86 L112 66 L102 84 L92 64 L82 84 L72 70Z',
    extra: '<path d="M60 76 C86 64 116 64 141 76 L141 86 C116 74 86 74 60 86Z" fill="#c9302c"/><path d="M92 68 L100 60 L108 68 L100 78Z" fill="#f6b73c"/><path d="M60 80 L38 92 L44 72Z" fill="#c9302c"/>',
  },
  {
    id: 'asem', name: 'Әсем', hero: 'Сан шебері', skin: '#fbdcc0', hair: '#24409c', shine: '#4f7fe0', eye: '#1f7ad6', outfit: '#1b2a6b', trim: '#35c2ff',
    bg: ['#2536a8', '#35c2ff'],
    back: 'M52 92 C46 34 154 34 148 92 L160 172 C150 180 136 176 130 150 L70 150 C64 176 50 180 40 172Z',
    front: 'M60 94 C56 50 82 36 104 36 C130 36 146 56 141 94 C134 78 124 66 112 60 C98 76 80 88 60 94Z',
    extra: '<g fill="none" stroke="#f6f7ff" stroke-width="2.4"><circle cx="81" cy="99" r="14"/><circle cx="119" cy="99" r="14"/><path d="M95 98 Q100 95 105 98"/></g>',
  },
  {
    id: 'yerasyl', name: 'Ерасыл', hero: 'Найзағай ұстасы', skin: '#f4c99e', hair: '#ffcf33', shine: '#fff0a0', eye: '#7b3ff2', outfit: '#3a1a8c', trim: '#ffd400',
    bg: ['#4a1fb8', '#ffb400'],
    back: 'M58 96 L36 72 L60 68 L42 38 L74 46 L76 14 L100 38 L126 12 L126 46 L160 36 L142 68 L164 72 L142 96Z',
    front: 'M60 92 C58 54 80 40 102 40 C126 40 144 56 140 92 L134 66 L120 84 L116 60 L100 82 L94 58 L80 82 L74 62Z',
    extra: '<path d="M126 112 L136 104 L132 113 L141 110 L128 124 L132 115Z" fill="#ffd400"/>',
  },
  {
    id: 'aruzhan', name: 'Аружан', hero: 'Алхимик', skin: '#fde0c8', hair: '#0f8f6c', shine: '#5fe0b0', eye: '#12a36f', outfit: '#0c5a48', trim: '#a8f04a',
    bg: ['#0c7a5a', '#a8f04a'],
    back: 'M54 94 C46 36 154 36 146 94 L150 132 C142 142 130 138 128 124 L72 124 C70 138 58 142 50 132Z',
    front: 'M60 92 C58 50 84 36 100 36 C118 36 142 50 140 92 C136 80 130 70 124 66 C112 74 88 74 76 66 C70 70 64 80 60 92Z',
    extra: '<circle cx="136" cy="62" r="7" fill="#a8f04a"/><path d="M133 52 h6 v5 h-6Z" fill="#e8fff0"/>',
  },
  {
    id: 'dana', name: 'Дана', hero: 'Сөз сиқыршысы', skin: '#fddcc8', hair: '#e8488f', shine: '#ffa6d2', eye: '#c02683', outfit: '#6a1466', trim: '#ff7ac6',
    bg: ['#8a1f7a', '#ff7ac6'],
    back: 'M54 92 C48 36 152 36 146 92 L146 110 L54 110Z M58 64 C22 72 14 130 32 168 C44 150 54 120 62 92Z M142 64 C178 72 186 130 168 168 C156 150 146 120 138 92Z',
    front: 'M60 92 C58 50 82 36 100 36 C120 36 142 50 140 92 C132 72 118 62 100 60 C84 62 68 72 60 92Z',
    extra: '<path d="M138 52 L141 60 L150 60 L143 65 L146 74 L138 69 L130 74 L133 65 L126 60 L135 60Z" fill="#ffe14d"/>',
  },
  {
    id: 'timur', name: 'Тимур', hero: 'Код самурайы', skin: '#f3c8a0', hair: '#12141f', shine: '#3b4670', eye: '#00c79a', outfit: '#141a2e', trim: '#00e0a4',
    bg: ['#141a2e', '#00e0a4'],
    back: 'M60 94 C54 44 146 44 140 94Z M86 40 C84 18 116 18 114 40Z',
    front: 'M60 94 C58 54 82 40 104 40 C128 40 144 58 140 94 L136 74 L122 66 C110 72 96 72 84 66 L66 76Z',
    extra: '<path d="M60 150 C80 170 120 170 140 150 L146 168 C118 186 82 186 54 168Z" fill="#00e0a4"/><path d="M136 164 L158 196 L140 196 L126 170Z" fill="#00b386"/>',
  },
];

function heroBody(h: Hero, girl: boolean): string {
  const eye = (cx: number, flip: number) => `
    <path d="M${cx - 12 * flip} 97 Q${cx} 84 ${cx + 12 * flip} 96 Q${cx + 8 * flip} 110 ${cx - 7 * flip} 109Z" fill="#fff"/>
    <ellipse cx="${cx}" cy="98" rx="7.5" ry="10.5" fill="${h.eye}"/>
    <ellipse cx="${cx}" cy="99" rx="4" ry="6.5" fill="${LASH}"/>
    <ellipse cx="${cx}" cy="104" rx="4.5" ry="2.6" fill="#fff" opacity=".3"/>
    <circle cx="${cx + 2.6}" cy="93.5" r="3" fill="#fff"/><circle cx="${cx - 3}" cy="102" r="1.3" fill="#fff"/>
    <path d="M${cx - 14 * flip} 97 Q${cx} 81 ${cx + 14 * flip} 94" fill="none" stroke="${LASH}" stroke-width="${girl ? 4 : 3.2}" stroke-linecap="round"/>
    ${girl ? `<path d="M${cx + 14 * flip} 94 l${5 * flip} -3" stroke="${LASH}" stroke-width="2.4" stroke-linecap="round"/>` : ''}`;
  return `
  <path d="${h.back}" fill="${h.hair}"/>
  <path d="M86 128 L86 156 C92 164 108 164 114 156 L114 128Z" fill="#d9a67f"/>
  <path d="M26 206 C30 168 62 156 86 152 C92 162 108 162 114 152 C138 156 170 168 174 206Z" fill="${h.outfit}"/>
  <path d="M86 152 L100 176 L114 152 L120 155 L100 192 L80 155Z" fill="${h.trim}"/>
  <ellipse cx="62" cy="100" rx="5" ry="9" fill="${h.skin}"/><ellipse cx="138" cy="100" rx="5" ry="9" fill="${h.skin}"/>
  <path d="${girl ? GIRL_FACE : BOY_FACE}" fill="${h.skin}"/>
  <path d="M63 88 C70 62 130 62 137 88 C128 72 72 72 63 88Z" fill="#000" opacity=".06"/>
  ${eye(81, 1)}${eye(119, -1)}
  <path d="M71 ${girl ? 79 : 78} Q81 ${girl ? 74 : 72} 92 ${girl ? 78 : 80}" fill="none" stroke="${h.hair}" stroke-width="${girl ? 2.2 : 3.4}" stroke-linecap="round"/>
  <path d="M129 ${girl ? 79 : 78} Q119 ${girl ? 74 : 72} 108 ${girl ? 78 : 80}" fill="none" stroke="${h.hair}" stroke-width="${girl ? 2.2 : 3.4}" stroke-linecap="round"/>
  <path d="M100 112 l-2 6 h3" fill="none" stroke="#c98a68" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M93 126 Q100 ${girl ? 131 : 129} 107 125" fill="none" stroke="#a8503f" stroke-width="2.2" stroke-linecap="round"/>
  <ellipse cx="72" cy="114" rx="7" ry="3.4" fill="#ff7a8a" opacity=".38"/><ellipse cx="128" cy="114" rx="7" ry="3.4" fill="#ff7a8a" opacity=".38"/>
  <path d="${h.front}" fill="${h.hair}"/>
  <path d="M84 50 C92 42 112 42 122 50 C110 47 96 48 84 54Z" fill="${h.shine}" opacity=".85"/>
  ${h.extra ?? ''}`;
}

const GIRLS = new Set(['asem', 'aruzhan', 'dana']);

function toSvg(h: Hero, withBackground: boolean): string {
  const bg = withBackground
    ? `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${h.bg[0]}"/><stop offset="1" stop-color="${h.bg[1]}"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><g fill="#fff" opacity=".14"><path d="M100 90 L-20 20 L-20 50Z"/><path d="M100 90 L220 10 L220 44Z"/><path d="M100 90 L60 -20 L30 -20Z"/><path d="M100 90 L150 -20 L176 -20Z"/><path d="M100 90 L-20 130 L-20 160Z"/><path d="M100 90 L220 120 L220 156Z"/></g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${bg}${heroBody(h, GIRLS.has(h.id))}</svg>`;
}

const dataUrl = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s*\n\s*/g, ''))}`;

export interface AnimeAvatar {
  id: string;
  name: string;
  hero: string;
  from: string;
  to: string;
  /** Square portrait with its background: this is what a profile stores. */
  src: string;
  /** The same character without a background, for large art. */
  cutout: string;
}

export const ANIME_AVATARS: AnimeAvatar[] = HEROES.map((h) => ({
  id: h.id,
  name: h.name,
  hero: h.hero,
  from: h.bg[0],
  to: h.bg[1],
  src: dataUrl(toSvg(h, true)),
  cutout: dataUrl(toSvg(h, false)),
}));

export const DEFAULT_ANIME_AVATAR = ANIME_AVATARS[0].src;

export const isImageAvatar = (avatar?: string): boolean =>
  typeof avatar === 'string' && /^(data:image|https?:\/\/|\/assets|\/curator_ali)/.test(avatar);

/** Old emoji avatars stay stored; they just show as a hero picked steadily from the name. */
export function animeFallback(seed = ''): string {
  let x = 0;
  for (let i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) >>> 0;
  return ANIME_AVATARS[x % ANIME_AVATARS.length].src;
}
