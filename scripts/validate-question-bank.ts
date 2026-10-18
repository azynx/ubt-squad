import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import * as bank from '../src/data/questionBank/index';
import { ALL_QUESTION_BANK_TOPICS } from '../src/data/questionBank/topicStructure';
import { normalizeQuestionText, type QuestionBankItem } from '../src/data/questionBank/types';
import type { QuestionRow } from '../src/data/questionBank/expansion/authoring';

export function arithmetic(expression: string): number {
  const tokens = expression.match(/\d+(?:\.\d+)?|ceil|floor|round|[()+*/%\-]/g) || [];
  if (tokens.join('') !== expression.replace(/\s/g, '')) throw new Error(`Invalid arithmetic: ${expression}`);
  let at = 0;
  function atom(): number {
    const token = tokens[at++];
    if (token === '-') return -atom();
    if (token === '(') { const value = sum(); if (tokens[at++] !== ')') throw new Error('Missing )'); return value; }
    if (['ceil', 'floor', 'round'].includes(token)) {
      if (tokens[at++] !== '(') throw new Error('Missing (');
      const value = sum(); if (tokens[at++] !== ')') throw new Error('Missing )');
      return Math[token as 'ceil' | 'floor' | 'round'](value);
    }
    if (token === undefined || !/^\d/.test(token)) throw new Error('Expected number');
    return Number(token);
  }
  function product(): number {
    let value = atom();
    while (['*', '/', '%'].includes(tokens[at])) {
      const op = tokens[at++], rhs = atom();
      value = op === '*' ? value * rhs : op === '/' ? value / rhs : value % rhs;
    }
    return value;
  }
  function sum(): number {
    let value = product();
    while (['+', '-'].includes(tokens[at])) {
      const op = tokens[at++], rhs = product(); value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }
  const value = sum();
  if (at !== tokens.length || !Number.isFinite(value)) throw new Error('Invalid result');
  return value;
}

export function validateItems(items: QuestionBankItem[], existing: QuestionBankItem[] = []): string[] {
  const errors: string[] = [];
  const ids = new Set(existing.map(q => q.id));
  const texts = new Set(existing.map(q => normalizeQuestionText(q.questionText.normalize('NFKC'))));
  const skills = new Set<string>();
  for (const q of items) {
    const prefix = q.id;
    for (const field of ['id', 'subjectId', 'sectionId', 'topicId', 'topicName', 'questionText', 'correctAnswer', 'explanation', 'difficulty', 'sourceType', 'status', 'createdAt'] as const) {
      if (typeof q[field] !== 'string' || !q[field].trim()) errors.push(`${prefix}: missing ${field}`);
    }
    if (!['published', 'needs_review'].includes(q.status)) errors.push(`${prefix}: invalid expansion status`);
    if (q.visibility !== 'public') errors.push(`${prefix}: missing explicit public visibility`);
    if (ids.has(q.id)) errors.push(`${prefix}: duplicate ID`); ids.add(q.id);
    const normalized = normalizeQuestionText(q.questionText.normalize('NFKC'));
    if (texts.has(normalized)) errors.push(`${prefix}: duplicate normalized text`); texts.add(normalized);
    if (q.options.length !== 4 || q.options.map(o => o.id).sort().join('') !== 'ABCD') errors.push(`${prefix}: option IDs`);
    // Preserve decimal separators and operators: 7.5 and 75 are different options.
    const optionKey = (text: string) => {
      const normalized = text.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ').replace(/(\d),(?=\d)/g, '$1.').replace(/−/g, '-');
      // Numeric equivalents with the same suffix are also duplicate choices.
      const numeric = normalized.match(/^(-?\d+(?:\.\d+)?(?:\/\d+)?)\s*([^\d]*)$/);
      try { return numeric ? `${arithmetic(numeric[1])}|${numeric[2].trim()}` : normalized; }
      catch { return normalized; }
    };
    if (new Set(q.options.map(o => optionKey(o.text))).size !== 4 || q.options.some(o => !o.text.trim())) errors.push(`${prefix}: duplicate/empty options`);
    if (!q.options.some(o => o.id === q.correctAnswer)) errors.push(`${prefix}: missing answer`);
    if (!q.explanation.trim() || !q.questionText.trim()) errors.push(`${prefix}: empty text`);
    const topic = ALL_QUESTION_BANK_TOPICS.find(t => t.id === q.topicId);
    if (!topic || topic.subjectId !== q.subjectId || topic.sectionId !== q.sectionId || topic.name !== q.topicName) errors.push(`${prefix}: topic mapping`);
    if (!['easy', 'medium', 'hard'].includes(q.difficulty)) errors.push(`${prefix}: difficulty`);
    if (q.sourceType !== 'ai_generated' || q.usageCount !== 0 || !Number.isFinite(Date.parse(q.createdAt))) errors.push(`${prefix}: provenance/defaults`);
    const skill = q.tags?.find(t => t.startsWith('skill:'));
    // Global skill keys catch accidental copying between overlapping topics.
    if (!skill || !/^skill:[a-z0-9-]+$/.test(skill) || skills.has(skill)) errors.push(`${prefix}: missing/repeated authoring skill`);
    if (skill) skills.add(skill);
  }
  return errors;
}

export async function auditExpansion(requireComplete = false) {
  const basePath = resolve('src/data/questionBank/expansion');
  const baseline: {
    main: string;
    topics: { id: string; subjectId: string; sectionId: string; before: number }[];
    questions: { id: string; sha256: string }[];
  } = JSON.parse(readFileSync(resolve(basePath, 'baseline.json'), 'utf8'));
  const existing = [...bank.ALL_STARTER_MATH_QUESTIONS, ...bank.ALL_STARTER_HISTORY_QUESTIONS,
    ...bank.MIGRATED_LEGACY_MATH_QUESTIONS, ...bank.MIGRATED_LEGACY_HISTORY_QUESTIONS]
    .filter(q => !q.id.startsWith('qb_expand_'));
  const errors: string[] = [];
  for (const saved of baseline.questions) {
    const question = existing.find(q => q.id === saved.id);
    if (!question || createHash('sha256').update(JSON.stringify(question)).digest('hex') !== saved.sha256) errors.push(`${saved.id}: original changed/missing`);
  }
  const added: QuestionBankItem[] = [];
  const topics: { topicId: string; topicName: string; subjectId: string; sectionId: string; origin: string; before: number; added: number; after: number; publishedAdded: number; needsReview: number; easy: number; medium: number; hard: number; checkedCalculations: number; sources: string[] }[] = [];
  const reviewQueue: { id: string; topicId: string; questionText: string; reason: string; sources: string[] }[] = [];
  if (existing.length !== baseline.questions.length) errors.push('Original bank count changed');
  for (const subject of ['math', 'history']) {
    const directory = resolve(basePath, subject);
    if (!existsSync(directory)) continue;
    for (const file of readdirSync(directory).filter(f => f.endsWith('.ts')).sort()) {
      const module = await import(pathToFileURL(resolve(directory, file)).href);
      const questions: QuestionBankItem[] = module.questions;
      const rows: QuestionRow[] = module.rows;
      if (questions.length !== 25) errors.push(`${file}: expected 25 additions, got ${questions.length}`);
      if (rows.length !== questions.length) errors.push(`${file}: authoring rows mismatch`);
      if (subject === 'history' && !module.sources?.length) errors.push(`${file}: missing historical bibliography`);
      let checked = 0;
      rows.forEach((row, i) => {
        if (!row[6]) return;
        checked++;
        try {
          const result = arithmetic(row[6]);
          const number = row[2].replace(/−/g, '-').replace(',', '.').match(/^-?\d+(?:\.\d+)?(?:\/\d+)?/);
          if (!number || Math.abs(arithmetic(number[0]) - result) > 1e-8) errors.push(`${questions[i].id}: calculation ${result} disagrees with ${row[2]}`);
        } catch (error) { errors.push(`${questions[i].id}: invalid calculation: ${String(error)}`); }
      });
      const topic = ALL_QUESTION_BANK_TOPICS.find(t => t.id === questions[0]?.topicId)!;
      const original = baseline.topics.find(t => t.id === topic.id);
      const before = original?.before || 0;
      if (topic.targetCount !== before + 25) errors.push(`${topic.id}: targetCount must reflect baseline + 25`);
      questions.forEach((q, i) => {
        if (q.id !== `qb_expand_${topic.subjectId}_${topic.id}_${String(i + 1).padStart(2, '0')}`) errors.push(`${q.id}: nondeterministic ID`);
        if (q.status === 'needs_review') reviewQueue.push({ id: q.id, topicId: q.topicId, questionText: q.questionText,
          reason: 'Historical item awaiting subject review of factual precision, source alignment, wording and distractors. Bibliography is topic-level, not an item-level verification claim.', sources: module.sources || [] });
      });
      topics.push({ topicId: topic.id, topicName: topic.name, subjectId: topic.subjectId, sectionId: topic.sectionId,
        origin: original ? 'existing' : 'new', before, added: questions.length, after: before + questions.length,
        publishedAdded: questions.filter(q => q.status === 'published').length, needsReview: questions.filter(q => q.status === 'needs_review').length,
        easy: questions.filter(q => q.difficulty === 'easy').length,
        medium: questions.filter(q => q.difficulty === 'medium').length,
        hard: questions.filter(q => q.difficulty === 'hard').length, checkedCalculations: checked, sources: module.sources || [] });
      added.push(...questions);
    }
  }
  errors.push(...validateItems(added, existing));
  const runtimeAdded = bank.ALL_COMBINED_STARTER_QUESTIONS.filter(q => q.id.startsWith('qb_expand_'));
  if (runtimeAdded.length !== added.length || added.some(q => !runtimeAdded.some(r => r.id === q.id))) errors.push('Expansion exports are missing questions');
  const math = added.filter(q => q.subjectId === 'math_literacy');
  const distribution = { easy: math.filter(q => q.difficulty === 'easy').length,
    medium: math.filter(q => q.difficulty === 'medium').length, hard: math.filter(q => q.difficulty === 'hard').length };
  if (requireComplete && (distribution.easy !== math.length * .3 || distribution.medium !== math.length * .5 || distribution.hard !== math.length * .2)) errors.push('Math difficulty distribution is not 30/50/20');
  if (requireComplete) for (const topic of ALL_QUESTION_BANK_TOPICS) {
    if (added.filter(q => q.topicId === topic.id).length !== 25) errors.push(`${topic.id}: missing 25-question expansion`);
  }
  return { main: baseline.main, baselineCount: baseline.questions.length, added: added.length,
    runtimeCount: bank.ALL_COMBINED_STARTER_QUESTIONS.length, mathDistribution: distribution,
    needsReview: added.filter(q => q.status === 'needs_review').length, topics, reviewQueue, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const report = await auditExpansion(process.argv.includes('--complete'));
  console.log(JSON.stringify(report, null, 2));
  if (report.errors.length) process.exitCode = 1;
}
