import React, { useEffect, useRef, useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import type { OmniLang } from './types';

interface Props {
  open: boolean;
  language: OmniLang;
  onCapture: (base64: string, previewUrl: string, mime: string) => void;
  onClose: () => void;
}

export async function compressImageToBase64(
  source: File | HTMLVideoElement,
  maxDim = 1024,
): Promise<{ base64: string; previewUrl: string; mime: string }> {
  const canvas = document.createElement('canvas');
  let w = 0;
  let h = 0;

  if (source instanceof HTMLVideoElement) {
    w = source.videoWidth || 1280;
    h = source.videoHeight || 720;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  } else {
    const imgUrl = URL.createObjectURL(source);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = imgUrl;
      });
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } finally {
      URL.revokeObjectURL(imgUrl);
    }
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const base64 = dataUrl.split(',')[1] || '';
  return { base64, previewUrl: dataUrl, mime: 'image/jpeg' };
}

export const OmniCameraModal: React.FC<Props> = ({ open, language, onCapture, onClose }) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [camError, setCamError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    setCamError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError(tr('Браузер камераны қолдамайды — галереядан таңда.', 'Камера не поддерживается в этом браузере — загрузи фото файлом.'));
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => {
        setCamError(tr('Камераға рұқсат жоқ. Төменнен фото жүктей аласың!', 'Нет доступа к камере — выбери фото из галереи ниже.'));
      });

    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open]);

  if (!open) return null;

  const snapPhoto = async () => {
    if (!videoRef.current) return;
    const out = await compressImageToBase64(videoRef.current);
    onCapture(out.base64, out.previewUrl, out.mime);
    onClose();
  };

  const onFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const out = await compressImageToBase64(file);
    onCapture(out.base64, out.previewUrl, out.mime);
    onClose();
  };

  return (
    <div className="omni-cam-overlay" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="omni-cam-box">
        <div className="flex items-center justify-between">
          <strong className="text-sm font-extrabold text-sky-300 flex items-center gap-2">
            <Camera size={16} />
            <span>Astra Vision ✦ {tr('Есеп сканері', 'Сканер задачи')}</span>
          </strong>
          <button type="button" className="omni-icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {!camError ? (
          <div className="relative rounded-xl overflow-hidden bg-black border border-slate-800 aspect-video">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-6 text-center text-xs text-slate-300">
            {camError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className="omni-chip" onClick={() => fileRef.current?.click()}>
            <Upload size={14} />
            <span>{tr('Галереядан таңдау', 'Выбрать файл / скрин')}</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFilePick} />

          {!camError && (
            <button type="button" className="omni-warp-btn" onClick={snapPhoto}>
              <Camera size={14} />
              <span>{tr('Түсіріп талдау', 'Снять и разобрать')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
// source of truth: main (squad-omni-1.0)
