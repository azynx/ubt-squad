
// Local-only integration harness. Never uses the app's production Firebase configuration.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_PROJECT_ID=demo-ubt-p0
// FIRESTORE_DATABASE_ID=(default) PLAYWRIGHT_MODULE=<absolute path to playwright/index.mjs>
// node --import tsx tests/lost-drone-browser.test.ts
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import express from 'express';
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { serverDb } from '../server/firebaseServer';
import { CHRONICLE_COURSE } from '../src/data/story/chronicle/courseDefinition';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import { createRequireFirebaseAuth } from '../server/apiAuth';
import { registerTrustedMutations, completeStoryChapter } from '../server/trustedMutations';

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
  import {loadStoryProgress,flushStoryBookmarks} from './src/services/storyProgressService';window.readProgress=loadStoryProgress;window.flushBookmarks=flushStoryBookmarks;window.testCatalog=SEASON_1_MECHANICS;window.testMetric=storyMetric;
  createRoot(document.getElementById('root')).render(<SquadStoryMain courseId={new URLSearchParams(location.search).get('course')||'physics_project_zero'} initialChapterId={new URLSearchParams(location.search).get('chapter')||undefined}/>);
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
    export const isFirestoreQuotaExceeded=()=>!!window.testQuota;export const isQuotaExceededError=()=>false;export const setFirestoreQuotaExceeded=()=>{};export const handleFirestoreError=(err)=>{throw err;};export const OperationType={};
  ` }));
} }] });
const app = express(); app.use(express.json());
assert.equal(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text.includes('grand-runway'), false, 'production Firebase must not be bundled in the test harness');
app.get('/', (_req, res) => res.type('html').send('<!doctype html><html lang="kk"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><body style="margin:0;background:#050d18;color:white"><div id="root"></div><script src="/story-harness.js"></script></body></html>'));
app.get('/story-harness.js', (_req, res) => res.type('js').send(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text));
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/episodeZero.css', 'utf8') + readFileSync('src/components/story/lostDrone.css', 'utf8') + readFileSync('src/components/story/runawayTrain.css', 'utf8')));
app.use('/story', express.static('public/story'));
let failCompletion = false;
let loseCompletionResponse = false;
app.use('/api', createRequireFirebaseAuth(async token => {const uid=JSON.parse(Buffer.from(token.split('.')[1],'base64').toString()).sub;if(!['story_first','story_second','story_reduced'].includes(uid))throw Error('invalid test user');return {uid} as any;}));
app.use('/api/story/complete-chapter',(req,res,next)=>{if(failCompletion){res.status(503).json({error:'Injected unavailable completion backend'});return;}const json=res.json.bind(res);res.json=(value:any)=>loseCompletionResponse&&value.progress?res.status(503)&&json({error:'Lost completion response'}):json(value);next();});
registerTrustedMutations(app);
const server = app.listen(4183, '127.0.0.1');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const failures: string[] = [];
const artifacts = '../../outputs/ch01-lost-drone'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
const page = await context.newPage();
await page.addInitScript(`window.storyAudioContexts=[]; const NativeAudio=window.AudioContext; window.AudioContext=class extends NativeAudio {constructor(...args){super(...args);window.storyAudioContexts.push(this);}};`);
page.on('pageerror', (error: Error) => failures.push(error.message));
const click = (name: string) => page.getByRole('button',{name,exact:true}).click();
const progress = (course: string) => page.evaluate((course: string)=>(window as any).readProgress(course),course);
const reloadFromServer = async(course:string,chapter:string,next:string) => {
  await page.evaluate(()=>{for(const key of Object.keys(localStorage))if(key.startsWith('squad_story_'))localStorage.removeItem(key);});
  await page.goto(`http://127.0.0.1:4183/?user=story_first&course=${course}`);
  await page.getByText(course==='history_chronicle'?'Жоғалған байланыс':'Ояну',{exact:true}).first().waitFor();
  const saved=await progress(course);assert.ok(saved.completedChapterIds.includes(chapter));assert.equal(saved.chapterStates[chapter].status,'completed');assert.equal(saved.chapterStates[next].status,'available');
};
try {
 const course='physics_project_zero', uid='story_first';
 const node=async(id:string)=>{const target=page.getByRole('button',{name:'Нүкте '+id,exact:true});if(page.viewportSize()!.width===390){const box=await target.locator('circle').first().boundingBox();await page.touchscreen.tap(box!.x+box!.width/2,box!.y+box!.height/2);}else await target.press('Enter');};
 const next=async()=>click('Жалғастыру →');
 const beat=async(id:string)=>page.locator(`[data-beat="${id}"]`).waitFor();
 const ready=async()=>assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),true);
 for(const width of [1366,390]) {
  await page.setViewportSize({width,height:width===390?844:900});
  await serverDb.doc(`storyProgress/${uid}_${course}`).delete();
  for(const marker of (await serverDb.collection('learningRewards').where('uid','==',uid).get()).docs)await marker.ref.delete();
  await completeStoryChapter(uid,{courseId:course,chapterId:'ch_00_prologue'});
  await page.goto('http://127.0.0.1:4183/?user=story_first&chapter=ch_01_motion');
  await page.evaluate(()=>{localStorage.clear();});await page.reload();
  await beat('signal');await click('Сигналды бақылау');
  await beat('search');await click('Сигнал 01');assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);await click('Сигнал 02');await ready();await next();
  await beat('coordinate');await page.getByRole('slider',{name:'Көшедегі маркер'}).fill('40');await ready();await next();
  await beat('moved');await click('Келесі сигналды қабылдау');await next();
  await beat('trail');for(const [i,id]of ['A','B','C','D'].entries())await click(`Камера ${id} · 00:0${i+1}`);await ready();await next();
  await beat('routes');await node('A');await node('D');await page.getByRole('button',{name:/^Айналма жол/}).click();for(const id of ['A','B','C','D'])await node(id);await click('Жүрген жолы әртүрлі');await ready();
  await page.screenshot({path:artifacts+`/routes-${width}.png`});await page.reload();await beat('routes');await ready();await next();
  await beat('displacement');await node('A');await node('D');await click('Орын ауыстыру — A → D жебесі');await next();
  await beat('platform');await click('Ғимараттан қарау');await click('Платформадан қарау');await click('Бақылаушыға байланысты');await ready();await next();
  await beat('track');await click('Ғимарат камерасы');await page.getByRole('button',{name:/^Бастапқы орынды белгіле/}).click();await node('A');await page.getByRole('button',{name:/^Соңғы орынды белгіле/}).click();await node('D');for(const id of ['A','B','C','D'])await node(id);await node('A');await node('D');await ready();await next();
  await beat('repair');await page.getByRole('button',{name:/01 · Панельді ашу/}).click();await page.getByRole('button',{name:/02 · Контактіні жалғау/}).click();await page.getByRole('button',{name:/03 · Жадты іске қосу/}).click();await next();
  await beat('recording');await click('Пойыз желісіне →');await beat('complete');await click('Фрагментті сақтау');await page.getByRole('button',{name:'CH02 · RUNAWAY TRAIN →',exact:true}).waitFor();
  const saved=await progress(course);assert.ok(saved.completedChapterIds.includes('ch_01_motion'));assert.equal(saved.chapterStates.ch_02_velocity.status,'available');assert.equal(saved.totalXpEarned,80);assert.equal(saved.chapterStates.ch_01_motion.choiceMemory.savedDrone,'yes');
  await page.screenshot({path:artifacts+`/complete-${width}.png`});
  assert.equal(await page.locator('.ld-environment img').evaluate((im:any)=>im.naturalWidth>0),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await click('CH02 · RUNAWAY TRAIN →');await page.locator('[data-train-beat=route]').waitFor();await page.evaluate(()=>localStorage.clear());await page.reload();const again=await progress(course);assert.ok(again.completedChapterIds.includes('ch_01_motion'));assert.equal(again.totalXpEarned,80);
  console.log(`PASS CH01 ${width}: all 12 scenes, local reload, completion API, server reload, CH02 unlock, image loading`);
 }
 for(const name of ['nexus-city-route','nexus-transit-platform','lost-sector','drone-recovery-closeup'])for(const suffix of ['-768.webp','-1280.webp','-1672.webp','.jpg'])assert.equal((await fetch('http://127.0.0.1:4183/story/project-zero/ch01/'+name+suffix)).status,200);
 assert.deepEqual(failures,[]);console.log('PASS: all 16 raster files HTTP 200, no browser errors');
} finally {await browser.close();server.close();await serverDb.terminate();setTimeout(()=>process.exit(),50);}
