import React from 'react';
import { X } from 'lucide-react';
import { useSatText } from '../i18n';
import { Rich } from '../ui/RichText';

const FORMULAS: Array<[name: string, formula: string]> = [
  ['Circle', '`A = πr^{2}`   `C = 2πr`'],
  ['Rectangle', '`A = lw`'],
  ['Triangle', '`A = \\f{1}{2}bh`'],
  ['Pythagorean theorem', '`c^{2} = a^{2} + b^{2}`'],
  ['30°, 60°, 90° triangle', 'sides `x`, `x\\r{3}`, `2x`'],
  ['45°, 45°, 90° triangle', 'sides `s`, `s`, `s\\r{2}`'],
  ['Rectangular solid', '`V = lwh`'],
  ['Cylinder', '`V = πr^{2}h`'],
  ['Sphere', '`V = \\f{4}{3}πr^{3}`'],
  ['Cone', '`V = \\f{1}{3}πr^{2}h`'],
  ['Pyramid', '`V = \\f{1}{3}lwh`'],
];

/** Standard geometry formulas, as on the test's reference sheet. */
export function Reference({ onClose }: { onClose: () => void }) {
  const { t } = useSatText();
  return (
    <aside className="st-calc st-reference" aria-label={t('reference')} lang="en">
      <header>
        <b>{t('reference')}</b>
        <button type="button" className="st-icon" onClick={onClose} aria-label={t('exit')}><X aria-hidden="true" /></button>
      </header>
      <dl>
        {FORMULAS.map(([name, formula]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd><Rich text={formula} /></dd>
          </div>
        ))}
      </dl>
      <p>A circle has 360 degrees and 2π radians. The angles of a triangle add to 180 degrees.</p>
    </aside>
  );
}
