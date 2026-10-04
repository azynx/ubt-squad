// Local-only integration harness. Never uses the app's production Firebase configuration.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_PROJECT_ID=demo-ubt-p0
// FIRESTORE_DATABASE_ID=(default) PLAYWRIGHT_MODULE=<absolute path to playwright/index.mjs>
// node --import tsx tests/story-browser.test.ts
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import express from 'express';
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { serverDb } from '../server/firebaseServer';
import { completeStoryChapter } from '../server/trustedMutations';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import { storyMetric } from '../src/utils/storyPhysics';

assert.equal(process.env.FIREBASE_PROJECT_ID, 'demo-ubt-p0');
assert.equal(process.env.FIRESTORE_DATABASE_ID, '(default)');
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8085');
const rulesResponse = await fetch('http://127.0.0.1:8085/emulator/v1/projects/demo-ubt-p0:securityRules', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: readFileSync('firestore.rules', 'utf8') }] } }) });
assert.ok(rulesResponse.ok);
const browserBuild = await build({ stdin: { contents: `
  import React from 'react'; import {createRoot} from 'react-dom/client';
  import {SquadStoryMain} from './src/components/story/SquadStoryMain';
  import {SEASON_1_MECHANICS} from './src/data/story/physicsProjectZero/season1Mechanics';
  import {storyMetric} from './src/utils/storyPhysics';
  window.testCatalog=SEASON_1_MECHANICS;window.testMetric=storyMetric;
  createRoot(document.getElementById('root')).render(<SquadStoryMain/>);
`, resolveDir: process.cwd(), loader: 'tsx' }, bundle: true, write: false, outfile: 'story-harness.js', format: 'iife', plugins: [{ name: 'emulator-only-story', setup(builder) {
  builder.onResolve({ filter: /context\/AppContext$/ }, () => ({ path: 'app', namespace: 'story-harness' }));
  builder.onResolve({ filter: /lib\/firebase$|^\.\/firebase$/ }, () => ({ path: 'firebase', namespace: 'story-harness' }));
  builder.onLoad({ filter: /.*/, namespace: 'story-harness' }, args => ({ loader: 'js', resolveDir: process.cwd(), contents: args.path === 'app' ? `export const useApp=()=>({currentUser:{id:new URLSearchParams(location.search).get('user')||'story_first'},setActiveTab:()=>{},addXpNotification:()=>{}});` : `
    import {initializeApp} from 'firebase/app';import {getFirestore,connectFirestoreEmulator} from 'firebase/firestore';
    const uid=new URLSearchParams(location.search).get('user')||'story_first';
    const app=initializeApp({projectId:'demo-ubt-p0',apiKey:'demo-only',appId:'demo-story'},uid);
    export const db=getFirestore(app);connectFirestoreEmulator(db,'127.0.0.1',8085,{mockUserToken:{sub:uid,user_id:uid}});
    const token=btoa(JSON.stringify({alg:'none',typ:'JWT'}))+'.'+btoa(JSON.stringify({sub:uid,aud:'demo-ubt-p0'}))+'.';
    export const auth={currentUser:{uid,getIdToken:async()=>token},authStateReady:async()=>{}};
    export const handleFirestoreError=(err)=>{throw err;};export const OperationType={};
  ` }));
} }] });
const app = express(); app.use(express.json());
assert.equal(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text.includes('grand-runway'), false, 'production Firebase must not be bundled in the test harness');
app.get('/', (_req, res) => res.type('html').send('<!doctype html><html lang="kk"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><body style="margin:0;background:#050d18;color:white"><div id="root"></div><script src="/story-harness.js"></script></body></html>'));
app.get('/story-harness.js', (_req, res) => res.type('js').send(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text));
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8')));
let failCompletion = false;
app.post('/api/story/complete-chapter', async (req, res) => {
  // This bypass is confined to a localhost test process with an asserted demo emulator.
  try {
    const uid = JSON.parse(Buffer.from((req.headers.authorization || '').split('.')[1] || '', 'base64').toString()).sub;
    if (!['story_first', 'story_second', 'story_reduced'].includes(uid)) return res.sendStatus(401);
    if (failCompletion) return res.status(503).json({ error: 'Injected offline backend' });
    res.json(await completeStoryChapter(uid, req.body));
  } catch (error) { console.error('Story test completion:', error); res.status(400).json({ error: String(error) }); }
});
const server = app.listen(4178, '127.0.0.1');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const failures: string[] = [];
const artifacts = '../story-test-artifacts'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
await page.addInitScript(`window.storyAudioContexts=[]; const NativeAudio=window.AudioContext; window.AudioContext=class extends NativeAudio {constructor(...args){super(...args);window.storyAudioContexts.push(this);}};`);
page.on('pageerror', (error: Error) => failures.push(error.message));
let actions = 0;
const click = async (text: string, exact = true) => { await page.getByRole('button', { name: text, exact }).click(); actions++; };
const change = async (label: string, value: number) => { const input = page.getByRole('slider', { name: label, exact: true }); await input.fill(String(Number(value.toFixed(6)))); actions++; };
const checkLayout = async () => {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
  assert.equal(await page.locator('.story-player').evaluate((el: HTMLElement) => el.scrollWidth > el.clientWidth + 1), false);
};
try {
  // Only test-owned emulator fixtures are reset, never production documents.
  for (const uid of ['story_first', 'story_second', 'story_reduced']) {
    await serverDb.doc('storyProgress/' + uid + '_physics_project_zero').delete();
    for (const marker of (await serverDb.collection('learningRewards').where('uid', '==', uid).get()).docs) await marker.ref.delete();
    for (const event of (await serverDb.collection('learningEvents').where('userId', '==', uid).get()).docs) await event.ref.delete();
  }
  await page.goto('http://127.0.0.1:4178/?user=story_first');
  await page.getByText('Ояну', { exact: true }).click(); await click('Оқиғаны бастау');
  await page.locator('.story-player').waitFor(); await checkLayout();
  await page.screenshot({ path: artifacts + '/mobile-prologue.png', fullPage: true });
  assert.equal(await page.evaluate(() => localStorage.getItem('squad_story_audio_muted')), null);
  assert.equal(await page.evaluate(() => (window as any).storyAudioContexts.length), 0);
  let triedWrong = false, refreshed = false, failedServer = false;
  for (const chapter of SEASON_1_MECHANICS.chapters.filter(ch => ch.isPlayable)) {
    for (const scene of chapter.scenes) {
      await page.getByRole('heading', { name: chapter.code + ' · ' + chapter.title, exact: true }).waitFor();
      // HUD includes the exact current scene ordinal; wait for the preceding asynchronous save.
      await page.waitForFunction((expected: string) => document.querySelector('.story-hud small')?.textContent?.includes(expected), (chapter.scenes.indexOf(scene) + 1) + '/' + chapter.scenes.length);
      if (scene.type === 'chapter_result') {
        if (!failedServer) { failCompletion = true; await click('Тарауды сақтау'); await page.getByRole('alert').filter({ hasText: 'Тарау серверде' }).waitFor(); assert.equal(await page.getByRole('button', { name: 'Келесі тарау →', exact: true }).count(), 0); failCompletion = false; failedServer = true; }
        await click('Тарауды сақтау');
        if (chapter.chapterNumber < 7) await click('Келесі тарау →');
        else await page.getByText('+90 XP', { exact: true }).waitFor();
        continue;
      }
      if (scene.type === 'observation') {
        const controls = scene.simulation!.controls;
        await change(controls[0].label, scene.simulation!.values[controls[0].key] === controls[0].max ? controls[0].min : controls[0].max);
        await click('Жалғастыру →'); continue;
      }
      if (scene.proof) {
        const proof = scene.proof;
        if (!triedWrong && proof.kind === 'select') {
          await click(proof.options.find(o => o.id !== proof.answer)!.text);
          await click('Шешімді сынау');
          await page.locator('.story-feedback-error').waitFor();
          assert.equal(await page.getByRole('button', { name: 'Оқиғаны жалғастыру →', exact: true }).count(), 0);
          await click('Қайта тексеру ↺'); triedWrong = true;
        }
        if (proof.kind === 'select') await click(proof.options.find(o => o.id === proof.answer)!.text);
        if (proof.kind === 'numeric') {
          if (!refreshed) {
            await page.getByRole('textbox', { name: 'Есеп жауабы' }).fill('123.45');
            await page.waitForTimeout(1000); await page.reload();
            await page.getByText(chapter.title, { exact: true }).first().click(); await click('Оқиғаны бастау');
            await page.getByRole('textbox', { name: 'Есеп жауабы' }).waitFor();
            assert.equal(await page.getByRole('textbox', { name: 'Есеп жауабы' }).inputValue(), '123.45'); refreshed = true;
            await click('Дыбыс баптаулары'); await click('Дыбысты қосу');
            await page.waitForFunction(() => (window as any).storyAudioContexts[0]?.state === 'running');
            await page.getByRole('slider', { name: 'sfx volume' }).fill('0.2');
            await click('Дыбыс баптаулары');
          }
          await page.getByRole('textbox', { name: 'Есеп жауабы' }).fill(String(storyMetric(proof.metric, scene.simulation!.values)));
        }
        if (proof.kind === 'order') for (const id of proof.answer) await click(proof.items.find(item => item.id === id)!.text);
        if (proof.kind === 'calibrate') {
          const sim = scene.simulation!;
          let chosen: { label: string; value: number } | undefined;
          for (const c of sim.controls) { for (let n = c.min; n <= c.max + c.step / 2; n += c.step) if (Math.abs(storyMetric(proof.metric, { ...sim.values, [c.key]: n }) - proof.target) <= proof.tolerance) { chosen = { label: c.label, value: n }; break; } if (chosen) break; }
          assert.ok(chosen); await change(chosen.label, chosen.value);
        }
        await click('Шешімді сынау'); await page.locator('.story-feedback-success').waitFor(); await click('Оқиғаны жалғастыру →'); continue;
      }
      if (scene.choices?.length) { await click(scene.choices[0].label); await click('Жалғастыру →'); continue; }
      await click(scene.type === 'dialogue' ? 'Жалғастыру' : 'Жалғастыру →');
      if (scene.world === 'bridge') { await checkLayout(); await page.screenshot({ path: artifacts + '/mobile-bridge.png', fullPage: true }); }
    }
  }
  await checkLayout();
  await page.screenshot({ path: artifacts + '/mobile-result.png', fullPage: true });
  assert.equal(await page.evaluate(() => localStorage.getItem('squad_story_sfx_volume')), '0.2');
  const first = (await serverDb.doc('storyProgress/story_first_physics_project_zero').get()).data()!;
  assert.equal(first.completedChapterIds.length, 8); assert.equal(first.totalXpEarned, 550);
  assert.equal(first.chapterStates.ch_00_prologue.sceneStates.sc_00_1.mistakes, 1);
  assert.equal(first.chapterStates.ch_05_forces.choiceMemory.bridgeApproach, 'support');
  const learningEvents = await serverDb.collection('learningEvents').where('userId', '==', 'story_first').get();
  const expectedProofs = SEASON_1_MECHANICS.chapters.flatMap(ch => ch.scenes.filter(scene => scene.proof)).length;
  assert.equal(learningEvents.size, expectedProofs + 1, 'all correct and wrong attempts reach the existing LearningEvent service');
  assert.equal(learningEvents.docs.filter(event => event.data().correct === false).length, 1);
  const replay = await completeStoryChapter('story_first', { courseId: 'physics_project_zero', chapterId: 'ch_07_momentum', xpEarned: 999999 });
  assert.equal(replay.xpAwarded, 0); assert.equal(replay.progress.totalXpEarned, 550);
  const second = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const secondPage = await second.newPage(); await secondPage.goto('http://127.0.0.1:4178/?user=story_second');
  await secondPage.getByText('Ояну', { exact: true }).click(); await secondPage.getByRole('button', { name: 'Оқиғаны бастау', exact: true }).click();
  await secondPage.locator('.story-player').waitFor();
  await secondPage.screenshot({ path: artifacts + '/desktop-prologue.png', fullPage: true });
  const secondProgress = (await serverDb.doc('storyProgress/story_second_physics_project_zero').get()).data()!;
  assert.equal(secondProgress.completedChapterIds.length, 0); assert.equal(secondProgress.totalXpEarned, 0); assert.equal(secondProgress.chapterStates.ch_00_prologue.sceneStates, undefined);
  const reduced = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } });
  const reducedPage = await reduced.newPage(); await reducedPage.goto('http://127.0.0.1:4178/?user=story_reduced');
  await reducedPage.getByText('Ояну', { exact: true }).click(); await reducedPage.getByRole('button', { name: 'Оқиғаны бастау', exact: true }).click();
  assert.equal(await reducedPage.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
  assert.equal(await reducedPage.locator('.story-stage').evaluate((el: HTMLElement) => getComputedStyle(el).animationName), 'none');
  assert.deepEqual(failures, []);
  writeFileSync(artifacts + '/results.json', JSON.stringify({ actions, chapters: 8, missions: 40, learningEvents: learningEvents.size, wrongRetry: triedWrong, resume: refreshed, backendError: failedServer, independentAccounts: true, totalXp: 550, pageErrors: failures }, null, 2));
  console.log('Story browser integration passed:', actions, 'actions; CH00→CH07; retry/resume/audio/mobile/desktop/accounts/backend/replay.');
} catch (error) {
  await page.screenshot({ path: artifacts + '/failure.png', fullPage: true });
  console.error('Browser stopped at:', await page.locator('.story-player').innerText());
  throw error;
} finally { await browser.close(); server.close(); await serverDb.terminate(); }
