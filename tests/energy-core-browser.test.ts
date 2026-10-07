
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
    import {initializeApp} from 'firebase/app';import {getFirestore,connectFirestoreEmulator,terminate} from 'firebase/firestore';
    const uid=new URLSearchParams(location.search).get('user')||'story_first';
    const app=initializeApp({projectId:'demo-ubt-p0',apiKey:'demo-only',appId:'demo-story'},uid);
    export const db=getFirestore(app);window.stopTestFirestore=()=>terminate(db);connectFirestoreEmulator(db,'127.0.0.1',${process.env.ENERGY_WEBKIT==='1'?4187:8085},{mockUserToken:{sub:uid,user_id:uid}});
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
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/episodeZero.css', 'utf8') + readFileSync('src/components/story/lostDrone.css', 'utf8') + readFileSync('src/components/story/runawayTrain.css', 'utf8') + readFileSync('src/components/story/theChase.css', 'utf8') + readFileSync('src/components/story/fallingBridge.css', 'utf8') + readFileSync('src/components/story/energyCore.css','utf8')));
app.use('/story', express.static('public/story'));
let failCompletion = false;
let loseCompletionResponse = false;
app.use('/api', createRequireFirebaseAuth(async token => {const uid=JSON.parse(Buffer.from(token.split('.')[1],'base64').toString()).sub;if(!['story_first','story_second','story_reduced'].includes(uid))throw Error('invalid test user');return {uid} as any;}));
app.use('/api/story/complete-chapter',(req,res,next)=>{if(failCompletion){res.status(503).json({error:'Injected unavailable completion backend'});return;}const json=res.json.bind(res);res.json=(value:any)=>loseCompletionResponse&&value.progress?res.status(503)&&json({error:'Lost completion response'}):json(value);next();});
registerTrustedMutations(app);
const server = app.listen(4187, '127.0.0.1');
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const safari=process.env.ENERGY_WEBKIT==='1';
const browser = safari ? await webkit.launch({headless:true}) : await chromium.launch({ executablePath: process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const failures: string[] = [];
const artifacts = '../../outputs/ch06-heart-of-nexus'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext(safari ? {...devices['iPhone 13'], reducedMotion:'reduce'} : { viewport: { width: 390, height: 844 }, hasTouch: true });
const page = await context.newPage();
await page.addInitScript(`window.testAudioElements=[];const NativeElement=window.Audio;window.Audio=function(...args){const audio=new NativeElement(...args);window.testAudioElements.push(audio);return audio;};window.storyAudioContexts=[];const NativeAudio=window.AudioContext||window.webkitAudioContext;if(NativeAudio){window.AudioContext=function(...args){const ctx=new NativeAudio(...args);window.storyAudioContexts.push(ctx);return ctx;};}`);
page.on('pageerror',(e:Error)=>failures.push(e.stack||e.message));
const click=(name:string)=>page.getByRole('button',{name,exact:true}).click();
const fill=(name:string,value:number)=>page.getByRole('slider',{name,exact:true}).fill(String(value));
const beat=(id:string)=>page.locator(`[data-energy-beat="${id}"]`).waitFor();
const next=()=>click('Оқиғаны жалғастыру →');
const run=async(name='Механизмді іске қосу')=>{await click(name);if(await page.getByRole('button',{name:'Симуляцияны аяқтау',exact:true}).isVisible())await click('Симуляцияны аяқтау');await page.locator('[data-running="false"]').waitFor();};
const read=()=>page.evaluate(()=>(window as any).readProgress('physics_project_zero'));
const uid='story_first',course='physics_project_zero',chapterId='ch_06_energy';
try {
 for(const width of safari?[390]:[1366,390]){
  await page.setViewportSize({width,height:width===390?844:900});await page.emulateMedia({reducedMotion:'reduce'});
  // Seed only the local emulator with prior completed chapters; CH06 evidence is earned through UI.
  const now=new Date().toISOString(),chapters=SEASON_1_MECHANICS.chapters;
  await serverDb.doc(`storyProgress/${uid}_${course}`).set({userId:uid,courseId:course,seasonId:SEASON_1_MECHANICS.id,currentChapterId:chapterId,completedChapterIds:chapters.slice(0,6).map(ch=>ch.id),totalXpEarned:370,startedAt:now,lastPlayedAt:now,soundEnabled:false,chapterStates:Object.fromEntries(chapters.map((ch,i)=>[ch.id,{status:i<6?'completed':i===6?'available':'locked'}]))});
  for(const marker of (await serverDb.collection('learningRewards').where('uid','==',uid).get()).docs)await marker.ref.delete();
  await assert.rejects(()=>completeStoryChapter(uid,{courseId:course,chapterId}),/Energy ecosystem evidence/);
  await page.goto('http://127.0.0.1:4187/?user=story_first&chapter=ch_06_energy');await page.evaluate(()=>localStorage.clear());await page.evaluate(async()=>{await (window as any).stopTestFirestore();});await page.reload();await beat('pulse');
  assert.equal(await page.evaluate(()=>(window as any).testAudioElements.length),0);
  await page.screenshot({path:artifacts+`/pulse-${width}.png`,fullPage:true});
  if(!safari){await click('Дыбысты қосу');await page.waitForFunction(()=>(window as any).testAudioElements.some((a:any)=>!a.paused&&a.currentTime>0));}
  await click('Генераторды іске қосу');await click('Көтерілген жүкті зерттеу');await next();
  await beat('blackout');await fill('Аурухана',40);await fill('Көлік',40);await run();assert.equal(await page.getByRole('button',{name:'Оқиғаны жалғастыру →',exact:true}).count(),0);
  await fill('Аурухана',30);await fill('Көлік',15);await fill('Жарық',5);await run();await next();
  await beat('fall');assert.equal(await page.locator('.ec-discovery').count(),0);await run();assert.equal(await page.locator('.ec-discovery').count(),1);await fill('Биіктік',10);assert.equal(await page.getByTestId('energy-weight').getAttribute('y'),'90');
  if(width===1366){await page.emulateMedia({reducedMotion:'no-preference'});await click('Механизмді іске қосу');await page.waitForTimeout(350);await click('Кідірту');const time=await page.getByRole('timer').innerText();await page.waitForTimeout(350);assert.equal(await page.getByRole('timer').innerText(),time);await click('Жалғастыру');await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(150);const hiddenTime=await page.getByRole('timer').innerText();await page.waitForTimeout(250);assert.equal(await page.getByRole('timer').innerText(),hiddenTime);assert.equal(await page.evaluate(()=>(window as any).testAudioElements.some((a:any)=>!a.paused)),false);await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});await page.locator('[data-running="false"]').waitFor();await page.emulateMedia({reducedMotion:'reduce'});}else await run();
  await next();await beat('catch');await run();await page.screenshot({path:artifacts+`/heat-${width}.png`,fullPage:true});await click('Рекуператор');await run();await next();
  await beat('work');await run();await click('2:1 блок');await fill('Тарту күші',300);await fill('Арқан жолы',4);await run();await next();
  await beat('power');await fill('Орындау уақыты',3);await run();await next();
  await beat('ghost');await run();await click('Айналма арна');await run();await next();
  await beat('debt');await fill('Салқындату',26);await fill('Көлік',25);await fill('Ядро',30);await run();await next();
  await beat('drop');assert.equal(await page.locator('.ec-discovery').count(),0);await fill('Масса',100);await fill('Биіктік',2);await run();await fill('Масса',200);await fill('Биіктік',6);await run();await next();
  await beat('waste');for(const name of ['Жылу сенсоры','Дыбыс сенсоры','Пайдалы ағын сенсоры'])await click(name);await next();
  await beat('heart');const ports=['Көтерілген жүк','Қозғалыс','Генератор','Электр','Қала'];
  for(let i=0;i<4;i++){if(width===1366){const a=await page.getByRole('button',{name:ports[i]+' порты',exact:true}).boundingBox(),b=await page.getByRole('button',{name:ports[i+1]+' порты',exact:true}).boundingBox();assert.ok(a&&b);await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:10});await page.mouse.up();}else{await page.getByRole('button',{name:ports[i]+' порты',exact:true}).tap();await page.getByRole('button',{name:ports[i+1]+' порты',exact:true}).tap();}}
  await fill('Ағын реттегіші',1.2);await run('Жүректі іске қосу');assert.equal(await page.getByRole('button',{name:'Оқиғаны жалғастыру →',exact:true}).count(),0);
  await fill('Ағын реттегіші',.8);await run('Жүректі іске қосу');await page.screenshot({path:artifacts+`/heart-${width}.png`,fullPage:true});await next();
  await beat('impact');await run('Соқтығысты бақылау');await click('Журналдарды салыстыру');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  failCompletion=width===1366;loseCompletionResponse=width===390;await click('CH06 аяқтау · 90 XP');await page.getByRole('button',{name:'Сақтауды қайталау',exact:true}).waitFor();
  failCompletion=false;loseCompletionResponse=false;await click('Сақтауды қайталау');await page.getByRole('button',{name:'CH07 · ИМПУЛЬС →',exact:true}).waitFor();
  const progress=await read();assert.ok(progress.completedChapterIds.includes(chapterId));assert.equal(progress.chapterStates.ch_07_momentum.status,'available');assert.equal(progress.totalXpEarned,460);
  const again=await completeStoryChapter(uid,{courseId:course,chapterId,xp:9999});assert.equal(again.xpAwarded,0);assert.equal(again.progress.totalXpEarned,460);
  await page.screenshot({path:artifacts+`/complete-${width}.png`,fullPage:true});await page.evaluate(()=>localStorage.clear());await page.evaluate(async()=>{await (window as any).stopTestFirestore();});await page.reload();const saved=await read();assert.equal(saved.totalXpEarned,460);assert.equal(saved.chapterStates[chapterId].status,'completed');
  console.log(`PASS CH06 ${safari?'WebKit':'Edge'} ${width}: 12 scenes, failed/successful mechanisms, formula reveal, pause, conserved energy, retry, 90 XP once, CH07 unlock, reload`);
 }
 if(!safari){const manifest=JSON.parse(readFileSync('public/story/project-zero/ch06/audio/provenance.json','utf8'));for(const a of manifest.assets)await page.evaluate(async(file:string)=>{const ctx=new AudioContext(),buffer=await fetch('/'+file.replace(/^public\//,'')).then(r=>r.arrayBuffer());const decoded=await ctx.decodeAudioData(buffer);if(!(decoded.duration>0))throw Error(file);await ctx.close();},a.localFilename);}
 assert.deepEqual(failures,[]);
}catch(e){console.error('Browser errors:',failures);console.error(await page.locator('body').innerText().catch(()=>'<closed>'));await page.screenshot({path:artifacts+'/failure.png',fullPage:true}).catch(()=>{});throw e;}
finally{await browser.close();server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await serverDb.terminate();}
