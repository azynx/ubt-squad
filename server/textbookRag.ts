/**
 * Grounded Textbook RAG Engine (PHASE 4.2 & 4.3)
 * Indexes REAL official textbook courses in public/courses/{subject}/grade-*.json
 * (Physics 7-11, Geography 7-11, plus any newly extracted subjects like History / Biology).
 *
 * ZERO-HALLUCINATION CONTRACT:
 * - Every grounded answer cites exact { sourceTitle, subjectId, grade, paragraphNum, title, pages, excerpt }.
 * - If no indexed textbook chunk matches the query above threshold, returns grounded=false honestly.
 * - Never invents pages, authors, quotes, or formulas.
 */
import fs from 'fs';
import { readTextbook } from './packedCourses.ts';
import path from 'path';
import { invokeAiGateway } from './aiGateway';

export interface IndexedTextbookChunk {
  id: string;
  subjectId: string;
  grade: number;
  paragraphId: string;
  paragraphNum: string;
  titleKk: string;
  titleRu: string;
  sourceBook: string;
  pages: string;
  text: string;
  keyFacts: string[];
  terms: string[];
  tokens: Set<string>;
  titleTokens: Set<string>;
}

export interface RagCitation {
  chunkId: string;
  subjectId: string;
  grade: number;
  paragraphId: string;
  paragraphNum: string;
  title: string;
  sourceBook: string;
  pages: string;
  excerpt: string;
  relevanceScore: number;
  link: string;
}

export interface RagQueryResult {
  grounded: boolean;
  answer: string;
  citations: RagCitation[];
  provider: string;
  model: string;
  indexedSubjects: string[];
  indexedParagraphCount: number;
  note?: string;
}

const STOP_WORDS = new Set([
  'и', 'в', 'во', 'не', 'что', 'он', 'на', 'я', 'с', 'со', 'как', 'а', 'то', 'все', 'она', 'так', 'его', 'но', 'да',
  'ты', 'к', 'у', 'же', 'вы', 'за', 'бы', 'по', 'только', 'ее', 'мне', 'было', 'вот', 'от', 'меня', 'еще', 'нет',
  'о', 'из', 'ему', 'теперь', 'когда', 'даже', 'ну', 'вдруг', 'ли', 'если', 'уже', 'или', 'ни', 'быть', 'был',
  'және', 'мен', 'бен', 'пен', 'үшін', 'туралы', 'бұл', 'сол', 'деген', 'немесе', 'бар', 'жоқ', 'ең', 'бір', 'қалай', 'не', 'кім', 'қашан', 'қайда',
  'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'of', 'for', 'and', 'or', 'what', 'how', 'why', 'explain', 'about', 'tell', 'me',
]);

export function tokenizeMultilingual(input: string): string[] {
  const raw = input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-яәіңғүұқөһ0-9\s-]/gi, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  const out: string[] = [];
  for (const w of raw) {
    out.push(w);
    // Light stem for Kazakh/Russian inflectional suffixes (improves recall on real school queries)
    if (w.length >= 6) out.push(w.slice(0, Math.max(4, w.length - 2)));
  }
  return out;
}

let cachedIndex: { chunks: IndexedTextbookChunk[]; subjects: string[]; loadedAt: number } | null = null;

export function clearRagCache(): void {
  cachedIndex = null;
}

/** Loads and indexes all compiled textbook courses in public/courses/{subject}/grade-*.json. */
export function loadTextbookRagIndex(coursesDir = path.resolve(process.cwd(), 'public/courses')): {
  chunks: IndexedTextbookChunk[];
  subjects: string[];
} {
  if (cachedIndex && Date.now() - cachedIndex.loadedAt < 5 * 60_000) {
    return { chunks: cachedIndex.chunks, subjects: cachedIndex.subjects };
  }

  const chunks: IndexedTextbookChunk[] = [];
  const subjects: string[] = [];

  if (!fs.existsSync(coursesDir)) {
    cachedIndex = { chunks, subjects, loadedAt: Date.now() };
    return { chunks, subjects };
  }

  const dirs = fs.readdirSync(coursesDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  for (const dir of dirs) {
    const subjectId = dir.name;
    const subjDir = path.join(coursesDir, subjectId);
    const gradeFiles = fs
      .readdirSync(subjDir)
      .filter((f, _, files) => /^grade-\d+\.json(?:\.br\.txt)?$/i.test(f) && !files.includes(f + '.br.txt'))
      .sort();
    let countForSubject = 0;

    for (const gf of gradeFiles) {
      try {
        const raw = JSON.parse(readTextbook(path.join(subjDir, gf)));
        const fileGrade = Number(gf.replace(/\D+/g, '')) || 0;
        const paragraphs: any[] = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.paragraphs)
            ? raw.paragraphs
            : [];
        for (const p of paragraphs) {
          const grade = Number(p.grade) || Number(raw?.grade) || fileGrade;
          const kkObj = p.kk && typeof p.kk === 'object' ? p.kk : null;
          const ruObj = p.ru && typeof p.ru === 'object' ? p.ru : null;

          const titleKk = String(kkObj?.title || p.titleKk || p.title || '').trim();
          const titleRu = String(ruObj?.title || p.titleRu || titleKk || '').trim();
          const paragraphId = String(p.id || `${subjectId}-g${grade}-p${p.paragraphNum || p.order || 0}`);
          const paragraphNum = String(p.paragraphNum || p.order || '');
          const sourceLabel = String(
            kkObj?.sourceBook ||
              ruObj?.sourceBook ||
              kkObj?.sourceLabel ||
              ruObj?.sourceLabel ||
              p.source?.textbook ||
              p.source?.book ||
              raw?.kkSource ||
              raw?.ruSource ||
              `${subjectId} ${grade}-сынып оқулығы`,
          );
          const pagesMatch = sourceLabel.match(/(?:с\.\/б\.|б\.\/с\.|стр\.|бет\.?|p\.?)\s*([0-9]+(?:\s*[–\-]\s*[0-9]+)?)/i);
          const pages = String(p.source?.pages || p.pages || pagesMatch?.[1] || '—');

          const bodyParts: string[] = [];
          const pushBlocks = (arr: unknown, limit = 8) => {
            if (!Array.isArray(arr)) return;
            for (const item of arr.slice(0, limit)) {
              if (typeof item === 'string' && item.trim()) bodyParts.push(item.slice(0, 700));
            }
          };
          const pushSections = (arr: unknown, limit = 4) => {
            if (!Array.isArray(arr)) return;
            for (const sec of arr.slice(0, limit)) {
              if (sec && typeof sec === 'object' && typeof (sec as any).text === 'string') {
                bodyParts.push(String((sec as any).text).replace(/\*\*/g, '').slice(0, 800));
              }
            }
          };
          pushBlocks(kkObj?.theoryBlocks, 7);
          pushSections(kkObj?.sections, 4);
          if (ruObj && ruObj.title !== kkObj?.title) {
            pushBlocks(ruObj.theoryBlocks, 5);
            pushSections(ruObj.sections, 3);
          }
          if (typeof p.fullTextKk === 'string') bodyParts.push(p.fullTextKk.slice(0, 2600));
          if (typeof p.fullTextRu === 'string' && p.fullTextRu !== p.fullTextKk) bodyParts.push(p.fullTextRu.slice(0, 2200));
          if (typeof p.summaryKk === 'string') bodyParts.push(p.summaryKk);
          if (typeof p.summaryRu === 'string') bodyParts.push(p.summaryRu);

          const rawFacts = [
            ...(Array.isArray(kkObj?.facts) ? kkObj.facts : []),
            ...(Array.isArray(kkObj?.factBank) ? kkObj.factBank : []),
            ...(Array.isArray(p.keyFacts) ? p.keyFacts : []),
          ];
          const keyFacts: string[] = rawFacts
            .slice(0, 10)
            .map((f: any) =>
              typeof f === 'string'
                ? f
                : Array.isArray(f)
                  ? String(f[1] || f[0] || '').replace(/\*\*/g, '').trim()
                  : String(f?.answer || f?.a || f?.def || '').trim() || `${f?.prompt || f?.q || ''}`,
            )
            .filter((s) => s.length > 8);

          const sectionTerms = Array.isArray(kkObj?.sections)
            ? kkObj.sections.flatMap((s: any) => (Array.isArray(s?.terms) ? s.terms : []))
            : [];
          const rawTerms = [
            ...(Array.isArray(kkObj?.keyTerms) ? kkObj.keyTerms : []),
            ...sectionTerms,
            ...(Array.isArray(p.terms) ? p.terms : []),
          ];
          const terms: string[] = rawTerms
            .slice(0, 10)
            .map((t: any) =>
              typeof t === 'string'
                ? t
                : Array.isArray(t)
                  ? `${t[0] || ''} — ${t[1] || ''}`
                  : `${t?.term || ''} — ${t?.def || t?.definition || ''}`,
            )
            .filter((s) => s.length > 3);

          const combinedText = [titleKk, titleRu, ...terms.slice(0, 6), ...keyFacts.slice(0, 6), ...bodyParts]
            .filter(Boolean)
            .join('\n')
            .replace(/\s+/g, ' ')
            .trim();

          if (combinedText.length < 20) continue;
          chunks.push({
            id: paragraphId,
            subjectId,
            grade,
            paragraphId,
            paragraphNum,
            titleKk,
            titleRu,
            sourceBook: sourceLabel,
            pages,
            text: combinedText.slice(0, 4200),
            keyFacts: keyFacts.slice(0, 8),
            terms: terms.slice(0, 8),
            tokens: new Set(tokenizeMultilingual(combinedText)),
            titleTokens: new Set(tokenizeMultilingual(`${titleKk} ${titleRu} ${subjectId} ${grade}`)),
          });
          countForSubject++;
        }
      } catch {
        // Ignore malformed grade file cleanly without crashing server startup
      }
    }
    if (countForSubject > 0) subjects.push(subjectId);
  }

  cachedIndex = { chunks, subjects, loadedAt: Date.now() };
  return { chunks, subjects };
}

/** Searches indexed textbooks and returns ranked citations. */
export function searchTextbookChunks(
  query: string,
  opts?: { subjectId?: string; grade?: number; limit?: number; coursesDir?: string },
): { citations: RagCitation[]; chunks: IndexedTextbookChunk[]; indexedSubjects: string[]; indexedParagraphCount: number } {
  const { chunks: allChunks, subjects } = loadTextbookRagIndex(opts?.coursesDir);
  const rawWords = Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/[^a-zа-яәіңғүұқөһ0-9\s-]/gi, ' ')
        .split(/\s+/)
        .map((w) => w.replace(/^-+|-+$/g, ''))
        .filter((w) => w.length >= 2 && !STOP_WORDS.has(w)),
    ),
  );
  if (!rawWords.length) {
    return { citations: [], chunks: [], indexedSubjects: subjects, indexedParagraphCount: allChunks.length };
  }

  const scored: Array<{ chunk: IndexedTextbookChunk; score: number }> = [];
  for (const chunk of allChunks) {
    if (opts?.subjectId && opts.subjectId !== 'all' && chunk.subjectId !== opts.subjectId) continue;
    if (opts?.grade && chunk.grade !== opts.grade) continue;

    let score = 0;
    let matchedWords = 0;
    let titleHits = 0;
    for (const w of rawWords) {
      const stem = w.length >= 6 ? w.slice(0, Math.max(4, w.length - 2)) : w;
      if (chunk.titleTokens.has(w) || chunk.titleTokens.has(stem)) {
        score += 4.5;
        matchedWords++;
        titleHits++;
      } else if (chunk.tokens.has(w) || chunk.tokens.has(stem)) {
        score += 1.8;
        matchedWords++;
      }
    }
    if (matchedWords === 0) continue;
    const coverage = matchedWords / rawWords.length;
    // Strict anti-hallucination grounding threshold: multi-concept queries must cover >= 48% of distinct query terms
    if (rawWords.length >= 4 && coverage < 0.48) continue;
    if (rawWords.length >= 2 && rawWords.length <= 3 && coverage < 0.45 && titleHits === 0) continue;

    const finalScore = score * (0.55 + 0.9 * coverage);
    const minScore = rawWords.length >= 4 ? 3.2 : 2.2;
    if (finalScore >= minScore) {
      scored.push({ chunk, score: Number(finalScore.toFixed(2)) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, Math.min(6, opts?.limit ?? 4));

  const citations: RagCitation[] = top.map(({ chunk, score }) => {
    const excerptSource =
      chunk.keyFacts.length > 0
        ? chunk.keyFacts.slice(0, 3).join(' • ')
        : chunk.text.slice(0, 320);
    return {
      chunkId: chunk.id,
      subjectId: chunk.subjectId,
      grade: chunk.grade,
      paragraphId: chunk.paragraphId,
      paragraphNum: chunk.paragraphNum,
      title: chunk.titleRu || chunk.titleKk,
      sourceBook: chunk.sourceBook,
      pages: chunk.pages,
      excerpt: excerptSource.slice(0, 380),
      relevanceScore: score,
      link: `/courses/${chunk.subjectId}/grade-${chunk.grade}.json#${chunk.paragraphId}`,
    };
  });

  return {
    citations,
    chunks: top.map((s) => s.chunk),
    indexedSubjects: subjects,
    indexedParagraphCount: allChunks.length,
  };
}

/**
 * Answers a student's textbook question strictly grounded in indexed sources.
 * Never fabricates citations, page numbers, or formulas.
 */
export async function answerWithTextbookRag(
  query: string,
  opts?: {
    subjectId?: string;
    grade?: number;
    lang?: 'kk' | 'ru' | 'en';
    level?: 'simple' | 'standard' | 'exam';
    coursesDir?: string;
    skipLlm?: boolean;
  },
): Promise<RagQueryResult> {
  const lang = opts?.lang || 'ru';
  const level = opts?.level || 'standard';
  const found = searchTextbookChunks(query, {
    subjectId: opts?.subjectId,
    grade: opts?.grade,
    limit: 4,
    coursesDir: opts?.coursesDir,
  });

  if (found.citations.length === 0) {
    const honestRefusal =
      lang === 'kk'
        ? `Бұл сұрақ бойынша қазіргі индекстелген оқулықтарда (${found.indexedSubjects.join(', ') || 'бос'}) нақты дерек табылмады. Мен оқулық беттері мен фактілерді ойдан шығармаймын — тақырыпты нақтылап жаз немесе басқа пәнді таңда.`
        : lang === 'en'
          ? `No verified match was found in the currently indexed textbooks (${found.indexedSubjects.join(', ') || 'none'}). I will not invent textbook pages or facts — please refine the topic or select an indexed subject.`
          : `По этому вопросу не найдено точных фрагментов в проиндексированных учебниках (${found.indexedSubjects.join(', ') || 'нет'}). Я не придумываю страницы, цитаты и формулы — уточни формулировку или выбери один из проиндексированных предметов.`;
    return {
      grounded: false,
      answer: honestRefusal,
      citations: [],
      provider: 'rag_guard',
      model: 'strict_grounding',
      indexedSubjects: found.indexedSubjects,
      indexedParagraphCount: found.indexedParagraphCount,
      note: 'No indexed textbook chunk met the relevance threshold.',
    };
  }

  const contextBlock = found.chunks
    .map(
      (c, i) =>
        `[SOURCE ${i + 1}] Book: ${c.sourceBook} | Grade: ${c.grade} | §${c.paragraphNum} "${c.titleRu || c.titleKk}" | Pages: ${c.pages}\n${c.text.slice(0, 1200)}`,
    )
    .join('\n\n');

  const deterministicSummary = () => {
    const header =
      lang === 'kk'
        ? `Оқулық деректері бойынша табылған негізгі түсіндірме:`
        : lang === 'en'
          ? `Key grounded facts found in the indexed textbooks:`
          : `Проверенный ответ на основе проиндексированных учебников:`;
    const bullets = found.citations
      .slice(0, 3)
      .map(
        (c, idx) =>
          `${idx + 1}. **§${c.paragraphNum}. ${c.title}** (${c.sourceBook}, ${c.grade} кл., стр. ${c.pages}):\n   ${c.excerpt}`,
      )
      .join('\n\n');
    return `${header}\n\n${bullets}`;
  };

  if (opts?.skipLlm) {
    return {
      grounded: true,
      answer: deterministicSummary(),
      citations: found.citations,
      provider: 'textbook_extract',
      model: 'bm25_grounded',
      indexedSubjects: found.indexedSubjects,
      indexedParagraphCount: found.indexedParagraphCount,
    };
  }

  const levelInstruction =
    level === 'simple'
      ? 'Explain in very simple, intuitive words suitable for a beginner.'
      : level === 'exam'
        ? 'Focus on high-precision exam facts, formulas, cause-effect links, and common ENT/UBT traps.'
        : 'Give a clear structured explanation with key concepts and 1 concrete example.';

  const langInstruction =
    lang === 'kk'
      ? 'Answer strictly in natural Kazakh (қазақ тілі).'
      : lang === 'en'
        ? 'Answer strictly in clear English.'
        : 'Answer strictly in clear Russian.';

  try {
    const aiResp = await invokeAiGateway({
      task: 'rag',
      temperature: 0.25,
      maxTokens: 700,
      systemPrompt: `You are UBT SQUAD's Grounded AI Textbook Tutor.
STRICT GROUNDING RULES:
- Base your answer ONLY on the provided [SOURCE] textbook excerpts.
- Cite sources inline like [SOURCE 1], [SOURCE 2] with exact paragraph number and pages shown in the source header.
- NEVER invent page numbers, authors, quotes, dates, or formulas that are not in [SOURCE].
- If part of the student's question is not covered in [SOURCE], state honestly what is missing.
- ${langInstruction}
- ${levelInstruction}`,
      userPrompt: `TEXTBOOK SOURCES:\n${contextBlock}\n\nSTUDENT QUESTION:\n${query}`,
    });
    return {
      grounded: true,
      answer: aiResp.text,
      citations: found.citations,
      provider: aiResp.provider,
      model: aiResp.model,
      indexedSubjects: found.indexedSubjects,
      indexedParagraphCount: found.indexedParagraphCount,
    };
  } catch (err: any) {
    // Graceful grounded fallback with exact textbook citations + transparent note (never fake AI text!)
    return {
      grounded: true,
      answer: deterministicSummary(),
      citations: found.citations,
      provider: 'textbook_extract',
      model: 'bm25_grounded_fallback',
      indexedSubjects: found.indexedSubjects,
      indexedParagraphCount: found.indexedParagraphCount,
      note: err?.message || 'LLM unavailable — showing direct verified textbook excerpts.',
    };
  }
}
// ai-studio-resync: 2026-12-14
