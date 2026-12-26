import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LESSONS_DIR = path.join(__dirname, 'lessons');
const MANIFEST_PATH = path.join(__dirname, 'manifest.json');

const TOTAL_LESSONS = 30;
const ALLOWED_TYPES = new Set(['demo', 'choice', 'order', 'roleplay', 'recap']);
const CYRILLIC_RE = /[А-Яа-яЁёӘәІіҢңҒғҮүҰұҚқӨөҺһ]/;
const KK_SPECIFIC_RE = /[ӘәІіҢңҒғҮүҰұҚқӨөҺһ]/;
const RU_LEAK_IN_KK_RE = /\b(привет|пока|пожалуйста|спасибо|выбери|послушай|скажи|напиши|собери|проверь|ответ|вопрос|комната|встреча|буква|буквы|цифра|цифры|запомни|завтра|слово|слова|сначала|вымышленное|вымышленный|персонаж|говорит|спрашивает|карточка|карточке|звонок|переход|оценка|произношению|ставь|поставь|замени|оставь|рядом|перед|позади|после|только|нужно|нельзя|можно|верно|правильно)\b/i;
const PLACEHOLDER_RE = /\b(TODO|TBD|FIXME|XXX|lorem ipsum|placeholder)\b/i;
const FORBIDDEN_METHOD_TERMS_RE = /\b(IELTS\s*Band|Present\s*Simple|Past\s*Simple|Present\s*Continuous|Band\s*[0-9])\b/i;
const PERSONAL_DATA_ASK_RE = /(настоящ\S*\s+им|реальн\S*\s+(им|возраст|телефон|адрес|номер)|сво[йёея]\s+(телефон|адрес|паспорт|иин|фамили)|шынайы\s+(аты|есімі|жасы|нөмірі|мекенжайы)|өз\s+(телефон|мекенжай|ЖСН))/i;
const FAKE_MEDIA_CLAIM_RE = /(аудио\s*(уже\s*)?(создан|записан|готов)|звук\s*(уже\s*)?(создан|записан|готов)|иллюстраци\S*\s*(уже\s*)?(создан|нарисован|готов)|дыбыс\s*(дайын|жазылған)|сурет\s*(дайын|салынған))/i;
const FALSE_PRAISE_RE = /(идеальн\S*\s+произношени|отличн\S*\s+произношени|ты\s+всё\s+сказал\S*\s+правильно|всё\s+произнесено\s+верно|барлығы\s+дұрыс\s+айтылды|айтылымың\s+мінсіз|керемет\s+айтылым)/i;

// Known character names used to detect cloned tasks with only names/numbers swapped.
const CHARACTER_NAMES = [
  'Sam', 'Dana', 'Tim', 'Maya', 'Leo', 'Zara', 'Ali', 'Aisha', 'Arman', 'Dias',
  'Miras', 'Nurlan', 'Amina', 'Madina', 'Kira', 'Max', 'Ben', 'Nina', 'Omar', 'Lina',
  'Erik', 'Sofia', 'Eva', 'Dan', 'Mia', 'Tom', 'Anna', 'Zhan', 'Asel', 'Ruslan', 'Ayan',
  'Nur', 'Sana', 'Bek', 'Kamil', 'Dina', 'Alim', 'Yera', 'Tomi', 'Mika', 'Rina', 'Noah',
  'Sara', 'Emma', 'Liam', 'Hana', 'Kai', 'Yuki', 'Mark', 'Kate', 'Nick', 'Paul', 'Jane',
  'Talgat', 'Saule', 'Marat', 'Gulnara', 'Ernar', 'Aigerim', 'Damir', 'Kamila', 'Rauan',
];

const EQUIVALENT_GROUPS = [
  new Set(['hi', 'hello']),
  new Set(['bye', 'goodbye']),
  new Set(['thanks', 'thank you']),
  new Set(['im', 'i am']),
  new Set(['whats', 'what is']),
  new Set(['its', 'it is']),
  new Set(['hes', 'he is']),
  new Set(['shes', 'she is']),
  new Set(['theyre', 'they are']),
  new Set(['dont', 'do not']),
  new Set(['cant', 'cannot', 'can not']),
  new Set(['isnt', 'is not']),
];

const args = process.argv.slice(2);
let upTo = TOTAL_LESSONS;
let partialMode = false;

for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--up-to') {
    partialMode = true;
    const raw = Number(args[i + 1]);
    if (!Number.isInteger(raw) || raw < 1 || raw > TOTAL_LESSONS) {
      console.error(`Invalid --up-to value: ${args[i + 1]}. Expected integer 1..${TOTAL_LESSONS}.`);
      process.exit(1);
    }
    upTo = raw;
    i += 1;
  } else {
    console.error(`Unknown argument: ${args[i]}`);
    process.exit(1);
  }
}

const errors = [];
const warnings = [];

const err = (scope, msg) => errors.push(`[${scope}] ${msg}`);
const warn = (scope, msg) => warnings.push(`[${scope}] ${msg}`);

function pad2(n) {
  return String(n).padStart(2, '0');
}

function lessonIdFor(n) {
  return `a0-${pad2(n)}`;
}

function parseLessonNum(id) {
  const m = /^a0-(\d{2})$/.exec(String(id || ''));
  return m ? Number(m[1]) : null;
}

function normEnglishBasic(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:"'()—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normContractKey(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/'/g, '')
    .replace(/[.,!?;:"()—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isEquivalentPair(a, b) {
  const ka = normContractKey(a);
  const kb = normContractKey(b);
  if (ka === kb) return true;
  for (const group of EQUIVALENT_GROUPS) {
    if (group.has(ka) && group.has(kb)) return true;
  }
  // Also handle e.g. "I'm Dana" vs "I am Dana", "Hi! I'm Sam" vs "Hello! I am Sam"
  const expand = (s) =>
    s
      .replace(/\bhello\b/g, 'hi')
      .replace(/\bgoodbye\b/g, 'bye')
      .replace(/\bthank you\b/g, 'thanks')
      .replace(/\bim\b/g, 'i am')
      .replace(/\bwhats\b/g, 'what is')
      .replace(/\bits\b/g, 'it is')
      .replace(/\bhes\b/g, 'he is')
      .replace(/\bshes\b/g, 'she is')
      .replace(/\btheyre\b/g, 'they are')
      .replace(/\bdont\b/g, 'do not')
      .replace(/\bcant\b/g, 'can not')
      .replace(/\bisnt\b/g, 'is not')
      .replace(/\s+/g, ' ')
      .trim();
  return expand(ka) === expand(kb);
}

function normCloneSignature(text) {
  let out = normEnglishBasic(text);
  const namePattern = new RegExp(`\\b(${CHARACTER_NAMES.map((n) => n.toLowerCase()).join('|')})\\b`, 'g');
  out = out.replace(namePattern, '<NAME>');
  out = out.replace(/\b\d+(?::\d+)?\b/g, '<NUM>');
  return out;
}

function checkBi(obj, scope, { allowEqual = false } = {}) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    err(scope, 'Expected bilingual object { "ru", "kk" }.');
    return false;
  }
  const { ru, kk } = obj;
  let ok = true;
  if (typeof ru !== 'string' || ru.trim().length === 0) {
    err(scope, 'Missing or empty "ru" string.');
    ok = false;
  }
  if (typeof kk !== 'string' || kk.trim().length === 0) {
    err(scope, 'Missing or empty "kk" string.');
    ok = false;
  }
  if (!ok) return false;

  const ruT = ru.trim();
  const kkT = kk.trim();

  if (!allowEqual && ruT === kkT) {
    err(scope, `"ru" and "kk" must differ (got identical: "${ruT.slice(0, 60)}").`);
    ok = false;
  }
  if (!CYRILLIC_RE.test(ruT)) {
    err(scope, `"ru" must contain Cyrillic text: "${ruT.slice(0, 60)}".`);
    ok = false;
  }
  if (!CYRILLIC_RE.test(kkT)) {
    err(scope, `"kk" must contain Cyrillic text: "${kkT.slice(0, 60)}".`);
    ok = false;
  }
  for (const [lang, val] of [['ru', ruT], ['kk', kkT]]) {
    if (KK_SPECIFIC_RE.test(ruT)) {
      err(`${scope}.ru`, `Contains Kazakh-specific letter in Russian text: "${ruT.slice(0, 80)}".`);
      ok = false;
    }
    if (RU_LEAK_IN_KK_RE.test(kkT)) {
      err(`${scope}.kk`, `Contains Russian instruction/common word in Kazakh text: "${kkT.slice(0, 80)}".`);
      ok = false;
    }
    if (PLACEHOLDER_RE.test(val)) {
      err(`${scope}.${lang}`, `Contains placeholder text: "${val.slice(0, 60)}".`);
      ok = false;
    }
    if (FORBIDDEN_METHOD_TERMS_RE.test(val)) {
      err(`${scope}.${lang}`, `Contains forbidden grammar/IELTS term: "${val.slice(0, 80)}".`);
      ok = false;
    }
    if (PERSONAL_DATA_ASK_RE.test(val)) {
      err(`${scope}.${lang}`, `May request real personal data: "${val.slice(0, 80)}".`);
      ok = false;
    }
    if (FAKE_MEDIA_CLAIM_RE.test(val)) {
      err(`${scope}.${lang}`, `Falsely claims audio/illustration already exists: "${val.slice(0, 80)}".`);
      ok = false;
    }
  }
  return ok;
}

const globalLessonIds = new Set();
const globalStepIds = new Set();
const taskSignatureMap = new Map();
const loadedLessons = new Map();

const stats = {
  lessons: 0,
  steps: 0,
  demo: 0,
  choice: 0,
  order: 0,
  roleplay: 0,
  recap: 0,
  choiceOptions: 0,
  orderOptions: 0,
  checklistItems: 0,
};

// Verify no unexpected extra lesson files exist in lessons/
if (fs.existsSync(LESSONS_DIR)) {
  const files = fs.readdirSync(LESSONS_DIR).filter((f) => f.endsWith('.json'));
  const expectedNames = new Set(Array.from({ length: TOTAL_LESSONS }, (_, i) => `${lessonIdFor(i + 1)}.json`));
  for (const f of files) {
    if (!expectedNames.has(f)) {
      err(`lessons/${f}`, 'Unexpected JSON file in lessons/ (expected a0-01.json .. a0-30.json).');
    }
  }
} else {
  err('lessons/', 'Directory does not exist.');
}

// Strict mode requires all 30 files AND manifest.json.
for (let n = 1; n <= upTo; n += 1) {
  const id = lessonIdFor(n);
  const filePath = path.join(LESSONS_DIR, `${id}.json`);
  if (!fs.existsSync(filePath)) {
    err(`lessons/${id}.json`, `Missing required lesson file (${id}).`);
    continue;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    err(id, `Invalid JSON: ${e.message}`);
    continue;
  }

  stats.lessons += 1;
  loadedLessons.set(id, data);

  // Root required fields
  const requiredRoot = ['id', 'moduleId', 'title', 'level', 'objective', 'estimatedMinutes', 'reviewOf', 'newPhrases', 'steps', 'nextLessonId', 'tomorrow'];
  for (const key of requiredRoot) {
    if (!(key in data)) err(id, `Missing root field "${key}".`);
  }

  if (data.id !== id) {
    err(id, `Root id "${data.id}" does not match filename "${id}".`);
  }
  if (globalLessonIds.has(data.id)) {
    err(id, `Duplicate lesson id "${data.id}".`);
  }
  globalLessonIds.add(data.id);

  if (data.level !== 'A0') {
    err(id, `level must be "A0" (got "${data.level}").`);
  }

  const expectedModuleIndex = Math.floor((n - 1) / 5);
  const expectedModules = [
    'm1-first-contact',
    'm2-numbers-time',
    'm3-people-things',
    'm4-city-cafe',
    'm5-my-day',
    'm6-independent-talks',
  ];
  if (data.moduleId !== expectedModules[expectedModuleIndex]) {
    err(id, `Expected moduleId "${expectedModules[expectedModuleIndex]}", got "${data.moduleId}".`);
  }

  checkBi(data.title, `${id}.title`);
  checkBi(data.objective, `${id}.objective`);
  checkBi(data.tomorrow, `${id}.tomorrow`);

  if (!Number.isInteger(data.estimatedMinutes) || data.estimatedMinutes < 5 || data.estimatedMinutes > 10) {
    err(id, `estimatedMinutes must be integer 5..10 (got ${data.estimatedMinutes}).`);
  }

  const expectedNext = n === TOTAL_LESSONS ? 'f1' : lessonIdFor(n + 1);
  if (data.nextLessonId !== expectedNext) {
    err(id, `nextLessonId must be "${expectedNext}" (got "${data.nextLessonId}").`);
  }

  // reviewOf checks
  if (!Array.isArray(data.reviewOf)) {
    err(id, 'reviewOf must be an array.');
  } else {
    const seenReview = new Set();
    if (n === 1 && data.reviewOf.length !== 0) {
      err(id, 'a0-01 must have empty reviewOf [].');
    }
    if (n > 1 && data.reviewOf.length === 0) {
      err(id, `Lesson ${id} must reference at least one past lesson in reviewOf.`);
    }
    for (const ref of data.reviewOf) {
      const refNum = parseLessonNum(ref);
      if (refNum === null) {
        err(id, `Invalid lesson id "${ref}" in reviewOf.`);
      } else if (refNum >= n) {
        err(id, `reviewOf contains current or future lesson "${ref}" (must be < ${id}).`);
      }
      if (seenReview.has(ref)) {
        err(id, `Duplicate id "${ref}" in reviewOf.`);
      }
      seenReview.add(ref);
    }
    // Every 5th review mission should list all 4 preceding lessons of its module.
    if (n % 5 === 0) {
      for (let prev = n - 4; prev < n; prev += 1) {
        const pid = lessonIdFor(prev);
        if (!seenReview.has(pid)) {
          err(id, `Module mission ${id} must include "${pid}" in reviewOf.`);
        }
      }
    }
  }

  // newPhrases checks
  if (!Array.isArray(data.newPhrases)) {
    err(id, 'newPhrases must be an array.');
  } else {
    if (n % 5 === 0 && data.newPhrases.length !== 0) {
      err(id, `Every 5th mission (${id}) must introduce NO new vocabulary (newPhrases must be []).`);
    }
    if (n % 5 !== 0 && data.newPhrases.length === 0) {
      err(id, `Non-mission lesson ${id} must list newPhrases.`);
    }
    for (const phrase of data.newPhrases) {
      if (typeof phrase !== 'string' || !phrase.trim()) {
        err(id, 'newPhrases contains non-string or empty entry.');
      } else if (CYRILLIC_RE.test(phrase)) {
        err(id, `newPhrases must not contain Cyrillic text: "${phrase}".`);
      }
    }
  }

  // Steps checks
  if (!Array.isArray(data.steps)) {
    err(id, 'steps must be an array.');
    continue;
  }
  if (data.steps.length < 8 || data.steps.length > 12) {
    err(id, `steps length must be 8..12 (got ${data.steps.length}).`);
  }

  let choiceCount = 0;
  let orderCount = 0;
  let roleplayCount = 0;
  let recapCount = 0;
  const choicePositions = new Set();

  for (let sIdx = 0; sIdx < data.steps.length; sIdx += 1) {
    const step = data.steps[sIdx];
    const scope = `${id}.steps[${sIdx}]`;
    stats.steps += 1;

    if (!step || typeof step !== 'object') {
      err(scope, 'Step must be an object.');
      continue;
    }

    const baseFields = ['id', 'type', 'speaker', 'prompt', 'english', 'speechText', 'slowSpeechText', 'translation', 'visual', 'noAudioFallback', 'hint'];
    for (const key of baseFields) {
      if (!(key in step)) err(scope, `Missing base field "${key}".`);
    }

    if (typeof step.id !== 'string' || !step.id.startsWith(`${id}-s`)) {
      err(scope, `Step id "${step.id}" should start with "${id}-s".`);
    }
    if (globalStepIds.has(step.id)) {
      err(scope, `Duplicate step id "${step.id}".`);
    }
    globalStepIds.add(step.id);

    if (!ALLOWED_TYPES.has(step.type)) {
      err(scope, `Invalid step type "${step.type}".`);
      continue;
    }
    stats[step.type] += 1;

    if (typeof step.speaker !== 'string' || !step.speaker.trim()) {
      err(scope, 'Missing or empty speaker.');
    }
    checkBi(step.prompt, `${scope}.prompt`);
    checkBi(step.hint, `${scope}.hint`);
    checkBi(step.noAudioFallback, `${scope}.noAudioFallback`);

    if (step.translation !== null) {
      checkBi(step.translation, `${scope}.translation`);
    }

    if (!step.visual || typeof step.visual !== 'object') {
      err(scope, 'Missing visual object { scene, alt }.');
    } else {
      checkBi(step.visual.scene, `${scope}.visual.scene`);
      checkBi(step.visual.alt, `${scope}.visual.alt`);
    }

    if (typeof step.english !== 'string' || !step.english.trim()) {
      err(scope, 'Missing or empty english field.');
    } else {
      if (FORBIDDEN_METHOD_TERMS_RE.test(step.english)) {
        err(scope, `Forbidden term in english field: "${step.english}".`);
      }
      if (CYRILLIC_RE.test(step.english)) {
        err(scope, `english field must not contain Cyrillic text: "${step.english}".`);
      }
    }

    if (typeof step.speechText !== 'string' || !step.speechText.trim()) {
      err(scope, 'Missing or empty speechText.');
    } else if (CYRILLIC_RE.test(step.speechText)) {
      err(scope, `speechText must not contain Cyrillic text: "${step.speechText}".`);
    }
    if (typeof step.slowSpeechText !== 'string' || !step.slowSpeechText.trim()) {
      err(scope, 'Missing or empty slowSpeechText.');
    } else {
      if (CYRILLIC_RE.test(step.slowSpeechText)) {
        err(scope, `slowSpeechText must not contain Cyrillic text: "${step.slowSpeechText}".`);
      }
      if (step.type !== 'recap' && !step.slowSpeechText.includes('...') && step.slowSpeechText.trim().split(/\s+/).length >= 2) {
        warn(scope, 'slowSpeechText does not include "..." pauses between groups.');
      }
    }

    // Check demo speechParts
    if (step.type === 'demo') {
      if (!Array.isArray(step.speechParts) || step.speechParts.length === 0) {
        err(scope, 'demo step must include non-empty speechParts array.');
      } else {
        for (let p = 0; p < step.speechParts.length; p += 1) {
          const part = step.speechParts[p];
          if (!part || typeof part.english !== 'string' || !part.english.trim()) {
            err(`${scope}.speechParts[${p}]`, 'Missing english string.');
          } else if (CYRILLIC_RE.test(part.english)) {
            err(`${scope}.speechParts[${p}].english`, `Must not contain Cyrillic text: "${part.english}".`);
          }
          if (!part || typeof part.slow !== 'string' || !part.slow.trim()) {
            err(`${scope}.speechParts[${p}]`, 'Missing slow string.');
          } else if (CYRILLIC_RE.test(part.slow)) {
            err(`${scope}.speechParts[${p}].slow`, `Must not contain Cyrillic text: "${part.slow}".`);
          }
          checkBi(part?.gloss, `${scope}.speechParts[${p}].gloss`);
        }
      }
    }

    // Check choice
    if (step.type === 'choice') {
      choiceCount += 1;
      if (step.retryOnError !== true) {
        err(scope, 'choice step must set retryOnError: true.');
      }
      if (!Array.isArray(step.options) || step.options.length < 3) {
        err(scope, 'choice step must have at least 3 options.');
      } else {
        const optIds = new Set();
        const optTexts = new Set();
        let correctIdx = -1;
        for (let o = 0; o < step.options.length; o += 1) {
          const opt = step.options[o];
          stats.choiceOptions += 1;
          if (!opt || typeof opt.id !== 'string' || !opt.id.trim()) {
            err(`${scope}.options[${o}]`, 'Missing option id.');
            continue;
          }
          if (optIds.has(opt.id)) err(`${scope}.options[${o}]`, `Duplicate option id "${opt.id}".`);
          optIds.add(opt.id);

          if (typeof opt.text !== 'string' || !opt.text.trim()) {
            err(`${scope}.options[${o}]`, 'Missing option text.');
            continue;
          }
          if (CYRILLIC_RE.test(opt.text)) {
            err(`${scope}.options[${o}].text`, `English option text must not contain Cyrillic: "${opt.text}".`);
          }
          const tKey = normEnglishBasic(opt.text);
          if (optTexts.has(tKey)) err(`${scope}.options[${o}]`, `Duplicate option text "${opt.text}".`);
          optTexts.add(tKey);

          checkBi(opt.feedback, `${scope}.options[${o}].feedback`);
          if (opt.feedback && typeof opt.feedback.ru === 'string' && opt.feedback.ru.trim().length < 18) {
            warn(`${scope}.options[${o}].feedback`, 'Feedback seems very short; check depth.');
          }
          if (opt.id === step.correctId) correctIdx = o;
        }
        if (correctIdx === -1) {
          err(scope, `correctId "${step.correctId}" does not match any option id.`);
        } else {
          choicePositions.add(correctIdx);
          const correctText = step.options[correctIdx].text;
          for (let o = 0; o < step.options.length; o += 1) {
            if (o === correctIdx) continue;
            if (isEquivalentPair(correctText, step.options[o].text)) {
              err(scope, `Ambiguous distractor "${step.options[o].text}" is equivalent to correct answer "${correctText}".`);
            }
          }
        }

        // Duplicate / clone signature detection
        const sig = `choice::${normCloneSignature(step.english)}::${step.options.map((o) => normCloneSignature(o.text)).sort().join('|')}`;
        if (taskSignatureMap.has(sig)) {
          err(scope, `Duplicate or name-swapped cloned choice task matches ${taskSignatureMap.get(sig)}.`);
        } else {
          taskSignatureMap.set(sig, `${id}/${step.id}`);
        }
      }
    }

    // Check order
    if (step.type === 'order') {
      orderCount += 1;
      if (step.retryOnError !== true) {
        err(scope, 'order step must set retryOnError: true.');
      }
      checkBi(step.errorFeedback, `${scope}.errorFeedback`);
      checkBi(step.successFeedback, `${scope}.successFeedback`);
      if (!Array.isArray(step.options) || step.options.length < 3) {
        err(scope, 'order step must have at least 3 options.');
      } else if (!Array.isArray(step.correctOrder)) {
        err(scope, 'order step must have correctOrder array.');
      } else {
        const optIds = step.options.map((o) => o?.id);
        const optIdSet = new Set(optIds);
        const optTextSet = new Set();
        for (let o = 0; o < step.options.length; o += 1) {
          const opt = step.options[o];
          stats.orderOptions += 1;
          if (!opt || typeof opt.id !== 'string' || !opt.id.trim()) {
            err(`${scope}.options[${o}]`, 'Missing order option id.');
          }
          if (!opt || typeof opt.text !== 'string' || !opt.text.trim()) {
            err(`${scope}.options[${o}]`, 'Missing order option text.');
          } else {
            if (CYRILLIC_RE.test(opt.text)) {
              err(`${scope}.options[${o}].text`, `Order option text must not contain Cyrillic: "${opt.text}".`);
            }
            const tk = normEnglishBasic(opt.text);
            if (optTextSet.has(tk)) {
              err(`${scope}.options[${o}]`, `Duplicate order piece text "${opt.text}".`);
            }
            optTextSet.add(tk);
          }
        }
        if (optIdSet.size !== step.options.length) {
          err(scope, 'Duplicate ids in order options.');
        }
        if (step.correctOrder.length !== step.options.length) {
          err(scope, `correctOrder length (${step.correctOrder.length}) != options length (${step.options.length}).`);
        } else {
          const orderSet = new Set(step.correctOrder);
          if (orderSet.size !== optIdSet.size || [...optIdSet].some((x) => !orderSet.has(x))) {
            err(scope, 'correctOrder is not a valid permutation of options ids.');
          }
          const sameOrder = optIds.every((oid, idx) => oid === step.correctOrder[idx]);
          if (sameOrder) {
            err(scope, 'order options must be shuffled (currently identical to correctOrder).');
          }
        }
        const optMap = new Map(step.options.map((o) => [o.id, o.text]));
        const assembled = step.correctOrder.map((oid) => optMap.get(oid) || '').join(' ');
        const sig = `order::${normCloneSignature(assembled)}`;
        if (taskSignatureMap.has(sig)) {
          err(scope, `Duplicate or name-swapped cloned order task matches ${taskSignatureMap.get(sig)}.`);
        } else {
          taskSignatureMap.set(sig, `${id}/${step.id}`);
        }
      }
    }

    // Check roleplay
    if (step.type === 'roleplay') {
      roleplayCount += 1;
      if (!Array.isArray(step.inputModes) || !step.inputModes.includes('text')) {
        err(scope, 'roleplay step must support "text" in inputModes (no microphone required).');
      }
      checkBi(step.fictionalContext, `${scope}.fictionalContext`);
      checkBi(step.selfCheckNote, `${scope}.selfCheckNote`);
      if (typeof step.sample !== 'string' || !step.sample.trim()) {
        err(scope, 'roleplay step must include non-empty sample.');
      } else if (CYRILLIC_RE.test(step.sample)) {
        err(scope, `roleplay sample must not contain Cyrillic text: "${step.sample}".`);
      }
      if (!Array.isArray(step.acceptedVariants) || step.acceptedVariants.length < 3) {
        err(scope, 'roleplay step must list at least 3 acceptedVariants.');
      }
      if (typeof step.acceptablePattern !== 'string' || !step.acceptablePattern.trim()) {
        err(scope, 'roleplay step must include flexible acceptablePattern regex string.');
      } else {
        try {
          const re = new RegExp(step.acceptablePattern, 'i');
          if (typeof step.sample === 'string' && !re.test(step.sample.trim())) {
            err(scope, `acceptablePattern does not match its own sample: "${step.sample}".`);
          }
          if (Array.isArray(step.acceptedVariants)) {
            for (const v of step.acceptedVariants) {
              if (!re.test(String(v).trim())) {
                err(scope, `acceptablePattern does not match acceptedVariant: "${v}".`);
              }
            }
          }
        } catch (e) {
          err(scope, `Invalid acceptablePattern regex: ${e.message}`);
        }
      }
      if (!Array.isArray(step.checklist) || step.checklist.length < 2) {
        err(scope, 'roleplay step must have checklist with at least 2 items.');
      } else {
        const chkIds = new Set();
        for (let c = 0; c < step.checklist.length; c += 1) {
          const item = step.checklist[c];
          stats.checklistItems += 1;
          if (!item || typeof item.id !== 'string' || !item.id.trim()) {
            err(`${scope}.checklist[${c}]`, 'Missing checklist item id.');
          } else if (chkIds.has(item.id)) {
            err(`${scope}.checklist[${c}]`, `Duplicate checklist item id "${item.id}".`);
          } else {
            chkIds.add(item.id);
          }
          checkBi(item?.label, `${scope}.checklist[${c}].label`);
        }
      }
      const sig = `roleplay::${normCloneSignature(step.sample)}`;
      if (taskSignatureMap.has(sig)) {
        err(scope, `Duplicate or name-swapped cloned roleplay task matches ${taskSignatureMap.get(sig)}.`);
      } else {
        taskSignatureMap.set(sig, `${id}/${step.id}`);
      }
    }

    // Check recap
    if (step.type === 'recap') {
      recapCount += 1;
      if (sIdx !== data.steps.length - 1) {
        err(scope, 'recap step must be the last step of the lesson.');
      }
      if (step.speaker !== 'Ali') {
        err(scope, `recap speaker must be "Ali" (got "${step.speaker}").`);
      }
      for (const field of ['prompt', 'hint']) {
        const ru = step[field]?.ru || '';
        const kk = step[field]?.kk || '';
        if (FALSE_PRAISE_RE.test(ru) || FALSE_PRAISE_RE.test(kk)) {
          err(`${scope}.${field}`, 'recap must not praise correctness/pronunciation when self-check is used.');
        }
      }
    }
  }

  if (choiceCount < 2) err(id, `Must have at least 2 choice steps (got ${choiceCount}).`);
  if (orderCount + roleplayCount < 2) err(id, `Must have at least 2 active order/roleplay steps (got ${orderCount + roleplayCount}).`);
  if (roleplayCount < 1) err(id, 'Must have at least 1 independent roleplay step.');
  if (recapCount !== 1) err(id, `Must have exactly 1 recap step (got ${recapCount}).`);
  if (choiceCount >= 2 && choicePositions.size < 2) {
    err(id, `Vary correctId positions inside choice steps (all correct options sit at index ${[...choicePositions][0]}).`);
  }
}

// Strict mode validates manifest.json completely
if (!partialMode) {
  if (!fs.existsSync(MANIFEST_PATH)) {
    err('manifest.json', 'Missing manifest.json.');
  } else {
    let manifest;
    try {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    } catch (e) {
      err('manifest.json', `Invalid JSON: ${e.message}`);
    }
    if (manifest) {
      if (manifest.courseId !== 'squad-english-a0') err('manifest.json', 'courseId must be "squad-english-a0".');
      if (manifest.level !== 'A0 / Pre-A1') err('manifest.json', 'level must be "A0 / Pre-A1".');
      if (manifest.handoffLessonId !== 'f1') err('manifest.json', 'handoffLessonId must be "f1".');
      checkBi(manifest.title, 'manifest.title');
      checkBi(manifest.description, 'manifest.description');
      if (!Array.isArray(manifest.modules) || manifest.modules.length !== 6) {
        err('manifest.json', 'modules must contain exactly 6 modules.');
      } else {
        const seenLessonIds = [];
        for (const mod of manifest.modules) {
          checkBi(mod.title, `manifest.modules.${mod.id}.title`);
          checkBi(mod.description, `manifest.modules.${mod.id}.description`);
          if (!Array.isArray(mod.lessonIds) || mod.lessonIds.length !== 5) {
            err(`manifest.modules.${mod.id}`, 'Each module must list exactly 5 lessonIds.');
          } else {
            seenLessonIds.push(...mod.lessonIds);
          }
        }
        const expectedAll = Array.from({ length: TOTAL_LESSONS }, (_, i) => lessonIdFor(i + 1));
        if (JSON.stringify(seenLessonIds) !== JSON.stringify(expectedAll)) {
          err('manifest.json', 'Module lessonIds must cover a0-01 .. a0-30 in exact order.');
        }
      }
      if (!Array.isArray(manifest.lessons) || manifest.lessons.length !== TOTAL_LESSONS) {
        err('manifest.json', `manifest.lessons must list all ${TOTAL_LESSONS} lessons.`);
      } else {
        for (let i = 0; i < manifest.lessons.length; i += 1) {
          const entry = manifest.lessons[i];
          const expectedId = lessonIdFor(i + 1);
          const expectedNext = i + 1 === TOTAL_LESSONS ? 'f1' : lessonIdFor(i + 2);
          if (entry.id !== expectedId) err(`manifest.lessons[${i}]`, `Expected id "${expectedId}", got "${entry.id}".`);
          if (entry.file !== `lessons/${expectedId}.json`) err(`manifest.lessons[${i}]`, `Expected file "lessons/${expectedId}.json", got "${entry.file}".`);
          if (entry.nextLessonId !== expectedNext) err(`manifest.lessons[${i}]`, `Expected nextLessonId "${expectedNext}", got "${entry.nextLessonId}".`);
          checkBi(entry.title, `manifest.lessons[${i}].title`);
          checkBi(entry.objective, `manifest.lessons[${i}].objective`);
          const loaded = loadedLessons.get(expectedId);
          if (loaded) {
            if (entry.moduleId !== loaded.moduleId) err(`manifest.lessons[${i}]`, 'moduleId mismatch with lesson JSON.');
            if (entry.estimatedMinutes !== loaded.estimatedMinutes) err(`manifest.lessons[${i}]`, 'estimatedMinutes mismatch with lesson JSON.');
            if (JSON.stringify(entry.objective) !== JSON.stringify(loaded.objective)) err(`manifest.lessons[${i}]`, 'objective mismatch with lesson JSON.');
            if (JSON.stringify(entry.title) !== JSON.stringify(loaded.title)) err(`manifest.lessons[${i}]`, 'title mismatch with lesson JSON.');
          }
        }
      }
      if (!Array.isArray(manifest.sequence) || manifest.sequence.length !== TOTAL_LESSONS + 1) {
        err('manifest.json', 'sequence must have 31 items (a0-01 .. a0-30, f1).');
      } else {
        const expectedSeq = [...Array.from({ length: TOTAL_LESSONS }, (_, i) => lessonIdFor(i + 1)), 'f1'];
        if (JSON.stringify(manifest.sequence) !== JSON.stringify(expectedSeq)) {
          err('manifest.json', 'sequence must be exact [a0-01, ..., a0-30, f1].');
        }
      }
    }
  }
}

console.log(`=== SQUAD ENGLISH A0 Validator (${partialMode ? `partial --up-to ${upTo}` : 'STRICT FINAL 30/30'}) ===`);
console.log(
  `Checked: ${stats.lessons} lessons | ${stats.steps} steps | ` +
    `demo=${stats.demo}, choice=${stats.choice} (${stats.choiceOptions} opts), ` +
    `order=${stats.order} (${stats.orderOptions} cards), ` +
    `roleplay=${stats.roleplay} (${stats.checklistItems} checklist items), recap=${stats.recap}`,
);
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  WARN  ${w}`);
}
if (errors.length > 0) {
  console.error(`\nErrors (${errors.length}):`);
  for (const e of errors) console.error(`  FAIL  ${e}`);
  process.exit(1);
}
console.log('\nPASS: 0 errors.');
