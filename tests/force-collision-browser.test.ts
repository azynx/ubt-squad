
// Local-only integration harness. Never uses the app's production Firebase configuration.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_PROJECT_ID=demo-ubt-p0
// FIRESTORE_DATABASE_ID=(default) PLAYWRIGHT_MODULE=<absolute path to playwright/index.mjs>
// node --import tsx tests/force-collision-browser.test.ts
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
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/episodeZero.css', 'utf8') + readFileSync('src/components/story/lostDrone.css', 'utf8') + readFileSync('src/components/story/runawayTrain.css', 'utf8') + readFileSync('src/components/story/theChase.css', 'utf8') + readFileSync('src/components/story/forceCollision.css', 'utf8')));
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
const artifacts = '../../outputs/ch04-force-collision'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
const page = await context.newPage();
await page.addInitScript(`window.testAudioElements=[];const NativeElement=window.Audio;window.Audio=class extends NativeElement {constructor(...args){super(...args);window.testAudioElements.push(this);}};window.storyAudioContexts=[]; const NativeAudio=window.AudioContext; window.AudioContext=class extends NativeAudio {constructor(...args){super(...args);window.storyAudioContexts.push(this);}};`);
page.on('pageerror', (error: Error) => failures.push(error.message));
let touch = false;
const click = (name: string) => touch ? page.getByRole('button',{name,exact:true}).tap() : page.getByRole('button',{name,exact:true}).click();
const progress = (course: string) => page.evaluate((course: string)=>(window as any).readProgress(course),course);
const reloadFromServer = async(course:string,chapter:string,next:string) => {
  await page.evaluate(()=>{for(const key of Object.keys(localStorage))if(key.startsWith('squad_story_'))localStorage.removeItem(key);});
  await page.goto(`http://127.0.0.1:4183/?user=story_first&course=${course}`);
  await page.getByText(course==='history_chronicle'?'Жоғалған байланыс':'Ояну',{exact:true}).first().waitFor();
  const saved=await progress(course);assert.ok(saved.completedChapterIds.includes(chapter));assert.equal(saved.chapterStates[chapter].status,'completed');assert.equal(saved.chapterStates[next].status,'available');
};
try {
 const course='physics_project_zero',uid='story_first';
 const beat=async(id:string)=>page.locator(`[data-force-beat="${id}"]`).waitFor();
 const next=()=>click('Жалғастыру →');
 const seconds=async(n:number)=>{for(let i=0;i<n*2;i++)await click('Келесі қадам');};
 const idle=()=>page.waitForFunction(()=>document.querySelector('.fc-shell')?.getAttribute('data-playing')==='false');
 const watch=async(n:number,mobile:boolean)=>{const button=page.locator('.fc-console .fc-primary').first();if(touch)await button.tap();else await button.click();if(mobile)await seconds(n);else await idle();};
 const fill=(name:string,value:string)=>page.getByRole('slider',{name,exact:true}).fill(value);
 const notSolved=async()=>assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);
 for(const width of [1366,390]){
  const mobile=width===390;touch=mobile;
  await page.setViewportSize({width,height:mobile?844:900});await page.emulateMedia({reducedMotion:mobile?'reduce':'no-preference'});
  await serverDb.doc(`storyProgress/${uid}_${course}`).delete();
  for(const marker of (await serverDb.collection('learningRewards').where('uid','==',uid).get()).docs)await marker.ref.delete();
  for(const ch of ['ch_00_prologue','ch_01_motion','ch_02_velocity','ch_03_acceleration'])await completeStoryChapter(uid,{courseId:course,chapterId:ch});
  await page.goto('http://127.0.0.1:4183/?user=story_first&chapter=ch_04_newton');await page.evaluate(()=>localStorage.clear());await page.reload();await beat('warning');
  assert.equal(await page.evaluate(()=>(window as any).testAudioElements.length),0,'audio cannot start before gesture');
  await click('Дыбыс');await click('Дыбысты қосу');await click('Дыбыс');await watch(2,mobile);await next();
  await beat('lines');await fill('Сол магнит · Н','1200');await watch(2,mobile);await notSolved();await fill('Сол магнит · Н','600');await watch(2,mobile);await next();
  await beat('balance');await fill('Екі магнит · Н','600');await watch(2,mobile);await notSolved();await fill('Екі магнит · Н','1200');await watch(2,mobile);
  assert.match(await page.locator('.fc-readout').innerText(),/v 8.0.*a 0.0/);await next();
  await beat('mass');if(mobile)await setTestRules(true);await fill('Ортақ force pulse · Н','1200');await click('Екі массаны итеру');
  if(mobile)await seconds(.5);else await page.waitForFunction(()=>Number(document.querySelector('[data-testid=force-clock]')?.textContent?.split(' ')[0])>=.4);
  await click('Пауза');const pausedClock=await page.getByTestId('force-clock').textContent();await page.waitForTimeout(250);assert.equal(await page.getByTestId('force-clock').textContent(),pausedClock);
  assert.equal(await page.evaluate(()=>(window as any).testAudioElements.every((a:any)=>a.paused)),true);await click('Жалғастыру');if(mobile)await seconds(1.5);else await idle();
  await page.evaluate(()=>(window as any).flushBookmarks('physics_project_zero'));await page.reload();await beat('mass');assert.equal(await page.getByRole('slider',{name:'Ортақ force pulse · Н',exact:true}).inputValue(),'1200');if(mobile)await setTestRules(false);await next();
  await beat('split');await watch(4,mobile);await notSolved();await fill('A · 800 кг · %','40');await fill('B · 700 кг · %','35');await fill('C · 500 кг · %','25');await watch(4,mobile);await next();
  await beat('friction');await watch(3,mobile);await notSolved();await click('Кедір-бұдыр алаң · μ=0.4');await watch(3,mobile);assert.match(await page.locator('.fc-readout').innerText(),/v 0.0.*STOP 8.0/);await next();
  await beat('reaction');await watch(2,mobile);await next();
  await beat('ghost');await watch(2,mobile);await notSolved();await click('A бағытын қайтару · OFF');await click('B бағытын қайтару · OFF');await watch(2,mobile);
  await page.screenshot({path:artifacts+`/ghost-${width}.png`,fullPage:true});await next();
  await beat('collision');await watch(3,mobile);await notSolved();await fill('Бүйір күш · Н','600');await click('Екінші модуль: үйкеліс · OFF');await watch(3,mobile);await page.screenshot({path:artifacts+`/collision-${width}.png`,fullPage:true});await next();
  await beat('world');await click('A: rough surface · OFF');await click('B: бүйірлік жол · OFF');await click('C: тең күштер · OFF');await watch(8,mobile);await notSolved();await click('C: соңғы тежегіш · OFF');await watch(8,mobile);await next();
  await beat('silence');assert.equal(await page.evaluate(()=>(window as any).testAudioElements.filter((a:any)=>a.loop).every((a:any)=>a.paused)),true,'silence stops music and engine');await click('Журналды ашу');await next();
  await beat('bridge');await watch(4,mobile);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  loseCompletionResponse=mobile;await click('CH04 аяқтау · +80 XP');
  if(mobile){await page.getByRole('button',{name:'Қайта сақтау',exact:true}).waitFor();loseCompletionResponse=false;await click('Қайта сақтау');}
  await page.getByRole('button',{name:'CH05 · FALLING BRIDGE →',exact:true}).waitFor();
  const saved=await progress(course);assert.ok(saved.completedChapterIds.includes('ch_04_newton'));assert.equal(saved.chapterStates.ch_05_forces.status,'available');assert.equal(saved.totalXpEarned,290);
  const again=await completeStoryChapter(uid,{courseId:course,chapterId:'ch_04_newton'});assert.equal(again.xpAwarded,0);assert.equal(again.progress.totalXpEarned,290);
  await page.screenshot({path:artifacts+`/complete-${width}.png`,fullPage:true});await click('CH05 · FALLING BRIDGE →');await page.getByRole('dialog',{name:'PROJECT ZERO · CH05 FALLING BRIDGE',exact:true}).waitFor();await page.locator('[data-bridge-beat=tilt]').waitFor();
  await page.evaluate(()=>localStorage.clear());await page.reload();const reloaded=await progress(course);assert.equal(reloaded.chapterStates.ch_04_newton.status,'completed');assert.equal(reloaded.totalXpEarned,290);
  console.log(`PASS CH04 ${width}: twelve scenes, force evidence, retries, inertia, pause/audio, denied bookmark reload, 80 XP once, CH05 entry`);
 }
 const manifest=JSON.parse(readFileSync('public/story/project-zero/ch04/audio/sources.json','utf8'));
 for(const asset of manifest.assets){const response=await fetch('http://127.0.0.1:4183/story/project-zero/ch04/audio/'+asset.file);assert.equal(response.status,200);await response.arrayBuffer();await page.evaluate(async(file:string)=>{const ctx=new AudioContext();const data=await fetch('/story/project-zero/ch04/audio/'+file).then(r=>r.arrayBuffer());const audio=await ctx.decodeAudioData(data);if(!(audio.duration>0))throw Error('Empty audio');await ctx.close();},asset.file);}
 assert.deepEqual(failures,[]);console.log('PASS: new licensed local audio decodes; no page errors');
}catch(error){console.error('Browser errors:',failures);console.error(await page.locator('body').innerText());await page.screenshot({path:artifacts+'/failure.png',fullPage:true});throw error;}
finally{await browser.close();server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await serverDb.terminate();}
