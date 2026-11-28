import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OMNI_DESTINATIONS,
  buildInstantNavReply,
  detectNavigationIntent,
} from '../src/features/omni/omniActions';
import { OMNI_SHOWCASES } from '../src/features/omni/showcases';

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
