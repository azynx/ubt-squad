// Pick a clan logo: square crop and shrink on the device, then preview. Only the leader uploads.
import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { prepareLogo } from './data';
import { pick, type Lang } from './ui';

interface Props {
  lang: Lang;
  /** A data URL waiting to be uploaded, or the current logo URL. */
  value: string | null;
  onPick: (dataUrl: string) => void | Promise<void>;
  onRemove?: () => void | Promise<void>;
  onError: (text: string) => void;
  color: string;
}

export function LogoPicker({ lang, value, onPick, onRemove, onError, color }: Props) {
  const L = pick(lang);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      await onPick(await prepareLogo(file));
    } catch (e) {
      const code = e instanceof Error ? e.message : '';
      onError(
        code === 'bad-type' || code === 'bad-image'
          ? L('PNG, JPG немесе WebP сурет таңда.', 'Выбери картинку PNG, JPG или WebP.')
          : code === 'too-big'
            ? L('Сурет тым үлкен.', 'Картинка слишком большая.')
            : code || L('Сурет жүктелмеді.', 'Не удалось загрузить картинку.'),
      );
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className="cl-logo-pick" style={{ ['--c' as string]: color }}>
      <button type="button" className="cl-logo-drop" onClick={() => input.current?.click()} disabled={busy} aria-label={L('Логотип жүктеу', 'Загрузить логотип')}>
        {value ? <img src={value} alt="" /> : busy ? <Loader2 className="cl-spin" size={22} /> : <ImagePlus size={24} />}
      </button>
      <div className="cl-logo-pick-text">
        <b>{L('Клан логотипі', 'Логотип клана')}</b>
        <small>{L('Шаршы сурет, 256×256 болып кішірейеді. Әдепсіз сурет үшін клан бұғатталады.', 'Квадратная картинка, уменьшится до 256×256. За неприличные картинки клан блокируют.')}</small>
        <span className="cl-logo-pick-actions">
          <button type="button" className="cl-btn cl-btn--sm" onClick={() => input.current?.click()} disabled={busy}>
            <span>{value ? L('Ауыстыру', 'Заменить') : L('Жүктеу', 'Загрузить')}</span>
          </button>
          {value && onRemove && (
            <button type="button" className="cl-btn cl-btn--sm cl-btn--ghost" onClick={() => void onRemove()} disabled={busy}>
              <span><Trash2 size={14} /> {L('Өшіру', 'Удалить')}</span>
            </button>
          )}
        </span>
      </div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => void choose(e.target.files?.[0])} />
    </div>
  );
}
