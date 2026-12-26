import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * A full-screen page above the app shell. The phone's Back button closes it instead of leaving
 * the platform, and focus returns to where it was.
 */
export function Layer({ label, onClose, children }: { label: string; onClose: () => void; children: (close: () => void) => React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    // Only the shell goes inert: memes and the report dialog also live in #root and sit above.
    const shell = [...document.querySelectorAll<HTMLElement>('.sq-rail, .sq-stage, .sq-tabbar')].filter((el) => !el.inert);
    document.body.style.overflow = 'hidden';
    for (const el of shell) el.inert = true;
    if (!window.history.state?.satLayer) window.history.pushState({ satLayer: true }, '');
    const onPop = () => closeRef.current();
    window.addEventListener('popstate', onPop);
    root.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('popstate', onPop);
      document.body.style.overflow = overflow;
      for (const el of shell) el.inert = false;
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  const close = () => {
    // Our own history entry is consumed by Back; its popstate closes the layer.
    if (window.history.state?.satLayer) window.history.back();
    else closeRef.current();
  };

  return createPortal(
    <div ref={root} className="st st-layer" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} translate="no">
      {children(close)}
    </div>,
    document.body,
  );
}
