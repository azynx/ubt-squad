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
import { initializeApp, deleteApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, getDoc, doc, updateDoc, terminate } from 'firebase/firestore';
import { CHRONICLE_COURSE } from '../src/data/story/chronicle/courseDefinition';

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
  import {CoursesHub} from './src/components/courses/CoursesHub';
  function Harness(){const [tab,setTab]=React.useState(new URLSearchParams(location.search).get('tab') || 'courses');window.setTestTab=t=>{history.replaceState({},'', '?user='+new URLSearchParams(location.search).get('user')+'&tab='+t);setTab(t)};return tab==='history_chronicle'?<SquadStoryMain courseId="history_chronicle"/>:<CoursesHub/>;}
  createRoot(document.getElementById('root')).render(<Harness/>);
`, resolveDir: process.cwd(), loader: 'tsx' }, bundle: true, write: false, outfile: 'story-harness.js', format: 'iife', define: { 'import.meta.env.DEV': 'false' }, plugins: [{ name: 'emulator-only-story', setup(builder) {
  builder.onResolve({ filter: /context\/AppContext$/ }, () => ({ path: 'app', namespace: 'story-harness' }));
  builder.onResolve({ filter: /lib\/firebase$|^\.\/firebase$/ }, () => ({ path: 'firebase', namespace: 'story-harness' }));
  builder.onLoad({ filter: /.*/, namespace: 'story-harness' }, args => ({ loader: 'js', resolveDir: process.cwd(), contents: args.path === 'app' ? `export const useApp=()=>({currentUser:{id:new URLSearchParams(location.search).get('user')||'story_first'},setActiveTab:t=>window.setTestTab(t),addXpNotification:()=>{}});` : `
    import {initializeApp} from 'firebase/app';import {getFirestore,connectFirestoreEmulator} from 'firebase/firestore';
    const uid=new URLSearchParams(location.search).get('user')||'story_first';
    const app=initializeApp({projectId:'demo-ubt-p0',apiKey:'demo-only',appId:'demo-story'},uid);
    export const db=getFirestore(app);connectFirestoreEmulator(db,'127.0.0.1',8085,{mockUserToken:{sub:uid,user_id:uid,email:uid+"@example.test",email_verified:true}});
    const token=btoa(JSON.stringify({alg:'none',typ:'JWT'}))+'.'+btoa(JSON.stringify({sub:uid,aud:'demo-ubt-p0'}))+'.';
    export const auth={currentUser:{uid,getIdToken:async()=>token},authStateReady:async()=>{}};
    export const isFirestoreQuotaExceeded=()=>false;export const isQuotaExceededError=()=>false;export const setFirestoreQuotaExceeded=()=>{};export const handleFirestoreError=(err)=>{throw err;};export const OperationType={};
  ` }));
} }] });
const app = express(); app.use(express.json());
assert.equal(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text.includes('grand-runway'), false, 'production Firebase must not be bundled in the test harness');
app.get('/', (_req, res) => res.type('html').send('<!doctype html><html lang="kk"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><body style="margin:0;background:#050d18;color:white"><div id="root"></div><script src="/story-harness.js"></script></body></html>'));
app.get('/story-harness.js', (_req, res) => res.type('js').send(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text));
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/chronicle/chronicle.css', 'utf8')));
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
const server = app.listen(4179, '127.0.0.1');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const failures: string[] = [];
const artifacts = '../chronicle-test-artifacts'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
page.on('pageerror', (error: Error) => failures.push(error.message));
const click = async (name: string) => page.getByRole('button', { name, exact: true }).click();
const course = CHRONICLE_COURSE;
const chapters = course.seasons[0].chapters;
try {
  for (const uid of ['story_first', 'story_second']) {
    await serverDb.doc(`storyProgress/${uid}_${course.id}`).delete();
    for (const marker of (await serverDb.collection('learningRewards').where('uid', '==', uid).get()).docs) await marker.ref.delete();
    for (const event of (await serverDb.collection('learningEvents').where('userId', '==', uid).get()).docs) await event.ref.delete();
  }
  await page.goto('http://127.0.0.1:4179/?user=story_first');
  await page.getByRole('heading', { name: 'PHYSICS: PROJECT ZERO' }).waitFor();
  await click('Хрониканы бастау');
  await page.getByRole('button', { name: 'Алдыңғы тарауды аяқта' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Алдыңғы тарауды аяқта' }).isDisabled(), true);
  await page.screenshot({ path: artifacts + '/course-mobile.png', fullPage: true });
  await click('Хрониканы бастау');
  assert.equal(await page.evaluate(() => localStorage.getItem('squad_story_audio_muted')), null);
  await click('Дыбыс баптаулары'); await click('Дыбысты қосу');
  await click('Өшіру'); await click('Дыбыс баптаулары');
  await click('Пауза'); await click('Жалғастыру');
  await click('Дәлелдерді зерттеу →');
  for (const [chapterIndex, chapter] of chapters.entries()) {
    for (const scene of chapter.scenes.filter(s => s.chronicle)) {
      const task = scene.chronicle!;
      await page.getByRole('heading', { name: scene.title!, exact: true }).waitFor();
      const evidence = page.locator('.chronicle-evidence > button').first();
      await evidence.click();
      if (scene.id === 'chr_date') {
        await click('603'); await click('Байланысты тексеру');
        await page.getByText(task.inconsistency, { exact: true }).waitFor();
        await click('Дәлелді қайта қарау');
        await click('ЗЕРДЕ көмегі · 0/4');
        await page.waitForTimeout(900); await page.reload();
        await click('Жалғастыру');
        await page.getByText('ЗЕРДЕ · 1/4: ' + task.hints[0], { exact: true }).waitFor();
        await click('ЗЕРДЕ көмегі · 1/4'); await click('ЗЕРДЕ көмегі · 2/4'); await click('Бірге қалпына келтірейік · 3/4');
        assert.equal(await page.getByRole('button', { name: 'ЗЕРДЕ көмегі · 4/4', exact: true }).isDisabled(), true);
      }
      if (scene.id === 'chr_embassy') {
        await setTestRules(true);
        await click('ЗЕРДЕ көмегі · 0/4');
        await page.locator('.story-save-error').waitFor();
        assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('squad_story_outbox_story_first_history_chronicle')!).bookmarks.chr_01_origin));
        await setTestRules(false); await click('Қайта сақтау');
        await page.locator('.story-save-error').waitFor({state:'detached'});
      }
      if (task.kind === 'map') {
        if (task.layers!.length > 1) await click(task.layers!.at(-1)!.label);
        const region = task.layers!.flatMap(l => l.regions).find(r => r.id === task.answer[0])!;
        await page.locator('.chronicle-map svg').getByRole('button', { name: region.label, exact: true }).click();
        await page.screenshot({ path: artifacts + '/' + scene.id + '.png', fullPage: true });
      } else {
        for (let i = 0; i < task.answer.length; i++) {
          await page.getByRole('button', { name: `Ұяшық ${i + 1}: ${task.slots[i]}`, exact: true }).click();
          await page.locator('.chronicle-pieces').getByRole('button', { name: task.items.find(item => item.id === task.answer[i])!.label, exact: true }).click();
        }
      }
      await click('Байланысты тексеру');
      await page.getByText(task.conclusion, { exact: true }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
      assert.equal(await page.locator('.story-player').evaluate((el: HTMLElement) => el.scrollWidth > el.clientWidth + 1), false);
      if (scene.id === 'chr_timeline') await page.screenshot({ path: artifacts + '/timeline-mobile.png', fullPage: true });
      await click('Оқиғаны жалғастыру →');
    }
    if (chapterIndex === 0) {
      failCompletion = true;
      await click('Тарауды сақтау');
      await page.locator('.story-save-error').waitFor();
      failCompletion = false;
      await click('Қайта сақтау');
    } else {
      loseCompletionResponse = true; await click('Тарауды сақтау');
      await page.locator('.story-save-error').waitFor();
      loseCompletionResponse = false; await click('Қайта сақтау');
    }
    await page.getByRole('button', { name: 'Хроника картасы', exact: true }).waitFor();
    const committed = (await serverDb.doc(`storyProgress/story_first_${course.id}`).get()).data()!;
    assert.ok(committed.completedChapterIds.includes(chapter.id));
    assert.ok(committed.chapterStates[chapter.id].lastCheckpointId);
    if (chapterIndex === 0) await click('Келесі тарау →');
  }
  await click('Хроника картасы');
  await page.getByText('Пилот аяқталды. Қалған дәуірлер әзірге ашылмаған.').waitFor();
  const first = (await serverDb.doc(`storyProgress/story_first_${course.id}`).get()).data()!;
  assert.equal(first.completedChapterIds.length, 2);
  assert.equal(first.totalXpEarned, 0);
  const replay = await completeStoryChapter('story_first', { courseId: course.id, chapterId: chapters[1].id, xpEarned: 99999 });
  assert.equal(replay.xpAwarded, 0);
  const events = (await serverDb.collection('learningEvents').where('userId', '==', 'story_first').get()).docs.map(d => d.data());
  assert.ok(events.some(e => e.subjectId === 'history' && e.hintUsed));
  assert.ok(events.some(e => e.subjectId === 'history' && e.correct === false));
  await page.goto('http://127.0.0.1:4179/?user=story_second&tab=history_chronicle');
  await page.getByRole('button', { name: 'Хрониканы бастау', exact: true }).waitFor();
  const second = (await serverDb.doc(`storyProgress/story_second_${course.id}`).get()).data()!;
  assert.equal(second.completedChapterIds.length, 0);
  await assert.rejects(completeStoryChapter('story_second', { courseId: course.id, chapterId: chapters[1].id }), /Previous chapter/);
  await assert.rejects(completeStoryChapter('story_second', { courseId: course.id, chapterId: chapters[0].id }), /evidence is incomplete/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: artifacts + '/course-desktop.png', fullPage: true });
  const clientApp = initializeApp({ projectId: 'demo-ubt-p0' }, 'chronicle-isolation');
  const clientDb = getFirestore(clientApp);
  connectFirestoreEmulator(clientDb, '127.0.0.1', 8085, { mockUserToken: { sub: 'story_second', user_id: 'story_second', email: 'story_second@example.test', email_verified: true } });
  try {
    await assert.rejects(getDoc(doc(clientDb, 'storyProgress/story_first_history_chronicle')), (error: any) => error.code === 'permission-denied');
    await assert.rejects(updateDoc(doc(clientDb, 'storyProgress/story_second_history_chronicle'), { completedChapterIds: [chapters[0].id], totalXpEarned: 99999 }), (error: any) => error.code === 'permission-denied');
  } finally { await terminate(clientDb); await deleteApp(clientApp); }
  assert.deepEqual(failures, []);
  console.log('CHRONICLE PASS: Courses coexist, all 6 missions / 10 interactions, wrong/retry, 4 hints, refresh/resume, checkpoint, retry completion, unlock, independent account, LearningEvents, idempotency and mobile layout.');
} finally { await browser.close(); await new Promise<void>(resolve => server.close(() => resolve())); }
