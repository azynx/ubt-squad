// Algebra generators: one per skill and difficulty. `proof` re-checks the key independently.
import { close, define, line, m, num, ratio, sum, thousands, wrongs, type Template } from './kit';

export const ALGEBRA: Template[] = [
  define('linear1', 1, true, (r) => {
    const a = r.int(3, 9);
    const x = r.intNot(-8, 12, 0, 1);
    const b = r.intNot(-15, 15, 0);
    const c = a * x + b;
    return {
      stem: `If ${m(`${line(a, b)} = ${c}`)}, what is the value of ${m('x')}?`,
      answer: num(x),
      wrong: wrongs(num(x), [[c - b, `That is the value of ${a}x. Divide by ${a}.`], [-x, 'The sign flipped along the way.'], [x + a, 'The coefficient was added instead of divided out.']]),
      explain: `Move the constant: ${m(`${a}x = ${c - b}`)}. Divide by ${a}: ${m(`x = ${x}`)}.`,
      proof: a * x + b === c,
    };
  }),
  define('linear1', 2, true, (r) => {
    const a = r.int(2, 6);
    const x = r.intNot(-6, 9, 0);
    const b = r.intNot(-7, 7, 0);
    const d = r.intNot(-5, 5, 0, a);
    const e = a * (x + b) - d * x;
    const value = 2 * x + 1;
    return {
      stem: `If ${m(`${a}(${line(1, b)}) = ${line(d, e)}`)}, what is the value of ${m('2x + 1')}?`,
      answer: num(value),
      wrong: wrongs(num(value), [[x, 'That is x. The question asks for 2x + 1.'], [2 * x, 'That is 2x. The + 1 is missing.'], [2 * (x + 1), 'The 1 was doubled too.']]),
      explain: `Expand to ${m(`${line(a, a * b)} = ${line(d, e)}`)}, so ${m(`x = ${x}`)}. Then ${m(`2x + 1 = ${value}`)}.`,
      proof: a * (x + b) === d * x + e && value === 2 * x + 1,
    };
  }),
  define('linear1', 3, true, (r) => {
    const a = r.int(2, 8);
    const b = r.int(2, 9);
    const c = r.intNot(-9, 9, 0, b);
    const k = a * r.int(2, 6);
    const p = k / a;
    return {
      stem: `In the equation ${m(`${p}(${line(a, b)}) = ${sum([[1, 'kx'], [p * c, '']])}`)}, ${m('k')} is a constant. If the equation has no solution, what is the value of ${m('k')}?`,
      answer: num(k),
      wrong: wrongs(num(k), [[a, 'You matched the coefficients of x before distributing.'], [p, 'That is only the factor outside the parentheses.'], [k + p, 'The constant leaked into the coefficient.']]),
      explain: `The left side is ${m(line(k, p * b))}. No solution means equal slopes and different constants, so ${m(`k = ${k}`)}.`,
      proof: p * a === k && p * b !== p * c,
    };
  }),

  define('linear2', 1, true, (r) => {
    const slope = r.intNot(-6, 6, 0, 1);
    const x1 = r.int(-4, 4);
    const dx = r.int(2, 5);
    const y1 = r.int(-8, 8);
    const y2 = y1 + slope * dx;
    return {
      stem: `What is the slope of the line that passes through (${x1}, ${y1}) and (${x1 + dx}, ${y2}) in the ${m('xy')}-plane?`,
      answer: num(slope),
      wrong: wrongs(num(slope), [[-slope, 'One subtraction ran in the opposite order.'], [slope * dx, 'That is the rise alone.'], [dx, 'That is the run alone.']]),
      explain: `Slope is rise over run: ${m(`\\f{${y2 - y1}}{${dx}} = ${slope}`)}.`,
      proof: close((y2 - y1) / dx, slope),
    };
  }),
  define('linear2', 2, true, (r) => {
    const a = r.int(2, 8);
    const b = r.int(2, 8);
    const root = r.intNot(-7, 9, 0);
    const c = a * b * root;
    const k = a * b;
    return {
      stem: `The graph of ${m(`${k}x + ${b}y = ${c}`)} crosses the ${m('x')}-axis at ${m('(p, 0)')}. What is the value of ${m('p')}?`,
      answer: num(root),
      wrong: wrongs(num(root), [[c / b, 'That is the y-intercept.'], [-root, 'The sign flipped.'], [c, 'The right side still has to be divided.']]),
      explain: `On the x-axis ${m('y = 0')}, so ${m(`${k}x = ${c}`)} and ${m(`x = ${root}`)}.`,
      proof: k * root === c,
    };
  }),
  define('linear2', 3, true, (r) => {
    const a = r.int(2, 7);
    const b = r.intNot(2, 9, a);
    const c = r.int(1, 12);
    const px = r.int(1, 4) * a;
    const py = r.int(-5, 6);
    const value = py - (b / a) * px;
    return {
      stem: `Line ${m('k')} is defined by ${m(`${a}x + ${b}y = ${c}`)}. Line ${m('j')} is perpendicular to line ${m('k')} and passes through (${px}, ${py}). What is the ${m('y')}-intercept of line ${m('j')}?`,
      answer: num(value),
      wrong: wrongs(num(value), [[py + (b / a) * px, 'The sign of the perpendicular slope is off.'], [py, 'That is the y of the given point, which is not on the y-axis.'], [-value, 'The sign flipped at the end.']]),
      explain: `Line k has slope ${m(ratio(-a, b))}, so line j has slope ${m(ratio(b, a))}. Then ${m(`${py} = ${ratio(b, a)}(${px}) + q`)} gives ${m(`q = ${num(value)}`)}.`,
      proof: close((b / a) * px + value, py) && close((b / a) * (-a / b), -1),
    };
  }),

  define('linfn', 1, true, (r) => {
    const rate = r.int(4, 15) * 100;
    const fee = r.int(3, 20) * 250;
    const n = r.int(3, 9);
    const total = rate * n + fee;
    return {
      stem: `${r.pick(['A gaming club', 'A dance studio', 'A padel court'] as const)} charges a ${thousands(fee)}-tenge entry fee plus ${thousands(rate)} tenge for each hour. What is the total cost, in tenge, of ${n} hours there?`,
      answer: num(total),
      wrong: wrongs(num(total), [[rate * n, 'The fixed fee is missing.'], [(rate + fee) * n, 'The fixed fee is charged once.'], [rate + fee, 'That is the price of one hour.']]),
      explain: `${m(`${rate}(${n}) + ${fee} = ${total}`)}.`,
      proof: total - fee === rate * n,
    };
  }),
  define('linfn', 2, true, (r) => {
    const slope = r.intNot(-7, 9, 0, 1);
    const b = r.int(-9, 12);
    const x1 = r.int(1, 4);
    const x2 = x1 + r.int(2, 4);
    const x3 = x2 + r.int(2, 6);
    const f = (x: number) => slope * x + b;
    return {
      stem: `For the linear function ${m('f')}, ${m(`f(${x1}) = ${f(x1)}`)} and ${m(`f(${x2}) = ${f(x2)}`)}. What is the value of ${m(`f(${x3})`)}?`,
      answer: num(f(x3)),
      wrong: wrongs(num(f(x3)), [[slope * x3, 'The y-intercept is missing.'], [f(x2) + slope, 'That moves one step instead of all the way.'], [f(x3) - 2 * b, 'The intercept has the wrong sign.']]),
      explain: `The rate is ${slope}. From ${m(`x = ${x2}`)} go ${x3 - x2} steps: ${m(`${f(x2)} + (${slope})(${x3 - x2}) = ${f(x3)}`)}.`,
      proof: close((f(x3) - f(x1)) / (x3 - x1), (f(x2) - f(x1)) / (x2 - x1)),
    };
  }),
  define('linfn', 3, true, (r) => {
    const slope = r.intNot(2, 7);
    const shift = r.int(2, 6);
    const b = r.intNot(-9, 9, 0);
    const value = b - slope * shift;
    return {
      stem: `The linear function ${m('f')} satisfies ${m(`f(x + ${shift}) = ${line(slope, b)}`)} for all values of ${m('x')}. What is the value of ${m('f(0)')}?`,
      answer: num(value),
      wrong: wrongs(num(value), [[b, `That is f(${shift}), found by setting x to 0.`], [b + slope * shift, 'The shift went the wrong way.'], [b - shift, 'The shift was not multiplied by the slope.']]),
      explain: `${m('f(0)')} needs ${m(`x + ${shift} = 0`)}, so ${m(`x = ${-shift}`)}: ${m(`${slope}(${-shift}) + (${b}) = ${value}`)}.`,
      proof: slope * -shift + b === value,
    };
  }),

  define('systems', 1, true, (r) => {
    const x = r.int(2, 12);
    const y = r.intNot(1, 11, x);
    const total = x + y;
    const diff = x - y;
    return {
      stem: `If ${m(`x + y = ${total}`)} and ${m(`x - y = ${diff}`)}, what is the value of ${m('x')}?`,
      answer: num(x),
      wrong: wrongs(num(x), [[y, 'That is y.'], [2 * x, 'That is 2x. Divide by 2.'], [total, 'That is x + y.']]),
      explain: `Add the equations: ${m(`2x = ${2 * x}`)}, so ${m(`x = ${x}`)}.`,
      proof: x + y === total && x - y === diff,
    };
  }),
  define('systems', 2, true, (r) => {
    const adult = r.int(6, 12) * 100;
    const child = r.int(2, 5) * 100;
    const a = r.int(20, 90);
    const c = r.intNot(15, 80, a);
    const money = adult * a + child * c;
    return {
      stem: `A K-pop dance festival sold ${a + c} tickets for ${thousands(money)} tenge. Adult tickets cost ${thousands(adult)} tenge and child tickets cost ${thousands(child)} tenge. How many adult tickets were sold?`,
      answer: num(a),
      wrong: wrongs(num(a), [[c, 'That is the number of child tickets.'], [Math.round((a + c) / 2), 'The two kinds were not sold equally.'], [a + c, 'That is every ticket.']]),
      explain: `If all were child tickets the total would be ${thousands(child * (a + c))}. Each adult adds ${adult - child}, so ${m(`${money - child * (a + c)} ÷ ${adult - child} = ${a}`)}.`,
      proof: adult * a + child * c === money,
    };
  }),
  define('systems', 3, true, (r) => {
    const a = r.int(2, 6);
    const b = r.intNot(2, 8, a);
    const k = r.int(2, 5);
    const c = r.int(3, 11);
    return {
      stem: `In the system ${m(`${a}x - ${b}y = ${c}`)} and ${m(`px - ${b * k}y = ${c * k}`)}, ${m('p')} is a constant. If the system has infinitely many solutions, what is the value of ${m('p')}?`,
      answer: num(a * k),
      wrong: wrongs(num(a * k), [[a, 'The second equation is a multiple of the first, not a copy.'], [k, 'That is only the multiplier.'], [a + k, 'Equivalent equations are multiplied, not added to.']]),
      explain: `The second equation must be ${k} times the first, so ${m(`p = ${a}(${k}) = ${a * k}`)}.`,
      proof: close((a * k) / a, (b * k) / b) && close((c * k) / c, k),
    };
  }),

  define('inequalities', 1, false, (r) => {
    const a = r.int(2, 7);
    const edge = r.int(2, 10);
    const b = r.int(1, 12);
    const c = a * edge + b;
    return {
      stem: `Which inequality gives all solutions to ${m(`${line(a, b)} > ${c}`)}?`,
      answer: m(`x > ${edge}`),
      wrong: wrongs(m(`x > ${edge}`), [[m(`x < ${edge}`), 'The sign flips only when dividing by a negative.'], [m(`x > ${c - b}`), `Divide by ${a} as well.`], [m(`x ≥ ${edge}`), 'The boundary itself does not work.']]),
      explain: `Subtract ${b}, then divide by the positive ${a}: ${m(`x > ${edge}`)}.`,
      proof: a * (edge + 1) + b > c && !(a * edge + b > c),
    };
  }),
  define('inequalities', 2, true, (r) => {
    const price = r.int(3, 9) * 100;
    const fee = r.int(4, 15) * 100;
    const n = r.int(6, 24);
    const budget = fee + price * n + r.int(1, price / 100 - 1) * 100;
    return {
      stem: `A fan club pays a setup fee of ${thousands(fee)} tenge plus ${price} tenge per printed photocard. With a budget of ${thousands(budget)} tenge, what is the greatest number of photocards it can print?`,
      answer: num(n),
      wrong: wrongs(num(n), [[n + 1, 'Rounding up goes over budget.'], [Math.floor(budget / price), 'The setup fee was ignored.'], [n - 1, 'One more poster still fits.']]),
      explain: `${m(`${fee} + ${price}n ≤ ${budget}`)} gives ${m(`n ≤ ${num(Math.round(((budget - fee) / price) * 100) / 100)}`)}. Posters are whole, so ${n}.`,
      proof: fee + price * n <= budget && fee + price * (n + 1) > budget,
    };
  }),
  define('inequalities', 3, true, (r) => {
    const slope = r.int(1, 4);
    const b = r.int(1, 7);
    const top = b + (slope + 1) * r.int(2, 7);
    const x = (top - b) / (slope + 1);
    const y = slope * x + b;
    return {
      stem: `The point ${m('(x, y)')} satisfies both ${m(`y ≥ ${line(slope, b)}`)} and ${m(`y ≤ ${line(-1, top)}`)}. What is the greatest possible value of ${m('x')}?`,
      answer: num(x),
      wrong: wrongs(num(x), [[y, 'That is the y-value at the corner.'], [top, 'That ignores the first inequality.'], [top - b, 'Divide by the combined coefficient.']]),
      explain: `A value of x works while ${m(`${line(slope, b)} ≤ ${line(-1, top)}`)}, so ${m(`x ≤ ${x}`)}.`,
      proof: slope * x + b === -x + top && slope * (x + 1) + b > -(x + 1) + top,
    };
  }),
];
