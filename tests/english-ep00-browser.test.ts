
// Local-only integration harness. Never uses the app's production Firebase configuration.
// FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_PROJECT_ID=demo-ubt-p0
// FIRESTORE_DATABASE_ID=(default) PLAYWRIGHT_MODULE=<absolute path to playwright/index.mjs>
// node --import tsx tests/english-ep00-browser.test.ts
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import express from 'express';
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { serverDb } from '../server/firebaseServer';
import { ENGLISH_EP00 } from '../src/data/story/english/episode00';
import { ENGLISH_ID, ENGLISH_EPISODE_ID } from '../src/data/story/english/courseDefinition';
import { initializeApp, deleteApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, updateDoc, getDoc, terminate } from 'firebase/firestore';
import { createRequireFirebaseAuth } from '../server/apiAuth';
import { registerTrustedMutations } from '../server/trustedMutations';

assert.equal(process.env.FIREBASE_PROJECT_ID, 'demo-ubt-p0');
assert.equal(process.env.FIRESTORE_DATABASE_ID, '(default)');
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8085');
const rulesResponse = await fetch('http://127.0.0.1:8085/emulator/v1/projects/demo-ubt-p0:securityRules', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: readFileSync('firestore.rules', 'utf8') }] } }) });
assert.ok(rulesResponse.ok);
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
app.get('/style.css', (_req, res) => res.type('css').send(readFileSync('dist/assets/' + readdirSync('dist/assets').find(file => /^index-.*\.css$/.test(file)), 'utf8') + readFileSync('src/components/story/story.css', 'utf8') + readFileSync('src/components/story/goldenTrain.css', 'utf8') + readFileSync('src/components/story/episodeZero.css', 'utf8') + readFileSync('src/components/story/lostDrone.css', 'utf8') + readFileSync('src/components/story/runawayTrain.css', 'utf8') + readFileSync('src/components/story/theChase.css', 'utf8') + readFileSync('src/components/story/english/englishStory.css', 'utf8')));
app.use('/story', express.static('public/story'));
let failCompletion = false;
let loseCompletionResponse = false;
app.use('/api', createRequireFirebaseAuth(async token => {const uid=JSON.parse(Buffer.from(token.split('.')[1],'base64').toString()).sub;if(!['story_first','story_second','story_reduced'].includes(uid))throw Error('invalid test user');return {uid} as any;}));
app.use('/api/story/complete-chapter',(req,res,next)=>{if(failCompletion){res.status(503).json({error:'Injected unavailable completion backend'});return;}const json=res.json.bind(res);res.json=(value:any)=>loseCompletionResponse&&value.progress?res.status(503)&&json({error:'Lost completion response'}):json(value);next();});
registerTrustedMutations(app);
const server = app.listen(4186, '127.0.0.1');
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const failures: string[] = [];
const artifacts = '../../outputs/english-ep00'; mkdirSync(artifacts, { recursive: true });
const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, hasTouch: true });
const page = await context.newPage(); page.on('pageerror', (error: Error) => failures.push(error.message));
await page.addInitScript(`window.englishTestAudio=[];const Native=window.Audio;window.Audio=class extends Native{constructor(...args){super(...args);window.englishTestAudio.push(this);}};`);
const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
const token = (uid: string) => Buffer.from(JSON.stringify({alg:'none'})).toString('base64')+'.'+Buffer.from(JSON.stringify({sub:uid})).toString('base64')+'.';
const request = (uid: string, body: any) => fetch('http://127.0.0.1:4186/api/story/complete-chapter',{method:'POST',headers:{Authorization:'Bearer '+token(uid),'Content-Type':'application/json'},body:JSON.stringify(body)});
try {
  const unauth = await fetch('http://127.0.0.1:4186/api/story/complete-chapter',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}); assert.equal(unauth.status,401); assert.match(unauth.headers.get('content-type')!,/application\/json/);
  const skipped = await request('story_second',{courseId:ENGLISH_ID,chapterId:ENGLISH_EPISODE_ID,bookmark:{sceneId:ENGLISH_EP00[9].id,patch:{sceneStates:{}}}}); assert.equal(skipped.status,400); assert.match((await skipped.json()).error,/evidence/);
  await serverDb.doc('storyProgress/story_first_squad_english').delete();
  const rulesApp = initializeApp({projectId:'demo-ubt-p0',apiKey:'demo-only',appId:'demo-english-rules'},'english-rules'); const rulesDb = getFirestore(rulesApp); connectFirestoreEmulator(rulesDb,'127.0.0.1',8085,{mockUserToken:{sub:'story_first',user_id:'story_first'}});
  await assert.rejects(setDoc(doc(rulesDb,'storyProgress','story_second_squad_english'),{userId:'story_second',courseId:ENGLISH_ID,totalXpEarned:0,completedChapterIds:[],chapterStates:{en_ep00_no_words:{status:'available'}}}));
  await setDoc(doc(rulesDb,'storyProgress','story_first_squad_english'),{userId:'story_first',courseId:ENGLISH_ID,seasonId:'english_prologue',currentChapterId:ENGLISH_EPISODE_ID,totalXpEarned:0,completedChapterIds:[],startedAt:new Date().toISOString(),lastPlayedAt:new Date().toISOString(),chapterStates:{en_ep00_no_words:{status:'available'}}});
  await assert.rejects(updateDoc(doc(rulesDb,'storyProgress','story_first_squad_english'),{completedChapterIds:[ENGLISH_EPISODE_ID]}));
  await assert.rejects(updateDoc(doc(rulesDb,'storyProgress','story_first_squad_english'),{'chapterStates.en_ep00_no_words.status':'completed'}));
  await terminate(rulesDb); await deleteApp(rulesApp);
  for (const width of [1366,390]) {
    const uid=width===1366?'story_first':'story_reduced'; await page.setViewportSize({width,height:width===390?844:900}); await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});
    await serverDb.doc(`storyProgress/${uid}_${ENGLISH_ID}`).delete();
    for (const marker of (await serverDb.collection('learningRewards').where('uid','==',uid).get()).docs) if(marker.data().chapterId===ENGLISH_EPISODE_ID) await marker.ref.delete();
    await page.goto(`http://127.0.0.1:4186/?user=${uid}&course=${ENGLISH_ID}&chapter=${ENGLISH_EPISODE_ID}`); await page.evaluate(()=>localStorage.clear()); await page.reload();
    await page.getByRole('dialog',{name:'SQUAD ENGLISH · EPISODE 00 — NO WORDS',exact:true}).waitFor();
    if (await page.getByRole('button',{name:'Включить звук',exact:true}).count()) await click('Включить звук');
    // The gesture enables real media playback; decode alone is not sufficient.
    await page.waitForFunction(() => (window as any).englishTestAudio.some((audio: HTMLAudioElement) => !audio.paused && audio.currentTime > 0));
    await click('Пауза'); await page.getByText('Можно не спешить.',{exact:true}).waitFor(); assert.equal(await page.evaluate(() => (window as any).englishTestAudio.every((audio: HTMLAudioElement) => audio.paused)),true,'pause stops all media'); await page.getByRole('dialog',{name:'История на паузе',exact:true}).getByRole('button',{name:'Продолжить историю',exact:true}).click();
    let revealed=0;
    for (const [sceneIndex,scene] of ENGLISH_EP00.entries()) {
      await page.getByRole('heading',{name:scene.title,exact:true}).waitFor();
      for (const [stepIndex,step] of scene.steps.entries()) {
        await page.getByText(step.narration,{exact:true}).waitFor();
        if(sceneIndex===5 && stepIndex===0) { await page.locator('.en-obscured').first().waitFor(); await page.screenshot({animations:'disabled',path:artifacts+`/mom-before-${width}.png`}); }
        await click(step.options[0].label);
        revealed+=step.words?.length||0;
        await page.getByRole('button',{name:`Понятные слова · ${revealed} / 11`,exact:true}).waitFor();
        if(sceneIndex===5 && stepIndex===0) { assert.equal(await page.locator('.en-speech .en-understood').filter({hasText:'Mom'}).count(),1); await page.screenshot({animations:'disabled',path:artifacts+`/mom-after-${width}.png`}); }
        if(sceneIndex===5 && stepIndex===1) { await page.evaluate((course: string)=> (window as any).flushBookmarks(course), ENGLISH_ID); await page.reload(); await page.getByRole('heading',{name:scene.title,exact:true}).waitFor(); await page.getByRole('button',{name:'Понятные слова · 2 / 11',exact:true}).waitFor(); }
        if(sceneIndex===9 && stepIndex===1) break;
        await click('Продолжить →');
      }
    }
    failCompletion=true; await click('Завершить EPISODE 00'); await page.getByRole('alert').filter({hasText:'Injected unavailable'}).waitFor(); assert.equal(await page.getByRole('heading',{name:'EPISODE 00 COMPLETE',exact:true}).count(),0);
    failCompletion=false; loseCompletionResponse=true; await click('Повторить сохранение'); await page.getByRole('alert').filter({hasText:'Lost completion response'}).waitFor();
    loseCompletionResponse=false; await click('Повторить сохранение'); await page.getByRole('heading',{name:'EPISODE 00 COMPLETE',exact:true}).waitFor(); assert.equal(await page.evaluate(() => (window as any).englishTestAudio.every((audio: HTMLAudioElement) => audio.paused)),true,'ending stops all media'); await page.screenshot({animations:'disabled',path:artifacts+`/complete-${width}.png`});
    const saved=(await serverDb.doc(`storyProgress/${uid}_${ENGLISH_ID}`).get()).data()!; assert.deepEqual(saved.completedChapterIds,[ENGLISH_EPISODE_ID]); assert.equal(saved.totalXpEarned,0); assert.equal(saved.chapterStates[ENGLISH_EPISODE_ID].status,'completed');
    const repeat=await request(uid,{courseId:ENGLISH_ID,chapterId:ENGLISH_EPISODE_ID,xpEarned:9999}); assert.equal(repeat.status,200); assert.match(repeat.headers.get('content-type')!,/application\/json/); assert.equal((await repeat.json()).xpAwarded,0);
    const audioFiles=['mystery','piano','hope','city','evening','room','crowd','steps','paper','sip','car-door'].map(file=>'/story/english/ep00/audio/'+file+'.mp3');
    audioFiles.push(...['hey','parents','mom','dad','name','water','hungry','come','okay','safe','sarah','help','helper'].map(file=>'/story/english/ep00/audio/voice/'+file+'.mp3'));
    for (const url of audioFiles) { const response=await page.request.get('http://127.0.0.1:4186'+url); assert.equal(response.status(),200,url); const decoded=await page.evaluate(async (url: string)=>{const response=await fetch(url);const buffer=await response.arrayBuffer();const ctx=new AudioContext();const decoded=await ctx.decodeAudioData(buffer);await ctx.close();return decoded.duration;},url); assert.ok(decoded>0,url); }
    await page.locator('.en-ending').getByRole('button',{name:'Вернуться к эпизоду',exact:true}).click(); await click('Пройти снова'); await page.getByRole('heading',{name:ENGLISH_EP00[0].title,exact:true}).waitFor(); await page.getByRole('button',{name:'Понятные слова · 0 / 11',exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'mobile overflow');
  }
  assert.deepEqual(failures,[]); console.log('English EP00 browser PASS: desktop/mobile, reveals/reload, rules, authenticated JSON, lost response recovery, 0XP replay, actual audio playback/pause and decode.');
} finally { await context.close(); await browser.close(); server.close(); }
