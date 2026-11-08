import { Bank, fmt, num, rand, shuffle, terms } from '../lib/calc';

// Дүниежүзі елдерін салыстыру әдістері: кесте бойынша есептеу, рейтинг, индекс, типология.
const T = 'geography@2026/topic/19';
const b = new Bank('geo_g19');

const r = rand('g19');
const NAMES = ['А', 'Б', 'В', 'Г'];
const pick = (xs: number[]) => xs[Math.floor(r() * xs.length)];
for (let i = 0; i < 90; i++) {
  // Four countries with population (mln) and area (thousand km²); densities are kept clearly apart.
  const rows: { n: string; p: number; a: number; d: number; g: number }[] = [];
  const used = new Set<number>();
  for (const n of NAMES) {
    let p = 0, a = 0, d = 0;
    for (let t = 0; t < 50; t++) {
      p = pick([2, 5, 8, 10, 12, 15, 20, 30, 45, 60, 80, 100]);
      a = pick([20, 50, 80, 100, 200, 300, 500, 800, 1000, 2000]);
      d = (p * 1000) / a;
      if ([...used].every((u) => Math.abs(u - d) / Math.max(u, d) > 0.15)) break;
    }
    used.add(d);
    rows.push({ n, p, a, d, g: pick([3, 8, 15, 25, 40, 60, 120, 300]) });
  }
  const table = rows.map((x) => `${x.n} елі: халқы ${x.p} млн, ауданы ${x.a} мың км²`).join('; ');
  const hi = [...rows].sort((x, y) => y.d - x.d);
  const kind = i % 3;
  if (kind === 0) {
    b.add(T, `Деректер: ${table}. Халық тығыздығы ең жоғары ел:`, `${hi[0].n} елі`, hi.slice(1).map((x) => `${x.n} елі`),
      hi.map((x) => `${x.n}: ${fmt(x.d, 1)} адам/км²`).join('; ') + '.', 'hard');
  } else if (kind === 1) {
    b.add(T, `Деректер: ${table}. Халық тығыздығы ең төмен ел:`, `${hi[3].n} елі`, hi.slice(0, 3).map((x) => `${x.n} елі`),
      hi.map((x) => `${x.n}: ${fmt(x.d, 1)} адам/км²`).join('; ') + '.', 'hard');
  } else {
    const order = hi.map((x) => x.n).join(', ');
    const wrong = [0, 1, 2, 3, 4, 5].map((k) => shuffle(hi, order + k).map((x) => x.n).join(', '));
    b.add(T, `Деректер: ${table}. Елдерді халық тығыздығы бойынша кему ретімен орналастырыңыз.`, order, wrong,
      hi.map((x) => `${x.n}: ${fmt(x.d, 1)} адам/км²`).join('; ') + '.', 'hard');
  }
  // GDP per capita ranking.
  const gp = rows.map((x) => ({ ...x, pc: (x.g * 1000) / x.p })).sort((x, y) => y.pc - x.pc);
  if (gp[0].pc / gp[1].pc > 1.1) {
    const t2 = rows.map((x) => `${x.n}: ЖІӨ ${x.g} млрд $, халқы ${x.p} млн`).join('; ');
    b.add(T, `Деректер: ${t2}. Жан басына шаққандағы ЖІӨ ең жоғары ел:`, `${gp[0].n} елі`, gp.slice(1).map((x) => `${x.n} елі`),
      gp.map((x) => `${x.n}: ${fmt(x.pc, 0)} $`).join('; ') + '.', 'hard');
  }
}
// Normalised index (the method used for composite indices such as the HDI).
for (const [x, mn, mx] of [[70, 50, 85], [75, 50, 85], [65, 25, 85], [12, 0, 18], [9, 0, 15], [40, 20, 80], [60, 20, 100], [5, 0, 20], [15, 10, 30], [45, 25, 85]] as const) {
  const v = (x - mn) / (mx - mn);
  num(b, T, `Көрсеткіштің мәні ${x}, ең кіші мәні ${mn}, ең үлкен мәні ${mx}. Индекс = (мән − min) : (max − min) формуласымен индекс қанша?`,
    v, [x / mx, (mx - x) / (mx - mn), (x - mn) / mx], '', `(${x} − ${mn}) : (${mx} − ${mn}) = ${fmt(v, 3)}.`, 'hard', 3);
}
// Percent difference between two countries.
for (const [a1, a2] of [[20, 10], [45, 30], [12, 8], [100, 80], [250, 200], [60, 75], [9, 12], [150, 100], [33, 22], [70, 56]] as const) {
  const v = ((a1 - a2) / a2) * 100;
  num(b, T, `А елінің астық өнімі ${a1} млн т, Б елінікі ${a2} млн т. А елінің өнімі Б елінен неше пайызға ${a1 > a2 ? 'көп' : 'аз'}?`,
    Math.abs(v), [Math.abs(((a1 - a2) / a1) * 100), Math.abs(a1 - a2), (a1 / a2) * 100], '%', `|${a1} − ${a2}| : ${a2} · 100 = ${fmt(Math.abs(v))} %.`, 'hard', 2);
}

terms(b, T, [
  ['рейтинг', 'елдерді бір көрсеткіш бойынша реттеп орналастыру'],
  ['индекс', 'бірнеше көрсеткішті біріктіретін салыстырмалы шама'],
  ['типология', 'елдерді ортақ белгілері бойынша топтарға бөлу'],
  ['салыстырмалы-географиялық әдіс', 'аумақтарды бірдей көрсеткіштер бойынша салыстыру'],
  ['абсолюттік көрсеткіш', 'нақты шамамен берілген көрсеткіш, мысалы ЖІӨ-нің жалпы көлемі'],
  ['салыстырмалы көрсеткіш', 'бір шаманың екіншісіне қатынасы, мысалы жан басына ЖІӨ'],
  ['картодиаграмма', 'аумақ бойынша көрсеткішті диаграммамен бейнелейтін карта'],
  ['картограмма', 'аумақтарды көрсеткіш мәніне қарай түспен бояйтын карта'],
]);

export const questions = b.questions;
