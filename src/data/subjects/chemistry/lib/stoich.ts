import { createBank, fmt, sample, type Difficulty } from './bank';
import { checkReactions, eqText, molar, sides, sub } from './chem';

type Bank = ReturnType<typeof createBank>;
const AMOUNTS = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5];
const VM = 22.4;

/**
 * Mass/volume problems from balanced equations: for every ordered pair of different
 * substances the key is n(Y) = n(X)·k(Y)/k(X), then m = n·M or V = n·22,4 л (н.ж.).
 */
export function stoichItems(bank: Bank, topicId: string, equations: string[], perPair = 2, difficulty: Difficulty = 'medium') {
  for (const eq of checkReactions(equations)) {
    const [l, r] = sides(eq);
    const all = [...l.map((s) => ({ ...s, side: 'l' as const })), ...r.map((s) => ({ ...s, side: 'r' as const }))];
    for (const x of all) for (const y of all) {
      if (x === y || x.f === y.f) continue;
      for (const n of sample(AMOUNTS, perPair, eq + x.f + y.f)) {
        const mx = molar(x.f), my = molar(y.f);
        const givenVal = x.gas ? n * VM : n * mx;
        const given = x.gas ? `V(${sub(x.f)}) = ${fmt(givenVal)} л (қ.ж.)` : `m(${sub(x.f)}) = ${fmt(givenVal)} г`;
        const ny = (n * y.k) / x.k;
        const ask = y.gas ? `V(${sub(y.f)}) (қ.ж.)` : `m(${sub(y.f)})`;
        const unit = y.gas ? 'л' : 'г';
        const per = y.gas ? VM : my;
        const ans = ny * per;
        const verbX = x.side === 'l' ? 'әрекеттесті' : 'түзілді';
        const verbY = y.side === 'l' ? 'жұмсалады' : 'түзіледі';
        const text = `Реакция: ${eqText(eq)}. ${given} ${verbX}. Неше ${unit} ${ask} ${verbY}?`;
        const wrong = [n * per, ans * 2, ans / 2, (n * x.k / y.k) * per, ans * 1.5, ans + per].filter((v) => v > 0).map((v) => `${fmt(v)} ${unit}`);
        bank.add(topicId, text, `${fmt(ans)} ${unit}`, wrong,
          `n(${sub(x.f)}) = ${fmt(n)} моль; n(${sub(y.f)}) = ${fmt(n)}·${y.k}/${x.k} = ${fmt(ny, 3)} моль; ${ask} = ${fmt(ny, 3)}·${y.gas ? '22,4 л/моль' : fmt(my) + ' г/моль'} = ${fmt(ans)} ${unit}.`,
          difficulty);
      }
    }
  }
}

/** Sum of coefficients and the coefficient in front of a given substance. */
export function coefficientItems(bank: Bank, topicId: string, equations: string[], difficulty: Difficulty = 'medium') {
  for (const eq of checkReactions(equations)) {
    const [l, r] = sides(eq);
    const total = [...l, ...r].reduce((s, x) => s + x.k, 0);
    const skeleton = [l, r].map((s) => s.map((x) => sub(x.f)).join(' + ')).join(' → ');
    bank.add(topicId, `Реакция теңдеуіндегі барлық коэффициенттердің қосындысы неше? ${skeleton}`, String(total),
      [total - 1, total + 1, total + 2, total - 2, total + 3].filter((v) => v > 1).map(String),
      `Теңестірілген теңдеу: ${eqText(eq)}; қосынды ${[...l, ...r].map((x) => x.k).join(' + ')} = ${total}.`, difficulty);
    for (const x of [...l, ...r]) {
      if (x.k === 1 && [...l, ...r].every((y) => y.k === 1)) continue;
      bank.add(topicId, `${skeleton} теңдеуін теңестіргенде ${sub(x.f)} алдына қойылатын коэффициент:`, String(x.k),
        [1, 2, 3, 4, 5, 6, 8].filter((v) => v !== x.k).map(String).slice(0, 5),
        `Теңестірілген теңдеу: ${eqText(eq)}.`, 'easy');
    }
  }
}
