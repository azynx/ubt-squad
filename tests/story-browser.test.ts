import { playEpisodeBeat } from './episode-browser-helpers';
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
const setTestRules = async (denyBookmarks: boolean) => {
  const normal = readFileSync('firestore.rules', 'utf8');
  const content = denyBookmarks ? normal.replace(/(match \/storyProgress\/\{progressId\}[\s\S]*?allow update: if )isFounderAdmin\(\) \|\|/, '$1false &&') : normal;
  assert.ok(!denyBookmarks || content !== normal);
  const response = await fetch('http://127.0.0.1:8085/emulator/v1/projects/demo-ubt-p0:securityRules', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content }] } }) });
  assert.ok(response.ok);
};
const browserBuild = await build({ stdin: { contents: `
  import React from 'react'; import {createRoot} from 'react-dom/client';
  import {SquadStoryMain} from './src/components/story/SquadStoryMain';
  import {SEASON_1_MECHANICS} from './src/data/story/physicsProjectZero/season1Mechanics';
  import {storyMetric} from './src/utils/storyPhysics';
  window.testCatalog=SEASON_1_MECHANICS;window.testMetric=storyMetric;
  createRoot(document.getElementById('root')).render(<SquadStoryMain/>);
`, resolveDir: process.cwd(), loader: 'tsx' }, bundle: true, write: false, outfile: 'story-harness.js', format: 'iife', define: { 'import.meta.env.DEV': 'false' }, plugins: [{ name: 'emulator-only-story', setup(builder) {
  builder.onResolve({ filter: /context\/AppContext$/ }, () => ({ path: 'app', namespace: 'story-harness' }));
  builder.onResolve({ filter: /lib\/firebase$|^\.\/firebase$/ }, () => ({ path: 'firebase', namespace: 'story-harness' }));
  builder.onLoad({ filter: /.*/, namespace: 'story-harness' }, args => ({ loader: 'js', resolveDir: process.cwd(), contents: args.path === 'app' ? `export const useApp=()=>({currentUser:{id:new URLSearchParams(location.search).get('user')||'story_first'},setActiveTab:()=>{},addXpNotification:()=>{}});` : `
    import {initializeApp} from 'firebase/app';import {getFirestore,connectFirestoreEmulator} from 'firebase/firestore';
    const uid=new URLSearchParams(location.search).get('user')||'story_first';
    const app=initializeApp({projectId:'demo-ubt-p0',apiKey:'demo-only',appId:'demo-story'},uid);
    export const db=getFirestore(app);connectFirestoreEmulator(db,'127.0.0.1',8085,{mockUserToken:{sub:uid,user_id:uid}});
    const token=btoa(JSON.stringify({alg:'none',typ:'JWT'}))+'.'+btoa(JSON.stringify({sub:uid,aud:'demo-ubt-p0'}))+'.';
    export const auth={currentUser:{uid,getIdToken:async()=>token},authStateReady:async()=>{}};
    export const isFirestoreQuotaExceeded=()=>false;export const isQuotaExceededError=()=>false;export const setFirestoreQuotaExceeded=()=>{};export const handleFirestoreError=(err)=>{throw err;};export const OperationType={};
  ` }));
} }] });
const app = express(); app.use(express.json());
assert.equal(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text.includes('grand-runway'), false, 'production Firebase must not be bundled in the test harness');
app.get('/', (_req, res) => res.type('html').send('<!doctype html><html lang="kk"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><body style="margin:0;background:#050d18;color:white"><div id="root"></div><script src="/story-harness.js"></script></body></html>'));
app.get('/story-harness.js', (_req, res) => res.type('js').send(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text));
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/episodeZero.css', 'utf8')));
app.use('/story', express.static('public/story'));
let failCompletion = false;
let loseCompletionResponse = false;
app.post('/api/story/complete-chapter', async (req, res) => {
  // This bypass is confined to a localhost test process with an asserted demo emulator.
  try {
    const uid = JSON.parse(Buffer.from((req.headers.authorization || '').split('.')[1] || '', 'base64').toString()).sub;
    if (!['story_first', 'story_second', 'story_reduced'].includes(uid)) return res.sendStatus(401);
    if (failCompletion) return res.status(503).json({ error: 'Injected offline backend' });
    const result = await completeStoryChapter(uid, req.body);
    if (loseCompletionResponse) return res.status(503).json({ error: 'Injected lost response after commit' });
    res.json(result);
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
const goldenScreenshot = async (name: string) => {
  await page.locator('.golden-environment img').evaluate(async (img: HTMLImageElement) => { await img.decode(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: artifacts + '/' + name });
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
      if (scene.episodeZero) {
        await playEpisodeBeat(page, scene.episodeZero, true);
        if (scene.episodeZero === 'zero') {
          failCompletion = true; await click('Эпизодты аяқтау'); await page.locator('.ep-save-error').waitFor();
          failCompletion = false; failedServer = true; await click('Қайта сақтау');
          await click('Келесі миссия: Lost Drone →');
        }
        continue;
      }
      await page.getByRole('heading', { name: chapter.code + ' · ' + chapter.title, exact: true }).waitFor();
      // HUD includes the exact current scene ordinal; wait for the preceding asynchronous save.
      await page.waitForFunction((expected: string) => document.querySelector('.story-hud small')?.textContent?.includes(expected), (chapter.scenes.indexOf(scene) + 1) + '/' + chapter.scenes.length);
      if (scene.goldenTrain === 'intro') {
        await click('Қозғалысты бақылау'); await page.waitForTimeout(1100);
        const moving = Number(await page.getByTestId('real-train').getAttribute('data-position')); assert.ok(moving > 10 && moving < 45);
        await click('Пауза'); const stopped = await page.getByTestId('real-train').getAttribute('data-position'); await page.waitForTimeout(200);
        assert.equal(await page.getByTestId('real-train').getAttribute('data-position'), stopped);
        await click('Пауза'); await click('Анимацияны өткізу'); await click('Талдауға өту →'); continue;
      }
      if (scene.goldenTrain === 'learn') {
        await change('Болжанған орын', 100); await click('Болжамды тексеру'); await page.locator('.golden-correction').waitFor();
        assert.equal(await page.getByTestId('predicted-train').getAttribute('data-position'), '100');
        assert.equal(await page.getByTestId('real-train').getAttribute('data-position'), '60');
        await goldenScreenshot('golden-mobile-wrong.png');
        await page.setViewportSize({ width: 1440, height: 900 }); await checkLayout(); await goldenScreenshot('golden-desktop-wrong.png');
        await page.setViewportSize({ width: 390, height: 844 });
        await change('Болжанған орын', 60); await click('Болжамды тексеру');
        for (const t of [1, 2, 3]) {
          await change('Пойыз уақыты', t);
          assert.equal(Number(await page.getByTestId('real-train').getAttribute('data-position')), 20 * t);
        }
        await page.waitForTimeout(900); await page.reload(); await page.getByText(chapter.title, { exact: true }).first().click(); await click('Оқиғаны бастау');
        assert.equal(await page.locator('.golden-mission').getAttribute('data-golden-step'), '1');
        assert.equal(await page.getByTestId('real-train').getAttribute('data-position'), '60');
        assert.equal(await page.locator('.golden-formula-build').count(), 0, 'formula must not be shown before observation');
        await goldenScreenshot('golden-mobile-observation.png');
        await click('Аралықтарды салыстыру →');
        await page.getByRole('textbox', { name: 'Пойыз жауабы' }).fill('10'); await click('Шешімді тексеру'); await page.locator('.golden-correction').waitFor();
        await page.getByRole('textbox', { name: 'Пойыз жауабы' }).fill('20'); await click('Шешімді тексеру');
        await page.locator('.golden-formula-build').getByText('60 м', { exact: true }).waitFor(); await click('Бір секундқа бөлдік →');
        await page.locator('.golden-formula-build').filter({ hasText: 'v' }).waitFor(); await goldenScreenshot('golden-mobile-formula.png');
        await click('Шлюзге қолдану →');
        await page.getByRole('textbox', { name: 'Пойыз жауабы' }).fill('8'); await click('Шешімді тексеру'); await page.locator('.golden-correction').waitFor();
        await page.getByRole('textbox', { name: 'Пойыз жауабы' }).fill('9'); await click('Шешімді тексеру');
        await click('Шлюз үлгермейді'); await page.locator('.golden-correction').waitFor(); await click('KAI дұрыс: 1 с қор бар');
        await click('Шлюзді ашу · модельді ойнату'); await page.waitForTimeout(1000); await click('Анимацияны өткізу');
        await page.locator('.golden-gate-open').waitFor();
        await goldenScreenshot('golden-mobile-consequence.png');
        await click('Нәтижені бекіту →');
        await setTestRules(true);
        await page.getByRole('textbox', { name: 'Пойыз жауабы' }).fill('20'); await click('Шешімді тексеру');
        await page.getByText('✓ CHECKPOINT · 20 м/с', { exact: true }).waitFor();
        await page.getByRole('alert').filter({ hasText: 'Прогресті сақтау мүмкін болмады.' }).waitFor();
        assert.notEqual((await serverDb.doc('storyProgress/story_first_physics_project_zero').get()).data()!.chapterStates[chapter.id].sceneStates?.[scene.id]?.resolved, true);
        await page.reload(); await page.getByText(chapter.title, { exact: true }).first().click(); await click('Оқиғаны бастау');
        await page.getByText('✓ CHECKPOINT · 20 м/с', { exact: true }).waitFor();
        await page.getByRole('alert').waitFor();
        await setTestRules(false); await click('Қайта сақтау');
        await page.waitForFunction(() => !document.querySelector('.story-save-error'));
        assert.equal((await serverDb.doc('storyProgress/story_first_physics_project_zero').get()).data()!.chapterStates[chapter.id].sceneStates[scene.id].resolved, true);
        assert.equal(await page.locator('.golden-debug').count(), 0, 'debug overlay never appears in production');
        await page.setViewportSize({ width: 320, height: 640 }); await checkLayout(); await goldenScreenshot('golden-small-checkpoint.png');
        await page.setViewportSize({ width: 1440, height: 900 }); await checkLayout(); await goldenScreenshot('golden-desktop-checkpoint.png');
        await page.setViewportSize({ width: 390, height: 844 }); await click('Оқиғаны жалғастыру →'); continue;
      }
      if (scene.goldenTrain === 'consequence') { await click('Келесі учаске →'); continue; }
      if (scene.type === 'chapter_result') {
        if (!failedServer) {
          failCompletion = true; await click('Тарауды сақтау'); await page.getByRole('alert').filter({ hasText: 'Прогресті сақтау мүмкін болмады.' }).waitFor();
          assert.equal(await page.getByRole('button', { name: 'Келесі тарау →', exact: true }).count(), 0);
          failCompletion = false; failedServer = true; await click('Қайта сақтау');
        } else if (chapter.chapterNumber === 1) {
          loseCompletionResponse = true; await click('Тарауды сақтау'); await page.getByRole('alert').waitFor();
          const committed = (await serverDb.doc('storyProgress/story_first_physics_project_zero').get()).data()!;
          assert.ok(committed.completedChapterIds.includes(chapter.id));
          assert.equal(committed.totalXpEarned, 80);
          await page.reload(); await page.getByText(chapter.title, { exact: true }).first().click(); await click('Қайта ойнау');
          await page.getByRole('button', { name: 'Тарауды сақтау', exact: true }).waitFor();
          loseCompletionResponse = false; await click('Тарауды сақтау');
          await page.getByText('+0 XP', { exact: false }).waitFor();
          assert.equal((await serverDb.doc('storyProgress/story_first_physics_project_zero').get()).data()!.totalXpEarned, 80);
        } else await click('Тарауды сақтау');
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
  assert.equal(first.chapterStates.ch_00_prologue.sceneStates.ep00_observe.mistakes, 1);
  assert.equal(first.chapterStates.ch_05_forces.choiceMemory.bridgeApproach, 'support');
  const learningEvents = await serverDb.collection('learningEvents').where('userId', '==', 'story_first').get();
  const expectedProofs = SEASON_1_MECHANICS.chapters.flatMap(ch => ch.scenes.filter(scene => scene.proof)).length;
  assert.equal(learningEvents.size, expectedProofs + 13, 'all correct/wrong attempts including Golden prediction, ratio, gate and KAI reach LearningEvents');
  assert.equal(learningEvents.docs.filter(event => event.data().correct === false).length, 6);
  const replay = await completeStoryChapter('story_first', { courseId: 'physics_project_zero', chapterId: 'ch_07_momentum', xpEarned: 999999 });
  assert.equal(replay.xpAwarded, 0); assert.equal(replay.progress.totalXpEarned, 550);
  await context.close(); // Keep one renderer at a time on the 6 GB test host.
  const second = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const secondPage = await second.newPage(); await secondPage.goto('http://127.0.0.1:4178/?user=story_second');
  await secondPage.getByText('Ояну', { exact: true }).click(); await secondPage.getByRole('button', { name: 'Оқиғаны бастау', exact: true }).click();
  await secondPage.locator('.story-player').waitFor();
  await secondPage.screenshot({ path: artifacts + '/desktop-prologue.png', fullPage: true });
  const secondProgress = (await serverDb.doc('storyProgress/story_second_physics_project_zero').get()).data()!;
  assert.equal(secondProgress.completedChapterIds.length, 0); assert.equal(secondProgress.totalXpEarned, 0); assert.equal(secondProgress.chapterStates.ch_00_prologue.sceneStates, undefined);
  await second.close();
  const reduced = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } });
  const reducedPage = await reduced.newPage(); await reducedPage.goto('http://127.0.0.1:4178/?user=story_reduced');
  await reducedPage.getByText('Ояну', { exact: true }).click(); await reducedPage.getByRole('button', { name: 'Оқиғаны бастау', exact: true }).click();
  assert.equal(await reducedPage.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
  assert.equal(await reducedPage.locator('.ep-environment').evaluate((el: HTMLElement) => getComputedStyle(el).animationName), 'none');
  await reduced.close();
  for (const failAll of [false, true]) {
    const assetsContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const assetPage = await assetsContext.newPage();
    await assetPage.route('**/story/environments/train/**', (route: any) => failAll || route.request().url().endsWith('.webp') ? route.abort() : route.continue());
    await assetPage.goto('http://127.0.0.1:4178/?user=story_first');
    await assetPage.getByText('Бақылаудан шыққан пойыз', { exact: true }).first().click();
    await assetPage.getByRole('button', { name: 'Қайта ойнау', exact: true }).click();
    await assetPage.locator('.golden-mission[data-golden-step="intro"]').waitFor();
    if (failAll) await assetPage.locator('.golden-asset-error').waitFor();
    else {
      await assetPage.waitForFunction(() => { const img = document.querySelector('.golden-environment img') as HTMLImageElement; return img?.complete && img.naturalWidth > 0 && img.currentSrc.endsWith('.jpg'); });
    }
    assert.equal(await assetPage.locator('.golden-fog').evaluate((el: HTMLElement) => getComputedStyle(el).animationName), 'none');
    await assetPage.getByRole('button', { name: 'Анимацияны өткізу', exact: true }).click();
    await assetPage.getByRole('button', { name: 'Талдауға өту →', exact: true }).click();
    await assetPage.locator('.golden-mission[data-golden-step="0"]').waitFor();
    assert.equal(await assetPage.getByTestId('real-train').getAttribute('data-position'), '20');
    await assetsContext.close();
  }
  assert.deepEqual(failures, []);
  writeFileSync(artifacts + '/results.json', JSON.stringify({ actions, chapters: 8, missions: 40, learningEvents: learningEvents.size, wrongRetry: triedWrong, resume: refreshed, backendError: failedServer, independentAccounts: true, totalXp: 550, pageErrors: failures }, null, 2));
  console.log('Story browser integration passed:', actions, 'actions; CH00→CH07; retry/resume/audio/mobile/desktop/accounts/backend/replay.');
} catch (error) {
  console.error('Story browser failure:', error);
  if (!page.isClosed()) await page.screenshot({ path: artifacts + '/failure.png', fullPage: true });
  if (!page.isClosed()) console.error('Browser stopped at:', await page.locator('.story-player').innerText());
  throw error;
} finally { await setTestRules(false); await browser.close(); server.close(); await serverDb.terminate(); }
