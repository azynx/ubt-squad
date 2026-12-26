import type {
  FactRow,
  KonspektSection,
  SubjectQuestion,
  TextbookChapter,
  TextbookLesson,
} from '../../data/subjects/types';

export interface PrintableLessonPayload {
  subjectName: string;
  gradeLabel?: string;
  chapterTitle: string;
  paragraphLabel?: string;
  title: string;
  keyTakeaways?: string[];
  sections: KonspektSection[];
  factBank?: readonly FactRow[];
  examTips?: string[];
  sources: string[];
  questions?: SubjectQuestion[];
}

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const inlineFmt = (s: string) =>
  esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

function renderProse(text: string): string {
  return text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.every((l) => l.startsWith('- '))) {
        return `<ul>${lines.map((l) => `<li>${inlineFmt(l.slice(2))}</li>`).join('')}</ul>`;
      }
      return `<p>${inlineFmt(lines.join(' '))}</p>`;
    })
    .join('\n');
}

function renderSectionHtml(sec: KonspektSection, idx: number, idPrefix: string): string {
  const num = String(idx + 1).padStart(2, '0');
  const parts: string[] = [];
  parts.push(`<section class="sec" id="${esc(idPrefix)}-${idx}">`);
  parts.push(
    `<div class="sec-head"><span class="sec-no">${num}</span><div>${
      sec.subheading ? `<div class="sec-sub">${esc(sec.subheading)}</div>` : ''
    }<h3>${esc(sec.heading)}</h3></div></div>`,
  );
  parts.push(`<div class="prose">${renderProse(sec.text)}</div>`);

  if (sec.table?.rows?.length) {
    parts.push(`<figure class="tbl-wrap">${sec.table.caption ? `<figcaption>${esc(sec.table.caption)}</figcaption>` : ''}<table><thead><tr>${sec.table.headers.map((h) => `<th>${inlineFmt(h)}</th>`).join('')}</tr></thead><tbody>${sec.table.rows.map((r) => `<tr>${r.map((c) => `<td>${inlineFmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></figure>`);
  }

  if (sec.formulas?.length) {
    parts.push(`<div class="formulas">${sec.formulas.map((f) => `<span class="formula">${esc(f)}</span>`).join('')}</div>`);
  }

  if (sec.terms?.length) {
    parts.push(`<div class="terms">${sec.terms.map(([t, d]) => `<div class="term"><b>${esc(t)}</b><span>${inlineFmt(d)}</span></div>`).join('')}</div>`);
  }

  if (sec.dates?.length) {
    parts.push(`<div class="dates">${sec.dates.map(([d, e]) => `<div class="date-row"><b>${esc(d)}</b><span>${inlineFmt(e)}</span></div>`).join('')}</div>`);
  }

  if (sec.visual && sec.visual.kind === 'table' && sec.visual.rows.length) {
    const [head, ...body] = sec.visual.rows;
    parts.push(`<figure class="tbl-wrap"><table><thead><tr>${head.map((c) => `<th>${inlineFmt(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inlineFmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></figure>`);
  }

  if (sec.example) {
    parts.push(`<div class="box box-ex"><strong>ТАЛДАНҒАН МЫСАЛ</strong><p class="ex-q">${inlineFmt(sec.example.problem)}</p><p class="ex-a"><b>Шешуі:</b> ${inlineFmt(sec.example.solution)}</p></div>`);
  }

  if (sec.remember?.length) {
    parts.push(`<div class="box box-rem"><strong>ЕСТЕ САҚТА</strong><ul>${sec.remember.map((r) => `<li>${inlineFmt(r)}</li>`).join('')}</ul></div>`);
  }

  if (sec.sourceRef) {
    parts.push(`<div class="src-ref">📖 Дереккөз: ${esc(sec.sourceRef)}</div>`);
  }

  parts.push(`</section>`);
  return parts.join('\n');
}

function renderFactTable(facts: readonly FactRow[], heading: string): string {
  if (!facts.length) return '';
  return `
    <section class="facts-block">
      <div class="block-kicker">ҰБТ ФАКТ-КЕСТЕСІ · ${facts.length} СҰРАҚ-ЖАУАП</div>
      <h3>${esc(heading)}</h3>
      <table class="fact-tbl">
        <thead><tr><th class="col-no">№</th><th>Емтихан сұрағы / тұжырым</th><th>Нақты оқулық жауабы</th></tr></thead>
        <tbody>
          ${facts
            .map(
              ([q, a], i) => `
            <tr>
              <td class="col-no">${String(i + 1).padStart(2, '0')}</td>
              <td>${inlineFmt(q)}</td>
              <td class="col-ans">${inlineFmt(a)}</td>
            </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </section>
  `;
}

function buildStudyBookHtml(
  docTitle: string,
  subjectName: string,
  gradeBadge: string,
  coverTitle: string,
  coverSubtitle: string,
  textbookCitations: string[],
  lessons: PrintableLessonPayload[],
): string {
  const tocItems = lessons.map((l, i) => ({
    href: `#lesson-${i}`,
    code: l.paragraphLabel || `§${i + 1}`,
    title: l.title,
    facts: l.factBank?.length ?? 0,
  }));

  const bodyLessons = lessons
    .map((l, li) => {
      const qSample = (l.questions ?? []).slice(0, 6);
      const qHtml = qSample.length
        ? `<section class="quiz-block">
            <div class="block-kicker">ҰБТ ТЕСТ ЖАТТЫҒУЫ (${qSample.length} СҰРАҚ)</div>
            ${qSample
              .map(
                (q, qi) => `
              <div class="q-item">
                <p><b>${qi + 1}.</b> ${esc(q.text)}</p>
                <div class="q-opts">${q.options.map((o, oi) => `<span><b>${String.fromCharCode(65 + oi)})</b> ${esc(o)}</span>`).join('')}</div>
              </div>`,
              )
              .join('')}
            <div class="q-keys"><b>Дұрыс жауап кілттері:</b> ${qSample
              .map((q, qi) => {
                const ans = Array.isArray(q.answer)
                  ? q.answer.map((a) => String.fromCharCode(65 + a)).join(',')
                  : String.fromCharCode(65 + q.answer);
                return `${qi + 1}-${ans}`;
              })
              .join(' · ')}</div>
          </section>`
        : '';

      return `
        <article class="lesson-unit" id="lesson-${li}">
          <header class="lesson-banner">
            <span class="pill">${esc(l.paragraphLabel || `Бөлім ${li + 1}`)} · ${esc(l.chapterTitle)}</span>
            <h2>${esc(l.title)}</h2>
          </header>
          ${
            l.keyTakeaways?.length
              ? `<div class="takeaways"><strong>ЕҢ БАСТЫСЫ (НЕГІЗГІ ТҮЙІНДЕР)</strong><ul>${l.keyTakeaways
                  .map((k) => `<li>${inlineFmt(k)}</li>`)
                  .join('')}</ul></div>`
              : ''
          }
          ${l.sections.map((s, si) => renderSectionHtml(s, si, `l${li}-s`)).join('\n')}
          ${
            l.examTips?.length
              ? `<div class="box box-tip"><strong>ҰБТ-ДА ЖИІ СҰРАЛАДЫ</strong><ul>${l.examTips
                  .map((t) => `<li>${inlineFmt(t)}</li>`)
                  .join('')}</ul></div>`
              : ''
          }
          ${l.factBank?.length ? renderFactTable(l.factBank, `${l.paragraphLabel || ''} Бекіту факт-кестесі`) : ''}
          ${qHtml}
          <footer class="lesson-src">📖 Пайдаланылған оқулықтар: ${esc(l.sources.join('; '))}</footer>
        </article>`;
    })
    .join('\n<div class="page-break"></div>\n');

  return `<!DOCTYPE html>
<html lang="kk">
<head>
  <meta charset="UTF-8" />
  <title>${esc(docTitle)} — ҰБТ SQUAD</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&family=Unbounded:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 14mm 15mm 16mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0; font-family: 'Manrope', system-ui, -apple-system, sans-serif;
      color: #17181c; background: #fbfaf6; line-height: 1.58; font-size: 10.5pt;
    }
    .toolbar {
      position: sticky; top: 0; z-index: 20; display: flex; justify-content: space-between; align-items: center; gap: 12px;
      padding: 12px 24px; background: #14161b; color: #f7f4ec; border-bottom: 1px solid #2b2f3a;
    }
    .tb-brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 13px; letter-spacing: .04em; }
    .tb-actions { display: flex; gap: 8px; }
    .tb-btn {
      border: 0; border-radius: 999px; padding: 9px 16px; cursor: pointer; font-weight: 800; font-size: 13px;
      font-family: inherit;
    }
    .tb-btn--print { background: #ffe14d; color: #141414; }
    .tb-btn--close { background: #262a34; color: #f5f2ea; }

    .sheet { max-width: 820px; margin: 22px auto 48px; padding: 0 22px; position: relative; }
    .watermark {
      position: fixed; bottom: 10px; right: 16px; font-family: 'Unbounded', sans-serif; font-size: 9px;
      letter-spacing: .12em; color: rgba(23,24,28,.35); pointer-events: none;
    }

    /* Cover */
    .cover {
      border: 1.5px solid #dfd8c8; border-radius: 20px; padding: 28px 28px 24px;
      background: linear-gradient(155deg, #ffffff 0%, #f5f0e3 100%); margin-bottom: 24px;
    }
    .brand-lockup { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
    .brand-left { display: flex; align-items: center; gap: 11px; }
    .brand-title { font-family: 'Unbounded', sans-serif; font-weight: 800; font-size: 14px; letter-spacing: .04em; }
    .brand-sub { font-size: 10px; font-weight: 700; color: #5f6370; letter-spacing: .08em; text-transform: uppercase; }
    .grade-tag {
      padding: 6px 13px; border-radius: 999px; background: #14161b; color: #ffe14d;
      font-family: 'Unbounded', sans-serif; font-size: 10px; font-weight: 800;
    }
    .cover-subject { font-size: 11px; font-weight: 800; letter-spacing: .09em; text-transform: uppercase; color: #1e5eff; }
    .cover h1 { margin: 6px 0 8px; font-family: 'Unbounded', sans-serif; font-size: 21pt; line-height: 1.22; }
    .cover-sub { margin: 0 0 14px; font-size: 11pt; color: #474b57; }
    .cover-books {
      padding-top: 12px; border-top: 1px dashed #d6cebc; font-size: 9.5pt; color: #4a4e5a;
    }

    /* TOC */
    .toc {
      border: 1px solid #e4decb; border-radius: 16px; padding: 16px 20px; background: #fff; margin-bottom: 24px;
    }
    .toc-title { font-family: 'Unbounded', sans-serif; font-size: 12pt; margin: 0 0 10px; }
    .toc ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
    .toc li a {
      display: flex; justify-content: space-between; gap: 12px; text-decoration: none; color: #17181c;
      padding: 6px 8px; border-radius: 8px; border-bottom: 1px dotted #e7e1d2;
    }
    .toc li a b { color: #1e5eff; margin-right: 6px; }
    .toc li a small { color: #616574; font-weight: 700; white-space: nowrap; }

    /* Lessons */
    .lesson-unit { display: grid; gap: 14px; margin-bottom: 26px; }
    .lesson-banner { border-left: 4px solid #1e5eff; padding: 4px 0 4px 14px; }
    .lesson-banner .pill {
      display: inline-block; font-size: 9pt; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; color: #1e5eff;
    }
    .lesson-banner h2 { margin: 4px 0 0; font-family: 'Unbounded', sans-serif; font-size: 14.5pt; line-height: 1.28; }

    .takeaways {
      border: 1px solid #d5e2ff; background: #f3f7ff; border-radius: 14px; padding: 13px 16px;
    }
    .takeaways strong { display: block; font-size: 9.5pt; letter-spacing: .06em; color: #1746bd; margin-bottom: 6px; }
    .takeaways ul { margin: 0; padding-left: 18px; display: grid; gap: 4px; }

    .sec {
      border: 1px solid #e6e0d2; border-radius: 14px; background: #fff; padding: 14px 16px; break-inside: avoid-page;
    }
    .sec-head { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 8px; }
    .sec-no {
      flex: none; width: 26px; height: 26px; border-radius: 8px; background: #14161b; color: #ffe14d;
      display: grid; place-items: center; font-weight: 800; font-size: 10pt;
    }
    .sec-sub { font-size: 8.5pt; font-weight: 800; text-transform: uppercase; color: #626776; letter-spacing: .05em; }
    .sec-head h3 { margin: 0; font-size: 12pt; font-weight: 800; line-height: 1.3; }
    .prose p { margin: 0 0 8px; }
    .prose p:last-child { margin-bottom: 0; }
    .prose ul { margin: 6px 0; padding-left: 18px; }
    .prose code { background: #f1ede2; padding: 1px 5px; border-radius: 4px; font-size: 9.5pt; }

    .tbl-wrap { margin: 10px 0 0; overflow: hidden; border-radius: 10px; border: 1px solid #dfd9ca; }
    .tbl-wrap figcaption { padding: 6px 10px; font-size: 9pt; font-weight: 800; background: #f6f2e8; border-bottom: 1px solid #dfd9ca; }
    table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
    th, td { padding: 7px 9px; border-bottom: 1px solid #ebe5d8; text-align: left; vertical-align: top; }
    thead th { background: #f7f4ec; font-weight: 800; }

    .formulas { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }
    .formula {
      padding: 5px 10px; border-radius: 8px; background: #f4f1e8; border: 1px solid #ddd5c3;
      font-family: ui-monospace, monospace; font-weight: 700; font-size: 9.5pt;
    }
    .terms { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 9px; }
    .term { padding: 7px 10px; border-radius: 8px; background: #faf8f2; border: 1px solid #e6e0d2; }
    .term b { display: block; font-size: 9.5pt; color: #1746bd; }
    .dates { display: grid; gap: 4px; margin-top: 9px; padding-left: 10px; border-left: 2px solid #1e5eff; }
    .date-row b { color: #14161b; margin-right: 8px; }

    .box { margin-top: 9px; padding: 10px 12px; border-radius: 10px; font-size: 9.5pt; }
    .box > strong { display: block; font-size: 8.5pt; letter-spacing: .06em; margin-bottom: 4px; }
    .box-ex { background: #f0f6ff; border: 1px solid #c9ddff; }
    .box-ex > strong { color: #1746bd; }
    .box-rem { background: #effaf3; border: 1px solid #bce8cb; }
    .box-rem > strong { color: #15733b; }
    .box-tip { background: #fff9e6; border: 1px solid #f5dc8b; }
    .box-tip > strong { color: #8c6500; }
    .box ul { margin: 0; padding-left: 16px; }
    .src-ref { margin-top: 8px; font-size: 8.5pt; color: #676b78; text-align: right; }

    /* JUZ40-style 01..N Fact Table */
    .facts-block { margin-top: 6px; break-inside: auto; }
    .block-kicker { font-size: 8.5pt; font-weight: 800; letter-spacing: .08em; color: #1e5eff; margin-bottom: 3px; }
    .facts-block h3 { margin: 0 0 8px; font-family: 'Unbounded', sans-serif; font-size: 11.5pt; }
    .fact-tbl { background: #fff; border: 1px solid #dfd8c7; border-radius: 10px; overflow: hidden; }
    .fact-tbl thead th { background: #14161b; color: #f7f4ec; font-size: 9pt; }
    .fact-tbl tr { break-inside: avoid; }
    .fact-tbl tr:nth-child(even) td { background: #faf8f2; }
    .col-no { width: 34px; text-align: center; font-weight: 800; color: #5f6370; font-family: ui-monospace, monospace; }
    .col-ans { font-weight: 700; color: #111318; width: 42%; }

    .quiz-block { border: 1px solid #e4decb; border-radius: 14px; background: #fff; padding: 13px 16px; }
    .q-item { padding: 6px 0; border-bottom: 1px dashed #ebe5d8; }
    .q-item:last-of-type { border-bottom: 0; }
    .q-item p { margin: 0 0 4px; }
    .q-opts { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 9.2pt; color: #363944; }
    .q-keys { margin-top: 8px; padding-top: 7px; border-top: 1px solid #dfd8c7; font-size: 9pt; color: #15733b; }
    .lesson-src { font-size: 8.8pt; color: #5c606e; }

    .closing-card {
      margin-top: 24px; border-radius: 18px; padding: 22px 24px; background: #14161b; color: #f7f4ec;
      text-align: center; break-inside: avoid;
    }
    .closing-card h3 { margin: 0 0 6px; font-family: 'Unbounded', sans-serif; color: #ffe14d; font-size: 14pt; }
    .closing-card p { margin: 0; font-size: 10pt; opacity: .88; }

    .page-break { page-break-after: always; break-after: page; height: 1px; }

    @media print {
      body { background: #fff; }
      .toolbar { display: none !important; }
      .sheet { margin: 0; max-width: none; padding: 0; }
      .cover { background: #faf8f2; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="tb-brand">
      <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#121212"/><circle cx="16" cy="16" r="11.5" fill="none" stroke="#f5f2ea" stroke-width="3"/><circle cx="16" cy="16" r="6.5" fill="#ffe14d"/></svg>
      <span>ҰБТ SQUAD · PDF ОҚУЛЫҚ КОНСПЕКТІСІ</span>
    </div>
    <div class="tb-actions">
      <button type="button" class="tb-btn tb-btn--print" onclick="window.print()">📥 PDF сақтау / Басып шығару</button>
      <button type="button" class="tb-btn tb-btn--close" onclick="window.close()">Жабу</button>
    </div>
  </div>

  <main class="sheet">
    <section class="cover">
      <div class="brand-lockup">
        <div class="brand-left">
          <svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#121212"/><circle cx="16" cy="16" r="11.5" fill="none" stroke="#f5f2ea" stroke-width="3"/><circle cx="16" cy="16" r="6.5" fill="#ffe14d"/></svg>
          <div>
            <div class="brand-title">ҰБТ SQUAD</div>
            <div class="brand-sub">Академиялық оқулық конспектісі</div>
          </div>
        </div>
        <span class="grade-tag">${esc(gradeBadge)}</span>
      </div>
      <div class="cover-subject">${esc(subjectName)}</div>
      <h1>${esc(coverTitle)}</h1>
      <p class="cover-sub">${esc(coverSubtitle)}</p>
      <div class="cover-books"><b>Ресми мектеп оқулықтары:</b> ${esc(textbookCitations.join('; '))}</div>
    </section>

    ${
      tocItems.length > 1
        ? `<nav class="toc"><h2 class="toc-title">МАЗМҰНЫ</h2><ol>${tocItems
            .map(
              (item) =>
                `<li><a href="${item.href}"><span><b>${esc(item.code)}</b>${esc(item.title)}</span><small>${item.facts} факт</small></a></li>`,
            )
            .join('')}</ol></nav>`
        : ''
    }

    ${bodyLessons}

    <div class="closing-card">
      <h3>Дым уайымдама!</h3>
      <p>Нағыз ҰБТ-да осы оқулық конспектісі мен факт-кестесіндегі білімің саған сенімді жоғары балл алып береді · ҰБТ SQUAD</p>
    </div>
  </main>
  <div class="watermark">ҰБТ SQUAD · REVISED SCHOOLBOOK EDITION</div>
</body>
</html>`;
}

function openPrintableHtml(html: string) {
  const win = window.open('', '_blank', 'width=980,height=820');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    return;
  }
  // Popup blocked fallback: invisible iframe print trigger.
  const frame = document.createElement('iframe');
  frame.style.position = 'fixed';
  frame.style.right = '0';
  frame.style.bottom = '0';
  frame.style.width = '0';
  frame.style.height = '0';
  frame.style.border = '0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
      setTimeout(() => frame.remove(), 2500);
    }, 350);
  }
}

export function exportLessonPdf(payload: PrintableLessonPayload) {
  const html = buildStudyBookHtml(
    payload.title,
    payload.subjectName,
    payload.gradeLabel || 'ҰБТ 2026',
    payload.title,
    `${payload.chapterTitle}${payload.paragraphLabel ? ` · ${payload.paragraphLabel}` : ''}`,
    payload.sources,
    [payload],
  );
  openPrintableHtml(html);
}

export function exportChapterPdf(
  subjectName: string,
  chapter: TextbookChapter,
  questionsByTopic?: Map<string, SubjectQuestion[]>,
) {
  const payloads: PrintableLessonPayload[] = chapter.lessons.map((l: TextbookLesson) => ({
    subjectName,
    gradeLabel: `${l.grade}-сынып${l.stream ? ` · ${l.stream}` : ''}`,
    chapterTitle: `${chapter.code} · ${chapter.title}`,
    paragraphLabel: l.paragraph,
    title: l.title,
    keyTakeaways: l.keyTakeaways,
    sections: l.sections,
    factBank: l.factBank,
    examTips: l.examTips,
    sources: l.sources,
    questions: questionsByTopic?.get(l.officialTopicId) ?? [],
  }));
  const allSources = Array.from(new Set([chapter.textbook, ...chapter.lessons.flatMap((l) => l.sources)]));
  const html = buildStudyBookHtml(
    `${chapter.title} (${chapter.grade}-сынып)`,
    subjectName,
    `${chapter.grade}-сынып${chapter.stream ? ` · ${chapter.stream}` : ''}`,
    `${chapter.code}. ${chapter.title}`,
    `${chapter.lessons.length} параграф · Толық конспект және ҰБТ факт-кестесі`,
    allSources,
    payloads,
  );
  openPrintableHtml(html);
}
