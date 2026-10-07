import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ENGLISH_COURSE } from '../src/data/story/english/courseDefinition';
import { ENGLISH_EP00 } from '../src/data/story/english/episode00';
import { ENGLISH_WORDS } from '../src/types/englishStory';
import { englishEvidence, englishWords, englishSubtitle, englishStepIndex, type EnglishJournal } from '../src/utils/englishStory';
const fullJournal = (): EnglishJournal => Object.fromEntries(ENGLISH_EP00.map(scene => [scene.id, { order: scene.steps.map(step => step.id), resolved: true }]));
test('English vertical slice has only one free episode, ten scenes and no future playable course', () => {
  assert.equal(ENGLISH_COURSE.isFree, true); assert.equal(ENGLISH_COURSE.seasons.length, 1);
  assert.equal(ENGLISH_COURSE.seasons[0].chapters.length, 1); assert.equal(ENGLISH_EP00.length, 10);
  assert.equal(new Set(ENGLISH_EP00.map(scene => scene.id)).size, 10);
  assert.deepEqual(englishWords(fullJournal()), [...ENGLISH_WORDS]);
});
test('Words arise from completed situations and survive bookmarks, never from arbitrary client word counts', () => {
  const journal: EnglishJournal = { en00_bridge: { order: ['mom'] } };
  assert.deepEqual(englishWords(journal), ['mom']);
  assert.deepEqual(englishWords(JSON.parse(JSON.stringify(journal))), ['mom']);
  assert.equal(englishStepIndex('en00_bridge', journal), 1);
  assert.equal(englishEvidence(journal), false);
});
test('Completion rejects missing scenes, missing word interactions, duplicate or malformed orders', () => {
  assert.equal(englishEvidence(fullJournal()), true);
  const missing = fullJournal(); delete missing.en00_food; assert.equal(englishEvidence(missing), false);
  const incomplete = fullJournal(); incomplete.en00_water.order = ['water','yes','hungry']; assert.equal(englishEvidence(incomplete), false);
  const duplicate = fullJournal(); duplicate.en00_bridge.order = ['mom','mom']; assert.equal(englishEvidence(duplicate), false);
  const malformed = fullJournal(); malformed.en00_bridge.order = 'mom dad' as unknown as string[]; assert.equal(englishEvidence(malformed), false); assert.doesNotThrow(() => englishWords(malformed));
});
test('Subtitles reveal exact learned words, retaining punctuation without leaking other vocabulary', () => {
  const tokens = englishSubtitle('Mom? Where is your dad?', ['mom']);
  assert.equal(tokens.find(token => token.text === 'Mom')?.clear, true);
  assert.equal(tokens.find(token => token.text === 'dad')?.clear, false);
  assert.equal(tokens.find(token => token.text === 'Where')?.clear, false);
  assert.equal(englishSubtitle('HOME', ['home'])[0].clear, true);
  assert.equal(englishSubtitle('mother', ['mom'])[0].clear, false);
});
test('Every scene uses bounded interactions and local optimized production assets', () => {
  for (const scene of ENGLISH_EP00) {
    assert.ok(existsSync(`public/story/english/ep00/art/${scene.background}-768.webp`));
    assert.ok(existsSync(`public/story/english/ep00/art/${scene.background}-1280.webp`));
    for (const character of scene.characters) assert.ok(existsSync(`public/story/english/ep00/art/${character}.webp`), character);
    assert.ok(scene.steps.length > 0 && scene.steps.length <= 4);
    for (const step of scene.steps) { assert.ok(step.options.length > 0); if (step.voice) assert.ok(existsSync(`public/story/english/ep00/audio/voice/${step.voice}.mp3`), step.voice); }
  }
  const voices = JSON.parse(readFileSync('public/story/english/ep00/audio/voice-sources.json','utf8'));
  for (const key of ['hey','parents','mom','dad','name','water','hungry','come','okay','safe']) assert.ok(voices.some((voice: any) => voice.file === 'voice/'+key+'.mp3' && voice.model === 'eleven_v3' && voice.licenseUrl && voice.taskId));
});
