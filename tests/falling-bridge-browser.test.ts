
// Local-only integration harness. Never uses the app's production Firebase configuration.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_PROJECT_ID=demo-ubt-p0
// FIRESTORE_DATABASE_ID=(default) PLAYWRIGHT_MODULE=<absolute path to playwright/index.mjs>
// node --import tsx tests/falling-bridge-browser.test.ts
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import express from 'express';
import { request as httpRequest } from 'node:http';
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
    export const db=getFirestore(app);connectFirestoreEmulator(db,'127.0.0.1',${process.env.BRIDGE_WEBKIT==='1'?4185:8085},{mockUserToken:{sub:uid,user_id:uid}});
    const token=btoa(JSON.stringify({alg:'none',typ:'JWT'}))+'.'+btoa(JSON.stringify({sub:uid,aud:'demo-ubt-p0'}))+'.';
    export const auth={currentUser:{uid,getIdToken:async()=>token},authStateReady:async()=>{}};
    export const isFirestoreQuotaExceeded=()=>!!window.testQuota;export const isQuotaExceededError=()=>false;export const setFirestoreQuotaExceeded=()=>{};export const handleFirestoreError=(err)=>{throw err;};export const OperationType={};
  ` }));
} }] });
const app = express();
// Same-origin streaming proxy avoids Windows WebKit's cross-port WebChannel
// CORS crash; requests still reach the real demo Firestore emulator/rules.
app.use('/google.firestore.v1.Firestore', (req,res)=>{
  const upstream=httpRequest({hostname:'127.0.0.1',port:8085,path:req.originalUrl,method:req.method,headers:{...req.headers,host:'127.0.0.1:8085'}}, response=>{res.writeHead(response.statusCode||502,response.headers);response.pipe(res);});
  upstream.on('error',()=>{if(!res.headersSent)res.status(502).end();else res.end();});
  req.on('aborted',()=>upstream.destroy());res.on('close',()=>upstream.destroy());req.pipe(upstream);
});
app.use(express.json());
assert.equal(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text.includes('grand-runway'), false, 'production Firebase must not be bundled in the test harness');
app.get('/', (_req, res) => res.type('html').send('<!doctype html><html lang="kk"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><body style="margin:0;background:#050d18;color:white"><div id="root"></div><script src="/story-harness.js"></script></body></html>'));
app.get('/story-harness.js', (_req, res) => res.type('js').send(browserBuild.outputFiles.find(f => f.path.endsWith('.js'))!.text));
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/episodeZero.css', 'utf8') + readFileSync('src/components/story/lostDrone.css', 'utf8') + readFileSync('src/components/story/runawayTrain.css', 'utf8') + readFileSync('src/components/story/theChase.css', 'utf8') + readFileSync('src/components/story/fallingBridge.css', 'utf8')));
app.use('/story', express.static('public/story'));
let failCompletion = false;
let loseCompletionResponse = false;
app.use('/api', createRequireFirebaseAuth(async token => {const uid=JSON.parse(Buffer.from(token.split('.')[1],'base64').toString()).sub;if(!['story_first','story_second','story_reduced'].includes(uid))throw Error('invalid test user');return {uid} as any;}));
app.use('/api/story/complete-chapter',(req,res,next)=>{if(failCompletion){res.status(503).json({error:'Injected unavailable completion backend'});return;}const json=res.json.bind(res);res.json=(value:any)=>loseCompletionResponse&&value.progress?res.status(503)&&json({error:'Lost completion response'}):json(value);next();});
registerTrustedMutations(app);
const server = app.listen(4185, '127.0.0.1');
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const safari=process.env.BRIDGE_WEBKIT==='1';
const browser = safari ? await webkit.launch({headless:true}) : await chromium.launch({ executablePath: process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const failures: string[] = [];
const artifacts = '../../outputs/ch05-falling-bridge'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext(safari ? {...devices['iPhone 13'], reducedMotion:'reduce'} : { viewport: { width: 390, height: 844 }, hasTouch: true });
const page = await context.newPage();
await page.addInitScript(`window.testAudioElements=[];const NativeElement=window.Audio;window.Audio=function(...args){const audio=new NativeElement(...args);window.testAudioElements.push(audio);return audio;};window.storyAudioContexts=[];const NativeAudio=window.AudioContext||window.webkitAudioContext;if(NativeAudio){window.AudioContext=function(...args){const ctx=new NativeAudio(...args);window.storyAudioContexts.push(ctx);return ctx;};}`);
page.on('pageerror', (error: Error) => failures.push(error.message));
let touch = false;
const click = (name: string) => touch ? page.getByRole('button',{name,exact:true}).tap() : page.getByRole('button',{name,exact:true}).click();
const progress = (course: string) => page.evaluate((course: string)=>(window as any).readProgress(course),course);
const reloadFromServer = async(course:string,chapter:string,next:string) => {
  await page.evaluate(()=>{for(const key of Object.keys(localStorage))if(key.startsWith('squad_story_'))localStorage.removeItem(key);});
  await page.goto(`http://127.0.0.1:4185/?user=story_first&course=${course}`);
  await page.getByText(course==='history_chronicle'?'Жоғалған байланыс':'Ояну',{exact:true}).first().waitFor();
  const saved=await progress(course);assert.ok(saved.completedChapterIds.includes(chapter));assert.equal(saved.chapterStates[chapter].status,'completed');assert.equal(saved.chapterStates[next].status,'available');
};
try {
 const course='physics_project_zero',uid='story_first';
 const beat=async(id:string)=>page.locator(`[data-bridge-beat="${id}"]`).waitFor();
 const next=()=>click('Жалғастыру →');
 const fill=(name:string,value:string)=>page.getByRole('slider',{name,exact:true}).fill(value);
 const enabled=()=>page.getByRole('button',{name:'Жалғастыру →',exact:true}).isEnabled();
 const seconds=async(n:number)=>{for(let i=0;i<n;i++)await click('Келесі секунд');};
 for(const width of safari?[390]:[1366,390]){
  const mobile=width===390;touch=mobile;
  await page.setViewportSize({width,height:mobile?844:900});await page.emulateMedia({reducedMotion:mobile?'reduce':'no-preference'});
  await serverDb.doc(`storyProgress/${uid}_${course}`).delete();
  for(const marker of (await serverDb.collection('learningRewards').where('uid','==',uid).get()).docs)await marker.ref.delete();
  for(const ch of ['ch_00_prologue','ch_01_motion','ch_02_velocity','ch_03_acceleration','ch_04_newton'])await completeStoryChapter(uid,{courseId:course,chapterId:ch});
  await assert.rejects(()=>completeStoryChapter(uid,{courseId:course,chapterId:'ch_05_forces'}),/Bridge evidence/);
  await page.goto('http://127.0.0.1:4185/?user=story_first&chapter=ch_05_forces');await page.evaluate(()=>localStorage.clear());await page.reload();await beat('tilt');
  assert.equal(await page.evaluate(()=>(window as any).testAudioElements.length),0,'audio is gesture-gated');
  if(!safari){await click('Дыбыс');await click('Дыбысты қосу');await click('Дыбыс');}
  await click('Жүк тірекке жақын');assert.equal(await enabled(),false);await click('Сол жүк шетте');await next();
  await beat('load');await click('Тұрақтылықты тексеру');assert.equal(await enabled(),false);if(!safari)await page.waitForFunction(()=>(window as any).testAudioElements.some((a:any)=>!a.paused));
  if(mobile)await fill('Жүк орны','-2');
  else {
    const box=await page.getByTestId('bridge-module').boundingBox();
    const point=await page.locator('.fb-deck').evaluate((g:any)=>{const p=g.ownerSVGElement.createSVGPoint();p.x=320;p.y=187;const r=p.matrixTransform(g.getScreenCTM());return{x:r.x,y:r.y};});
    await page.mouse.move(box!.x+box!.width/2,box!.y+box!.height/2);await page.mouse.down();await page.mouse.move(point.x,point.y,{steps:12});await page.mouse.up();
    assert.ok(Number(await page.getByRole('slider',{name:'Жүк орны',exact:true}).inputValue())<=-2,'native pointer drag moves the load');
  }
  await click('Тұрақтылықты тексеру');assert.equal(await enabled(),true);await next();
  await beat('lever');await fill('Әсер нүктесі','6');await click('Итергішті қосу');await next();
  await beat('core');await fill('Жүк орны','-3');await click('Тұрақтылықты тексеру');
  if(mobile)await setTestRules(true);
  await page.evaluate(()=>(window as any).flushBookmarks('physics_project_zero'));await page.reload();await beat('core');
  assert.equal(await page.getByRole('slider',{name:'Жүк орны',exact:true}).inputValue(),'-3');assert.equal(await enabled(),true);
  if(mobile)await setTestRules(false);await next();
  await beat('cable');await fill('Сол трос','90');await fill('Оң трос','110');await click('Тростарды теңгеру');await next();
  await beat('ghost');assert.equal(await page.getByRole('button',{name:'Резервтік тіректі қосу',exact:true}).isEnabled(),false);await click('GHOST басқаруын оқшаулау');await click('Резервтік тіректі қосу');await next();
  await beat('bus');await click('Құтқаруды бастау');
  if(mobile){await seconds(40);assert.equal(await enabled(),false);await click('Қайта құтқару');}
  await click('Пауза');await page.waitForTimeout(100);const clock=await page.getByTestId('bridge-clock').textContent();await page.waitForTimeout(250);assert.equal(await page.getByTestId('bridge-clock').textContent(),clock);
  assert.equal(await page.evaluate(()=>(window as any).testAudioElements.every((a:any)=>a.paused)),true);await click('Жалғастыру');
  await fill('Қарсы жүк орны','-4');await click('Қарсы тіректі қосу');
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForTimeout(100);const hiddenClock=await page.getByTestId('bridge-clock').textContent();await page.waitForTimeout(250);assert.equal(await page.getByTestId('bridge-clock').textContent(),hiddenClock);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
  await page.screenshot({path:artifacts+`/bus-${safari?'webkit-':''}${width}.png`,fullPage:true});
  if(mobile)await seconds(30);else await page.waitForFunction(()=>document.querySelector('[data-bridge-beat=bus]')?.getAttribute('data-rescued')==='true',null,{timeout:38000});
  await next();await beat('stakes');await click('Төмендегі энергия желісін қарау');await next();
  await beat('counterweight');await fill('Блок орны','-6');await click('Блокты бекіту');assert.equal(await enabled(),false);await click('4 т блок');await click('Блокты бекіту');assert.equal(await enabled(),true);
  await page.screenshot({path:artifacts+`/counterweight-${safari?'webkit-':''}${width}.png`,fullPage:true});await next();
  await beat('balance');await fill('Сол тірек','80');await fill('Оң тірек','120');await click('Синхрондауды бастау');
  if(mobile)await seconds(3);else await page.waitForTimeout(3200);assert.equal(await enabled(),false,'force balance alone cannot finish');
  await fill('Сол тірек','100');await fill('Оң тірек','100');
  if(mobile)await seconds(3);else await page.getByRole('button',{name:'Жалғастыру →',exact:true}).waitFor({state:'visible'});
  await page.waitForFunction(()=>{const b=Array.from(document.querySelectorAll('button')).find(x=>x.textContent==='Жалғастыру →');return b&&!b.disabled;},null,{timeout:12000});await next();
  await beat('log');for(const name of ['Масса есебі','Жүк орындары','Апат нүктелері'])await click(name);await next();
  await beat('below');await click('Энергия көзін ашу');await page.screenshot({path:artifacts+`/core-${safari?'webkit-':''}${width}.png`,fullPage:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.equal(await page.evaluate(()=>Array.from(document.querySelectorAll('button')).every(b=>b.getBoundingClientRect().height>=44||b.getBoundingClientRect().height===0)),true);
  failCompletion=!mobile;loseCompletionResponse=mobile;await click('CH05 аяқтау · +80 XP');await page.getByRole('button',{name:'Қайта сақтау',exact:true}).waitFor();
  failCompletion=false;loseCompletionResponse=false;await click('Қайта сақтау');await page.getByRole('button',{name:'CH06 · ENERGY CORE →',exact:true}).waitFor();
  const saved=await progress(course);assert.ok(saved.completedChapterIds.includes('ch_05_forces'));assert.equal(saved.chapterStates.ch_06_energy.status,'available');assert.equal(saved.totalXpEarned,370);
  const again=await completeStoryChapter(uid,{courseId:course,chapterId:'ch_05_forces'});assert.equal(again.xpAwarded,0);
  await page.screenshot({path:artifacts+`/complete-${safari?'webkit-':''}${width}.png`,fullPage:true});await click('CH06 · ENERGY CORE →');await page.getByRole('dialog',{name:'PROJECT ZERO · CH06 HEART OF NEXUS',exact:true}).waitFor();
  await page.evaluate(()=>localStorage.clear());await page.reload();const reloaded=await progress(course);assert.equal(reloaded.chapterStates.ch_05_forces.status,'completed');assert.equal(reloaded.totalXpEarned,370);
  console.log(`PASS CH05 ${safari?'WebKit/iPhone':'Edge'} ${width}: 12 scenes, drag, retries, pause/hidden, save reload, 80 XP once, CH06 entry`);
 }
 const manifest=JSON.parse(readFileSync('public/story/project-zero/ch03/audio/sources.json','utf8'));
 if(!safari)for(const asset of manifest.assets){const response=await fetch('http://127.0.0.1:4185/story/project-zero/ch03/audio/'+asset.file);assert.equal(response.status,200);await response.arrayBuffer();await page.evaluate(async(file:string)=>{const ctx=new AudioContext();const data=await fetch('/story/project-zero/ch03/audio/'+file).then(r=>r.arrayBuffer());const audio=await ctx.decodeAudioData(data);if(!(audio.duration>0))throw Error('Empty audio');await ctx.close();},asset.file);}
 assert.deepEqual(failures,[]);console.log(safari?'PASS: WebKit muted gameplay; native audio remains unverified on this Windows host':'PASS: local audio playback/decode, no page errors');
}catch(error){console.error('Browser errors:',failures);if(!page.isClosed()){console.error(await page.locator('body').innerText().catch(()=>'<page crashed>'));await page.screenshot({path:artifacts+'/failure.png',fullPage:true}).catch(()=>{});}throw error;}
finally{await browser.close();server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await serverDb.terminate();}
