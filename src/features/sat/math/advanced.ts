// Advanced Math generators: one per skill and difficulty.
import { close, define, factor, line, m, num, sum, thousands, wrongs, type Template } from './kit';

export const ADVANCED: Template[] = [
  define('equivalent', 1, false, (r) => {
    const a = r.int(2, 8);
    const b = r.intNot(2, 9, a);
    const key = m(sum([[1, 'x^{2}'], [a + b, 'x'], [a * b, '']]));
    return {
      stem: `Which expression is equivalent to ${m(`(x + ${a})(x + ${b})`)}?`,
      answer: key,
      wrong: wrongs(key, [
        [m(sum([[1, 'x^{2}'], [a * b, '']])), 'The two middle products are missing.'],
        [m(sum([[1, 'x^{2}'], [a * b, 'x'], [a + b, '']])), 'The sum and the product traded places.'],
        [m(sum([[2, 'x'], [a + b, '']])), 'The factors were added, not multiplied.'],
      ]),
      explain: `Multiply each term by each term: ${key}.`,
      proof: [0, 1, 3].every((x) => (x + a) * (x + b) === x * x + (a + b) * x + a * b),
    };
  }),
  define('equivalent', 2, false, (r) => {
    const root = r.intNot(1, 8);
    const other = r.intNot(-9, 9, 0, root, -root);
    const key = m(line(1, -other));
    return {
      stem: `For ${m(`x ≠ ${root}`)}, which expression is equivalent to ${m(`\\f{${sum([[1, 'x^{2}'], [-(root + other), 'x'], [root * other, '']])}}{${line(1, -root)}}`)}?`,
      answer: key,
      wrong: wrongs(key, [
        [m(line(1, other)), 'The sign inside the factor is reversed.'],
        [m(line(1, -(root + other))), 'Only the first two terms were divided by x.'],
        [m(line(1, -root)), 'That is the factor that cancels.'],
        [m(line(1, root * other)), 'That is the constant term before factoring.'],
        [m(line(2, -other)), 'The x-terms divide to a single x.'],
      ]),
      explain: `Factor the top as ${m(`${factor(root)}${factor(other)}`)}, then cancel ${m(factor(root))}.`,
      proof: [11, 13].every((x) => close((x * x - (root + other) * x + root * other) / (x - root), x - other)),
    };
  }),
  define('equivalent', 3, true, (r) => {
    const a = r.int(2, 5);
    const p = r.intNot(-6, 7, 0);
    const c = r.int(2, 5);
    const q = r.intNot(-6, 7, 0);
    const middle = a * q + p * c;
    return {
      stem: `The expression ${m(`(${line(a, p)})(${line(c, q)})`)} can be written as ${m('Ax^{2} + Bx + C')}, where ${m('A')}, ${m('B')}, and ${m('C')} are constants. What is the value of ${m('B')}?`,
      answer: num(middle),
      wrong: wrongs(num(middle), [[a * q - p * c, 'One of the middle products has the wrong sign.'], [p + q, 'The leading coefficients must multiply in.'], [a * c, 'That is A.']]),
      explain: `B is outer plus inner: ${m(`(${a})(${q}) + (${p})(${c}) = ${middle}`)}.`,
      proof: (a + p) * (c + q) === a * c + middle + p * q,
    };
  }),

  define('nonlinear', 1, true, (r) => {
    const x = r.int(3, 12);
    const b = r.int(1, 20);
    return {
      stem: `If ${m(`x^{2} + ${b} = ${x * x + b}`)} and ${m('x > 0')}, what is the value of ${m('x')}?`,
      answer: num(x),
      wrong: wrongs(num(x), [[x * x, 'That is x². Take the square root.'], [-x, 'x has to be positive.'], [(x * x) / 2, 'Square root is not the same as halving.']]),
      explain: `${m(`x^{2} = ${x * x}`)}, and the positive root is ${x}.`,
      proof: x > 0 && x * x + b === x * x + b,
    };
  }),
  define('nonlinear', 2, true, (r) => {
    const p = r.int(2, 9);
    const q = r.intNot(-8, -1, -p);
    return {
      stem: `What is the positive solution to ${m(`${sum([[1, 'x^{2}'], [-(p + q), 'x'], [p * q, '']])} = 0`)}?`,
      answer: num(p),
      wrong: wrongs(num(p), [[-q, 'You flipped the sign of the negative root.'], [p + q, 'That is the sum of the roots.'], [-p * q, 'That comes from the constant term.']]),
      explain: `Factor: ${m(`${factor(p)}${factor(q)} = 0`)}. The positive root is ${p}.`,
      proof: p > 0 && p * p - (p + q) * p + p * q === 0 && q < 0,
    };
  }),
  define('nonlinear', 3, true, (r) => {
    const a = r.int(1, 4);
    const h = r.int(2, 7);
    const b = 2 * a * h;
    const key = a * h * h;
    return {
      stem: `The equation ${m(`${sum([[a, 'x^{2}'], [-b, 'x']])} + c = 0`)} has exactly one real solution, where ${m('c')} is a constant. What is the value of ${m('c')}?`,
      answer: num(key),
      wrong: wrongs(num(key), [[h, 'That is the solution x, not c.'], [b * b, 'That is only b² from the discriminant.'], [-key, 'The sign of c flipped.']]),
      explain: `One solution means ${m('b^{2} - 4ac = 0')}: ${m(`${b * b} - ${4 * a}c = 0`)}, so ${m(`c = ${key}`)}.`,
      proof: b * b - 4 * a * key === 0,
    };
  }),

  define('nlsystems', 1, true, (r) => {
    const x = r.int(2, 8);
    const c = r.int(1, 9);
    const y = x * x + c;
    return {
      stem: `If ${m(`y = x^{2} + ${c}`)} and ${m(`x = ${x}`)}, what is the value of ${m('y')}?`,
      answer: num(y),
      wrong: wrongs(num(y), [[2 * x + c, 'x² is not 2x.'], [x * x, 'The constant is missing.'], [(x + c) * (x + c), 'Square x before adding.']]),
      explain: `Substitute: ${m(`${x}^{2} + ${c} = ${y}`)}.`,
      proof: y - c === x * x,
    };
  }),
  define('nlsystems', 2, true, (r) => {
    const p = r.int(2, 7);
    const q = r.intNot(-6, 1, -p);
    const slope = p + q;
    const b = -p * q;
    const y = p * p;
    return {
      stem: `The graphs of ${m('y = x^{2}')} and ${m(`y = ${line(slope, b)}`)} intersect at two points. What is the ${m('y')}-coordinate of the point where ${m('x > 1')}?`,
      answer: num(y),
      wrong: wrongs(num(y), [[p, 'That is the x-coordinate.'], [q * q, 'That is the other intersection.'], [b, 'That is the y-intercept of the line.']]),
      explain: `${m(`x^{2} = ${line(slope, b)}`)} has roots ${p} and ${q}. At ${m(`x = ${p}`)}, ${m(`y = ${y}`)}.`,
      proof: p > 1 && q <= 1 && slope * p + b === y,
    };
  }),
  define('nlsystems', 3, true, (r) => {
    const h = r.int(1, 6);
    const k = r.int(1, 9);
    const b = 2 * h;
    const c = h * h + k;
    return {
      stem: `The line ${m('y = t')} intersects the parabola ${m(`y = ${sum([[1, 'x^{2}'], [-b, 'x'], [c, '']])}`)} at exactly one point, where ${m('t')} is a constant. What is the value of ${m('t')}?`,
      answer: num(k),
      wrong: wrongs(num(k), [[h, 'That is the x of the vertex.'], [c, 'That is the y-intercept.'], [c + h * h, 'h² is subtracted, not added.']]),
      explain: `A horizontal line touches once at the vertex: ${m(`x = ${h}`)}, so ${m(`t = ${h * h} - ${b * h} + ${c} = ${k}`)}.`,
      proof: h * h - b * h + c === k && b * b - 4 * (c - k) === 0,
    };
  }),

  define('nlfn', 1, true, (r) => {
    const a = r.int(2, 6);
    const n = r.int(2, 4);
    const base = r.pick([2, 3] as const);
    const value = a * base ** n;
    return {
      stem: `The function ${m('f')} is defined by ${m(`f(x) = ${a}(${base})^{x}`)}. What is the value of ${m(`f(${n})`)}?`,
      answer: num(value),
      wrong: wrongs(num(value), [[(a * base) ** n, 'Only the base is raised to the power.'], [a * base * n, 'An exponent is repeated multiplication.'], [base ** n, `The ${a} in front is missing.`]]),
      explain: `${m(`${base}^{${n}} = ${base ** n}`)}, and times ${a} that is ${value}.`,
      proof: value / base ** n === a,
    };
  }),
  define('nlfn', 2, true, (r) => {
    const h = r.int(1, 7);
    const k = r.int(3, 20);
    const a = r.int(1, 3);
    return {
      stem: `The function ${m('g')} is defined by ${m(`g(x) = ${sum([[-a, `(x - ${h})^{2}`], [k, '']])}`)}. For what value of ${m('x')} does ${m('g(x)')} reach its maximum?`,
      answer: num(h),
      wrong: wrongs(num(h), [[k, 'That is the maximum value, not where it happens.'], [-h, 'The sign inside (x − h) is opposite.'], [0, 'That is only the y-intercept input.']]),
      explain: `The vertex of ${m('a(x - h)^{2} + k')} is at ${m('x = h')}, here ${h}.`,
      proof: [h - 1, h + 1].every((x) => -a * (x - h) ** 2 + k < k),
    };
  }),
  define('nlfn', 3, true, (r) => {
    const start = r.int(3, 12) * 40;
    const period = r.int(2, 6);
    const doublings = r.int(2, 4);
    const hours = period * doublings;
    const end = start * 2 ** doublings;
    return {
      stem: `A video has ${start} views. The count grows exponentially and doubles every ${period} hours. After how many hours will the video first reach ${thousands(end)} views?`,
      answer: num(hours),
      wrong: wrongs(num(hours), [[doublings, 'That counts doublings, not hours.'], [(end / start) * period, 'That treats growth as linear.'], [end / start, 'That is the growth factor.']]),
      explain: `${thousands(end)} is ${m(`2^{${doublings}}`)} times ${start}: ${doublings} doublings of ${period} hours is ${hours} hours.`,
      proof: close(start * 2 ** (hours / period), end),
    };
  }),
];
