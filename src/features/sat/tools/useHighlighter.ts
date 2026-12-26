import { useEffect, useRef, type RefObject } from 'react';

/*
 * Highlighting uses the CSS Custom Highlight API, so React's text nodes are never rewrapped.
 * Browsers without it simply do not get the tool.
 */

interface HighlightRegistry {
  set(name: string, value: unknown): void;
  delete(name: string): boolean;
}
type HighlightConstructor = new (...ranges: Range[]) => unknown;

const registry = (): HighlightRegistry | undefined => (globalThis.CSS as unknown as { highlights?: HighlightRegistry } | undefined)?.highlights;
const constructor = (): HighlightConstructor | undefined => (globalThis as unknown as { Highlight?: HighlightConstructor }).Highlight;

export const canHighlight = () => !!registry() && !!constructor();

const NAME = 'sat-mark';

/** Saves character offsets per question, so marks survive moving between questions. */
export function useHighlighter(host: RefObject<HTMLElement | null>, questionId: string, enabled: boolean) {
  const store = useRef(new Map<string, Array<[start: number, end: number]>>());

  useEffect(() => {
    const el = host.current;
    const marks = registry();
    const Highlight = constructor();
    if (!el || !marks || !Highlight) return;

    const toRange = ([start, end]: [number, number]) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let seen = 0;
      let opened = false;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const length = node.nodeValue?.length ?? 0;
        if (!opened && start < seen + length) {
          range.setStart(node, start - seen);
          opened = true;
        }
        if (opened && end <= seen + length) {
          range.setEnd(node, end - seen);
          return range;
        }
        seen += length;
      }
      return null;
    };

    const paint = () => {
      const ranges = (store.current.get(questionId) ?? []).map(toRange).filter((range): range is Range => !!range);
      marks.set(NAME, new Highlight(...ranges));
    };
    paint();
    if (!enabled) return () => void marks.delete(NAME);

    const offsetOf = (node: Node, offset: number) => {
      const before = document.createRange();
      before.selectNodeContents(el);
      before.setEnd(node, offset);
      return before.toString().length;
    };

    const onUp = () => {
      const selection = window.getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) return;
      const start = offsetOf(range.startContainer, range.startOffset);
      const end = offsetOf(range.endContainer, range.endOffset);
      const list = store.current.get(questionId) ?? [];
      // A selection adds a mark; a plain click on a mark removes it.
      store.current.set(questionId, start === end ? list.filter(([a, b]) => start < a || start > b) : [...list, [start, end]]);
      if (start !== end) selection.removeAllRanges();
      paint();
    };
    el.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('pointerup', onUp);
      marks.delete(NAME);
    };
  }, [host, questionId, enabled]);
}
