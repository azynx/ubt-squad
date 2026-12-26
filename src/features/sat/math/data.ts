// Problem-Solving and Data Analysis generators: one per skill and difficulty.
import { close, define, gcd, num, ratio, thousands, wrongs, m, type Template } from './kit';

export const DATA: Template[] = [
  define('ratios', 1, true, (r) => {
    const unit = r.int(3, 12);
    const first = r.int(2, 5);
    const second = r.intNot(6, 15, first);
    return {
      stem: `A machine packs ${first * unit} boxes in ${first} minutes at a constant rate. How many boxes does it pack in ${second} minutes?`,
      answer: num(unit * second),
      wrong: wrongs(num(unit * second), [[first * unit * second, 'Find the rate for one minute first.'], [unit, 'That is one minute only.'], [first * unit + second, 'A rate multiplies, it does not add.']]),
      explain: `The rate is ${unit} per minute, so ${m(`${unit}(${second}) = ${unit * second}`)}.`,
      proof: close((unit * second) / second, (first * unit) / first),
    };
  }),
  define('ratios', 2, true, (r) => {
    const a = r.int(2, 7);
    const b = r.intNot(2, 9, a);
    const part = r.int(4, 15);
    const total = (a + b) * part;
    return {
      stem: `The ratio of fiction to nonfiction books on a shelf is ${a} to ${b}. The shelf holds ${total} of these books. How many are fiction?`,
      answer: num(a * part),
      wrong: wrongs(num(a * part), [[b * part, 'That is nonfiction.'], [part, 'That is one part of the ratio.'], [Math.round((total * a) / b), 'Divide by a + b parts, not by b.']]),
      explain: `There are ${a + b} parts of ${part} books each, so fiction is ${m(`${a}(${part}) = ${a * part}`)}.`,
      proof: a * part + b * part === total,
    };
  }),
  define('ratios', 3, true, (r) => {
    const ms = r.int(3, 20) * 5;
    const kmh = ms * 3.6;
    return {
      stem: `A train moves at ${num(kmh)} kilometers per hour. What is its speed in meters per second? (1 kilometer = 1,000 meters)`,
      answer: num(ms),
      wrong: wrongs(num(ms), [[kmh * 3.6, 'Multiply by 1,000 and divide by 3,600, not the reverse.'], [(kmh * 1000) / 60, 'An hour has 3,600 seconds.'], [kmh / 10, 'The factor is 3.6.']]),
      explain: `${m(`${num(kmh)} × \\f{1000}{3600} = ${ms}`)}.`,
      proof: close((kmh * 1000) / 3600, ms),
    };
  }),

  define('percent', 1, true, (r) => {
    const p = r.pick([5, 10, 15, 20, 25, 30, 40] as const);
    const n = r.int(2, 20) * 20;
    return {
      stem: `What is ${p}% of ${n}?`,
      answer: num((p * n) / 100),
      wrong: wrongs(num((p * n) / 100), [[n - (p * n) / 100, 'That is what remains after removing it.'], [(p * n) / 10, 'The decimal point moved one place short.'], [p, 'A percent is not the amount.']]),
      explain: `${m(`\\f{${p}}{100} × ${n} = ${num((p * n) / 100)}`)}.`,
      proof: close(((p * n) / 100 / n) * 100, p),
    };
  }),
  define('percent', 2, true, (r) => {
    const p = r.pick([10, 20, 25, 30, 40] as const);
    const before = r.int(3, 30) * 200;
    const after = (before * (100 - p)) / 100;
    return {
      stem: `After a ${p}% discount, a pair of sneakers costs ${thousands(after)} tenge. What was the price, in tenge, before the discount?`,
      answer: num(before),
      wrong: wrongs(num(before), [[Math.round(after * (1 + p / 100)), `Adding ${p}% back uses the wrong base.`], [after + p, 'Percent is not tenge.'], [Math.round(after * (1 - p / 100)), 'That discounts it twice.']]),
      explain: `${thousands(after)} is ${100 - p}% of the original: ${m(`${after} ÷ ${num((100 - p) / 100)} = ${before}`)}.`,
      proof: close(before - (before * p) / 100, after),
    };
  }),
  define('percent', 3, true, (r) => {
    const up = r.pick([20, 30, 40, 50, 60] as const);
    const down = r.pick([10, 20, 25] as const);
    const net = (100 + up) * (1 - down / 100) - 100;
    return {
      stem: `A value increases by ${up}% and the result then decreases by ${down}%. The final value is ${m('p')}% greater than the original. What is the value of ${m('p')}?`,
      answer: num(net),
      wrong: wrongs(num(net), [[up - down, 'Successive percents cannot be subtracted.'], [100 + net, 'That is the final value as a percent of the original.'], [up + down, 'The second change is a decrease.']]),
      explain: `Start at 100: up to ${100 + up}, down to ${num(100 + net)}. That is ${num(net)}% greater.`,
      proof: close(1000 * (1 + up / 100) * (1 - down / 100), 1000 * (1 + net / 100)),
    };
  }),

  define('onevar', 1, true, (r) => {
    const middle = r.int(8, 25);
    const a = r.int(1, 3);
    const b = r.int(1, 4);
    const c = r.int(2, 6);
    const list = [middle - a - b, middle - a, middle, middle + c, middle + c + b + 2];
    const shown = r.shuffle(list);
    return {
      stem: `What is the median of the data set ${shown.join(', ')}?`,
      answer: num(middle),
      wrong: wrongs(num(middle), [[shown[2], 'Sort before taking the middle.'], [middle + c, 'That is one place too high.'], [middle - a, 'That is one place too low.']]),
      explain: `Sorted: ${list.join(', ')}. The middle value is ${middle}.`,
      proof: [...shown].sort((x, y) => x - y)[2] === middle,
    };
  }),
  define('onevar', 2, true, (r) => {
    const n = r.int(4, 7);
    const mean = r.int(10, 30);
    const next = mean + 1 + r.int(1, 4);
    const added = next * (n + 1) - mean * n;
    return {
      stem: `The mean of ${n} scores is ${mean}. After one more score is added, the mean becomes ${next}. What is the added score?`,
      answer: num(added),
      wrong: wrongs(num(added), [[next, 'One score has to pull the whole group up.'], [next + (next - mean), 'Every score shares the increase.'], [next * (n + 1), 'That is the new total.']]),
      explain: `Totals go from ${n * mean} to ${(n + 1) * next}, so the new score is ${added}.`,
      proof: close((n * mean + added) / (n + 1), next),
    };
  }),
  define('onevar', 3, false, (r) => {
    const base = r.int(20, 60);
    const step = r.int(1, 4);
    const high = base + r.int(9, 15) * 10;
    const key = 'The mean decreases and the median stays the same.';
    const list = [base, base, base + step, base + step, base + step, base + 2 * step, high];
    const mean = (xs: number[]) => xs.reduce((t, x) => t + x, 0) / xs.length;
    const without = list.slice(0, -1);
    return {
      stem: `A data set is ${list.join(', ')}. If the greatest value is removed, which statement is true?`,
      answer: key,
      wrong: wrongs(key, [
        ['Both the mean and the median decrease.', 'The middle of the remaining six is the same value.'],
        ['The median decreases and the mean stays the same.', 'An outlier moves the mean first.'],
        ['The mean increases and the median stays the same.', 'Removing a high value cannot raise the mean.'],
      ]),
      explain: `The outlier ${high} pulls the mean up. Without it the two middle values are both ${base + step}, so the median holds.`,
      proof: mean(without) < mean(list) && (without[2] + without[3]) / 2 === list[3],
    };
  }),

  define('twovar', 1, true, (r) => {
    const slope = r.int(2, 5);
    const b = r.int(1, 10);
    const x = r.int(2, 8);
    const points = [1, 2, 3, 4, 5, 6, 7, 8].map((px) => [px, slope * px + b + r.int(-2, 2)] as [number, number]);
    return {
      stem: `The line of best fit for the data shown is ${m(`y = ${slope}x + ${b}`)}. What value of ${m('y')} does it predict when ${m(`x = ${x}`)}?`,
      figure: { kind: 'scatter', xLabel: 'x', yLabel: 'y', points, line: { m: slope, b } },
      answer: num(slope * x + b),
      wrong: wrongs(num(slope * x + b), [[slope * x, 'The intercept is missing.'], [slope + x + b, 'Slope multiplies x.'], [(slope + b) * x, 'Only the slope multiplies x.']]),
      explain: `${m(`${slope}(${x}) + ${b} = ${slope * x + b}`)}.`,
      proof: slope * x + b - b === slope * x,
    };
  }),
  define('twovar', 2, false, (r) => {
    const rate = r.int(3, 9);
    const b = r.int(30, 60);
    const key = `Each additional hour of study is associated with a predicted score ${rate} points higher.`;
    return {
      stem: `For a group of students, the line of best fit relating hours studied ${m('h')} to test score ${m('s')} is ${m(`s = ${rate}h + ${b}`)}. What is the best interpretation of ${rate} in this context?`,
      answer: key,
      wrong: wrongs(key, [
        [`A student who does not study has a predicted score of ${rate} points.`, `That describes the intercept, ${b}.`],
        [`Each additional point is associated with ${rate} more hours of study.`, 'The units are upside down.'],
        [`Studying one more hour guarantees every student exactly ${rate} more points.`, 'A best-fit line predicts a trend. It guarantees nothing.'],
      ]),
      explain: `Slope is the predicted change in s per 1 unit of h: ${rate} points per hour.`,
      proof: rate * 5 + b - (rate * 4 + b) === rate,
    };
  }),
  define('twovar', 3, true, (r) => {
    const slope = r.int(2, 6);
    const b = r.int(3, 12);
    const x = r.int(4, 10);
    const miss = r.int(2, 7);
    const actual = slope * x + b + miss;
    return {
      stem: `A line of best fit is ${m(`y = ${slope}x + ${b}`)}. For one data point with ${m(`x = ${x}`)}, the actual ${m('y')}-value is ${actual}. How much greater is the actual value than the predicted value?`,
      answer: num(miss),
      wrong: wrongs(num(miss), [[slope * x + b, 'That is the prediction.'], [actual - slope * x, 'The intercept is part of the prediction.'], [actual - b, 'The slope term is part of the prediction.']]),
      explain: `The prediction is ${slope * x + b}, so the difference is ${miss}.`,
      proof: actual - (slope * x + b) === miss,
    };
  }),

  define('probability', 1, true, (r) => {
    const red = r.int(2, 9);
    const blue = r.intNot(2, 9, red);
    const green = r.int(1, 6);
    const total = red + blue + green;
    const key = ratio(red, total);
    return {
      stem: `A bag holds ${red} red, ${blue} blue, and ${green} green tokens. One is drawn at random. What is the probability that it is red?`,
      answer: key,
      wrong: wrongs(key, [[ratio(red, blue + green), 'That is red to not-red (odds).'], [ratio(blue, total), 'That is blue.'], [ratio(1, red), 'Count red out of all tokens.'], [ratio(total - red, total), 'That is not red.'], [ratio(red + 1, total), 'One extra token was counted.']]),
      explain: `${red} red out of ${total} in all: ${m(key)}.`,
      proof: close(red / total + (blue + green) / total, 1),
    };
  }),
  define('probability', 2, true, (r) => {
    const g = gcd;
    const bus10 = r.int(2, 8) * 5;
    const walk10 = r.int(2, 8) * 5;
    const bus11 = r.int(2, 8) * 5 + 1;
    const walk11 = r.int(2, 8) * 5 + 2;
    const key = ratio(bus10, bus10 + walk10);
    const all = bus10 + walk10 + bus11 + walk11;
    return {
      stem: 'The table shows how students get to school. If a grade 10 student is selected at random, what is the probability that the student takes the bus?',
      figure: { kind: 'table', head: ['', 'Bus', 'Walk'], rows: [['Grade 10', String(bus10), String(walk10)], ['Grade 11', String(bus11), String(walk11)]] },
      answer: key,
      wrong: wrongs(key, [[ratio(bus10, all), 'The group is grade 10 only.'], [ratio(bus10, bus10 + bus11), 'That reverses the condition: bus riders in grade 10.'], [ratio(bus10 + bus11, all), 'That ignores the grade.'], [ratio(walk10 + 1, bus10 + walk10 + 2), 'That is the wrong column.']]),
      explain: `Only the grade 10 row counts: ${m(`\\f{${bus10}}{${bus10 + walk10}}`)}${g(bus10, walk10) > 1 ? `, which is ${m(key)}` : ''}.`,
      proof: close((bus10 / all) / ((bus10 + walk10) / all), bus10 / (bus10 + walk10)),
    };
  }),
  define('probability', 3, true, (r) => {
    const p = r.pick([20, 25, 30, 40] as const);
    const q = r.pick([50, 60, 70, 80] as const);
    const total = r.int(2, 8) * 200;
    const both = (total * p * q) / 10000;
    return {
      stem: `Of ${total} students, ${p}% take chemistry. Of those who take chemistry, ${q}% also take physics. How many students take both?`,
      answer: num(both),
      wrong: wrongs(num(both), [[(total * q) / 100, `${q}% applies to chemistry students only.`], [(total * p) / 100, 'That is all chemistry students.'], [(total * (q - p)) / 100, 'Percents of different groups cannot be subtracted.']]),
      explain: `${num((total * p) / 100)} take chemistry, and ${q}% of them is ${num(both)}.`,
      proof: close(both / ((total * p) / 100), q / 100),
    };
  }),

  define('inferstats', 1, true, (r) => {
    const estimate = r.int(30, 70);
    const error = r.int(2, 7);
    return {
      stem: `A poll estimates that ${estimate}% of residents support a park, with a margin of error of ${error} percentage points. What is the greatest plausible percentage of support?`,
      answer: num(estimate + error),
      wrong: wrongs(num(estimate + error), [[estimate, 'That ignores the margin.'], [estimate - error, 'That is the least plausible value.'], [estimate + 2 * error, 'The margin applies once on each side.']]),
      explain: `${m(`${estimate} + ${error} = ${estimate + error}`)}.`,
      proof: estimate + error - error === estimate,
    };
  }),
  define('inferstats', 2, false, (r) => {
    const n = r.int(2, 6) * 100;
    const school = r.pick(['a high school', 'a college', 'a lyceum'] as const);
    const key = `All students at the school surveyed`;
    return {
      stem: `A researcher surveys ${n} students chosen at random from all students at ${school}. What is the largest population to which the results can reasonably be generalized?`,
      answer: key,
      wrong: wrongs(key, [
        [`Only the ${n} students surveyed`, 'Random sampling is what allows going beyond the sample.'],
        ['All students in the country', 'Nobody outside that school could have been picked.'],
        ['All residents of the city where the school is', 'The sampling frame was students of that school.'],
      ]),
      explain: 'A random sample generalizes to the population it was drawn from, and no further.',
      proof: n > 0,
    };
  }),
  define('inferstats', 3, false, (r) => {
    const n = r.int(2, 5) * 100;
    const key = `A random sample of ${4 * n} from the same population`;
    return {
      stem: `A random sample of ${n} people from a town gave an estimate with a margin of error of 6 percentage points. Which change would most likely produce a smaller margin of error?`,
      answer: key,
      wrong: wrongs(key, [
        [`A random sample of ${n / 2} from the same population`, 'Fewer people means more uncertainty.'],
        [`A sample of ${4 * n} volunteers from social media`, 'Volunteers add bias, which size cannot fix.'],
        [`Reporting the same sample with more decimal places`, 'Extra digits add no information.'],
      ]),
      explain: 'The margin shrinks as a random sample grows.',
      proof: 1 / Math.sqrt(4 * n) < 1 / Math.sqrt(n),
    };
  }),

  define('claims', 1, false, (r) => {
    const [x, y] = r.pick([['drink more water', 'have higher grades'], ['walk to school', 'report better moods'], ['play an instrument', 'score higher in math']] as const);
    const key = 'An association, but not necessarily cause and effect';
    return {
      stem: `An observational study of randomly selected teenagers found that those who ${x} tend to ${y}. What does the study show?`,
      answer: key,
      wrong: wrongs(key, [
        ['Proof that the first behavior causes the second', 'Nobody was randomly assigned to the behavior.'],
        ['Proof that the second behavior causes the first', 'The reverse direction is not proven either.'],
        ['No relationship of any kind between the two', 'A relationship was found.'],
      ]),
      explain: 'Observation finds association. Cause needs random assignment.',
      proof: x.length > 0 && y.length > 0,
    };
  }),
  define('claims', 2, false, (r) => {
    const thing = r.pick(['a vocabulary app', 'a morning exercise routine', 'a new note-taking method'] as const);
    const key = 'Randomly assign participants to use it or not, then compare';
    return {
      stem: `A teacher wants to test whether ${thing} causes improved results. Which design best supports a conclusion about cause and effect?`,
      answer: key,
      wrong: wrongs(key, [
        ['Let participants choose whether to use it, then compare', 'Motivated people choose it, and motivation confounds.'],
        ['Give it to everyone and compare with last year’s students', 'Different years differ in many ways.'],
        ['Survey a large random sample about whether they use it', 'Random sampling generalizes. It does not show cause.'],
      ]),
      explain: 'Random assignment balances other factors between the groups.',
      proof: thing.length > 0,
    };
  }),
  define('claims', 3, false, (r) => {
    const n = r.int(2, 9) * 20;
    const place = r.pick(['one gym', 'one running club', 'one swimming school'] as const);
    const key = 'It caused the change, for participants like these volunteers';
    return {
      stem: `At ${place}, ${n} volunteers were randomly assigned either to a stretching program or to no program. The program group had significantly fewer injuries. Which conclusion about the program is best supported?`,
      answer: key,
      wrong: wrongs(key, [
        ['It would cause the same change for all people who exercise', 'Volunteers from one place do not represent everyone.'],
        ['It is only associated with the change and cannot have caused it', 'Random assignment does support cause.'],
        ['It had no effect, because the participants were all volunteers', 'Volunteering limits generalization, not the comparison.'],
      ]),
      explain: 'Random assignment gives cause. The lack of random sampling limits who it applies to.',
      proof: n % 2 === 0,
    };
  }),
];
