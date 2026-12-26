// Geometry and Trigonometry generators: one per skill and difficulty.
import { close, define, gcd, m, num, ratio, wrongs, type Template } from './kit';

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]] as const;

/** A multiple of pi: "π", "6π", "5π/3". */
const pi = (top: number, bottom = 1) => {
  const d = gcd(top, bottom);
  const head = top / d === 1 ? 'π' : `${top / d}π`;
  return bottom / d === 1 ? m(head) : m(`\\f{${head}}{${bottom / d}}`);
};

export const GEOMETRY: Template[] = [
  define('area', 1, true, (r) => {
    const w = r.int(3, 11);
    const h = r.intNot(4, 15, w);
    return {
      stem: `A rectangle is ${w} centimeters wide and ${h} centimeters long. What is its area, in square centimeters?`,
      answer: num(w * h),
      wrong: wrongs(num(w * h), [[2 * (w + h), 'That is the perimeter.'], [w + h, 'Area multiplies.'], [(w * h) / 2, 'That is a triangle’s area.']]),
      explain: `${m(`${w} × ${h} = ${w * h}`)}.`,
      proof: (w * h) / w === h,
    };
  }),
  define('area', 2, false, (r) => {
    const radius = r.int(2, 8);
    const h = r.intNot(3, 12, radius, 2 * radius);
    const key = pi(radius * radius * h);
    return {
      stem: `A cylinder has a diameter of ${2 * radius} and a height of ${h}. What is its volume?`,
      answer: key,
      wrong: wrongs(key, [
        [pi(4 * radius * radius * h), 'The diameter was used as the radius.'],
        [pi(2 * radius * h), 'That is the lateral surface area.'],
        [pi(radius * h * h), 'The height was squared instead of the radius.'],
        [pi(radius * radius * h + radius), 'An extra term was added by mistake.'],
        [pi(radius * radius * h + 2 * radius * radius), 'Volume does not add the two bases.'],
        [pi(3 * radius * radius * h), 'A cylinder has no factor of 3.'],
      ]),
      explain: `The radius is ${radius}: ${m('V = πr^{2}h')} gives ${key}.`,
      proof: close((Math.PI * radius * radius * h) / Math.PI, radius * radius * h),
    };
  }),
  define('area', 3, true, (r) => {
    const k = r.int(2, 5);
    const small = r.int(2, 12) * 3;
    const big = small * k ** 3;
    return {
      stem: `Two similar solids have surface areas in the ratio 1 to ${k * k}. The smaller solid has a volume of ${small}. What is the volume of the larger solid?`,
      answer: num(big),
      wrong: wrongs(num(big), [[small * k * k, 'That scales volume like area.'], [small * k, 'That scales volume like length.'], [small * k ** 4, 'The scale was squared twice.']]),
      explain: `The length scale is ${k}, so volume scales by ${m(`${k}^{3} = ${k ** 3}`)}: ${big}.`,
      proof: close(Math.cbrt(big / small) ** 2, k * k),
    };
  }),

  define('angles', 1, true, (r) => {
    const a = r.int(30, 80);
    const b = r.int(25, 85);
    const c = 180 - a - b;
    return {
      stem: `Two angles of a triangle measure ${a}° and ${b}°. What is the measure, in degrees, of the third angle?`,
      answer: num(c),
      wrong: wrongs(num(c), [[a + b, 'That is the sum of the two given.'], [360 - a - b, 'A triangle totals 180°.'], [180 - a, 'Both angles must be subtracted.']]),
      explain: `${m(`180 - ${a} - ${b} = ${c}`)}.`,
      proof: a + b + c === 180,
    };
  }),
  define('angles', 2, true, (r) => {
    const x = r.int(10, 30);
    const a = r.int(2, 4);
    const b = r.int(1, 14);
    const first = a * x + b;
    const second = 180 - first;
    return {
      stem: `Two parallel lines are cut by a transversal. Same-side interior angles measure ${m(`(${a}x + ${b})`)}° and ${second}°. What is the value of ${m('x')}?`,
      answer: num(x),
      wrong: wrongs(num(x), [[first, 'That is the angle, not x.'], [Math.round((second - b) / a), 'These angles are supplementary, not equal.'], [x + b, 'The constant was not removed.']]),
      explain: `They add to 180: ${m(`${a}x + ${b} + ${second} = 180`)}, so ${m(`x = ${x}`)}.`,
      proof: a * x + b + second === 180,
    };
  }),
  define('angles', 3, true, (r) => {
    const k = r.int(2, 5);
    const ad = r.int(2, 8);
    const de = r.int(3, 9);
    const ab = ad * k;
    const bc = de * k;
    return {
      stem: `In triangle ${m('ABC')}, point ${m('D')} is on side ${m('AB')}, point ${m('E')} is on side ${m('AC')}, and ${m('DE')} is parallel to ${m('BC')}. If ${m(`AD = ${ad}`)}, ${m(`DB = ${ab - ad}`)}, and ${m(`DE = ${de}`)}, what is the length of ${m('BC')}?`,
      answer: num(bc),
      wrong: wrongs(num(bc), [[de * (k - 1), 'The ratio uses all of AB, not just DB.'], [de + ab - ad, 'Similar triangles multiply.'], [ab, 'That is the length of AB.']]),
      explain: `The triangles are similar with scale ${m(`\\f{${ab}}{${ad}} = ${k}`)}, so ${m(`BC = ${bc}`)}.`,
      proof: close(de / bc, ad / ab),
    };
  }),

  define('trig', 1, true, (r) => {
    const [p, q, h] = r.pick(TRIPLES);
    const k = r.int(1, 3);
    return {
      stem: 'What is the length of the hypotenuse of the right triangle shown?',
      figure: { kind: 'triangle', base: String(q * k), height: String(p * k), hyp: '?' },
      answer: num(h * k),
      wrong: wrongs(num(h * k), [[(p + q) * k, 'Legs are not added directly.'], [(q - p) * k, 'Subtracting legs gives no side.'], [h * k * h * k, 'Take the square root.']]),
      explain: `${m(`\\r{${(p * k) ** 2} + ${(q * k) ** 2}} = ${h * k}`)}.`,
      proof: (p * k) ** 2 + (q * k) ** 2 === (h * k) ** 2,
    };
  }),
  define('trig', 2, true, (r) => {
    const [p, q, h] = r.pick(TRIPLES);
    const key = ratio(p, h);
    return {
      stem: `In right triangle ${m('ABC')}, angle ${m('C')} is the right angle, ${m(`BC = ${p}`)}, ${m(`AC = ${q}`)}, and ${m(`AB = ${h}`)}. What is the value of ${m('sin A')}?`,
      answer: key,
      wrong: wrongs(key, [[ratio(q, h), 'That is cos A.'], [ratio(p, q), 'That is tan A.'], [ratio(h, p), 'That is upside down.']]),
      explain: `Opposite A is BC, over the hypotenuse AB: ${m(key)}.`,
      proof: p * p + q * q === h * h && close(Math.sin(Math.atan2(p, q)), p / h),
    };
  }),
  define('trig', 3, true, (r) => {
    const a = r.int(2, 5);
    const b = r.intNot(1, 5, a);
    const x = r.int(5, 12);
    const c = r.int(1, 8);
    const d = 90 - (a + b) * x - c;
    const right = d < 0 ? `${b}x - ${-d}` : d === 0 ? `${b}x` : `${b}x + ${d}`;
    return {
      stem: `For acute angles, ${m(`sin(${a}x + ${c})° = cos(${right})°`)}. What is the value of ${m('x')}?`,
      answer: num(x),
      wrong: wrongs(num(x), [[a * x + c, 'That is the angle, not x.'], [Math.round((180 - c - d) / (a + b)), 'The angles total 90°, not 180°.'], [x + c, 'The constant was not removed.']]),
      explain: `${m('sin θ = cos(90 - θ)')}, so the angles add to 90: ${m(`${a + b}x + (${c + d}) = 90`)}, ${m(`x = ${x}`)}.`,
      proof: a * x + c + b * x + d === 90,
    };
  }),

  define('circles', 1, false, (r) => {
    const radius = r.int(3, 12);
    const key = pi(2 * radius);
    return {
      stem: `What is the circumference of a circle with a radius of ${radius}?`,
      answer: key,
      wrong: wrongs(key, [[pi(radius * radius), 'That is the area.'], [pi(radius), 'The 2 is missing.'], [pi(4 * radius), 'The diameter was doubled again.'], [pi(2 * radius + 1), 'A circumference has no added constant.'], [pi(3 * radius), 'The factor is 2, not 3.']]),
      explain: `${m('C = 2πr')} gives ${key}.`,
      proof: close((2 * Math.PI * radius) / Math.PI, 2 * radius),
    };
  }),
  define('circles', 2, false, (r) => {
    const radius = r.int(2, 6) * 3;
    const angle = r.pick([20, 40, 60, 80, 120, 160] as const);
    const key = pi(angle * radius, 180);
    return {
      stem: 'What is the length of the arc that bounds the shaded sector?',
      figure: { kind: 'sector', radius: String(radius), angle },
      answer: key,
      wrong: wrongs(key, [
        [pi(angle * radius * radius, 360), 'That is the area of the sector.'],
        [pi(2 * radius), 'That is the whole circumference.'],
        [pi(angle * radius, 360), 'The 2 in 2πr is missing.'],
        [pi(angle * radius, 90), 'The fraction of the circle was doubled.'],
        [pi(3 * radius), 'That is longer than the whole circle.'],
      ]),
      explain: `Take ${m(`\\f{${angle}}{360}`)} of ${m(`2π(${radius})`)}: ${key}.`,
      proof: close((angle / 360) * 2 * radius, (angle * radius) / 180),
    };
  }),
  define('circles', 3, true, (r) => {
    const h = r.int(1, 7);
    const k = r.int(1, 7);
    const radius = r.int(3, 9);
    const c = h * h + k * k - radius * radius;
    const tail = c === 0 ? '' : c < 0 ? ` - ${-c}` : ` + ${c}`;
    return {
      stem: `The equation ${m(`x^{2} + y^{2} - ${2 * h}x + ${2 * k}y${tail} = 0`)} defines a circle. What is the radius of the circle?`,
      answer: num(radius),
      wrong: wrongs(num(radius), [[radius * radius, 'That is r².'], [h + k, 'Those come from the center.'], [2 * radius, 'That is the diameter.']]),
      explain: `Complete the squares: ${m(`(x - ${h})^{2} + (y + ${k})^{2} = ${radius * radius}`)}, so the radius is ${radius}.`,
      proof: (h + radius - h) ** 2 === radius * radius && h * h + k * k - c === radius * radius,
    };
  }),
];
