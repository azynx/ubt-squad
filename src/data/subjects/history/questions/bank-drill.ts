import { HISTORY_DRILL_QUESTIONS } from '../../../questionBank/historyDrill/all';
import { toSubjectQuestion } from '../mapping';

// The checked drill bank (958 items, built from fact tables), re-keyed to the official 2026
// topics via ../mapping.ts. Edit the facts in src/data/questionBank/historyDrill/facts.
export const questions = HISTORY_DRILL_QUESTIONS.map(toSubjectQuestion);
