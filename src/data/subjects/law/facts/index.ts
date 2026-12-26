import { makeKit, type FactChunk } from '../../history/factKit';
import { facts as pub } from './public';
import { facts as priv } from './private';

/** All law fact tables, keyed by official topic code ("01"…"19"). */
export const LAW_FACTS: FactChunk = { ...pub, ...priv };
export const lawKit = makeKit('law', 'f', LAW_FACTS, (code) => `law@2026/topic/${code}`);
