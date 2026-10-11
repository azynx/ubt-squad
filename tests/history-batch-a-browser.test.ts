import drafts from "../server/contentFactory/data/history-batch-a.json";
import type { FactoryUnit } from "../server/contentFactory/types";
import { registerContentFactory } from "../server/contentFactory/routes";
import { createRequireFirebaseAuth, FOUNDER_EMAIL } from "../server/apiAuth";
import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { activeSpecification } from "../src/curriculum/catalog";
import { SEED_LEARNING_UNITS } from "../src/features/subjectHub/seedContent";
import { unitErrors } from "../src/features/subjectHub/contentValidation";

// Actual Dashboard entry, route hook, HubMain, workspace, renderer, player and
// evidence builder. Auth/Firestore transport is isolated; no production writes.
const compiled = await build({
  stdin: {
    contents: `
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {SubjectHubMain} from './src/features/subjectHub/SubjectHubMain';import {DashboardHome} from './src/components/study/DashboardHome';import './src/components/study/study.css';
import {useSubjectHubRouting} from './src/features/subjectHub/routing';
import {ALL_COMBINED_STARTER_QUESTIONS} from './src/data/questionBank';
window.feedMode=new URLSearchParams(location.search).get('feed')||'ready';window.savedEvents=[];window.feedListeners=[];
window.bankQuestions=ALL_COMBINED_STARTER_QUESTIONS.filter(q=>q.status==='published');
if(new URLSearchParams(location.search).has('proven')){const all=window.bankQuestions.filter(q=>q.subjectId==='math_literacy'&&q.topicId==='numeric_expressions');const questions=[...all.filter(q=>q.difficulty==='easy').slice(0,2),...all.filter(q=>q.difficulty==='medium').slice(0,2),...all.filter(q=>q.difficulty==='hard').slice(0,1)];window.savedEvents=questions.map((q,i)=>({id:'fixture-e'+i,userId:'student',subjectId:q.subjectId,topicId:q.topicId,questionId:q.id,eventType:'question_answer',source:'course',correct:true,createdAt:'2026-10-05T00:00:0'+i+'Z'}));window.savedEvents.push({...window.savedEvents[0],id:'fixture-recall',createdAt:'2026-10-07T00:00:00Z'});}
function Preview(){const [tab,setTab]=useState('dashboard'),[uid,setUid]=useState('student');window.switchHubUser=setUid;useSubjectHubRouting(tab,setTab);
window.hubApp={firebaseUser:{uid},isAuthenticated:!new URLSearchParams(location.search).has('guest'),studyProfile:{profileSubjectIds:['math','cs'],configurationId:'standard',language:'kk'},currentUser:{id:uid},questions:[],setActiveTab:setTab,setSelectedSubject:s=>window.lastLegacySubject=s};
return <><header className="squad-app-chrome" data-global-nav/><aside className="squad-app-sidebar" data-global-sidebar/><div className="squad-study-widget" data-study-widget/><div style={{maxWidth:1200,margin:'auto',padding:16}}>{tab.startsWith('learn:')?<SubjectHubMain key={tab} subjectId={tab.slice(6)}/>:tab==='dashboard'?<DashboardHome/>:<h1>{tab}</h1>}</div></>;}
createRoot(document.getElementById('root')).render(<Preview/>);`,
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  define: {
    "import.meta.env": JSON.stringify({
      DEV: process.env.HISTORY_PRODUCTION !== "1",
    }),
  },
  bundle: true,
  external: ["/fonts/*"],
  write: false,
  outfile: "hub.js",
  format: "iife",
  plugins: [
    {
      name: "isolated-hub",
      setup(b) {
        b.onResolve({ filter: /context\/AppContext$/ }, () => ({
          path: "context",
          namespace: "test",
        }));
        b.onResolve({ filter: /(?:lib\/firebase|^\.\/firebase)$/ }, () => ({
          path: "auth",
          namespace: "test",
        }));
        b.onResolve({ filter: /^\.\/service$/ }, (a) =>
          a.importer.endsWith("SubjectHubMain.tsx")
            ? { path: "transport", namespace: "test" }
            : undefined,
        );
        b.onResolve({ filter: /QuizModal$/ }, () => ({
          path: "quiz",
          namespace: "test",
        }));
        b.onLoad({ filter: /.*/, namespace: "test" }, (a) => ({
          contents:
            a.path === "context"
              ? `export const useApp=()=>window.hubApp;`
              : a.path === "auth"
                ? `export const auth={authStateReady:async()=>{},get currentUser(){return window.hubApp.isAuthenticated?{...window.hubApp.firebaseUser,getIdToken:async()=> 'fixture-token'}:null;}};`
                : a.path === "quiz"
                  ? `export const QuizModal=()=>null;`
                  : `
import {sessionEvidence} from './src/features/subjectHub/sessionEvidence';
export const watchHubEvidence=(uid,bank,next,fail)=>{window.hubReads=(window.hubReads||0)+1;const listener=()=>{if(window.feedMode==='error')fail(Error('permission-denied'));next({status:window.feedMode==='error'?'error':window.feedMode==='pending'?'loading':'ready',bankStatus:'ready',userId:uid,events:window.feedMode==='ready'?window.savedEvents.filter(e=>e.userId===uid):[],questions:bank?window.bankQuestions:[],partial:false});};window.feedListeners.push(listener);const timer=setTimeout(listener,0);return()=>{clearTimeout(timer);window.feedListeners=window.feedListeners.filter(l=>l!==listener);};};
export const saveHubSession=async(uid,result,units)=>{window.hubWrites=(window.hubWrites||0)+1;if(window.failHubSave)throw Error('permission-denied');if(window.hubApp.firebaseUser.uid!==uid)throw Error('account changed');const events=sessionEvidence(uid,result,units,new Date().toISOString());window.savedEvents.push(...events);window.lastSession=result;window.feedListeners.forEach(f=>f());return events.map(e=>e.id);};`,
          loader: "ts",
          resolveDir: process.cwd(),
        }));
      },
    },
  ],
});

const app=express();app.use(express.json());
app.get('/course-content/release.json',(_,res)=>res.json({units:[]}));
const reviewReceipts:any[]=[];
app.use('/api',createRequireFirebaseAuth(async token=>token==='fixture-token'?{uid:'student',email:FOUNDER_EMAIL,email_verified:true} as any:{uid:'ordinary',email:'ordinary@example.test',email_verified:true} as any));
registerContentFactory(app,{store:{read:async()=>drafts as unknown as FactoryUnit[],mutate:async()=>{throw Error('No approval mutations');}},reviewSink:async receipt=>{reviewReceipts.push(receipt);},now:()=>new Date().toISOString()});
app.use('/history-media',express.static('public/history-media'));app.use('/fonts',express.static('public/fonts'));
app.get('/hub.js',(_,res)=>res.type('js').send(compiled.outputFiles.find(f=>f.path.endsWith('.js'))!.text));
app.get('/hub.css',(_,res)=>res.type('css').send(compiled.outputFiles.find(f=>f.path.endsWith('.css'))!.text));
app.get('*',(_,res)=>res.type('html').send('<!doctype html><html lang="kk"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/hub.css"></head><body style="margin:0;background:#0b1220"><div id="root"></div><script src="/hub.js"></script></body></html>'));
const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));const base='http://127.0.0.1:'+(server.address() as any).port;
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const browser=await (process.env.HISTORY_WEBKIT==='1'?webkit.launch({headless:true}):chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}));
const page=await browser.newPage();const errors:string[]=[];page.on('pageerror',(e:Error)=>errors.push(e.message));
const diagnostic=await (await fetch(base+'/api/content-factory/history-batch-a/preview',{headers:{Authorization:'Bearer fixture-token'}})).json();assert.equal(diagnostic.units.length,274);assert.deepEqual(unitErrors(diagnostic.units[0],new Date().toISOString().slice(0,10)),[]);
const artifacts=resolve('../../outputs/history-batch-a',process.env.HISTORY_WEBKIT==='1'?'webkit':'chromium');mkdirSync(artifacts,{recursive:true});
async function openTopic(code:string){const heading=page.locator('.sh-section-heading').nth(code==='48'?5:0);await heading.waitFor();if(await heading.getAttribute('aria-expanded')==='false')await heading.click();const button=page.locator(`button[data-topic="history@2026/topic/${code}"]`);await button.waitFor({state:'visible'});await button.click();}
async function completeStage(stage:string){
 await page.locator(`[data-history-stage="${stage}"]`).click();
 const units=(drafts as unknown as FactoryUnit[]).filter(u=>u.skillId==='history@2026/skill/bronze_age_a1'&&u.payload.historyStage===stage);
 for(const [i,u]of units.entries()){
   await page.getByRole('heading',{name:u.payload.title,exact:true}).waitFor();
   if(u.contentType!=='short_answer'){await page.locator('.ha-sources summary').click();assert.ok((await page.locator('.ha-sources a').count())>0);}
   if(u.contentType==='short_answer'){assert.equal(await page.locator('.ha-sources').count(),0);await page.getByRole('textbox').fill(u.payload.acceptedAnswers![0]);}
   else if(u.contentType==='single_select')await page.locator(`input[value="${u.payload.correctAnswerIds![0]}"]`).check();
   if(u.learningAction!=='learn'){await page.getByRole('button',{name:'Жауапты тексеру',exact:true}).click();await page.locator('.sh-feedback').waitFor();}
   if(i<units.length-1)await page.getByRole('button',{name:'Келесі',exact:true}).click();
 }
 await page.screenshot({path:resolve(artifacts,stage.replace('/','-')+'.png')});
 await page.getByRole('button',{name:'Сессияны аяқтау',exact:true}).click();await page.getByRole('heading',{name:'Сессия сақталды',exact:true}).waitFor();
 assert.match(await page.locator('.sh-session-complete').innerText(),/learningEvents/);
 await page.getByRole('button',{name:/Тақырыпқа оралу/}).click();
}
try{
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/learn/history?factoryPreview=history_batch_a');await page.getByRole('status').filter({hasText:'FOUNDER PREVIEW'}).waitFor();
 await openTopic('01');await page.locator('[data-history-skill="history@2026/skill/bronze_age_a1"]').click();
 assert.equal(await page.locator('[data-history-stage]').count(),7);
 await page.screenshot({path:resolve(artifacts,'workspace-desktop.png')});
 for(const stage of ['LEARN','APPLY','MAP/VISUAL','CAUSE-EFFECT','TRANSFER','RECALL','CHALLENGE'])await completeStage(stage);
 assert.equal(reviewReceipts.length,7);assert.ok(reviewReceipts.every(r=>r.learningEventsWritten===0&&!r.approvalGranted));assert.equal(await page.evaluate(()=>(window as any).savedEvents.length),0);
 await page.setViewportSize({width:390,height:844});await page.locator('[data-history-stage="MAP/VISUAL"]').click();await page.locator('.ha-diagram').waitFor();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:resolve(artifacts,'map-mobile.png'),fullPage:true});
 await page.locator('.ha-panels button').first().click();await page.locator('.ha-focus').waitFor();
 await page.goto(base+'/learn/history?factoryPreview=history_batch_a');await page.getByRole('status').filter({hasText:'FOUNDER PREVIEW'}).waitFor();await openTopic('01');await page.locator('[data-history-skill="history@2026/skill/neolithic_kazakhstan"]').click();assert.ok(await page.locator('[data-history-stage="CAUSE-EFFECT"]').isDisabled());
 await page.goto(base+'/learn/history?factoryPreview=history_batch_a');await page.getByRole('status').filter({hasText:'FOUNDER PREVIEW'}).waitFor();
 await page.locator('.sh-section-heading').nth(5).click();await page.locator('button[data-topic="history@2026/topic/48"]').click();await page.locator('[data-history-skill="history@2026/skill/nomadic_material_culture"]').click();await page.locator('[data-history-stage="LEARN"]').click();await page.getByRole('button',{name:'Келесі',exact:true}).click();await page.locator('[data-history-asset="batch_a_pot"] img').waitFor();
 assert.ok(await page.locator('[data-history-asset="batch_a_pot"] img').evaluate((img:any)=>img.complete&&img.naturalWidth>0));await page.locator('.hs-info').click();await page.locator('dialog[open]').waitFor();assert.match(await page.locator('dialog[open]').innerText(),/CC BY-SA 2.0/);await page.keyboard.press('Escape');await page.screenshot({path:resolve(artifacts,'object-mobile.png'),fullPage:true});
 await page.goto(base+'/learn/history');await openTopic('01');await page.locator('[data-history-skill="history@2026/skill/bronze_age_a1"]').click();assert.equal(await page.locator('[data-history-stage]:not(:disabled)').count(),0);assert.equal(await page.locator('.ha-diagram').count(),0);
 assert.equal((await fetch(base+'/api/content-factory/history-batch-a/preview',{headers:{Authorization:'Bearer ordinary'}})).status,403);
 assert.deepEqual((await (await fetch(base+'/api/learning-content?subjectId=history&language=kk',{headers:{Authorization:'Bearer ordinary'}})).json()).units,[]);
 assert.deepEqual(errors,[]);console.log('PASS actual /learn/history: 7 stages, KK answers/feedback, private review receipts, 0 draft learningEvents, founder gate, ordinary invisibility, desktop/mobile. Auth/Firestore transport isolated.');
}catch(error){console.log('BROWSER DIAGNOSTIC',errors,await page.locator('body').innerText());await page.screenshot({path:resolve(artifacts,'failure.png'),fullPage:true});throw error;}finally{await browser.close();server.close();}
