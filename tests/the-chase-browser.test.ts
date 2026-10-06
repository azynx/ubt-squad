
// Local-only integration harness. Never uses the app's production Firebase configuration.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_PROJECT_ID=demo-ubt-p0
// FIRESTORE_DATABASE_ID=(default) PLAYWRIGHT_MODULE=<absolute path to playwright/index.mjs>
// node --import tsx tests/the-chase-browser.test.ts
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
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/episodeZero.css', 'utf8') + readFileSync('src/components/story/lostDrone.css', 'utf8') + readFileSync('src/components/story/runawayTrain.css', 'utf8') + readFileSync('src/components/story/theChase.css', 'utf8')));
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
const artifacts = '../../outputs/ch03-the-chase'; mkdirSync(artifacts, { recursive: true });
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
 const beat=async(id:string)=>page.locator(`[data-chase-beat="${id}"]`).waitFor();
 const next=()=>click('Жалғастыру →');
 const seconds=async(n:number)=>{for(let i=0;i<n;i++)await click('Келесі қадам');};
 const idle=()=>page.waitForFunction(()=>document.querySelector('.tc-shell')?.getAttribute('data-playing')==='false',null,{timeout:26000});
 const watch=async(name:string,n:number,mobile:boolean)=>{await click(name);if(mobile)await seconds(n);else await idle();};
 const fill=(name:string,value:string)=>page.getByRole('slider',{name,exact:true}).fill(value);
 for(const width of [1366,390]){
  const mobile=width===390;
  touch=mobile;
  await page.setViewportSize({width,height:mobile?844:900});await page.emulateMedia({reducedMotion:mobile?'reduce':'no-preference'});
  await serverDb.doc(`storyProgress/${uid}_${course}`).delete();
  for(const marker of (await serverDb.collection('learningRewards').where('uid','==',uid).get()).docs)await marker.ref.delete();
  for(const ch of ['ch_00_prologue','ch_01_motion','ch_02_velocity'])await completeStoryChapter(uid,{courseId:course,chapterId:ch});
  await page.goto('http://127.0.0.1:4183/?user=story_first&chapter=ch_03_acceleration');await page.evaluate(()=>localStorage.clear());await page.reload();await beat('launch');
  assert.equal(await page.evaluate(()=>(window as any).testAudioElements.length),0,'audio cannot start on mount');
  await click('Дыбыс');await click('Дыбысты қосу');await click('Дыбыс');await click('CHASE');await next();
  await beat('contact');await watch('Іздерді бақылау',4,mobile);await click('A · Тең іздер');assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);await click('B · Аралық өседі');await next();
  await beat('mistake');await watch('Нысананы бақылау',3,mobile);await next();
  await beat('push');if(mobile)await setTestRules(true);await watch('Жетекті тексеру',4,mobile);assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);
  await fill('DRIVE','60');await fill('STABILITY','25');await fill('COOLING','15');await watch('Қайта байқап көру',4,mobile);
  await page.evaluate(()=>(window as any).flushBookmarks('physics_project_zero'));await page.reload();await beat('push');assert.equal(await page.getByRole('slider',{name:'DRIVE',exact:true}).inputValue(),'60');if(mobile)await setTestRules(false);await next();
  await beat('trace');await watch('TIME TRACE іске қосу',4,mobile);await click('32 м/с');assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);await click('34 м/с');await next();
  await beat('shortcut');await fill('Үдеу режимі · м/с²','3');await watch('Сервис жолын тексеру',4,mobile);await next();
  await beat('drop');await fill('Тяга · м/с²','6');await watch('Қақпаға қарай жүру',mobile?6:0,mobile);assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);
  await fill('Тяга · м/с²','4');await click('Қайта байқап көру');
  if(mobile)await seconds(2);else await page.waitForFunction(()=>Number(document.querySelector('[data-testid=chase-clock]')?.textContent?.split(' ')[0])>=.5);
  await click('Пауза');const pausedClock=await page.getByTestId('chase-clock').textContent();await page.waitForTimeout(250);assert.equal(await page.getByTestId('chase-clock').textContent(),pausedClock);
  assert.equal(await page.evaluate(()=>(window as any).testAudioElements.every((a:any)=>a.paused)),true,'pause stops chapter audio');await click('Жалғастыру');
  if(mobile)await seconds(4);else await idle();await page.screenshot({path:artifacts+`/gate-${width}.png`,fullPage:true});await next();
  await beat('brake');await fill('Тежеу · м/с²','-5');await watch('Бұрылысты тексеру',4,mobile);await next();
  await beat('decoy');await click('Қайта сканерлеу');if(mobile)await seconds(4);else await idle();assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);
  await click('Қайта байқап көру');await click('Оң жақ · +4 м/с әр секунд');await next();
  await beat('signal');await fill('Болжам нүктесі · м','40');await click('Нүктені белгілеу');assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);
  const point=await page.locator('.tc-road svg').evaluate((svg:any)=>{const p=svg.createSVGPoint();p.x=210;p.y=65;const result=p.matrixTransform(svg.getScreenCTM());return{x:result.x,y:result.y};});
  if(mobile)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
  assert.equal(await page.getByRole('slider',{name:'Болжам нүктесі · м',exact:true}).inputValue(),'96');await click('Нүктені белгілеу');await next();
  await beat('intercept');await click('EXECUTE');assert.equal(await page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled(),false);await fill('Перехват үдеуі · м/с²','2');await fill('Кездесу уақыты · s','4');await watch('EXECUTE',4,mobile);await page.screenshot({path:artifacts+`/intercept-${width}.png`,fullPage:true});await next();
  await beat('empty');await click('Таратқышты ашу');await click('Фрагментті сақтау');await watch('Координатаны ашу',20,mobile);
  assert.equal(await page.locator('.tc-art img').evaluate((im:any)=>im.naturalWidth>0),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  loseCompletionResponse=mobile;await click('CH03 аяқтау · +70 XP');
  if(mobile){await page.getByRole('button',{name:'Қайта сақтау',exact:true}).waitFor();loseCompletionResponse=false;await click('Қайта сақтау');}
  await page.getByRole('button',{name:'CH04 · FORCE COLLISION →',exact:true}).waitFor();
  const saved=await progress(course);assert.ok(saved.completedChapterIds.includes('ch_03_acceleration'));assert.equal(saved.chapterStates.ch_04_newton.status,'available');assert.equal(saved.totalXpEarned,210);
  const again=await completeStoryChapter(uid,{courseId:course,chapterId:'ch_03_acceleration'});assert.equal(again.xpAwarded,0);assert.equal(again.progress.totalXpEarned,210);
  await page.screenshot({path:artifacts+`/complete-${width}.png`,fullPage:true});await click('CH04 · FORCE COLLISION →');await page.getByRole('dialog',{name:'PROJECT ZERO · CH04 FORCE COLLISION',exact:true}).waitFor();
  await page.evaluate(()=>localStorage.clear());await page.reload();const reloaded=await progress(course);assert.equal(reloaded.chapterStates.ch_03_acceleration.status,'completed');assert.equal(reloaded.totalXpEarned,210);
  console.log(`PASS CH03 ${width}: 12 scenes, wrong/retry, timed gate, pause/audio, reload, 70 XP once, CH04 entry`);
 }
 const manifest=JSON.parse(readFileSync('public/story/project-zero/ch03/audio/sources.json','utf8'));
 for(const name of ['nexus-expressway','ghostline-tunnel','empty-transmitter'])for(const suffix of ['-768.webp','-1280.webp','-1672.webp','.jpg']){const response=await fetch('http://127.0.0.1:4183/story/project-zero/ch03/'+name+suffix);assert.equal(response.status,200);await response.arrayBuffer();}
 for(const asset of manifest.assets){const response=await fetch('http://127.0.0.1:4183/story/project-zero/ch03/audio/'+asset.file);assert.equal(response.status,200);await response.arrayBuffer();await page.evaluate(async(file:string)=>{const ctx=new AudioContext();const data=await fetch('/story/project-zero/ch03/audio/'+file).then(r=>r.arrayBuffer());const audio=await ctx.decodeAudioData(data);if(!(audio.duration>0))throw Error('Empty audio');await ctx.close();},asset.file);}
 assert.deepEqual(failures,[]);console.log('PASS: 12 image URLs, 7 local licensed audio files decode, no browser errors');
}catch(error){console.error('Browser errors:',failures);console.error(await page.locator('body').innerText());await page.screenshot({path:artifacts+'/failure.png',fullPage:true});throw error;}
finally{await browser.close();server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await serverDb.terminate();}
