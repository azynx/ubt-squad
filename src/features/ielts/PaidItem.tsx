import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/apiFetch';
import { useIeltsLang } from './i18n';
import { PAID_MARK } from './paidSpec';
import { TopBar } from './ui';

// Paid items reach the browser without their body (scripts/vitePaidContent.ts); the server
// sends the full item after checking access (server/paidContent.ts). Free items pass through.

export type PaidPack = 'lessons' | 'reading' | 'listening' | 'writing' | 'speaking' | 'vocab' | 'book' | 'textbook';

const isHollow = (item: unknown) => !!(item as Record<string, unknown> | null)?.[PAID_MARK];
const cache = new Map<string, Promise<unknown>>();

class LoadError extends Error {
  constructor(public status: number) { super(`content ${status}`); }
}

export function loadFull<T extends { id: string }>(pack: PaidPack, item: T): Promise<T> {
  if (!isHollow(item)) return Promise.resolve(item);
  const key = `${pack}/${item.id}`;
  let pending = cache.get(key) as Promise<T> | undefined;
  if (!pending) {
    pending = apiFetch(`/api/content/ielts/${pack}/${encodeURIComponent(item.id)}`).then(async (response) => {
      if (!response.ok) throw new LoadError(response.status);
      return (await response.json()) as T;
    });
    // A failed load (offline, no access yet) is retried next time.
    pending.catch(() => cache.delete(key));
    cache.set(key, pending);
  }
  return pending;
}

/** Renders `children` with the full item; shows a short loading or error screen meanwhile. */
export function PaidItem<T extends { id: string }>({ pack, item, onBack, onLocked, children }: {
  pack: PaidPack;
  item: T;
  onBack: () => void;
  onLocked?: () => void;
  children: (full: T) => React.ReactNode;
}) {
  const { t } = useIeltsLang();
  const hollow = isHollow(item);
  const [state, setState] = useState<{ full: T | null; error: number | null }>({ full: hollow ? null : item, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!hollow) { setState({ full: item, error: null }); return; }
    let alive = true;
    setState({ full: null, error: null });
    loadFull(pack, item).then(
      (full) => alive && setState({ full, error: null }),
      (error) => alive && setState({ full: null, error: error instanceof LoadError ? error.status : 0 }),
    );
    return () => { alive = false; };
  }, [pack, item, hollow, attempt]);

  if (state.full) return <>{children(state.full)}</>;

  const locked = state.error === 401 || state.error === 403;
  return (
    <div className="il-view">
      <TopBar onBack={onBack} label={t(['Назад', 'Артқа'])} />
      <section className="il-paper il-stack" data-tone={state.error === null ? 'blue' : 'pink'} aria-live="polite">
        {state.error === null ? (
          <p className="il-muted">{t(['Загружаем урок…', 'Сабақ жүктелуде…'])}</p>
        ) : locked ? (
          <>
            <p className="il-rich">{t(['Этот урок открывается с полным курсом.', 'Бұл сабақ толық курспен ашылады.'])}</p>
            <div className="il-btn-row">
              {onLocked && <button type="button" className="b-btn" onClick={onLocked}>{t(['Открыть полный курс', 'Толық курсты ашу'])}</button>}
              <button type="button" className="b-btn b-btn--paper" onClick={onBack}>{t(['Назад', 'Артқа'])}</button>
            </div>
          </>
        ) : (
          <>
            <p className="il-rich">{t(['Не удалось загрузить урок. Проверь интернет и попробуй ещё раз.', 'Сабақ жүктелмеді. Интернетті тексеріп, қайта көр.'])}</p>
            <div className="il-btn-row">
              <button type="button" className="b-btn" onClick={() => setAttempt((n) => n + 1)}>{t(['Ещё раз', 'Қайта'])}</button>
              <button type="button" className="b-btn b-btn--paper" onClick={onBack}>{t(['Назад', 'Артқа'])}</button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
