import { ALL_COMBINED_STARTER_MATH } from '../../../questionBank';
import type { SubjectQuestion } from '../../types';

// The existing math-literacy bank (582 items), mapped from its old topic ids to the
// official 2026 specification topics and converted to SubjectQuestion.
const T = (n: number) => `math_literacy@2026/topic/${String(n).padStart(2, '0')}`;
const MAP: Record<string, number> = {
  numeric_expressions: 1,
  word_problems_equations: 2,
  percentages_diagrams: 3,
  financial_literacy: 3,
  mean_range_median_mode: 4,
  statistics_probability: 5,
  venn_sets: 5,
  dependencies: 6,
  coordinate_graph_reasoning: 6,
  sequences_tables: 7,
  geometry_logic: 8,
  volume_capacity: 8,
  perimeter_area: 9,
  surface_area: 10,
};
const KEYS = ['A', 'B', 'C', 'D'] as const;

export const questions: SubjectQuestion[] = ALL_COMBINED_STARTER_MATH.flatMap((q) => {
  const topic = MAP[q.topicId];
  const answer = KEYS.indexOf(q.correctAnswer);
  if (!topic || answer < 0 || answer >= q.options.length) return [];
  return [{
    id: `math_literacy_bank_${q.id}`,
    topicId: T(topic),
    text: q.questionText,
    options: q.options.map((o) => o.text),
    answer,
    explanation: q.explanation,
    difficulty: q.difficulty,
  }];
});
