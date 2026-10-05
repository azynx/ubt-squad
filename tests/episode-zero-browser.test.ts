import { playEpisodeBeat } from './episode-browser-helpers';
// Local-only integration harness. Never uses the app's production Firebase configuration.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_PROJECT_ID=demo-ubt-p0
// FIRESTORE_DATABASE_ID=(default) PLAYWRIGHT_MODULE=<absolute path to playwright/index.mjs>
// node --import tsx tests/episode-zero-browser.test.ts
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
  createRoot(document.getElementById('root')).render(<SquadStoryMain initialChapterId="ch_00_prologue"/>);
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
const server = app.listen(4180, '127.0.0.1');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const failures: string[] = [];
const artifacts = '../../outputs/episode-zero'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
await page.addInitScript(`window.storyAudioContexts=[]; const NativeAudio=window.AudioContext; window.AudioContext=class extends NativeAudio {constructor(...args){super(...args);window.storyAudioContexts.push(this);}};`);
page.on('pageerror', (error: Error) => failures.push(error.message));
const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
const waitBeat = (beat: string) => page.locator(`[data-episode-beat="${beat}"]`).waitFor();
const layout = async () => {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
  const outside = await page.locator('.ep-actions button, .ep-module, .ep-power-switch, .ep-room-pan, .ep-proof-pieces button, .ep-route-controls').evaluateAll((elements: HTMLElement[]) => elements.filter(el => { const r=el.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1; }).map(el=>el.textContent));
  assert.deepEqual(outside, []);
};
try {
  for (const uid of ['story_first', 'story_second', 'story_reduced']) {
    await serverDb.doc('storyProgress/' + uid + '_physics_project_zero').delete();
    for (const marker of (await serverDb.collection('learningRewards').where('uid', '==', uid).get()).docs) await marker.ref.delete();
  }
  await page.goto('http://127.0.0.1:4180/?user=story_first');
  await waitBeat('blackout');
  assert.equal(await page.evaluate(() => (window as any).storyAudioContexts.length),0);
  await click('Пауза');
  const before = await page.locator('.ep-blackout').getAttribute('style');
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.ep-blackout').getAttribute('style'),before);
  await page.locator('.ep-pause').getByRole('button',{name:'Жалғастыру',exact:true}).click();
  await playEpisodeBeat(page,'blackout');
  await waitBeat('look');
  await page.setViewportSize({width:1440,height:900});
  await page.locator('.ep-environment img').evaluate((img:HTMLImageElement)=>img.decode());
  await page.screenshot({path:artifacts+'/room-desktop.png'});
  await page.setViewportSize({width:390,height:844});
  await layout(); await page.screenshot({path:artifacts+'/room-mobile.png'});
  await click('Терезе'); await click('← Бөлмеге оралу');
  await page.waitForTimeout(900); await page.reload(); await waitBeat('look');
  await page.getByText('1 / 4 нысан',{exact:true}).waitFor();
  await playEpisodeBeat(page,'look');
  await waitBeat('power');
  await page.setViewportSize({width:320,height:568}); await layout();
  await page.screenshot({path:artifacts+'/power-small.png'});
  // Wrong connection remains recoverable; drag-to-socket uses real pointer coordinates.
  await click('Басқару модулі'); await click('Қуат ұясы 1');
  assert.equal(await page.getByRole('button',{name:'⏻ ҚУАТТЫ ҚОСУ',exact:true}).isDisabled(),true);
  const moduleBox=await page.getByRole('button',{name:'Қуат ұяшығы',exact:true}).boundingBox();
  const socketBox=await page.getByRole('button',{name:'Қуат ұясы 1',exact:true}).boundingBox();
  await page.mouse.move(moduleBox.x+moduleBox.width/2,moduleBox.y+moduleBox.height/2); await page.mouse.down();
  await page.mouse.move(socketBox.x+socketBox.width/2,socketBox.y+socketBox.height/2,{steps:8}); await page.mouse.up();
  for(const [name,slot] of [['Жалғағыш',2],['Басқару модулі',3]] as const){await click(name);await click(`Қуат ұясы ${slot}`);}
  await click('⏻ ҚУАТТЫ ҚОСУ');
  await setTestRules(true); await click('Жалғастыру →'); await page.locator('.ep-save-error').waitFor();
  await waitBeat('power');
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('squad_story_outbox_story_first_physics_project_zero')!).bookmarks.ch_00_prologue));
  await setTestRules(false); await click('Қайта сақтау'); await page.locator('.ep-save-error').waitFor({state:'detached'});
  await click('Жалғастыру →'); await playEpisodeBeat(page,'activate');
  await waitBeat('observe'); await click('Қозғалысты бақылау'); await page.waitForTimeout(700);
  const moving=Number(await page.getByTestId('episode-drone').getAttribute('data-x')); assert.ok(moving>20&&moving<79);
  await click('Пауза'); const stopped=await page.getByTestId('episode-drone').getAttribute('data-x'); await page.waitForTimeout(250);
  assert.equal(await page.getByTestId('episode-drone').getAttribute('data-x'),stopped);
  await page.locator('.ep-pause').getByRole('button',{name:'Жалғастыру',exact:true}).click(); await click('Анимацияны өткізу');
  await click('Түсі'); await click('Орны'); await click('Жалғастыру →');
  await waitBeat('paths'); await layout();
  await page.getByRole('slider',{name:'Маршрутпен жүргізу'}).focus(); await page.keyboard.press('End');
  await page.getByRole('button',{name:/^Доға жол/}).click(); await click('Маршрутты ойнату'); await click('Анимацияны өткізу');
  await page.setViewportSize({width:1440,height:900}); await page.screenshot({path:artifacts+'/paths-desktop.png'});
  await page.setViewportSize({width:390,height:844}); await page.screenshot({path:artifacts+'/paths-mobile.png'}); await layout();
  await click('Жалғастыру →'); await waitBeat('drag');
  await click('Дрон'); await page.waitForTimeout(800);
  const tapState=(await serverDb.doc('storyProgress/story_first_physics_project_zero').get()).data()!.chapterStates.ch_00_prologue.sceneStates.ep00_drag;
  assert.equal(tapState?.mistakes || 0,0,'tap selects without submitting a wrong drop');
  const droneBox=await page.getByTestId('episode-drone').boundingBox(); const targetBox=await page.getByRole('button',{name:'Мақсат белгісі'}).boundingBox();
  await page.mouse.move(droneBox.x+droneBox.width/2,droneBox.y+droneBox.height/2);await page.mouse.down();await page.mouse.move(targetBox.x+targetBox.width/2,targetBox.y+targetBox.height/2,{steps:12});await page.mouse.up();
  await click('Жалғастыру →');await waitBeat('challenge');
  for(const label of ['Орны өзгерді','Соңғы орын','Бастапқы орын']) await page.locator('.ep-proof-pieces').getByRole('button',{name:label,exact:true}).click();
  await click('Дәлелді тексеру'); assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).count(),0);
  await page.reload();await waitBeat('challenge');
  for(const [i,label] of ['Бастапқы орын','Соңғы орын','Орны өзгерді'].entries()){await page.locator('.ep-proof-slots button').nth(i).click();await page.locator('.ep-proof-pieces').getByRole('button',{name:label,exact:true}).click();}
  await click('Дәлелді тексеру');await click('Жалғастыру →');await playEpisodeBeat(page,'anomaly');await playEpisodeBeat(page,'zero');
  await page.screenshot({path:artifacts+'/zero-mobile.png'});
  loseCompletionResponse=true;await click('Эпизодты аяқтау');await page.locator('.ep-save-error').waitFor();
  assert.equal(await page.getByRole('button',{name:'Келесі миссия: Lost Drone →',exact:true}).count(),0);
  loseCompletionResponse=false;await page.reload();await waitBeat('zero');await click('Эпизодты аяқтау');
  await page.getByRole('button',{name:'Келесі миссия: Lost Drone →',exact:true}).waitFor();
  const progress=(await serverDb.doc('storyProgress/story_first_physics_project_zero').get()).data()!;
  assert.equal(progress.totalXpEarned,30);assert.deepEqual(progress.completedChapterIds,['ch_00_prologue']);
  assert.equal(progress.chapterStates.ch_01_motion.status,'available');
  assert.equal(Object.values(progress.chapterStates.ch_00_prologue.sceneStates).filter((s:any)=>s.resolved).length,10);
  const replay=await completeStoryChapter('story_first',{courseId:'physics_project_zero',chapterId:'ch_00_prologue'});assert.equal(replay.xpAwarded,0);
  await page.setViewportSize({width:1440,height:900});await page.screenshot({path:artifacts+'/zero-desktop.png'});
  await click('Келесі миссия: Lost Drone →');await page.locator('.story-hud').waitFor();
  // Existing CH01 is only opened to verify the handoff; no CH01 content is authored here.
  const reduced=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const touch=await reduced.newPage();await touch.goto('http://127.0.0.1:4180/?user=story_reduced');
  await touch.getByRole('button',{name:'Айналаға қарау →',exact:true}).waitFor();
  assert.equal(await touch.locator('.ep-environment').evaluate((el:HTMLElement)=>getComputedStyle(el).animationName),'none');
  for(const beat of ['blackout','look','power','activate','observe','paths','drag','challenge','anomaly','zero']) await playEpisodeBeat(touch,beat,false,true);
  await touch.getByRole('button',{name:'Эпизодты аяқтау',exact:true}).waitFor();await reduced.close();
  const assetsContext=await browser.newContext({reducedMotion:'reduce'});const assetPage=await assetsContext.newPage();
  let failAssets=true;await assetPage.route('**/story/project-zero/episode-00/**',(route:any)=>failAssets?route.abort():route.continue());
  await assetPage.goto('http://127.0.0.1:4180/?user=story_second');await assetPage.getByRole('button',{name:'Қайта жүктеу',exact:true}).waitFor();
  failAssets=false;await assetPage.getByRole('button',{name:'Қайта жүктеу',exact:true}).click();await assetPage.getByRole('button',{name:'Айналаға қарау →',exact:true}).waitFor();
  await assetsContext.close();
  assert.deepEqual(failures,[]);
  writeFileSync(artifacts+'/results.json',JSON.stringify({scenes:10,rasterEnvironments:4,desktop:true,mobile:true,small320:true,pointerDrag:true,touchAlternative:true,keyboardRoute:true,pause:true,resume:true,deniedBookmarkRetry:true,lostCompletionResponse:true,idempotentXp:30,reducedMotion:true,assetRetry:true,pageErrors:failures},null,2));
  console.log('Episode 00 integration passed: 10 scenes, real assets, pointer/touch/keyboard, pause, resume, failed saves, idempotent XP, existing CH01 handoff.');
} catch(error) {
  await page.screenshot({path:artifacts+'/failure.png'});console.error(await page.locator('body').innerText());throw error;
} finally {await setTestRules(false);await browser.close();server.close();await serverDb.terminate();}
