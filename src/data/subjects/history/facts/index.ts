import { makeKit, type FactChunk } from '../factKit';
import { T } from '../mapping';
import { facts as s1s2 } from './s1s2';
import { facts as s3 } from './s3';
import { facts as s4 } from './s4';
import { facts as s5 } from './s5';
import { facts as s6s7 } from './s6s7';

/** All history fact tables, keyed by official topic code ("01"…"55"). */
export const HISTORY_FACTS: FactChunk = { ...s1s2, ...s3, ...s4, ...s5, ...s6s7 };
export const historyKit = makeKit('history', 'f', HISTORY_FACTS, T);
