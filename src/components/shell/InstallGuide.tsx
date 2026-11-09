import React, { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';

/** How to put the app on the home screen (PWA), for iPhone and Android. */
export function InstallGuide({ onClose }: { onClose: () => void }) {
  const [os, setOs] = useState<'ios' | 'android'>(() => (/android/i.test(navigator.userAgent) ? 'android' : 'ios'));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const steps = os === 'ios'
    ? ['Сайтты Safari-де аш.', '«Бөлісу» батырмасын бас (төменгі ортадағы шаршы мен жебе).', '«Басты экранға» тармағын таңда.', '«Қосу» батырмасын басып раста.']
    : ['Сайтты Chrome-да аш.', 'Жоғарғы оң жақтағы ⋮ мәзірін аш.', '«Басты экранға қосу» не «Қолданбаны орнату» тармағын таңда.', '«Орнату» батырмасын басып раста.'];
  return (
    <div className="sq-install-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sq-install" role="dialog" aria-modal="true" aria-labelledby="sq-install-title">
        <div className="sq-install-head">
          <h2 id="sq-install-title"><Smartphone size={22} aria-hidden="true" /> ҰБТ SQUAD-ты телефонға қосу</h2>
          <button type="button" className="sq-icon-btn" onClick={onClose} aria-label="Жабу"><X aria-hidden="true" /></button>
        </div>
        <p>Белгіше басты экранда пайда болады, ал ҰБТ SQUAD браузерден бөлек, қолданба сияқты ашылады.</p>
        <div className="sq-install-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={os === 'ios'} onClick={() => setOs('ios')}>iPhone</button>
          <button type="button" role="tab" aria-selected={os === 'android'} onClick={() => setOs('android')}>Android</button>
        </div>
        <ol className="sq-install-steps">
          {steps.map((s, i) => <li key={i}><span>{i + 1}</span>{s}</li>)}
        </ol>
      </div>
    </div>
  );
}
