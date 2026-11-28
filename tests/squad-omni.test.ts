import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OMNI_DESTINATIONS,
  buildInstantNavReply,
  detectNavigationIntent,
} from '../src/features/omni/omniActions';
import { OMNI_SHOWCASES } from '../src/features/omni/showcases';
import {
  createThread,
  deleteThread,
  deriveThreadTitle,
  filterAndGroupThreads,
  renameThread,
  togglePinThread,
  upsertThreadMessage,
} from '../src/features/omni/omniHistory';
import { splitStreamAndMeta } from '../src/features/omni/omniStreamParser';

test('Phone Autopilot detects Russian & Kazakh screen navigation intents across key tabs', () => {
  const cases: Array<[string, string]> = [
    ['Открой мне пробный ЕНТ прямо сейчас', 'mock_unt'],
    ['Қайда пайтон курсы?', 'python_course'],
    ['Ашшы қателер банкін', 'mistakes'],
    ['Включи школу 2D и парк', 'school'],
    ['Покажи где подписка про через каспи', 'subscription'],
    ['Открой идиомы', 'idioms'],
    ['Где находится фейнман?', 'feynman'],
  ];

  for (const [phrase, expectedTab] of cases) {
    const detected = detectNavigationIntent(phrase);
    assert.ok(detected, `Expected navigation match for "${phrase}"`);
    assert.equal(detected.target.tab, expectedTab, `Phrase "${phrase}" matched wrong tab`);
  }
});

test('Phone Autopilot does not hijack genuine academic solving questions', () => {
  const mathQ = detectNavigationIntent('Реши задачу по математике из пробного ЕНТ: найди x');
  assert.equal(mathQ, null);

  const histQ = detectNavigationIntent('В каком году образовалось Казахское ханство в истории Казахстана?');
  assert.equal(histQ, null);
});

test('buildInstantNavReply returns valid bilingual navigation payload with navigateTo', () => {
  const target = OMNI_DESTINATIONS.python_course;
  const ru = buildInstantNavReply(target, 'ru', 'Али');
  assert.equal(ru.navigateTo, 'python_course');
  assert.ok(ru.reply.includes('Али'));
  assert.ok((ru.spokenShort || '').length > 0);

  const kk = buildInstantNavReply(target, 'kk', 'Дана');
  assert.equal(kk.navigateTo, 'python_course');
  assert.ok(kk.reply.includes('Дана'));
});

test('All zero-token showcases have valid visuals and drill questions in kk & ru', () => {
  assert.equal(OMNI_SHOWCASES.length, 4);
  for (const sc of OMNI_SHOWCASES) {
    for (const lang of ['kk', 'ru'] as const) {
      const payload = sc.response[lang];
      assert.ok(payload.reply.length > 10, `Missing reply for ${sc.id} (${lang})`);
      if (payload.drill) {
        for (const q of payload.drill) {
          assert.ok(q.options.length >= 2);
          assert.ok(q.answerIndex >= 0 && q.answerIndex < q.options.length);
        }
      }
      if (payload.navigateTo) {
        assert.ok(OMNI_DESTINATIONS[payload.navigateTo], `Unknown nav tab ${payload.navigateTo}`);
      }
    }
  }
});
// source of truth: main (squad-omni-1.0)

test('omniHistory handles thread creation, deriving titles, pinning, renaming, deleting, and search grouping', () => {
  const th = createThread('astra', 1000);
  assert.equal(deriveThreadTitle('Реши пожалуйста 2x + 4 = 10?', 'ru'), 'Реши пожалуйста 2x + 4 =');

  let list = upsertThreadMessage(
    [],
    th.id,
    { id: 'm1', role: 'user', text: 'Касым хан годы правления?', ts: 2000 },
    'ru',
  );
  assert.equal(list.length, 1);
  assert.equal(list[0].title, 'Касым хан годы правления');

  list = renameThread(list, th.id, 'Касым хан · История');
  assert.equal(list[0].title, 'Касым хан · История');

  list = togglePinThread(list, th.id);
  assert.equal(list[0].pinned, true);

  const grouped = filterAndGroupThreads(list, 'касым', 2500);
  assert.equal(grouped.pinned.length, 1);
  assert.equal(grouped.today.length, 0);

  list = deleteThread(list, th.id);
  assert.equal(list.length, 0);
});

test('splitStreamAndMeta separates thinking block, clean markdown text, and trailing <<<OMNI_META>>> payload', () => {
  const raw =
    '<think>Проверяем ОДЗ x > 0</think>\nОтвет: **x = 4**.' +
    '\n<<<OMNI_META>>>{"navigateTo":"mock_unt","visual":{"kind":"steps","title":"Шаг","steps":[{"label":"1","detail":"x=4"}],"answer":"4"},"drill":[]}';
  const parsed = splitStreamAndMeta(raw);
  assert.equal(parsed.thought, 'Проверяем ОДЗ x > 0');
  assert.equal(parsed.thoughtDone, true);
  assert.equal(parsed.text.trim(), 'Ответ: **x = 4**.');
  assert.equal(parsed.meta?.navigateTo, 'mock_unt');
  assert.equal(parsed.meta?.visual?.kind, 'steps');

  // Partial marker tail never leaks to UI
  const partial = splitStreamAndMeta('Привет, ответ готов<<<OMNI_ME');
  assert.equal(partial.text, 'Привет, ответ готов');
});
