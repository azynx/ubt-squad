import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Native <dialog> in the top layer: above lesson and exam players, bottom sheet
 * on phones, centred card on wide screens. Keys typed inside never reach the
 * players' window shortcuts (Enter = «Тексеру», Escape = close lesson).
 */
export function Sheet({ open, onClose, title, labelledBy, children, closeLabel, wide }: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  labelledBy: string;
  closeLabel: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const stop = (e: Event) => e.stopPropagation();
    dialog.addEventListener('keydown', stop);
    return () => dialog.removeEventListener('keydown', stop);
  }, []);

  return (
    <dialog
      ref={ref}
      className="fb-sheet"
      data-wide={wide || undefined}
      aria-labelledby={labelledBy}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {open && (
        <div className="fb-sheet-inner">
          <div className="fb-sheet-head">
            <h2 id={labelledBy}>{title}</h2>
            <button type="button" className="fb-icon-btn" onClick={onClose} aria-label={closeLabel}>
              <X aria-hidden="true" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
