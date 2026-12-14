import ubtLogoUrl from '../../assets/brand/logo-mark.webp';
import iqLabLogoUrl from '../../assets/brand/iqlab-history.jpg';
import type { CourseLang, CourseSubject, LocalizedParagraph } from './types';

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function absUrl(url: string): string {
  try {
    return new URL(url, window.location.href).href;
  } catch {
    return url;
  }
}

export function buildParagraphHtml(
  para: LocalizedParagraph,
  subject: CourseSubject,
  lang: CourseLang,
  writtenHw?: string,
  notes?: string,
): string {
  const isRu = lang === 'ru';
  const accent =
    subject === 'physics'
      ? '#1d4ed8'
      : subject === 'history'
        ? '#b45309'
        : subject === 'biology'
          ? '#15803d'
          : '#0f766e';
  const subjTitle =
    subject === 'physics'
      ? 'Физика'
      : subject === 'history'
        ? isRu
          ? 'История Казахстана'
          : 'Қазақстан тарихы'
        : subject === 'biology'
          ? 'Биология'
          : 'География';

  const sourceText = para.sourceLabel || para.sourceBook || '';
  const blocks = para.theoryBlocks?.length
    ? para.theoryBlocks
    : (para.sections || []).map((s) => s.text.replace(/\*\*/g, ''));
  const keyTerms =
    para.keyTerms ||
    (para.sections || []).flatMap((s) => (s.terms || []).map(([term, def]) => ({ term, def })));
  const facts = para.facts?.length
    ? para.facts
    : (para.factBank || []).map(([prompt, answer], i) => ({
        no: String(i + 1).padStart(2, '0'),
        prompt,
        answer: answer.replace(/\*\*/g, ''),
        sourceRef: sourceText,
      }));
  const hw = para.homework || { checklist: [], textbookTasks: [], untPrompt: '' };

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>UBT SQUAD × IQ LAB — ${subjTitle} ${para.grade} кл. §${esc(para.paragraphNum)}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: 'Segoe UI', Inter, Arial, sans-serif; color: #0f172a; margin: 0; background: #f8fafc; line-height: 1.6; }
  .sheet { max-width: 900px; margin: 0 auto; background: #fff; padding: 28px 32px; }
  .cover { background: linear-gradient(135deg, #0b1120 0%, ${accent} 100%); color: #fff; border-radius: 16px; padding: 22px 26px; margin-bottom: 18px; }
  .brand { display: flex; align-items: center; gap: 9px; font-weight: 800; font-size: 13px; margin-bottom: 10px; }
  .brand img { width: 30px; height: 30px; border-radius: 7px; object-fit: cover; border: 1.5px solid rgba(255,255,255,0.4); }
  h1 { margin: 0 0 6px; font-size: 22px; line-height: 1.25; }
  h2 { font-size: 16px; color: ${accent}; border-bottom: 2px solid #e2e8f0; padding-bottom: 5px; margin-top: 22px; }
  .meta { font-size: 12.5px; color: #e2e8f0; }
  .card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; margin-top: 8px; }
  th, td { border: 1px solid #dbe3f0; padding: 7px 9px; text-align: left; vertical-align: top; }
  th { background: #f1f5f9; }
  .hw { background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 12px; padding: 14px 16px; }
  .bar { position: sticky; top: 0; background: #0f172a; color: #fff; padding: 10px 20px; display: flex; justify-content: space-between; align-items: center; }
  .bar button { background: ${accent}; color: #fff; border: none; padding: 7px 14px; border-radius: 8px; font-weight: 800; cursor: pointer; }
  @media print { .bar { display: none; } body { background: #fff; } .sheet { padding: 0; } }
</style>
</head>
<body>
  <div class="bar">
    <span><strong>UBT SQUAD × IQ LAB</strong> — ${subjTitle} ${para.grade} кл. · §${esc(para.paragraphNum)}</span>
    <button onclick="window.print()">🖨 ${isRu ? 'Сохранить в PDF / Печать' : 'PDF сақтау / Басып шығару'}</button>
  </div>
  <div class="sheet">
    <div class="cover">
      <div class="brand">
        <img src="${absUrl(ubtLogoUrl)}" alt="UBT SQUAD" /> <span>UBT SQUAD</span> ×
        <img src="${absUrl(iqLabLogoUrl)}" alt="IQ LAB" /> <span>IQ LAB · @iqlab4u</span>
      </div>
      <h1>${subjTitle} ${para.grade} ${isRu ? 'класс' : 'сынып'} · §${esc(para.paragraphNum)}. ${esc(para.title)}</h1>
      <div class="meta">📘 ${esc(sourceText)}</div>
    </div>

    <h2>1. ${isRu ? 'Полный конспект параграфа (по учебнику)' : 'Параграфтың толық теориясы (оқулық бойынша)'}</h2>
    <div class="card">
      ${blocks.map((b) => `<p>${esc(b)}</p>`).join('')}
    </div>

    ${
      keyTerms.length > 0
        ? `<h2>2. ${isRu ? 'Ключевые термины и определения' : 'Негізгі терминдер мен анықтамалар'}</h2>
        <table><thead><tr><th>${isRu ? 'Термин' : 'Термин'}</th><th>${isRu ? 'Определение из учебника' : 'Оқулықтағы анықтама'}</th></tr></thead>
        <tbody>${keyTerms.map((k) => `<tr><td><strong>${esc(k.term)}</strong></td><td>${esc(k.def)}</td></tr>`).join('')}</tbody></table>`
        : ''
    }

    <h2>3. ${isRu ? 'База фактов ҰБТ по параграфу' : 'Параграф бойынша ҰБТ факт-базасы'}</h2>
    <table>
      <thead><tr><th>№</th><th>${isRu ? 'Вопрос' : 'Сұрақ'}</th><th>${isRu ? 'Факт из учебника' : 'Оқулықтағы дерек'}</th></tr></thead>
      <tbody>${facts.map((f) => `<tr><td><strong>${f.no}</strong></td><td>${esc(f.prompt)}</td><td>${esc(f.answer)}</td></tr>`).join('')}</tbody>
    </table>

    <h2>4. ${isRu ? 'Домашнее задание (Үй тапсырмасы)' : 'Үй тапсырмасы (Домашнее задание)'}</h2>
    <div class="hw">
      <p><strong>${isRu ? 'План выполнения:' : 'Орындау жоспары:'}</strong></p>
      <ul>${hw.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      <p><strong>${isRu ? 'Вопросы и упражнения из учебника:' : 'Оқулықтағы сұрақтар мен жаттығулар:'}</strong></p>
      <ol>${hw.textbookTasks.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>
      <p><strong>${isRu ? 'Задание ҰБТ:' : 'ҰБТ тапсырмасы:'}</strong> ${esc(hw.untPrompt)}</p>
      ${writtenHw && writtenHw.trim() ? `<p><strong>${isRu ? 'Ответ ученика:' : 'Оқушы жауабы:'}</strong><br/><span style="white-space:pre-wrap;">${esc(writtenHw)}</span></p>` : ''}
    </div>

    ${notes && notes.trim() ? `<h2>5. ${isRu ? 'Личные заметки' : 'Жеке жазбалар'}</h2><div class="card" style="white-space:pre-wrap;">${esc(notes)}</div>` : ''}
  </div>
</body>
</html>`;
}

export function openPrintableParagraphKit(
  para: LocalizedParagraph,
  subject: CourseSubject,
  lang: CourseLang,
  writtenHw?: string,
  notes?: string,
): void {
  const html = buildParagraphHtml(para, subject, lang, writtenHw, notes);
  const win = window.open('', '_blank', 'noopener,noreferrer');
  if (!win) {
    downloadParagraphOfflineHtml(para, subject, lang, writtenHw, notes);
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}

export function downloadParagraphOfflineHtml(
  para: LocalizedParagraph,
  subject: CourseSubject,
  lang: CourseLang,
  writtenHw?: string,
  notes?: string,
): void {
  const html = buildParagraphHtml(para, subject, lang, writtenHw, notes);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `UBT-SQUAD_x_IQ-LAB_${subject}_g${para.grade}_p${para.paragraphNum}_${lang}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
// ai-studio-resync: 2026-12-14
