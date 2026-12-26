import { ALL_COMBINED_STARTER_HISTORY } from '../../../questionBank';
import { toSubjectQuestion } from '../mapping';

// The checked starter bank (909 items), re-keyed to the official 2026 topics via ../mapping.ts.
// Edit the questions in src/data/questionBank; this file only maps them.
export const questions = ALL_COMBINED_STARTER_HISTORY.map(toSubjectQuestion);
