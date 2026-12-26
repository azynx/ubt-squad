// Eager copy of the whole drill bank for the server (XP checks) and the checker script.
// The browser loads the same chunks lazily through ./index.ts; do not import this file from UI code.
import { buildDrillQuestions, chronologyEvents } from './build';
import { facts as ancient } from './facts/ancient';
import { facts as medieval } from './facts/medieval';
import { facts as khanate } from './facts/khanate';
import { facts as modern18_19 } from './facts/modern18_19';
import { facts as modern20 } from './facts/modern20';

export const DRILL_CHUNKS = { ancient, medieval, khanate, modern18_19, modern20 };
export const HISTORY_DRILL_QUESTIONS = Object.values(DRILL_CHUNKS).flatMap(buildDrillQuestions);
export const HISTORY_DRILL_EVENTS = Object.values(DRILL_CHUNKS).flatMap(chronologyEvents);
