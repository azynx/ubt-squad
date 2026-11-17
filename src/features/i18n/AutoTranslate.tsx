import { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { apiFetch } from '../../lib/apiFetch';

/**
 * Russian interface for the whole platform, lessons included.
 *
 * Most screens and all lessons are written in Kazakh. With the language set to Russian this
 * watches the page, sends the Kazakh text it sees to /api/i18n/translate (server/i18n.ts,
 * cached for everyone) and swaps each text node's value in place. Only `nodeValue` and a few
 * attributes change, never the elements, so React keeps working as usual; switching back to
 * Kazakh restores every original.
 *
 * Opt out: put `translate="no"` or `data-no-translate` on a container (chat messages, names).
 */

const KAZAKH = /[ӘәҒғҚқҢңӨөҰұҮүҺһІі]/;
/** Common Kazakh words without a letter Russian lacks. */
const PLAIN_KK = new Set(['Жабу', 'Бастау', 'Бастау!', 'Тамаша', 'Тамаша!', 'Жаңарту', 'Жіберу', 'Барлығы', 'Кіру', 'Шығу', 'Жалғастыру', 'Келесі', 'Иә', 'Жоқ', 'Тексеру', 'Бағыт', 'Пәндер', 'Іздеу']);
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE', 'SVG', 'MATH']);
const ATTRS = ['placeholder', 'title', 'aria-label'] as const;
const NUM = /\d+(?:[.,:]\d+)*/g;
const CACHE_KEY = 'ubt-ru-cache-v1';
const CACHE_MAX = 6_000;
const BATCH = 40;

type Entry = { orig: string; shown: string };

const needsTranslation = (s: string) => {
  const t = s.trim();
  return t.length >= 2 && t.length <= 600 && (KAZAKH.test(t) || PLAIN_KK.has(t));
};
/** "12 тақырып · 3 сабақ" → template "{#} тақырып · {#} сабақ" plus its numbers. */
const toTemplate = (core: string) => ({ template: core.replace(NUM, '{#}'), nums: core.match(NUM) || [] });
const fromTemplate = (ru: string, nums: string[]) => { let i = 0; return ru.replace(/\{#\}/g, () => nums[i++] ?? ''); };

function loadCache(): Map<string, string> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return new Map(raw ? (JSON.parse(raw) as [string, string][]) : []);
  } catch {
    return new Map();
  }
}
let saveTimer = 0;
function saveCache(cache: Map<string, string>) {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      const entries = [...cache.entries()];
      localStorage.setItem(CACHE_KEY, JSON.stringify(entries.slice(-CACHE_MAX)));
    } catch {
      /* storage full or blocked: the server cache still answers quickly */
    }
  }, 800);
}

export function AutoTranslate() {
  const [language] = useShellLanguage();
  const { isAuthenticated } = useApp();
  const on = language === 'ru' && isAuthenticated;

  useEffect(() => {
    if (!on) return;
    const cache = loadCache();
    const texts = new Map<Text, Entry>();
    const attrs = new Map<Element, Map<string, Entry>>();
    const waiting = new Set<string>();
    const inFlight = new Set<string>();
    let timer = 0;
    let stopped = false;
    let backoffUntil = 0;

    const skipped = (el: Element | null) => {
      for (let e = el; e; e = e.parentElement) {
        if (SKIP_TAGS.has(e.tagName) || e.getAttribute('translate') === 'no' || e.hasAttribute('data-no-translate') || (e as HTMLElement).isContentEditable) return true;
      }
      return false;
    };
    const translated = (value: string): string | null => {
      const core = value.trim();
      const { template, nums } = toTemplate(core);
      const ru = cache.get(template);
      if (ru === undefined) {
        if (!inFlight.has(template)) waiting.add(template);
        return null;
      }
      const lead = value.slice(0, value.indexOf(core));
      const tail = value.slice(value.indexOf(core) + core.length);
      return lead + fromTemplate(ru, nums) + tail;
    };

    const visitText = (node: Text) => {
      const value = node.nodeValue || '';
      const known = texts.get(node);
      if (known && value === known.shown && known.shown !== known.orig) return; // already Russian
      if (!needsTranslation(value) || skipped(node.parentElement)) { texts.delete(node); return; }
      const ru = translated(value);
      if (ru === null || ru === value) { texts.set(node, { orig: value, shown: value }); return; }
      texts.set(node, { orig: value, shown: ru });
      node.nodeValue = ru;
    };
    const visitAttrs = (el: Element) => {
      for (const name of ATTRS) {
        const value = el.getAttribute(name);
        if (!value) continue;
        const known = attrs.get(el)?.get(name);
        if (known && value === known.shown && known.shown !== known.orig) continue;
        if (!needsTranslation(value) || skipped(el)) continue;
        const ru = translated(value);
        const map = attrs.get(el) ?? new Map<string, Entry>();
        attrs.set(el, map);
        map.set(name, { orig: value, shown: ru ?? value });
        if (ru !== null && ru !== value) el.setAttribute(name, ru);
      }
    };
    const scan = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) { visitText(root as Text); return; }
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const el = root as Element;
      if (skipped(el)) return;
      visitAttrs(el);
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (n.nodeType === Node.TEXT_NODE) visitText(n as Text);
        else visitAttrs(n as Element);
      }
      schedule();
    };

    const applyAll = () => {
      for (const node of texts.keys()) if (node.isConnected) visitText(node); else texts.delete(node);
      for (const el of attrs.keys()) if (el.isConnected) visitAttrs(el); else attrs.delete(el);
    };

    const flush = async () => {
      timer = 0;
      if (stopped || !waiting.size) return;
      if (Date.now() < backoffUntil) { schedule(backoffUntil - Date.now()); return; }
      const batch = [...waiting].slice(0, BATCH);
      batch.forEach((t) => { waiting.delete(t); inFlight.add(t); });
      try {
        const res = await apiFetch('/api/i18n/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texts: batch }),
        });
        if (res.status === 429) { backoffUntil = Date.now() + 20_000; batch.forEach((t) => waiting.add(t)); return; }
        const data = await res.json();
        if (!res.ok || !Array.isArray(data.translations)) throw new Error(data.error || 'translate failed');
        batch.forEach((t, i) => cache.set(t, typeof data.translations[i] === 'string' ? data.translations[i] : t));
        saveCache(cache);
        if (!stopped) applyAll();
      } catch {
        backoffUntil = Date.now() + 8_000; // the Kazakh text stays; try again a little later
        batch.forEach((t) => waiting.add(t));
      } finally {
        batch.forEach((t) => inFlight.delete(t));
        if (waiting.size) schedule(250);
      }
    };
    function schedule(delay = 120) {
      if (!timer && waiting.size && !stopped) timer = window.setTimeout(() => void flush(), delay);
    }

    const observer = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'characterData') visitText(r.target as Text);
        else if (r.type === 'attributes') visitAttrs(r.target as Element);
        else r.addedNodes.forEach(scan);
      }
      schedule();
    });
    document.documentElement.setAttribute('lang', 'ru');
    scan(document.body);
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });

    return () => {
      stopped = true;
      observer.disconnect();
      window.clearTimeout(timer);
      for (const [node, e] of texts) if (node.isConnected && node.nodeValue === e.shown) node.nodeValue = e.orig;
      for (const [el, map] of attrs) for (const [name, e] of map) if (el.isConnected && el.getAttribute(name) === e.shown) el.setAttribute(name, e.orig);
      document.documentElement.setAttribute('lang', 'kk');
    };
  }, [on]);

  return null;
}
