import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createContext, runInContext } from 'node:vm';
import { ALL_COMBINED_STARTER_QUESTIONS } from '../src/data/questionBank';
import { QuestionBankItem } from '../src/data/questionBank/types';
import {
  isMathQuestionValidated,
  findDuplicateInList
} from '../src/services/questionBankService';

async function setupQuestionBankService() {
  const store = new Map<string, any>();
  const compiled = await build({
    entryPoints: ['src/services/questionBankService.ts'],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    plugins: [
      {
        name: 'test-firestore-transport',
        setup(b) {
          b.onResolve({ filter: /firebase\/firestore$/ }, () => ({
            path: 'sdk',
            namespace: 'qb-test'
          }));
          b.onResolve({ filter: /lib\/firebase$/ }, () => ({
            path: 'db',
            namespace: 'qb-test'
          }));
          b.onLoad({ filter: /.*/, namespace: 'qb-test' }, (args) => ({
            contents:
              args.path === 'db'
                ? `export const auth = { currentUser: { uid: 'admin_test', email: 'admin@ubtsquad.kz' } }; export const db = {};`
                : `
export const doc = (_db, coll, id) => ({ coll, id, path: coll + '/' + id });
export const collection = (_db, name) => ({ name });
export const setDoc = async (ref, data, opts) => {
  const existing = globalThis.firestoreStore.get(ref.path) || {};
  const merged = opts?.merge ? { ...existing, ...data } : data;
  globalThis.firestoreStore.set(ref.path, merged);
};
export const getDoc = async (ref) => {
  const data = globalThis.firestoreStore.get(ref.path);
  return { exists: () => !!data, data: () => data, id: ref.id };
};
export const getDocs = async (ref) => {
  const docs = [];
  for (const [path, data] of globalThis.firestoreStore.entries()) {
    if (path.startsWith(ref.name + '/')) {
      const id = path.slice(ref.name.length + 1);
      docs.push({ id, data: () => data });
    }
  }
  return { forEach: (cb) => docs.forEach(cb), docs };
};
export const getDocsFromServer = getDocs;
export const deleteDoc = async (ref) => {
  globalThis.firestoreStore.delete(ref.path);
};
export const query = (ref, ...filters) => ref;
export const where = (...args) => args;
export const writeBatch = (_db) => {
  const operations = [];
  return {
    set: (ref, data, opts) => { operations.push({ ref, data, opts }); },
    commit: async () => {
      for (const op of operations) {
        await setDoc(op.ref, op.data, op.opts);
      }
    }
  };
};
`
          }));
        }
      }
    ]
  });

  const sandbox: any = createContext({
    module: { exports: {} },
    console,
    firestoreStore: store
  });
  runInContext(compiled.outputFiles[0].text, sandbox);
  return {
    store,
    service: sandbox.module.exports
  };
}

test('approveQuestionInBank safely approves unsynced starter question with all fields preserved', async () => {
  const { store, service } = await setupQuestionBankService();

  // Pick an unsynced starter question from needs_review (e.g. expansion question)
  const starter = ALL_COMBINED_STARTER_QUESTIONS.find(
    (q) => q.status === 'needs_review' && q.id.startsWith('qb_expand_history')
  ) || ALL_COMBINED_STARTER_QUESTIONS[0];

  assert.ok(starter, 'Starter question should exist');

  // Load questions into memory cache
  await service.loadQuestionBank();

  const success = await service.approveQuestionInBank(starter.id, 'admin@ubtsquad.kz');
  assert.equal(success, true, 'Approval should succeed');

  // Verify memory cache question has published status and preserved all fields
  const all: QuestionBankItem[] = await service.loadQuestionBank();
  const approved = all.find((q) => q.id === starter.id);
  assert.ok(approved, 'Approved question must be present in bank');
  assert.equal(approved.status, 'published');
  assert.equal(approved.visibility, 'public');
  assert.equal(approved.verifiedBy, 'admin@ubtsquad.kz');
  assert.ok(approved.updatedAt);

  // Crucial: verify all original question content was preserved
  assert.equal(approved.questionText, starter.questionText);
  assert.deepEqual(JSON.parse(JSON.stringify(approved.options)), JSON.parse(JSON.stringify(starter.options)));
  assert.equal(approved.correctAnswer, starter.correctAnswer);
  assert.equal(approved.explanation, starter.explanation);
  assert.equal(approved.subjectId, starter.subjectId);
  assert.equal(approved.topicId, starter.topicId);
  assert.equal(approved.topicName, starter.topicName);
  assert.equal(approved.difficulty, starter.difficulty);

  // Verify document in Firestore contains COMPLETE question
  const savedDoc = store.get('questionBank/' + starter.id);
  assert.ok(savedDoc, 'Document must be persisted in Firestore');
  assert.equal(savedDoc.status, 'published');
  assert.equal(savedDoc.questionText, starter.questionText);
  assert.deepEqual(JSON.parse(JSON.stringify(savedDoc.options)), JSON.parse(JSON.stringify(starter.options)));
  assert.equal(savedDoc.correctAnswer, starter.correctAnswer);
});

test('bulkApproveQuestions handles 1 selected, 25 selected, and mixed synced/unsynced batches', async () => {
  const { store, service } = await setupQuestionBankService();
  await service.loadQuestionBank();

  // Test 1: Single item
  const single = ALL_COMBINED_STARTER_QUESTIONS[1];
  const res1 = await service.bulkApproveQuestions([single.id], 'moderator@ubtsquad.kz');
  assert.equal(res1.success, true);
  assert.equal(res1.count, 1);
  assert.ok(store.get('questionBank/' + single.id));

  // Test 2: 25 items batch
  const twentyFive = ALL_COMBINED_STARTER_QUESTIONS.slice(0, 25).map((q) => q.id);
  const res2 = await service.bulkApproveQuestions(twentyFive, 'moderator@ubtsquad.kz');
  assert.equal(res2.success, true);
  assert.equal(res2.count, 25);

  const all: QuestionBankItem[] = await service.loadQuestionBank();
  for (const id of twentyFive) {
    const item = all.find((q) => q.id === id);
    assert.ok(item);
    assert.equal(item.status, 'published');
    assert.equal(item.verifiedBy, 'moderator@ubtsquad.kz');
    // Verify Firestore document exists and has all fields
    const docInStore = store.get('questionBank/' + id);
    assert.ok(docInStore, 'Firestore doc must be created for ' + id);
    assert.equal(docInStore.status, 'published');
    assert.ok(docInStore.questionText);
    assert.ok(docInStore.options);
  }

  // Test 3: Empty / duplicate input handling
  const res3 = await service.bulkApproveQuestions([]);
  assert.equal(res3.count, 0);

  const res4 = await service.bulkApproveQuestions([single.id, single.id, single.id]);
  assert.equal(res4.count, 1);
});

test('visual review helpers correctly detect math validation and duplicate candidates', () => {
  const mathValid: QuestionBankItem = {
    id: 'test_math_1',
    subjectId: 'math_literacy',
    sectionId: 'sec1',
    topicId: 'top1',
    topicName: 'Topic 1',
    questionText: '2 + 2 өрнегінің мәні нешеге тең?',
    options: [
      { id: 'A', text: '4' },
      { id: 'B', text: '5' },
      { id: 'C', text: '6' },
      { id: 'D', text: '7' }
    ],
    correctAnswer: 'A',
    explanation: '2 қосу 2 тең 4 болады.',
    difficulty: 'easy',
    sourceType: 'manual',
    status: 'needs_review',
    createdAt: new Date().toISOString(),
    usageCount: 0
  };

  const mathInvalid: QuestionBankItem = {
    ...mathValid,
    options: [{ id: 'A', text: '' }] as any,
    explanation: ''
  };

  const historyItem: QuestionBankItem = {
    ...mathValid,
    subjectId: 'history'
  };

  assert.equal(isMathQuestionValidated(mathValid), true);
  assert.equal(isMathQuestionValidated(mathInvalid), false);
  assert.equal(isMathQuestionValidated(historyItem), false);

  // Duplicate detection
  const duplicateCandidate: QuestionBankItem = {
    ...mathValid,
    id: 'test_math_2',
    questionText: '2 + 2 өрнегінің мәні нешеге тең?'
  };

  const dup = findDuplicateInList(duplicateCandidate, [mathValid]);
  assert.ok(dup);
  assert.equal(dup.id, 'test_math_1');
});
