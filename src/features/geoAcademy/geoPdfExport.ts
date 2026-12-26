import ubtLogoUrl from '../../assets/brand/logo-mark.webp';
import iqLabLogoUrl from '../../assets/brand/iqlab-history.jpg';
import type { GeoLang, GeoLessonModule } from './types';

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function resolveAbsoluteAsset(url: string): string {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) return url;
  if (typeof window !== 'undefined') {
    return new URL(url, window.location.origin).href;
  }
  return url;
}

export function buildGeoStudyKitHtml(lesson: GeoLessonModule, lang: GeoLang): string {
  const t = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const pick = (b: { kk: string; ru: string }) => (lang === 'ru' ? b.ru : b.kk);

  const ubtLogo = resolveAbsoluteAsset(ubtLogoUrl);
  const iqLabLogo = resolveAbsoluteAsset(iqLabLogoUrl);

  const tocHtml = lesson.chapters
    .map(
      (ch) =>
        `<li><a href="#${esc(ch.id)}"><span><b>${esc(ch.index)}</b> ${esc(pick(ch.title))}</span><small>${esc(ch.citations[0]?.pages || '')}</small></a></li>`,
    )
    .join('');

  const chaptersHtml = lesson.chapters
    .map(
      (ch) => `
      <section class="chapter" id="${esc(ch.id)}">
        <div class="ch-head">
          <span class="ch-num">${esc(ch.index)}</span>
          <div>
            <div class="ch-sub">${esc(pick(ch.subtitle))}</div>
            <h2>${esc(pick(ch.title))}</h2>
          </div>
        </div>
        ${ch.paragraphs.map((p) => `<p class="prose">${esc(pick(p))}</p>`).join('')}
        ${
          ch.causeEffect?.length
            ? `<div class="ce-box"><strong>${t('СЕБЕП → САЛДАР БАЙЛАНЫСЫ', 'ПРИЧИННО-СЛЕДСТВЕННЫЕ СВЯЗИ')}</strong><ul>${ch.causeEffect
                .map((ce) => `<li><b>${esc(pick(ce.cause))}</b> → ${esc(pick(ce.effect))}</li>`)
                .join('')}</ul></div>`
            : ''
        }
        ${
          ch.table
            ? `<figure class="tbl-wrap"><figcaption>${esc(pick(ch.table.caption))}</figcaption><table><thead><tr>${ch.table.headers
                .map((h) => `<th>${esc(pick(h))}</th>`)
                .join('')}</tr></thead><tbody>${ch.table.rows
                .map((row) => `<tr>${row.map((cell) => `<td>${esc(pick(cell))}</td>`).join('')}</tr>`)
                .join('')}</tbody></table></figure>`
            : ''
        }
        ${
          ch.callout
            ? `<div class="callout"><strong>${esc(pick(ch.callout.title))}</strong><p>${esc(pick(ch.callout.body))}</p></div>`
            : ''
        }
        <div class="src-line">📖 ${ch.citations.map((c) => `${esc(pick(c.label))} (${esc(c.pages || '')})`).join(' · ')}</div>
      </section>`,
    )
    .join('');

  const diffHtml = lesson.editionComparisons
    .map(
      (d) => `
      <div class="diff-box">
        <h4>⚖️ ${esc(pick(d.title))}</h4>
        <ul>
          ${d.editions.map((ed) => `<li><b>${esc(pick(ed.source))}:</b> ${esc(pick(ed.claim))}</li>`).join('')}
        </ul>
        <p><b>${t('Неліктен айырмашылық бар:', 'Почему есть различие:')}</b> ${esc(pick(d.whyDifferent))}</p>
        <p class="unt-key"><b>🎯 ${t('ҰБТ үшін:', 'Для ҰБТ:')}</b> ${esc(pick(d.untTakeaway))}</p>
      </div>`,
    )
    .join('');

  // Embedded Vector Kazakhstan Relief & Tectonics Reference Map for offline/PDF reading
  const mapPinsSvg = lesson.mapPoints
    .map(
      (pt) => `
      <g transform="translate(${pt.x}, ${pt.y})">
        <circle r="7" fill="${pt.category === 'depression' ? '#d97706' : pt.category === 'seismic' ? '#dc2626' : '#0f766e'}" stroke="#ffffff" stroke-width="2" />
        <text x="10" y="4" font-size="11" font-weight="700" fill="#111827">${esc(pick(pt.name).slice(0, 22))} (${esc(pt.elevationLabel.slice(0, 10))})</text>
      </g>`,
    )
    .join('');

  const factBaseHtml = lesson.factBase
    .map(
      (f) => `
      <tr>
        <td class="f-no">${esc(f.no)}</td>
        <td>${esc(pick(f.prompt))}</td>
        <td class="f-ans">${esc(pick(f.answer))}</td>
        <td class="f-src">${esc(f.sourceRef)}</td>
      </tr>`,
    )
    .join('');

  const examHtml = lesson.examQuestions
    .map((q, idx) => {
      const letters = q.correctIndices.map((i) => String.fromCharCode(65 + i)).join(', ');
      return `
      <div class="q-card">
        <div class="q-meta"><span class="lvl lvl-${q.level}">${t(`${q.level}-деңгей`, `Уровень ${q.level}`)}</span> · ${esc(pick(q.subtopic))}</div>
        <p class="q-prompt"><b>${idx + 1}.</b> ${esc(pick(q.prompt))}</p>
        <div class="q-opts">${q.options.map((o, oi) => `<div><b>${String.fromCharCode(65 + oi)})</b> ${esc(pick(o))}</div>`).join('')}</div>
        <div class="q-explain"><b>${t('Жауап', 'Ответ')}: ${letters}</b> — ${esc(pick(q.explanation))} <i>(${esc(q.sourceRef)})</i></div>
      </div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <title>${esc(pick(lesson.title))} — UBT SQUAD × IQ LAB</title>
  <style>
    @page { size: A4; margin: 13mm 14mm 15mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Manrope', system-ui, -apple-system, sans-serif; color: #18181b; background: #fbfaf6; line-height: 1.56; font-size: 10pt; }
    .toolbar { position: sticky; top: 0; z-index: 20; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 22px; background: #11131a; color: #f8fafc; }
    .tb-brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 13px; }
    .tb-brand img { width: 28px; height: 28px; border-radius: 7px; object-fit: cover; }
    .tb-btn { border: 0; border-radius: 999px; padding: 9px 16px; font-weight: 800; font-size: 12.5px; cursor: pointer; font-family: inherit; }
    .tb-btn--gold { background: #ffe066; color: #141414; }
    .tb-btn--ghost { background: #262a34; color: #f8fafc; }
    .sheet { max-width: 860px; margin: 20px auto 50px; padding: 0 20px; }
    .cover { border: 1.5px solid #18181b; border-radius: 20px; padding: 26px; background: linear-gradient(155deg, #ffffff 0%, #f3f7f6 100%); margin-bottom: 22px; }
    .lockup { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-bottom: 18px; }
    .logos { display: flex; align-items: center; gap: 12px; }
    .logo-pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 12px; background: #14161d; color: #ffffff; font-weight: 800; font-size: 12px; }
    .logo-pill img { width: 28px; height: 28px; border-radius: 7px; object-fit: cover; }
    .week-pill { padding: 6px 14px; border-radius: 999px; background: #0f766e; color: #ffffff; font-weight: 800; font-size: 11px; }
    .cover h1 { margin: 8px 0; font-size: 20pt; line-height: 1.22; }
    .toc { border: 1px solid #d4d4d8; border-radius: 16px; background: #ffffff; padding: 16px 20px; margin-bottom: 22px; }
    .toc ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
    .toc a { display: flex; justify-content: space-between; text-decoration: none; color: #18181b; padding: 5px 6px; border-bottom: 1px dotted #e4e4e7; }
    .toc b { color: #0f766e; margin-right: 6px; }
    .chapter { border: 1px solid #e4e2d8; border-radius: 16px; background: #ffffff; padding: 16px 20px; margin-bottom: 16px; break-inside: avoid-page; }
    .ch-head { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 10px; }
    .ch-num { width: 30px; height: 30px; border-radius: 9px; background: #0f766e; color: #ffffff; font-weight: 800; display: grid; place-items: center; flex: none; }
    .ch-sub { font-size: 8.5pt; font-weight: 800; color: #64748b; text-transform: uppercase; }
    .ch-head h2 { margin: 2px 0 0; font-size: 13pt; }
    .prose { margin: 0 0 8px; }
    .ce-box { padding: 10px 12px; border-radius: 10px; background: #f0fdfa; border: 1px solid #99f6e4; margin: 10px 0; }
    .callout { padding: 10px 12px; border-radius: 10px; background: #fffbeb; border: 1px solid #fde68a; margin: 10px 0; }
    .tbl-wrap { margin: 10px 0; border: 1px solid #e4e2d8; border-radius: 10px; overflow: hidden; }
    .tbl-wrap figcaption { padding: 6px 10px; font-weight: 800; font-size: 9pt; background: #f3f7f6; color: #0f766e; }
    table { width: 100%; border-collapse: collapse; font-size: 9pt; }
    th, td { padding: 6px 8px; border-bottom: 1px solid #e4e2d8; text-align: left; vertical-align: top; }
    thead th { background: #f7f6f1; font-weight: 800; }
    .src-line { margin-top: 8px; font-size: 8.5pt; color: #64748b; text-align: right; }
    .diff-box { border: 1px solid #c7d2fe; border-radius: 12px; background: #f8faff; padding: 12px 14px; margin-bottom: 10px; break-inside: avoid; }
    .diff-box h4 { margin: 0 0 6px; color: #3730a3; }
    .unt-key { margin: 6px 0 0; padding: 6px 9px; border-radius: 8px; background: #ecfdf5; color: #065f46; }
    .fact-tbl thead th { background: #14161d; color: #ffe066; }
    .f-no { font-weight: 800; font-family: monospace; text-align: center; width: 34px; }
    .f-ans { font-weight: 800; color: #0f766e; }
    .f-src { font-size: 8pt; color: #64748b; }
    .q-card { border: 1px solid #e4e2d8; border-radius: 12px; background: #ffffff; padding: 11px 14px; margin-bottom: 10px; break-inside: avoid; }
    .q-meta { font-size: 8.5pt; font-weight: 800; color: #64748b; margin-bottom: 4px; }
    .lvl { padding: 2px 7px; border-radius: 6px; color: #ffffff; }
    .lvl-A { background: #10b981; }
    .lvl-B { background: #f59e0b; }
    .lvl-C { background: #ef4444; }
    .q-opts { display: grid; gap: 3px; margin: 6px 0; }
    .q-explain { margin-top: 6px; padding-top: 6px; border-top: 1px dashed #d4d4d8; font-size: 9pt; color: #065f46; }
    .map-card { border: 1px solid #cbd5e1; border-radius: 16px; background: #ffffff; padding: 14px; margin-bottom: 18px; break-inside: avoid; }
    .closing { margin-top: 22px; padding: 20px; border-radius: 16px; background: #14161d; color: #f8fafc; text-align: center; break-inside: avoid; }
    .watermark { position: fixed; bottom: 8px; right: 14px; font-size: 8.5pt; font-weight: 800; color: rgba(24,24,27,0.38); letter-spacing: 0.08em; }
    @media print { .toolbar { display: none !important; } body { background: #ffffff; } .sheet { margin: 0; max-width: none; padding: 0; } }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="tb-brand">
      ${ubtLogo ? `<img src="${esc(ubtLogo)}" alt="UBT SQUAD" />` : ''}
      <span>UBT SQUAD</span>
      <span style="color:#ffe066">×</span>
      ${iqLabLogo ? `<img src="${esc(iqLabLogo)}" alt="IQ LAB" />` : ''}
      <span>IQ LAB · ${t('ГЕОГРАФИЯ БАЗАСЫ', 'БАЗА ГЕОГРАФИИ')}</span>
    </div>
    <div style="display:flex;gap:8px;">
      <button type="button" class="tb-btn tb-btn--gold" onclick="window.print()">📥 ${t('PDF сақтау / Басып шығару', 'Сохранить PDF / Печать')}</button>
      <button type="button" class="tb-btn tb-btn--ghost" onclick="window.close()">${t('Жабу', 'Закрыть')}</button>
    </div>
  </div>

  <main class="sheet">
    <header class="cover">
      <div class="lockup">
        <div class="logos">
          <span class="logo-pill">
            ${ubtLogo ? `<img src="${esc(ubtLogo)}" alt="UBT SQUAD" />` : ''} UBT SQUAD
          </span>
          <span class="logo-pill" style="background:#0f766e;">
            ${iqLabLogo ? `<img src="${esc(iqLabLogo)}" alt="IQ LAB" />` : ''} IQ LAB · @iqlab4u
          </span>
        </div>
        <span class="week-pill">${t(`${lesson.weekNumber}-апта · Сабақ ${lesson.code}`, `Неделя ${lesson.weekNumber} · Урок ${lesson.code}`)}</span>
      </div>
      <div style="font-size:10pt;font-weight:800;color:#0f766e;text-transform:uppercase;">${t('ГЕОГРАФИЯ · ҰБТ ТОЛЫҚ БІЛІМ БАЗАСЫ', 'ГЕОГРАФИЯ · ПОЛНАЯ БАЗА ЗНАНИЙ ҰБТ')}</div>
      <h1>${esc(pick(lesson.title))}</h1>
      <p style="margin:0 0 12px;color:#475569;">${esc(pick(lesson.subtitle))}</p>
      <div style="font-size:9pt;color:#475569;border-top:1px dashed #cbd5e1;padding-top:10px;">
        <b>${t('Негізгі ресми оқулықтар:', 'Основные официальные учебники:')}</b> ${lesson.sources.map((s) => `${esc(pick(s.label))} (${esc(s.pages || '')})`).join('; ')}
      </div>
    </header>

    <nav class="toc">
      <h3 style="margin:0 0 8px;">${t('МАЗМҰНЫ (қажетті тарауға басып өт)', 'СОДЕРЖАНИЕ (нажмите на главу для перехода)')}</h3>
      <ol>
        ${tocHtml}
        <li><a href="#sec-diff"><span><b>⚖️</b> ${t('Оқулықтарды салыстыру (5 нақты айырмашылық)', 'Сравнение учебных изданий (5 различий)')}</span><small>2023–2025</small></a></li>
        <li><a href="#sec-map"><span><b>🗺️</b> ${t('Қазақстанның рельеф және тектоника картасы', 'Карта рельефа и тектоники Казахстана')}</span><small>${lesson.mapPoints.length} ${t('нысан', 'объектов')}</small></a></li>
        <li><a href="#sec-facts"><span><b>📋</b> ${t('ҰБТ Факт-Базасы 01–25 (Жылдам жаттау)', 'Факт-База ҰБТ 01–25 (Быстрое повторение)')}</span><small>${lesson.factBase.length} ${t('факт', 'фактов')}</small></a></li>
        <li><a href="#sec-exam"><span><b>🎯</b> ${t('ҰБТ A / B / C деңгейлі тапсырмалар және кілттер', 'Задания ҰБТ уровней A / B / C с ответами')}</span><small>${lesson.examQuestions.length} ${t('сұрақ', 'вопросов')}</small></a></li>
      </ol>
    </nav>

    ${chaptersHtml}

    <section id="sec-diff" style="margin-top:20px;">
      <h2>⚖️ ${t('Оқулықтарды салыстыру (Алматыкітап vs Мектеп)', 'Сравнение учебных изданий (Алматыкітап vs Мектеп)')}</h2>
      ${diffHtml}
    </section>

    <section id="sec-map" class="map-card">
      <h2 style="margin:0 0 8px;">🗺️ ${t('Қазақстанның басты орографиялық және тектоникалық нүктелері', 'Главные орографические и тектонические точки Казахстана')}</h2>
      <svg viewBox="0 0 1000 560" style="width:100%;height:auto;background:#f8fafc;border-radius:12px;border:1px solid #cbd5e1;">
        <path d="M 140 245 L 210 198 L 285 205 L 352 162 L 430 148 L 520 112 L 620 120 L 708 148 L 795 162 L 882 212 L 906 276 L 866 324 L 832 372 L 814 434 L 748 468 L 664 468 L 598 486 L 545 502 L 496 472 L 424 446 L 348 444 L 274 472 L 204 456 L 176 418 L 194 370 L 172 325 L 132 292 Z" fill="#ecfdf5" stroke="#0f766e" stroke-width="2.5" />
        ${mapPinsSvg}
      </svg>
    </section>

    <section id="sec-facts" style="margin-top:18px;">
      <h2>📋 ${t('ҰБТ ФАКТ-БАЗАСЫ 01–25 (ПРИМЕР БАЗА ФОРМАТЫ)', 'ФАКТ-БАЗА ҰБТ 01–25 (ФОРМАТ БЫСТРОЙ БАЗЫ)')}</h2>
      <div class="tbl-wrap">
        <table class="fact-tbl">
          <thead><tr><th>№</th><th>${t('Емтихан тұжырымы / Сұрақ', 'Экзаменационный вопрос')}</th><th>${t('Нақты оқулық жауабы', 'Точный ответ по учебнику')}</th><th>${t('Дереккөз', 'Источник')}</th></tr></thead>
          <tbody>${factBaseHtml}</tbody>
        </table>
      </div>
    </section>

    <section id="sec-exam" style="margin-top:20px;">
      <h2>🎯 ${t('ҰБТ ТАПСЫРМАЛАРЫ (A / B / C ДЕҢГЕЙ) ЖӘНЕ ТОЛЫҚ ТАЛДАУ', 'ЗАДАНИЯ ҰБТ (УРОВНИ A / B / C) И РАЗБОР')}</h2>
      ${examHtml}
    </section>

    <footer class="closing">
      <div style="display:flex;justify-content:center;align-items:center;gap:12px;margin-bottom:8px;">
        ${ubtLogo ? `<img src="${esc(ubtLogo)}" alt="UBT SQUAD" style="width:30px;height:30px;border-radius:8px;" />` : ''}
        <strong style="font-size:13pt;color:#ffe066;">UBT SQUAD × IQ LAB</strong>
        ${iqLabLogo ? `<img src="${esc(iqLabLogo)}" alt="IQ LAB" style="width:30px;height:30px;border-radius:8px;" />` : ''}
      </div>
      <p style="margin:0;opacity:0.9;">${t('Ресми 7–9 сынып оқулықтары бойынша тексерілген академиялық база · @iqlab4u', 'Академическая база, проверенная по официальным учебникам 7–9 классов · @iqlab4u')}</p>
    </footer>
  </main>
  <div class="watermark">UBT SQUAD × IQ LAB · OFFICIAL TEXTBOOK EDITION</div>
</body>
</html>`;
}

export function openPrintableGeoStudyKit(lesson: GeoLessonModule, lang: GeoLang) {
  const html = buildGeoStudyKitHtml(lesson, lang);
  const win = window.open('', '_blank', 'width=980,height=840');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    return;
  }
  downloadGeoStudyKitHtml(lesson, lang);
}

export function downloadGeoStudyKitHtml(lesson: GeoLessonModule, lang: GeoLang) {
  const html = buildGeoStudyKitHtml(lesson, lang);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `UBT-SQUAD_IQ-LAB_${lesson.id}_${lang}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
