// Dev-only gallery of the interactive lesson visuals: /?shell-preview=visual_lab
import React from 'react';
import type { Visual as VisualData } from '../../../data/subjects/types';
import { chr, mo, pl, sd, st, tl, vn } from '../../../data/subjects/math/lessons/h';
import { Visual } from '../Visual';
import '../learn.css';

const CARDS: Array<{ subject: string; title: string; text: string; visual: VisualData }> = [
  { subject: 'Математикалық сауаттылық · 10', title: 'Конус', text: 'Конустың көлемі V = ⅓πr²h. Фигураны саусақпен айналдырып, табаны мен биіктігін қара.', visual: sd('cone', { r: 3, h: 4 }, ['r = 3', 'h = 4', 'V = 12π']) },
  { subject: 'Математика · 17', title: 'Пирамида', text: 'Дұрыс төртбұрышты пирамиданың табаны — шаршы, бүйір жақтары — тең үшбұрыштар. Жасырын қырлар пунктирмен көрінеді.', visual: sd('pyramid4', {}, ['a = 6', 'h = 4']) },
  { subject: 'Математика · 17', title: 'Тікбұрышты параллелепипед', text: 'Толық беті S = 2(ab + bc + ac). Айналдырып, әр жақтың жұбын тап.', visual: sd('cuboid', { a: 4, b: 3, c: 2 }, ['a = 4', 'b = 3', 'c = 2']) },
  { subject: 'Химия · 03', title: 'Су молекуласы', text: 'Су молекуласы бұрышты: H–O–H бұрышы 104,5°. Сондықтан су полюсті.', visual: mo('H2O') },
  { subject: 'Химия · 14', title: 'Метан', text: 'Метанда көміртек атомы тетраэдрдің ортасында, сутек атомдары — төбелерінде, бұрыштар 109,5°.', visual: mo('CH4') },
  { subject: 'Химия · 03', title: 'Ас тұзының торы', text: 'NaCl — иондық кристалл: әр Na⁺ ионын 6 Cl⁻ ионы қоршайды.', visual: mo('NaCl') },
  { subject: 'Математика · 07', title: 'Сызықтық функция', text: 'y = kx + b. k — көлбеулік, b — Oy осімен қиылысу нүктесі. Жүгірткіні жылжытып көр.', visual: pl('k*x + b', { params: [{ name: 'k', min: -3, max: 3, value: 1 }, { name: 'b', min: -4, max: 4, value: 2 }] }) },
  { subject: 'Математика · 07', title: 'Парабола', text: 'y = a(x − m)² + n: төбесі (m; n) нүктесінде. a < 0 болса, тармақтары төмен.', visual: pl('a*(x - m)^2 + n', { params: [{ name: 'a', min: -2, max: 2, value: 1 }, { name: 'm', min: -3, max: 3, value: 0 }, { name: 'n', min: -4, max: 4, value: -2 }] }) },
  { subject: 'Математика · 09', title: 'Теңдеулер жүйесі', text: 'Екі түзудің қиылысу нүктесі — жүйенің шешімі.', visual: pl(['x + 1', '-x + 5'], { points: [[2, 3]], caption: 'Шешімі: (2; 3)' }) },
  { subject: 'Математикалық сауаттылық · 03', title: 'Бағанды диаграмма', text: 'Диаграммадан ең көп және ең аз мәнді тап.', visual: chr('bar', [['Дс', 12], ['Сс', 18], ['Ср', 9], ['Бс', 15], ['Жм', 21]], '', 'Апталық сатылым, дана') },
  { subject: 'Математикалық сауаттылық · 03', title: 'Дөңгелек диаграмма', text: 'Бүкіл дөңгелек — 100%.', visual: chr('pie', [['Спорт', 40], ['Музыка', 25], ['Сурет', 20], ['Басқа', 15]], '%', 'Оқушылардың үйірмелері') },
  { subject: 'Математика · 06', title: 'Теңдеуді шешу', text: 'Әр қадамда теңдіктің екі жағымен бірдей амал жасаймыз.', visual: st('3x − 7 = 11', '3x = 11 + 7', '3x = 18', 'x = 6') },
  { subject: 'Қазақстан тарихы', title: 'Қазақ хандығы', text: 'Негізгі даталарды ретімен есте сақта.', visual: tl(['1465', 'Қазақ хандығының құрылуы'], ['1511–1518', 'Қасым хан тұсындағы күшею'], ['1726', 'Ақтабан шұбырынды'], ['1991', 'Тәуелсіздік']) },
  { subject: 'Математикалық сауаттылық · 05', title: 'Жиындар', text: 'Қиылысу — екі жиынға да ортақ элементтер.', visual: vn('Футбол', 'Шахмат', { onlyA: ['Айдос', 'Ерлан'], both: ['Дана'], onlyB: ['Асель', 'Нұр'] }, '|A ∩ B| = 1') },
];

export default function VisualLab() {
  return (
    <div className="ln-root" style={{ padding: 16, display: 'grid', gap: 18, maxWidth: 720, margin: '0 auto' }}>
      <h1 style={{ margin: 0, font: '800 28px/1.1 var(--tr-display)' }}>Сабақтағы визуализациялар</h1>
      {CARDS.map((c) => (
        <section key={c.title} className="vz-lab-card">
          <small>{c.subject}</small>
          <h2>{c.title}</h2>
          <Visual visual={c.visual} />
          <p className="ln-copy">{c.text}</p>
        </section>
      ))}
    </div>
  );
}
