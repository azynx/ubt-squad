import { loadQuestionBank } from '../../services/questionBankService';
import type { DuelQuestion, UntSubjectId } from './types';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** The bank has no profile-math questions yet, so these are written here and checked by hand. */
const MATH_QUESTIONS: DuelQuestion[] = [
  { id: 'dm1', text: '2x − 7 = 9 теңдеуін шеш.', options: ['8', '1', '7', '16'], correct: 0, explanation: '2x = 16, x = 8.' },
  { id: 'dm2', text: '√144 неге тең?', options: ['14', '12', '72', '11'], correct: 1, explanation: '12 · 12 = 144.' },
  { id: 'dm3', text: 'x² = 49 теңдеуінің шешімдері:', options: ['7', '−7', '±7', '49'], correct: 2, explanation: '7² = 49 және (−7)² = 49.' },
  { id: 'dm4', text: '3⁴ неге тең?', options: ['12', '64', '27', '81'], correct: 3, explanation: '3 · 3 · 3 · 3 = 81.' },
  { id: 'dm5', text: 'Арифметикалық прогрессияда a₁ = 3, d = 4. a₁₀ = ?', options: ['39', '43', '40', '36'], correct: 0, explanation: 'a₁₀ = a₁ + 9d = 3 + 36 = 39.' },
  { id: 'dm6', text: 'log₂ 32 неге тең?', options: ['16', '5', '6', '4'], correct: 1, explanation: '2⁵ = 32.' },
  { id: 'dm7', text: 'sin 30° неге тең?', options: ['√3/2', '√2/2', '1/2', '1'], correct: 2, explanation: 'sin 30° = 1/2.' },
  { id: 'dm8', text: 'x² + x − 12 = 0 теңдеуінің түбірлері:', options: ['−3 және 4', '3 және 4', '2 және −6', '3 және −4'], correct: 3, explanation: 'Виет: көбейтіндісі −12, қосындысы −1 → 3 және −4.' },
  { id: 'dm9', text: 'Тікбұрышты үшбұрыштың катеттері 6 және 8. Гипотенузасы?', options: ['10', '14', '12', '7'], correct: 0, explanation: '6² + 8² = 100, √100 = 10.' },
  { id: 'dm10', text: '25%-ы 30-ға тең сан:', options: ['7,5', '120', '75', '105'], correct: 1, explanation: '30 : 0,25 = 120.' },
  { id: 'dm11', text: 'a = 3, b = 2 болса, (a + b)² = ?', options: ['13', '10', '25', '12'], correct: 2, explanation: '(3 + 2)² = 5² = 25.' },
  { id: 'dm12', text: '2/3 + 1/6 = ?', options: ['3/9', '1/2', '1', '5/6'], correct: 3, explanation: '4/6 + 1/6 = 5/6.' },
];

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** Published bank questions only, without diagrams the duel screen cannot draw. */
export async function duelQuestions(subject: UntSubjectId, count = 7): Promise<DuelQuestion[]> {
  if (subject === 'math') return shuffle(MATH_QUESTIONS).slice(0, count);
  const bank = await loadQuestionBank(subject);
  const usable = bank.filter(q => q.status === 'published' && !q.diagram && q.options.length === 4 && q.questionText.length < 260);
  return shuffle(usable)
    .slice(0, count)
    .map(q => ({
      id: q.id,
      text: q.questionText,
      options: q.options.map(option => option.text),
      correct: LETTERS.indexOf(q.correctAnswer),
      explanation: q.explanation,
    }));
}

export async function duelQuestionCount(subject: UntSubjectId) {
  if (subject === 'math') return MATH_QUESTIONS.length;
  const bank = await loadQuestionBank(subject);
  return bank.filter(q => q.status === 'published' && !q.diagram && q.options.length === 4 && q.questionText.length < 260).length;
}
