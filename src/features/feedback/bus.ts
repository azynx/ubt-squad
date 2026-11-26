/**
 * Tiny event bus for the feedback tools. Players and menus import only this
 * file, so a 🚩 flag costs a few bytes; the dialogs themselves load lazily.
 */

export type ReportKind = 'site' | 'question' | 'lesson' | 'typo' | 'idea' | 'other';

export const REPORT_KINDS: ReportKind[] = ['site', 'question', 'lesson', 'typo', 'idea', 'other'];

/** What the student was looking at when they pressed 🚩. Every field is optional. */
export interface ReportContext {
  kind?: ReportKind;
  /** Subject id or name, e.g. "math" or "Қазақстан тарихы". */
  subject?: string;
  topic?: string;
  /** Question id, lesson id or lesson id + step. */
  itemId?: string;
  itemType?: 'question' | 'lesson';
  /** The question or step text, so admins see exactly what was wrong. */
  text?: string;
}

const REPORT_EVENT = 'sq:report-open';
const WHATS_NEW_EVENT = 'sq:whats-new-open';
const MAJOR_UPDATE_EVENT = 'sq:major-update-open';

export function openReport(context: ReportContext = {}) {
  window.dispatchEvent(new CustomEvent<ReportContext>(REPORT_EVENT, { detail: context }));
}

export function onReportOpen(fn: (context: ReportContext) => void) {
  const handler = (e: Event) => fn((e as CustomEvent<ReportContext>).detail || {});
  window.addEventListener(REPORT_EVENT, handler);
  return () => window.removeEventListener(REPORT_EVENT, handler);
}

export function openWhatsNew() {
  window.dispatchEvent(new Event(WHATS_NEW_EVENT));
}

export function onWhatsNewOpen(fn: () => void) {
  window.addEventListener(WHATS_NEW_EVENT, fn);
  return () => window.removeEventListener(WHATS_NEW_EVENT, fn);
}

export function openMajorUpdate() {
  window.dispatchEvent(new Event(MAJOR_UPDATE_EVENT));
}

export function onMajorUpdateOpen(fn: () => void) {
  window.addEventListener(MAJOR_UPDATE_EVENT, fn);
  return () => window.removeEventListener(MAJOR_UPDATE_EVENT, fn);
}
