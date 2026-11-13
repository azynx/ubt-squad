// Generates src/design/theme/legacy-themes.css: re-points the legacy Tailwind
// palette (index.css @theme) for the light, focus and galaxy themes, so the
// ~100 screens written with dark utilities (bg-slate-900 text-white …) follow
// the chosen theme. Run: node scripts/build-theme-legacy.mjs
// Fails if any text colour misses WCAG AA (4.5:1) on its page background.
import { readFileSync, writeFileSync } from 'node:fs';

// ---- oklch -> sRGB hex + contrast ----------------------------------------
function oklchToRgb(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return lin.map((v) => {
    const c = Math.min(1, Math.max(0, v));
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  });
}
const hex = (rgb) => '#' + rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const parseHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (rgb) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [lum(parseHex(a)), lum(parseHex(b))].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const ok = (L, C, h) => hex(oklchToRgb(L, C, h));

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const HUES = [
  { names: ['amber', 'yellow', 'lime'], hue: 98, textHue: 72, c: 0.17 },
  { names: ['emerald', 'green', 'teal'], hue: 152, textHue: 152, c: 0.17 },
  { names: ['rose', 'red'], hue: 18, textHue: 22, c: 0.2 },
  { names: ['pink', 'fuchsia'], hue: 350, textHue: 350, c: 0.19 },
  { names: ['purple', 'violet'], hue: 295, textHue: 295, c: 0.16 },
  { names: ['indigo', 'blue', 'sky', 'cyan'], hue: 255, textHue: 255, c: 0.14 },
  { names: ['orange'], hue: 50, textHue: 50, c: 0.18 },
];
const NEUTRALS = ['slate', 'gray', 'zinc', 'neutral', 'stone'];

// The dark (default) ladder from index.css, used to keep bright fills bright.
const DARK_L = { 50: 0.97, 100: 0.94, 200: 0.885, 300: 0.81, 400: 0.715, 500: 0.625 };
const DARK_C = { 50: 0.25, 100: 0.4, 200: 0.6, 300: 0.8, 400: 0.95, 500: 1 };
const YELLOW_L = { 50: 0.985, 100: 0.975, 200: 0.955, 300: 0.935, 400: 0.91, 500: 0.885 };
const darkFill = (g, step) => {
  const L = g.hue === 98 ? YELLOW_L[step] : DARK_L[step];
  return `oklch(${L} ${(g.c * DARK_C[step]).toFixed(3)} ${g.hue})`;
};
// Light pages: the same fills, softened to pastels so big buttons and
// badges do not glare (dark text on them stays ≥ 7:1).
const SOFT_L = { 300: 0.9, 400: 0.87, 500: 0.84 };
const SOFT_YELLOW_L = { 300: 0.94, 400: 0.92, 500: 0.9 };
const softFill = (g, step) => {
  const L = g.hue === 98 ? SOFT_YELLOW_L[step] : SOFT_L[step];
  return ok(L, g.c * (g.hue === 98 ? 0.7 : 0.5), g.hue);
};

// Light ladder: 50–400 are text roles in the dark UI -> dark ink shades;
// 500 stays the brand fill; 600–950 are surface roles -> pale tints.
const LIGHT_TEXT_L = { 50: 0.3, 100: 0.33, 200: 0.37, 300: 0.42, 400: 0.47, 500: 0.47 };
const LIGHT_TINT = { 600: [0.86, 0.5], 700: [0.9, 0.38], 800: [0.93, 0.28], 900: [0.955, 0.2], 950: [0.972, 0.14] };

function themeBlock(selector, { page, surfaces, neutral, white, galaxy }) {
  const out = [`${selector} {`];
  // neutrals
  for (const n of NEUTRALS) for (const [step, v] of Object.entries(neutral)) out.push(`  --color-${n}-${step}: ${v};`);
  out.push(`  --color-white: ${white};`);
  if (!galaxy) {
    for (const g of HUES) {
      for (const step of STEPS) {
        let v;
        if (step <= 400) v = ok(LIGHT_TEXT_L[step], Math.min(0.13, g.c * 0.75), g.textHue);
        else if (step === 500) v = softFill(g, 500);
        else v = ok(LIGHT_TINT[step][0], g.c * LIGHT_TINT[step][1], g.hue);
        for (const n of g.names) out.push(`  --color-${n}-${step}: ${v};`);
      }
    }
  }
  out.push('}');
  return out.join('\n');
}

function lightOverrides(selector, onFill) {
  const out = [];
  const esc = (s) => s.replace(/:/g, '\\:');
  // Dark text that sat on bright fills (text-slate-950 on bg-amber-500).
  out.push(`${selector} :is(.text-slate-950, .hover\\:text-slate-950:hover, .group:hover .group-hover\\:text-slate-950, .text-black) { color: ${onFill}; }`);
  for (const g of HUES) {
    for (const n of g.names) {
      // Bright fills keep their dark-theme value.
      for (const step of [300, 400]) {
        const v = softFill(g, step);
        out.push(`${selector} :is(.bg-${n}-${step}, .${esc(`hover:bg-${n}-${step}`)}:hover) { background-color: ${v}; }`);
        out.push(`${selector} :is(.from-${n}-${step}, .${esc(`hover:from-${n}-${step}`)}:hover) { --tw-gradient-from: ${v}; }`);
        out.push(`${selector} :is(.to-${n}-${step}, .${esc(`hover:to-${n}-${step}`)}:hover) { --tw-gradient-to: ${v}; }`);
        out.push(`${selector} .via-${n}-${step} { --tw-gradient-via: ${v}; }`);
      }
      // 500+ used as text is rare; keep it readable.
      const t = ok(LIGHT_TEXT_L[500], Math.min(0.13, g.c * 0.75), g.textHue);
      out.push(`${selector} :is(${[500, 600, 700, 800, 900].map((s) => `.text-${n}-${s}`).join(', ')}) { color: ${t}; }`);
    }
  }
  return out.join('\n');
}

// Light: warm paper page (950), lighter cards (900), soft graphite text.
const LIGHT_NEUTRAL = {
  50: '#1c1a17', 100: '#25231f', 200: '#2f2c27', 300: '#3b3833', 400: '#4b4740', 500: '#5a554c',
  600: '#666158', 700: '#d6d1c7', 750: '#e1ddd5', 800: '#e6e2da', 850: '#f6f4f0', 900: '#faf9f6', 950: '#eeebe4',
};
const FOCUS_NEUTRAL = {
  50: '#221e19', 100: '#2a2620', 200: '#332e27', 300: '#3f3931', 400: '#544d43', 500: '#5f584d',
  600: '#6a6357', 700: '#d3c9b6', 750: '#dcd3c1', 800: '#e4dccb', 850: '#ebe4d5', 900: '#f0eadd', 950: '#f6f1e7',
};
const GALAXY_NEUTRAL = {
  50: '#f4f5ff', 100: '#e9ebff', 200: '#d9dcfb', 300: '#c3c7ee', 400: '#a6abdc', 500: '#8b90c4',
  600: '#5d6299', 700: '#383d74', 750: '#2f3366', 800: '#262a58', 850: '#1e2149', 900: '#171a3c', 950: '#0d0f29',
};

// AA checks: muted text on the page and on raised cards.
const checks = [
  ['light 400 on 950', LIGHT_NEUTRAL[400], LIGHT_NEUTRAL[950]],
  ['light 500 on 800', LIGHT_NEUTRAL[500], LIGHT_NEUTRAL[800]],
  ['light 400 on 800', LIGHT_NEUTRAL[400], LIGHT_NEUTRAL[800]],
  ['light 500 on 950', LIGHT_NEUTRAL[500], LIGHT_NEUTRAL[950]],
  ['light 600 on 900', LIGHT_NEUTRAL[600], LIGHT_NEUTRAL[900]],
  ['focus 500 on 800', FOCUS_NEUTRAL[500], FOCUS_NEUTRAL[800]],
  ['focus 400 on 950', FOCUS_NEUTRAL[400], FOCUS_NEUTRAL[950]],
  ['galaxy 400 on 800', GALAXY_NEUTRAL[400], GALAXY_NEUTRAL[800]],
  ['galaxy 500 on 950', GALAXY_NEUTRAL[500], GALAXY_NEUTRAL[950]],
  ['galaxy 300 on 900', GALAXY_NEUTRAL[300], GALAXY_NEUTRAL[900]],
];
for (const g of HUES) {
  const t = ok(LIGHT_TEXT_L[400], Math.min(0.13, g.c * 0.75), g.textHue);
  checks.push([`${g.names[0]}-400 text on white`, t, '#ffffff'], [`${g.names[0]}-400 text on focus`, t, FOCUS_NEUTRAL[800]]);
}
for (const g of HUES) for (const step of [300, 400, 500]) checks.push([`${g.names[0]}-${step} soft fill vs ink`, '#25231f', softFill(g, step)]);
let failed = false;
for (const [name, fg, bg] of checks) {
  const r = contrast(fg, bg);
  if (r < 4.5) { failed = true; console.error(`AA FAIL ${name}: ${r.toFixed(2)}`); }
}
if (failed) process.exit(1);

// Sections drawn for a dark page (cinematic landing chapters, sign-in,
// Squad Flow, the Пәндер game board) stay dark in the light themes: restore
// the original palette and --b-* tokens inside them.
const ISLANDS = '.lp-chapters, .ax, .lp-auth-dialog, .sq-flow-frame, .fl-root, .gm-world';
const original = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
  .split(/\r?\n/)
  .filter((l) => /^\s*--color-[a-z]+-\d+:/.test(l))
  .map((l) => l.trim());
const island = [
  `:root:is([data-theme="light"], [data-theme="focus"]) :is(${ISLANDS}) {`,
  '  color-scheme: dark;',
  '  --color-white: #fff;',
  ...original.map((l) => '  ' + l),
  '  --b-ink: #121212; --b-ink-2: #1a1a1a; --b-ink-3: #232323; --b-ink-4: #2d2d2d; --b-ink-5: #3b3b3b;',
  '  --b-line: rgb(245 242 234 / 0.12); --b-line-strong: rgb(245 242 234 / 0.24);',
  '  --b-text: #f5f2ea; --b-text-2: #cbc6bc; --b-text-3: #a09a90;',
  '  --b-yellow-fg: var(--b-yellow); --b-pink-fg: var(--b-pink); --b-green-fg: var(--b-green); --b-blue-fg: var(--b-blue);',
  '  --b-orange-fg: var(--b-orange); --b-purple-fg: var(--b-purple); --b-coral-fg: var(--b-coral);',
  '  --b-focus: var(--b-yellow);',
  '  --b-paper: #f7f2e8; --b-paper-2: #ece5d6; --b-on-paper: #111111; --b-on-paper-2: #4b463e;',
  '  --b-outline: var(--b-on-paper); --b-drop: var(--b-on-paper); --b-stroke: 2.5px;',
  '  --b-yellow: var(--b-accent); --b-pink: #ff7ac6; --b-green: #5ee38f; --b-blue: #7cb7ff;',
  '  --b-orange: #ff8a3d; --b-purple: #b89cff; --b-coral: #ff5c6c;',
  '  color: var(--b-text);',
  '}',
].join('\n');

const css = [
  '/* GENERATED by scripts/build-theme-legacy.mjs — do not edit by hand. */',
  '/* Legacy Tailwind palette per theme (see src/design/theme/themes.css). */',
  themeBlock(':root[data-theme="light"]', { neutral: LIGHT_NEUTRAL, white: '#25231f' }),
  themeBlock(':root[data-theme="focus"]', { neutral: FOCUS_NEUTRAL, white: '#221e19' }),
  themeBlock(':root[data-theme="galaxy"]', { neutral: GALAXY_NEUTRAL, white: '#ffffff', galaxy: true }),
  lightOverrides(':root:is([data-theme="light"], [data-theme="focus"])', '#111111'),
  island,
  '',
].join('\n');
writeFileSync(new URL('../src/design/theme/legacy-themes.css', import.meta.url), css);
console.log('legacy-themes.css written,', css.length, 'bytes; all AA checks passed');
