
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
    export const db=getFirestore(app);window.stopTestFirestore=()=>terminate(db);connectFirestoreEmulator(db,'127.0.0.1',${process.env.MOMENTUM_WEBKIT==='1'?4188:8085},{mockUserToken:{sub:uid,user_id:uid}});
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
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/episodeZero.css', 'utf8') + readFileSync('src/components/story/lostDrone.css', 'utf8') + readFileSync('src/components/story/runawayTrain.css', 'utf8') + readFileSync('src/components/story/theChase.css', 'utf8') + readFileSync('src/components/story/fallingBridge.css', 'utf8') + readFileSync('src/components/story/energyCore.css','utf8') + readFileSync('src/components/story/momentum.css','utf8')));
app.use('/story', express.static('public/story'));
let failCompletion = false;
let loseCompletionResponse = false;
app.use('/api', createRequireFirebaseAuth(async token => {const uid=JSON.parse(Buffer.from(token.split('.')[1],'base64').toString()).sub;if(!['story_momentum','story_reduced'].includes(uid))throw Error('invalid test user');return {uid} as any;}));
app.use('/api/story/complete-chapter',(req,res,next)=>{if(failCompletion){res.status(503).json({error:'Injected unavailable completion backend'});return;}const json=res.json.bind(res);res.json=(value:any)=>loseCompletionResponse&&value.progress?res.status(503)&&json({error:'Lost completion response'}):json(value);next();});
registerTrustedMutations(app);
const server = app.listen(4188, '127.0.0.1');
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const safari=process.env.MOMENTUM_WEBKIT==='1';
const browser = safari ? await webkit.launch({headless:true}) : await chromium.launch({ executablePath: process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const failures: string[] = [];
const artifacts = '../../outputs/ch07-momentum-last-impact'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext(safari ? {...devices['iPhone 13'], reducedMotion:'reduce'} : { viewport: { width: 390, height: 844 }, hasTouch: true });
const page = await context.newPage();
await page.addInitScript(`window.testAudioElements=[];const NativeElement=window.Audio;window.Audio=function(...args){const audio=new NativeElement(...args);window.testAudioElements.push(audio);return audio;};window.storyAudioContexts=[];const NativeAudio=window.AudioContext||window.webkitAudioContext;if(NativeAudio){window.AudioContext=function(...args){const ctx=new NativeAudio(...args);window.storyAudioContexts.push(ctx);return ctx;};}`);
page.on('pageerror',(e:Error)=>failures.push(e.stack||e.message));
const click=(name:string)=>page.getByRole('button',{name,exact:true}).click();
const fill=(name:string,value:number)=>page.getByRole('slider',{name,exact:true}).fill(String(value));
const beat=(id:string)=>page.locator(`[data-momentum-beat="${id}"]`).waitFor();
const next=()=>click('Оқиғаны жалғастыру →');
const run=async(name='Қозғалысты іске қосу')=>{await click(name);if(await page.getByRole('button',{name:'Симуляцияны аяқтау',exact:true}).isVisible())await click('Симуляцияны аяқтау');await page.locator('[data-running="false"]').waitFor();};
const read=()=>page.evaluate(()=>(window as any).readProgress('physics_project_zero'));

const uid='story_momentum',course='physics_project_zero',chapterId='ch_07_momentum';
try {
 for(const width of safari?[390]:[1366,390]){
  await page.setViewportSize({width,height:width===390?844:900});await page.emulateMedia({reducedMotion:'reduce'});
  const now=new Date().toISOString(),chapters=SEASON_1_MECHANICS.chapters;
  const chapterStates=Object.fromEntries(chapters.map((ch,i)=>[ch.id,{status:i<7?'completed':i===7?'available':'locked'}]));
  chapterStates.ch_06_energy={status:'completed',sceneStates:{ec_drop:{mistakes:2,resolved:true}}} as any;
  await serverDb.doc(`storyProgress/${uid}_${course}`).set({userId:uid,courseId:course,seasonId:SEASON_1_MECHANICS.id,currentChapterId:chapterId,completedChapterIds:chapters.slice(0,7).map(ch=>ch.id),totalXpEarned:460,startedAt:now,lastPlayedAt:now,soundEnabled:false,chapterStates});
  for(const marker of (await serverDb.collection('learningRewards').where('uid','==',uid).get()).docs)await marker.ref.delete();
  await assert.rejects(()=>completeStoryChapter(uid,{courseId:course,chapterId}),/Momentum echo evidence/);
  await serverDb.doc(`storyProgress/${uid}_${course}`).update({['chapterStates.'+chapterId+'.sceneStates']:Object.fromEntries(chapters[7].scenes.map(s=>[s.id,{resolved:true}]))});
  await assert.rejects(()=>completeStoryChapter(uid,{courseId:course,chapterId}),/Momentum echo evidence/);
  await serverDb.doc(`storyProgress/${uid}_${course}`).update({['chapterStates.'+chapterId+'.sceneStates']:{}});
  await page.goto('http://127.0.0.1:4188/?user=story_momentum&chapter=ch_07_momentum');await page.evaluate(()=>localStorage.clear());await page.evaluate(async()=>{await (window as any).stopTestFirestore();});await page.reload();await beat('aftershock');
  assert.equal(await page.evaluate(()=>(window as any).testAudioElements.length),0);assert.equal(await page.locator('.mp-discovery').count(),0);
  await page.screenshot({path:artifacts+`/aftershock-${width}.png`,fullPage:true});
  if(!safari){await click('Дыбысты қосу');await page.waitForFunction(()=>(window as any).testAudioElements.some((a:any)=>!a.paused&&a.currentTime>0));}
  if(width===1366){
   await page.emulateMedia({reducedMotion:'no-preference'});await click('Қозғалысты іске қосу');await page.waitForTimeout(350);await click('Кідірту');const t=await page.getByRole('timer').innerText();await page.waitForTimeout(350);assert.equal(await page.getByRole('timer').innerText(),t);await click('Жалғастыру');
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(150);const h=await page.getByRole('timer').innerText();await page.waitForTimeout(250);assert.equal(await page.getByRole('timer').innerText(),h);assert.equal(await page.evaluate(()=>(window as any).testAudioElements.some((a:any)=>!a.paused)),false);
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});await page.locator('[data-running="false"]').waitFor();await page.emulateMedia({reducedMotion:'reduce'});
  }else await run();
  await click('Соққыға дейінгі журнал');await click('Соққыдан кейінгі журнал');await next();
  await beat('mass');assert.equal(await page.locator('.mp-discovery').count(),0);await run();await click('400 кг жүк');await run();await next();
  await beat('transfer');await run();assert.equal(await page.getByRole('button',{name:'Оқиғаны жалғастыру →',exact:true}).count(),0);await fill('Қабылдағыш массасы',200);await fill('Бағыттағышты қосу сәті',2);await run();assert.equal(await page.getByTestId('momentum-body-A').getAttribute('data-momentum'),'0.000');assert.equal(await page.getByTestId('momentum-body-B').getAttribute('data-momentum'),'1600.000');await page.screenshot({path:artifacts+`/transfer-${width}.png`,fullPage:true});await next();
  await beat('billiards');await fill('Бағыттағышты қосу сәті',2);await click('Бос жолға бұру');await run();await click('Тірек сенсоры');await next();
  await beat('stick');await run();await fill('Қабылдағыш массасы',400);await run();await click('Жылу сенсоры');await next();
  await beat('rebound');await run();await click('Магниттік буфер');await run();assert.equal(await page.getByTestId('momentum-body-A').getAttribute('data-momentum'),'-400.000');await page.screenshot({path:artifacts+`/rebound-${width}.png`,fullPage:true});await next();
  await beat('shuttle');await run();await click('Бос жолға бұру');await fill('Бағыттағышты қосу сәті',2);await run();await click('Тірек сенсоры');await page.screenshot({path:artifacts+`/shuttle-${width}.png`,fullPage:true});await next();
  await beat('impulse');assert.equal(await page.locator('.mp-discovery').count(),0);await run();await fill('Тежеу уақыты',3);await run();await next();
  await beat('cushion');await fill('Тежеу уақыты',8);await fill('Амортизатор секциялары',7);await run();await click('Жылу сенсоры');assert.equal(await page.getByRole('button',{name:'Оқиғаны жалғастыру →',exact:true}).count(),0);await fill('Амортизатор секциялары',8);await run();await next();
  await beat('storm');await click('Ауыр жүкті бағыттау');await click('Кері жүкті бағыттау');assert.equal(await page.getByRole('button',{name:'Оқиғаны жалғастыру →',exact:true}).count(),0);
  await click('Жылдам жүкті бағыттау');await click('Кері жүкті бағыттау');await click('Ауыр жүкті бағыттау');await next();
  await beat('intercept');await fill('Жетекті қосу сәті',0);await fill('Жетек үдеуі',3);await run();await fill('Жетек үдеуі',1);await run();await page.screenshot({path:artifacts+`/intercept-${width}.png`,fullPage:true});await next();
  await beat('trial');await fill('Модуль массасы',300);await fill('Модуль жылдамдығы',2);await run();
  const archiveButtons=page.getByRole('button',{name:/^Журнал [1-3]$/});assert.ok(await archiveButtons.count()>0);assert.ok((await page.locator('.mp-archive').innerText()).includes('HEART OF NEXUS'));await archiveButtons.first().click();assert.ok((await page.locator('.mp-feedback').innerText()).includes('3,6 кДж'));for(let i=0;i<await archiveButtons.count();i++)await archiveButtons.nth(i).click();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.screenshot({path:artifacts+`/trial-${width}.png`,fullPage:true});
  failCompletion=width===1366;loseCompletionResponse=width===390;await click('CH07 аяқтау · 100 XP');await page.getByRole('button',{name:'Сақтауды қайталау',exact:true}).waitFor();
  failCompletion=false;loseCompletionResponse=false;await click('Сақтауды қайталау');await page.getByRole('button',{name:'NEXUS картасына оралу',exact:true}).waitFor();
  const progress=await read();assert.ok(progress.completedChapterIds.includes(chapterId));assert.equal(progress.chapterStates.ch_08_ghost_trial.status,'available');assert.equal(progress.totalXpEarned,560);assert.equal(progress.chapterStates.ch_06_energy.sceneStates.ec_drop.mistakes,2);
  const again=await completeStoryChapter(uid,{courseId:course,chapterId,xp:9999});assert.equal(again.xpAwarded,0);assert.equal(again.progress.totalXpEarned,560);
  await page.screenshot({path:artifacts+`/complete-${width}.png`,fullPage:true});await page.evaluate(()=>localStorage.clear());await page.evaluate(async()=>{await (window as any).stopTestFirestore();});await page.reload();await beat('aftershock');const saved=await read();assert.equal(saved.totalXpEarned,560);assert.equal(saved.chapterStates[chapterId].status,'completed');
  console.log(`PASS CH07 ${safari?'WebKit':'Edge'} ${width}: 12 scenes, physics feedback, delayed formula, pause/visibility, real history, completion retry, 100 XP once, CH08 unlock, reload`);
 }
 if(!safari){const manifest=JSON.parse(readFileSync('public/story/project-zero/ch07/audio/provenance.json','utf8'));for(const a of manifest.assets)await page.evaluate(async(file:string)=>{const Context=window.AudioContext||(window as any).webkitAudioContext;if(!Context){const audio=document.createElement('audio');await new Promise<void>((resolve,reject)=>{audio.onloadedmetadata=()=>audio.duration>0?resolve():reject(Error(file));audio.onerror=()=>reject(Error(file));audio.src='/'+file.replace(/^public\//,'');audio.load();});return;}const ctx=new Context(),buffer=await fetch('/'+file.replace(/^public\//,'')).then(r=>r.arrayBuffer());const decoded=await ctx.decodeAudioData(buffer);if(!(decoded.duration>0))throw Error(file);await ctx.close();},a.localFilename);}else console.log('LIMITATION: Windows WebKit audio backend is unavailable; physical iPhone Safari playback is unverified. All local MP3 assets decode in Edge.');
 assert.deepEqual(failures,[]);
}catch(e){console.error('Browser errors:',failures);console.error(await page.locator('body').innerText().catch(()=>'<closed>'));await page.screenshot({path:artifacts+'/failure.png',fullPage:true}).catch(()=>{});throw e;}
finally{await browser.close();server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));await serverDb.terminate();}
