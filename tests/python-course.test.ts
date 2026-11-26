import test from 'node:test';
import assert from 'node:assert/strict';
import { runLessonTests, runPython } from '../src/features/python/pyEngine';
import { PLAYGROUND_TEMPLATES, PYTHON_LESSONS, PYTHON_WORLDS } from '../src/features/python/data/curriculum';
import { defaultPythonProgress, getDevRank, recordLessonCompletion } from '../src/features/python/progress';

test('Python engine supports core syntax, data structures, functions, classes, and f-strings', () => {
  const res = runPython(`
name = "Ali"
scores = [110, 125, 140]
top = [s * 2 for s in scores if s >= 120]
print(f"Hi {name}: {top[-1]} ({17 // 5}, {2 ** 3})")

def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

class Bot:
    def __init__(self, xp=10):
        self.xp = xp
    def add(self, d):
        self.xp += d
        return self.xp

b = Bot()
print(fact(5), b.add(25))
`);

  assert.equal(res.ok, true, res.error?.raw);
  assert.deepEqual(res.stdout, ['Hi Ali: 280 (3, 8)', '120 35']);
  assert.ok(res.trace.length > 0);
});

test('Python engine halts infinite loops safely with InfiniteLoopError', () => {
  const res = runPython(`
i = 0
while True:
    i += 1
`);
  assert.equal(res.ok, false);
  assert.equal(res.error?.type, 'InfiniteLoopError');
});

test('Python engine maps SyntaxError, IndentationError, and ZeroDivisionError into bilingual diagnostics', () => {
  const errDiv = runPython('x = 10 / 0');
  assert.equal(errDiv.ok, false);
  assert.equal(errDiv.error?.type, 'ZeroDivisionError');
  assert.ok(errDiv.error?.ru.includes('Деление на ноль'));
  assert.ok(errDiv.error?.kk.includes('Нөлге бөлуге болмайды'));

  const errIndent = runPython('if True:\nprint("oops")');
  assert.equal(errIndent.ok, false);
  assert.equal(errIndent.error?.type, 'IndentationError');
});

test('Python engine supports Canvas, GameEngine, and AI ML/NLP APIs', () => {
  const res = runPython(`
canvas.clear("#070b14")
canvas.rect(10, 20, 30, 40, "#22d3ee")
canvas.star(200, 150, 20, "#fbbf24")
game.setup(mode="catcher", title="Test Game", speed=6, win_score=7)
m = ai.train_linear([1, 2, 3], [50, 70, 90])
pred = ai.predict(m, 4)
mood = ai.sentiment("Супер крутой курс!")
print(round(pred), mood["label"])
`);
  assert.equal(res.ok, true, res.error?.raw);
  assert.equal(res.canvasOps.length, 3);
  assert.equal(res.gameConfig?.mode, 'catcher');
  assert.equal(res.gameConfig?.winScore, 7);
  assert.equal(res.aiVisuals.length, 2);
  assert.deepEqual(res.stdout, ["[GameEngine] 'Test Game' (catcher) · speed=6 · win_score=7", '110 positive']);
});

test('Curriculum has 7 worlds, 15 lessons, and strictly Lessons 1 & 2 free (3..15 gated behind Pro)', () => {
  assert.equal(PYTHON_WORLDS.length, 7);
  assert.equal(PYTHON_LESSONS.length, 15);

  for (const lesson of PYTHON_LESSONS) {
    if (lesson.number <= 2) {
      assert.equal(lesson.free, true, `Lesson ${lesson.number} must be free`);
    } else {
      assert.equal(lesson.free, false, `Lesson ${lesson.number} must require Pro`);
    }
  }
});

test('Every curriculum lesson solution passes 100% of its automated test cases', () => {
  for (const lesson of PYTHON_LESSONS) {
    const results = runLessonTests(lesson.challenge.solutionCode, lesson.challenge.tests);
    assert.ok(results.length > 0, `Lesson ${lesson.id} must have tests`);
    for (const r of results) {
      assert.equal(
        r.passed,
        true,
        `Lesson ${lesson.id} test "${r.id}" failed: expected=${r.expected}, actual=${r.actual}`,
      );
    }
  }
});

test('Every playground template runs cleanly without errors', () => {
  for (const tpl of PLAYGROUND_TEMPLATES) {
    const res = runPython(tpl.code, { inputs: tpl.defaultInputs, seed: 42 });
    assert.equal(res.ok, true, `Template ${tpl.id} failed: ${res.error?.raw}`);
  }
});

test('Gamification progress awards XP, streak, ranks, and badges', () => {
  let state = defaultPythonProgress();
  assert.equal(getDevRank(state.xp).current.id, 'intern');

  const r1 = recordLessonCompletion(state, PYTHON_LESSONS[0], { firstTry: true });
  state = r1.next;
  assert.equal(r1.earnedXp, 75); // 60 XP + 15 first-try bonus
  assert.ok(state.badges.includes('hello_world'));
  assert.ok(state.badges.includes('first_try'));

  const r2 = recordLessonCompletion(state, PYTHON_LESSONS[1], { firstTry: false });
  state = r2.next;
  assert.ok(state.badges.includes('logic_gate'));
  assert.equal(getDevRank(160).current.id, 'junior');
});
