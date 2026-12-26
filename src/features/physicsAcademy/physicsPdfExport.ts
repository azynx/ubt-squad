import ubtLogoUrl from '../../assets/brand/logo-mark.webp';
import iqLabLogoUrl from '../../assets/brand/iqlab-history.jpg';
import type { BiText, PhysLang, PhysLessonData } from './types';

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pick(text: BiText, lang: PhysLang): string {
  return lang === 'ru' ? text.ru : text.kk;
}

function absoluteAsset(url: string): string {
  try {
    return new URL(url, window.location.href).href;
  } catch {
    return url;
  }
}

export function buildPhysicsKnowledgeBaseHtml(
  lesson: PhysLessonData,
  lang: PhysLang,
  userNotes?: string,
): string {
  const isRu = lang === 'ru';
  const ubtAbs = absoluteAsset(ubtLogoUrl);
  const iqAbs = absoluteAsset(iqLabLogoUrl);

  const tocItems = [
    ...lesson.chapters.map((ch) => `<li><a href="#${ch.id}">${ch.index}. ${esc(pick(ch.title, lang))}</a></li>`),
    `<li><a href="#edition-diffs">${isRu ? 'Сравнение 5 учебников и найденные опечатки' : '5 оқулықты салыстыру және табылған қателіктер'}</a></li>`,
    `<li><a href="#kinematics-diagrams">${isRu ? 'Схемы: Графики v(t), Галилей 1:3:5, Баллистика' : 'Схемалар: v(t) графигі, Галилей 1:3:5, Баллистика'}</a></li>`,
    `<li><a href="#fact-base">${isRu ? 'База фактов и формул ҰБТ (01–25)' : 'ҰБТ факт пен формула базасы (01–25)'}</a></li>`,
    `<li><a href="#exam-keys">${isRu ? 'Экзамен ҰБТ уровней A / B / C с ключами' : 'A / B / C деңгейлі ҰБТ сұрақтары мен кілттері'}</a></li>`,
  ].join('');

  const chaptersHtml = lesson.chapters
    .map(
      (ch) => `
      <section class="chapter" id="${ch.id}">
        <div class="ch-head"><span class="ch-num">${ch.index}</span><div><h2>${esc(pick(ch.title, lang))}</h2><p class="ch-sub">${esc(pick(ch.subtitle, lang))}</p></div></div>
        ${ch.paragraphs.map((p) => `<p>${esc(pick(p, lang))}</p>`).join('')}
        ${
          ch.formulas
            ? `<div class="formula-grid">${ch.formulas
                .map(
                  (f) => `<div class="formula-box"><div class="f-title">${esc(pick(f.name, lang))} <span class="f-unit">${esc(f.siUnit)}</span></div><div class="f-eq">${esc(f.formula)}</div><div class="f-var">${esc(pick(f.variables, lang))}</div>${f.untTip ? `<div class="f-tip">✦ ${esc(pick(f.untTip, lang))}</div>` : ''}</div>`,
                )
                .join('')}</div>`
            : ''
        }
        ${
          ch.table
            ? `<table><caption>${esc(pick(ch.table.caption, lang))}</caption><thead><tr>${ch.table.headers
                .map((h) => `<th>${esc(pick(h, lang))}</th>`)
                .join('')}</tr></thead><tbody>${ch.table.rows
                .map((r) => `<tr>${r.map((c) => `<td>${esc(pick(c, lang))}</td>`).join('')}</tr>`)
                .join('')}</tbody></table>`
            : ''
        }
        ${
          ch.callout
            ? `<div class="callout"><strong>${esc(pick(ch.callout.title, lang))}</strong><p>${esc(pick(ch.callout.body, lang))}</p></div>`
            : ''
        }
        <div class="cites">${ch.citations.map((c) => `<span>✓ ${esc(pick(c.label, lang))}</span>`).join('')}</div>
      </section>`,
    )
    .join('');

  const editionsHtml = lesson.editionComparisons
    .map(
      (ed) => `
      <div class="edition-card">
        <h3>${esc(pick(ed.title, lang))}</h3>
        <div class="ed-cols">${ed.editions
          .map((e) => `<div class="ed-col"><strong>${esc(pick(e.source, lang))}</strong><p>${esc(pick(e.claim, lang))}</p></div>`)
          .join('')}</div>
        <p><strong>${isRu ? 'Почему отличается:' : 'Неге ерекшеленеді:'}</strong> ${esc(pick(ed.whyDifferent, lang))}</p>
        <p class="unt-key"><strong>${isRu ? 'Для ҰБТ:' : 'ҰБТ үшін:'}</strong> ${esc(pick(ed.untTakeaway, lang))}</p>
      </div>`,
    )
    .join('');

  const factRowsHtml = lesson.factBase
    .map(
      (f) => `<tr><td class="f-no">${f.no}</td><td><strong>${esc(pick(f.prompt, lang))}</strong></td><td>${esc(pick(f.answer, lang))}${f.formula ? ` <code>${esc(f.formula)}</code>` : ''}</td><td class="f-src">${esc(f.sourceRef)}</td></tr>`,
    )
    .join('');

  const examHtml = lesson.examQuestions
    .map(
      (q, idx) => `
      <div class="q-item">
        <div class="q-head"><span class="q-lvl">${isRu ? 'Уровень' : 'Деңгей'} ${q.level}</span> <strong>#${idx + 1}. ${esc(pick(q.subtopic, lang))}</strong></div>
        <p>${esc(pick(q.prompt, lang))}</p>
        <ol type="A">${q.options
          .map((o, i) => `<li class="${q.correctIndices.includes(i) ? 'correct-opt' : ''}">${esc(pick(o, lang))}</li>`)
          .join('')}</ol>
        <div class="q-exp"><strong>${isRu ? 'Разбор:' : 'Талдау:'}</strong> ${esc(pick(q.explanation, lang))} <em>(${esc(q.sourceRef)})</em></div>
      </div>`,
    )
    .join('');

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>UBT SQUAD × IQ LAB — ${esc(pick(lesson.title, lang))}</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #0f172a; margin: 0; background: #f8fafc; line-height: 1.55; }
  .sheet { max-width: 920px; margin: 0 auto; background: #ffffff; padding: 28px 34px; }
  .cover { background: linear-gradient(135deg, #0b1120 0%, #172554 55%, #0c4a6e 100%); color: #ffffff; border-radius: 18px; padding: 26px 28px; margin-bottom: 22px; }
  .brand-row { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; font-weight: 800; font-size: 13px; letter-spacing: 0.05em; }
  .brand-row img { width: 34px; height: 34px; border-radius: 8px; object-fit: cover; border: 1.5px solid rgba(255,255,255,0.35); }
  .brand-x { color: #38bdf8; font-size: 16px; }
  .cover h1 { margin: 0 0 8px; font-size: 24px; line-height: 1.2; }
  .cover p { margin: 0; color: #cbd5e1; font-size: 13.5px; }
  .toc { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 14px; padding: 14px 18px; margin-bottom: 20px; }
  .toc h3 { margin: 0 0 8px; font-size: 13px; text-transform: uppercase; color: #1d4ed8; }
  .toc ul { margin: 0; padding-left: 18px; columns: 2; font-size: 12.5px; }
  .toc a { color: #0f172a; text-decoration: none; font-weight: 600; }
  .chapter { border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 20px; margin-bottom: 16px; page-break-inside: avoid; }
  .ch-head { display: flex; gap: 12px; align-items: flex-start; border-bottom: 1px solid #eef2f9; padding-bottom: 10px; margin-bottom: 12px; }
  .ch-num { width: 34px; height: 34px; border-radius: 9px; background: #1d4ed8; color: #fff; font-weight: 900; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .ch-head h2 { margin: 0; font-size: 17px; }
  .ch-sub { margin: 2px 0 0; font-size: 12px; color: #475569; }
  .formula-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 12px 0; }
  .formula-box { border: 1px solid #bfdbfe; background: #f8fbff; border-radius: 10px; padding: 10px 12px; }
  .f-title { font-size: 12px; font-weight: 800; display: flex; justify-content: space-between; margin-bottom: 5px; }
  .f-unit { background: #e0f2fe; color: #0369a1; padding: 1px 7px; border-radius: 99px; font-size: 10.5px; }
  .f-eq { font-family: Georgia, serif; font-size: 16px; font-weight: 800; color: #1e3a8a; background: #fff; padding: 5px 8px; border-radius: 6px; border: 1px solid #dbeafe; text-align: center; margin-bottom: 5px; }
  .f-var { font-size: 11.5px; color: #334155; }
  .f-tip { font-size: 11px; color: #0369a1; font-weight: 700; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 12px; }
  caption { text-align: left; font-weight: 800; margin-bottom: 6px; color: #1e3a8a; }
  th, td { border: 1px solid #dbe3f0; padding: 7px 9px; text-align: left; vertical-align: top; }
  th { background: #f1f5f9; font-weight: 800; }
  .callout { background: #fef2f2; border-left: 4px solid #dc2626; padding: 10px 13px; border-radius: 8px; margin: 10px 0; font-size: 12.5px; }
  .cites { margin-top: 10px; display: flex; gap: 6px; flex-wrap: wrap; font-size: 10.5px; }
  .cites span { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 99px; font-weight: 700; }
  .edition-card { border: 1px solid #fde68a; background: #fffbeb; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; page-break-inside: avoid; }
  .edition-card h3 { margin: 0 0 8px; font-size: 14.5px; color: #92400e; }
  .ed-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 8px; }
  .ed-col { background: #fff; border: 1px solid #fde68a; border-radius: 8px; padding: 8px 10px; font-size: 12px; }
  .unt-key { background: #ecfdf5; border: 1px solid #a7f3d0; padding: 7px 10px; border-radius: 8px; font-size: 12px; }
  .f-no { font-family: monospace; font-weight: 900; color: #1d4ed8; width: 34px; }
  .f-src { font-size: 10.5px; color: #64748b; width: 150px; }
  .q-item { border: 1px solid #e2e8f0; border-radius: 10px; padding: 11px 14px; margin-bottom: 10px; page-break-inside: avoid; font-size: 12.5px; }
  .q-lvl { background: #1d4ed8; color: #fff; padding: 2px 7px; border-radius: 6px; font-size: 10.5px; font-weight: 800; margin-right: 6px; }
  .correct-opt { font-weight: 800; color: #065f46; }
  .q-exp { margin-top: 6px; background: #f8fafc; padding: 6px 9px; border-radius: 6px; font-size: 11.5px; }
  .print-bar { position: sticky; top: 0; background: #0f172a; color: #fff; padding: 10px 20px; display: flex; justify-content: space-between; align-items: center; }
  .print-bar button { background: #2563eb; color: #fff; border: none; padding: 7px 14px; border-radius: 8px; font-weight: 800; cursor: pointer; }
  @media print { .print-bar { display: none; } body { background: #fff; } .sheet { padding: 0; } }
</style>
</head>
<body>
  <div class="print-bar">
    <span><strong>UBT SQUAD × IQ LAB</strong> — ${isRu ? 'Официальная база знаний по физике (1.1 Кинематика)' : 'Физика бойынша ресми білім базасы (1.1 Кинематика)'}</span>
    <button onclick="window.print()">🖨 ${isRu ? 'Сохранить в PDF / Печать' : 'PDF сақтау / Басып шығару'}</button>
  </div>
  <div class="sheet">
    <div class="cover">
      <div class="brand-row">
        <img src="${ubtAbs}" alt="UBT SQUAD" /> <span>UBT SQUAD</span>
        <span class="brand-x">×</span>
        <img src="${iqAbs}" alt="IQ LAB" /> <span>IQ LAB · @iqlab4u</span>
      </div>
      <h1>${lesson.code}. ${esc(pick(lesson.title, lang))}</h1>
      <p>${esc(pick(lesson.gradesMerged, lang))}</p>
    </div>

    <div class="toc">
      <h3>${isRu ? 'Содержание (кликабельное)' : 'Мазмұны (басылатын)'}</h3>
      <ul>${tocItems}</ul>
    </div>

    ${chaptersHtml}

    <section id="edition-diffs" style="margin-top:20px;">
      <h2>${isRu ? 'Сравнение 5 официальных учебников и найденные опечатки' : '5 ресми оқулықты салыстыру және табылған баспа қателіктері'}</h2>
      ${editionsHtml}
    </section>

    <section id="kinematics-diagrams" class="chapter">
      <h2>${isRu ? 'Опорные схемы: v(t) площадь, Галилей 1:3:5 и Баллистика' : 'Тірек схемалар: v(t) ауданы, Галилей 1:3:5 және Баллистика'}</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
        <svg viewBox="0 0 280 150" style="width:100%;border:1px solid #dbe3f0;border-radius:10px;background:#f8fbff;">
          <line x1="30" y1="125" x2="260" y2="125" stroke="#0f172a" stroke-width="1.5"/>
          <line x1="30" y1="18" x2="30" y2="125" stroke="#0f172a" stroke-width="1.5"/>
          <polygon points="30,125 30,85 220,32 220,125" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.5"/>
          <text x="90" y="96" font-size="12" font-weight="800" fill="#1e3a8a">S = ((v₀+v)/2)·t</text>
          <text x="120" y="42" font-size="11" font-weight="700" fill="#0369a1">tgα = a_x</text>
          <text x="12" y="24" font-size="11">v</text><text x="252" y="140" font-size="11">t</text>
        </svg>
        <svg viewBox="0 0 280 150" style="width:100%;border:1px solid #dbe3f0;border-radius:10px;background:#f8fbff;">
          <line x1="25" y1="126" x2="260" y2="126" stroke="#0f172a" stroke-width="1.5"/>
          <path d="M 35 126 Q 140 -10 245 126" fill="none" stroke="#0284c7" stroke-width="2.5"/>
          <line x1="140" y1="58" x2="140" y2="126" stroke="#d97706" stroke-dasharray="4 3"/>
          <line x1="140" y1="58" x2="190" y2="58" stroke="#059669" stroke-width="2"/>
          <text x="148" y="52" font-size="11" font-weight="800" fill="#065f46">v_x = v₀cosα</text>
          <text x="145" y="96" font-size="11" font-weight="700" fill="#b45309">H_max</text>
          <text x="112" y="142" font-size="11" font-weight="800" fill="#1e3a8a">L = v₀²sin2α / g</text>
        </svg>
      </div>
    </section>

    <section id="fact-base">
      <h2>${isRu ? 'База фактов и формул ҰБТ (01–25)' : 'ҰБТ факт пен формула базасы (01–25)'}</h2>
      <table>
        <thead><tr><th>№</th><th>${isRu ? 'Вопрос / Ловушка' : 'Сұрақ / Тұзақ'}</th><th>${isRu ? 'Точный ответ и формула' : 'Нақты жауап және формула'}</th><th>${isRu ? 'Источник' : 'Дереккөз'}</th></tr></thead>
        <tbody>${factRowsHtml}</tbody>
      </table>
    </section>

    <section id="exam-keys" style="margin-top:20px;">
      <h2>${isRu ? 'Тренировочный экзамен ҰБТ (A / B / C) с ключами' : 'ҰБТ жаттығу емтиханы (A / B / C) және кілттер'}</h2>
      ${examHtml}
    </section>

    ${
      userNotes && userNotes.trim()
        ? `<section class="chapter"><h2>${isRu ? 'Личные заметки ученика' : 'Оқушының жеке жазбалары'}</h2><p style="white-space:pre-wrap;">${esc(userNotes)}</p></section>`
        : ''
    }
  </div>
</body>
</html>`;
}

export function openPrintablePhysicsStudyKit(lesson: PhysLessonData, lang: PhysLang, userNotes?: string): void {
  const html = buildPhysicsKnowledgeBaseHtml(lesson, lang, userNotes);
  const win = window.open('', '_blank', 'noopener,noreferrer');
  if (!win) {
    downloadPhysicsOfflineHtml(lesson, lang, userNotes);
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}

export function downloadPhysicsOfflineHtml(lesson: PhysLessonData, lang: PhysLang, userNotes?: string): void {
  const html = buildPhysicsKnowledgeBaseHtml(lesson, lang, userNotes);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `UBT-SQUAD_x_IQ-LAB_Physics_${lesson.code}_${lang}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
