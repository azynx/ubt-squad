
// Local-only integration harness. Never uses the app's production Firebase configuration.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_PROJECT_ID=demo-ubt-p0
// FIRESTORE_DATABASE_ID=(default) PLAYWRIGHT_MODULE=<absolute path to playwright/index.mjs>
// node --import tsx tests/runaway-train-browser.test.ts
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
const artifacts = '../../outputs/ch02-runaway-train'; mkdirSync(artifacts, { recursive: true });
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
 const beat=async(id:string)=>page.locator(`[data-train-beat="${id}"]`).waitFor();
 const next=async()=>click('Жалғастыру →');
 const seconds=async(n:number)=>{for(let i=0;i<n;i++)await click('Келесі секунд +1');};
 const idle=async()=>page.waitForFunction(()=>document.querySelector('.rt-shell')?.getAttribute('data-playing')==='false',null,{timeout:20000});
 const watch=async(name:string,n:number,mobile:boolean)=>{await click(name);if(mobile)await seconds(n);else await idle();};
 const place=async(name:string,slot:string,mobile:boolean)=>{const chip=page.getByRole('button',{name,exact:true}),target=page.getByRole('button',{name:slot,exact:true});if(mobile){await chip.tap();await target.tap();}else await chip.dragTo(target);};
 for(const width of [1366,390]) {
  const mobile=width===390;
  await page.setViewportSize({width,height:mobile?844:900});
  await page.emulateMedia({reducedMotion:mobile?'reduce':'no-preference'});
  await serverDb.doc(`storyProgress/${uid}_${course}`).delete();
  for(const marker of (await serverDb.collection('learningRewards').where('uid','==',uid).get()).docs)await marker.ref.delete();
  await completeStoryChapter(uid,{courseId:course,chapterId:'ch_00_prologue'});
  await completeStoryChapter(uid,{courseId:course,chapterId:'ch_01_motion'});
  await page.goto('http://127.0.0.1:4183/?user=story_first&chapter=ch_02_velocity');
  await page.evaluate(()=>localStorage.clear());await page.reload();await beat('route');
  if(mobile)await page.evaluate(()=>{(window as any).testQuota=true;});
  await watch('Сигналды ойнату',4,mobile);await click('ПОЙЫЗҒА ҚОСЫЛУ');
  await beat('observe');await page.getByRole('button',{name:'Орын 0 м',exact:true}).press('Enter');
  await click('5 секундты бақылау');
  if(mobile)await seconds(5);else {
    await page.waitForFunction(()=>Number(document.querySelector('.rt-readout strong')?.textContent?.split(' ')[0])>=1);
    await click('Пауза');await page.waitForTimeout(250);assert.equal(await page.getByRole('button',{name:'Жалғастыру',exact:true}).isVisible(),true);await click('Жалғастыру');await idle();
  }
  await page.getByRole('button',{name:'Орын 100 м',exact:true}).press('Enter');await next();
  await beat('compare');await watch('Екі пойызды іске қосу',6,mobile);await click('B · 70 м / 6 с');assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);await click('A · 120 м / 6 с');await next();
  await beat('formula');await place('ЖОЛ','Жол ұясы',mobile);await place('УАҚЫТ','Уақыт ұясы',mobile);await page.screenshot({path:artifacts+`/formula-${width}.png`});await page.reload();await beat('formula');await next();
  await beat('speed');await click('Жылдамдықты тексеру');assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);await page.getByRole('slider',{name:'Жылдамдықты баптау'}).fill('30');await watch('Жылдамдықты тексеру',5,mobile);await next();
  await beat('arrival');await page.getByRole('slider',{name:'Перехват таймері'}).fill('30');await watch('Таймерді іске қосу',30,mobile);await next();
  await beat('changing');await watch('Телеметрияны салыстыру',10,mobile);await next();
  await beat('average');await place('Бір учаске · 200 м','Жол ұясы',mobile);assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);await place('Барлық жол · 600 м','Жол ұясы',mobile);await place('Барлық уақыт · 20 s','Уақыт ұясы',mobile);await next();
  await beat('control');await place('Контакт','Тежегіш контактісі',mobile);await page.getByRole('slider',{name:'Қозғалтқыш көрсеткіші'}).fill('24');await click('Көрсеткіштерді салыстыру');await page.getByRole('slider',{name:'Бағыт арнасы'}).fill('42');await click('Арнаны қалпына келтіру');await click('Басқару журналын ашу');await page.screenshot({path:artifacts+`/control-${width}.png`,fullPage:true});await next();
  await beat('junction');await click('Телеметрияны іске қосу');await click('БҰРЫЛЫСТЫ ҚОСУ');await page.getByText('Ерте: бағыт арнасы әлі жабық. Қайта байқап көр.',{exact:true}).waitFor();await click('Қайта байқап көру');
  if(mobile){await seconds(10);await click('БҰРЫЛЫСТЫ ҚОСУ');await click('Қайта байқап көру');await seconds(7);}else await page.waitForFunction(()=>Number(document.querySelector('[data-testid=junction-clock]')?.textContent?.split(' ')[0])>=7.1);
  await click('БҰРЫЛЫСТЫ ҚОСУ');if(mobile)await seconds(5);else await idle();await page.screenshot({path:artifacts+`/junction-${width}.png`});await next();
  await beat('safe');await watch('Аялдауды бақылау',5,mobile);await click('Белгісіз файлды ашу');await page.getByText('GHOST',{exact:true}).waitFor();await next();
  await beat('chase');await watch('Сигнал бағытын анықтау',5,mobile);
  loseCompletionResponse=mobile;await click('Фрагментті сақтау · +60 XP');
  if(mobile){await page.getByRole('button',{name:'Қайта сақтау',exact:true}).waitFor();loseCompletionResponse=false;await click('Қайта сақтау');}
  await page.getByRole('button',{name:'CH03 · THE CHASE →',exact:true}).waitFor();
  const saved=await progress(course);assert.ok(saved.completedChapterIds.includes('ch_02_velocity'));assert.equal(saved.chapterStates.ch_03_acceleration.status,'available');assert.equal(saved.totalXpEarned,140);
  await page.screenshot({path:artifacts+`/complete-${width}.png`});assert.equal(await page.locator('.rt-art img').evaluate((im:any)=>im.naturalWidth>0),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await click('CH03 · THE CHASE →');await page.getByRole('dialog',{name:'PROJECT ZERO · CH03 THE CHASE',exact:true}).waitFor();
  await page.evaluate(()=>localStorage.clear());await page.reload();const reloaded=await progress(course);assert.ok(reloaded.completedChapterIds.includes('ch_02_velocity'));assert.equal(reloaded.totalXpEarned,140);assert.equal(reloaded.chapterStates.ch_03_acceleration.status,'available');
  console.log(`PASS CH02 ${width}: 12 scenes, drag/touch, wrong answers, early/late switch retry, reload, 60 XP once, CH03 unlock/entry`);
 }
 for(const name of ['route-02-cityline','train-control-room','emergency-junction','train-safe-platform'])for(const suffix of ['-768.webp','-1280.webp','-1672.webp','.jpg']){const response=await fetch('http://127.0.0.1:4183/story/project-zero/ch02/'+name+suffix);assert.equal(response.status,200);await response.arrayBuffer();}
 assert.deepEqual(failures,[]);console.log('PASS: all 16 new images HTTP 200 and no browser errors');
} catch(error) { await page.screenshot({path:artifacts+'/failure.png',fullPage:true});throw error; }
finally {await browser.close();server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await serverDb.terminate();}
