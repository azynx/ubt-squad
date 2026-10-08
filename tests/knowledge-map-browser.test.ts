import assert from 'node:assert/strict';
import {build} from 'esbuild';
import express from 'express';
import {mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {subjects} from './knowledge-map-fixture';
import {ALL_COMBINED_STARTER_QUESTIONS} from '../src/data/questionBank';

const compiled=await build({stdin:{contents:`import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {KnowledgeMap} from './src/features/knowledgeMap/KnowledgeMap';import {KnowledgeMapMain} from './src/features/knowledgeMap/KnowledgeMapMain';import {deriveSquadTwin} from './src/features/squadTwin';import {ALL_COMBINED_STARTER_QUESTIONS} from './src/data/questionBank';import {definitions,events,questions,asOf} from './tests/knowledge-map-fixture';
function Preview(){const params=new URLSearchParams(location.search),[uid,setUid]=useState('student'),[language,setLanguage]=useState('kk');window.switchUser=setUid;window.feedMode=params.has('error')?'error':params.has('pending')?'pending':'ready';window.feedQuestions=ALL_COMBINED_STARTER_QUESTIONS.filter(q=>q.status==='published');window.testApp={firebaseUser:{uid},currentUser:{id:uid},isAuthenticated:!params.has('guest'),studyProfile:null,setActiveTab:tab=>window.lastTab=tab,friends:[],questions:[],answerQuestion:(id,option,seconds,q)=>{window.lastAnswer=id;return{isCorrect:option===q.correctAnswerId,xpGained:0,explanation:q.explanation};}};const subjects=deriveSquadTwin({userId:uid,asOf,events,questions});return params.has('main')?<KnowledgeMapMain/>:<KnowledgeMap key={uid} subjects={subjects} language={language} onLanguage={setLanguage} definitions={definitions} onPractice={topic=>window.lastTopic=topic.topicId} onBack={()=>window.lastTab='dashboard'}/>;}createRoot(document.getElementById('root')).render(<Preview/>);`,loader:'tsx',resolveDir:process.cwd()},bundle:true,external:['/fonts/*'],write:false,outfile:'map.js',format:'iife',plugins:[{name:'isolated-map',setup(b){
  b.onResolve({filter:/context\/AppContext$/},()=>({path:'context',namespace:'test'}));
  b.onResolve({filter:/lib\/firebase$/},()=>({path:'auth',namespace:'test'}));
  b.onResolve({filter:/^\.\/service$/,},args=>args.importer.endsWith('KnowledgeMapMain.tsx')?{path:'feed',namespace:'test'}:undefined);
  b.onLoad({filter:/.*/,namespace:'test'},args=>({contents:args.path==='context'?`export const useApp=()=>window.testApp;`:args.path==='auth'?`export const auth={get currentUser(){return window.testApp.isAuthenticated?window.testApp.firebaseUser:null;}};`:`export const watchKnowledgeMap=(uid,next,error)=>{window.feedReads=(window.feedReads||0)+1;const timer=setTimeout(()=>{if(window.feedMode==='error')error(Error('permission-denied'));else if(window.feedMode!=='pending')next({events:[],questions:window.feedQuestions,partial:false});},0);return()=>clearTimeout(timer);};`}));
}}]});
const app=express();app.use('/fonts',express.static('public/fonts'));
app.get('/',(_,res)=>res.type('html').send('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/map.css"></head><body style="margin:0;background:#0a111d"><div id="root"></div><script src="/map.js"></script></body></html>'));
app.get('/map.js',(_,res)=>res.type('js').send(compiled.outputFiles.find(f=>f.path.endsWith('.js'))!.text));
app.get('/map.css',(_,res)=>res.type('css').send(compiled.outputFiles.find(f=>f.path.endsWith('.css'))!.text));
const server=app.listen(4198,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));
if(process.env.MAP_PREVIEW==='1')console.log('Map preview http://127.0.0.1:4198/');
else{
  const{chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
  const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
  const context=await browser.newContext(),page=await context.newPage();const errors:string[]=[];page.on('pageerror',(e:Error)=>errors.push(e.message));
  const output='../../outputs/knowledge-map';mkdirSync(output,{recursive:true});
  try{
    for(const width of [1440,768,390,320]){
      await page.setViewportSize({width,height:950});await page.goto('http://127.0.0.1:4198/');await page.getByRole('heading',{level:1}).waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      for(const state of ['proven','learning','review_due'])assert.equal(await page.locator('[data-count="'+state+'"] strong').innerText(),'1');
      for(const state of subjects[0].topics){
        const node=page.locator('[data-topic="'+state.topicId+'"]:visible');
        assert.equal(await node.getAttribute('data-state'),state.knowledgeState);
        const count=Object.values(state.proofs).filter(p=>p.state==='supported').length;
        assert.ok((await node.innerText()).includes('Proof '+count+'/4'));
        await node.click();const panel=page.locator('dialog[open]');await panel.waitFor();
        assert.equal(await panel.locator('[data-testid="twin-reason"]').getAttribute('data-engine-reason'),state.reason);
        assert.ok(await panel.locator('[data-testid="twin-reason"]').innerText());
        assert.equal(await panel.locator('dd').nth(0).innerText(),String(state.attempts));
        assert.equal(await panel.locator('dd').nth(1).innerText(),String(state.uniqueQuestions));
        assert.equal(await panel.locator('dd').nth(2).innerText(),state.accuracy===null?'—':state.accuracy+'%');
        assert.equal(await panel.locator('dd').nth(3).innerText(),String(state.recurringMistakes));
        for(const[kind,proof]of Object.entries(state.proofs))assert.equal(await panel.locator('[data-proof="'+kind+'"]').getAttribute('data-proof-state'),proof.state);
        assert.equal(await page.evaluate(()=>document.querySelector('dialog')?.contains(document.activeElement)),true);
        await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});
      }
      await page.getByRole('button',{name:'Математикалық сауаттылық',exact:true}).click();
      assert.equal(await page.locator('[data-topic="math_literacy_proven"]:visible').getAttribute('data-state'),'proven');
      await page.getByRole('button',{name:'RU',exact:true}).click();await page.getByRole('heading',{name:'Твоя карта знаний'}).waitFor();
      await page.locator('[data-topic="math_literacy_proven"]:visible').click();
      await page.getByRole('button',{name:'Продолжить доказательство →',exact:true}).click();
      assert.equal(await page.evaluate(()=>(window as any).lastTopic),'math_literacy_proven');
      await page.locator('dialog[open]').waitFor({state:'hidden'});
      await page.screenshot({path:output+'/map-'+width+'.png',fullPage:true});
    }
    await page.setViewportSize({width:1440,height:950});await page.goto('http://127.0.0.1:4198/');
    const before=await page.locator('.km-canvas').getAttribute('style');await page.getByRole('button',{name:'Үлкейту',exact:true}).click();assert.notEqual(await page.locator('.km-canvas').getAttribute('style'),before);
    await page.getByRole('button',{name:'Үлкейту',exact:true}).click();await page.getByRole('button',{name:'Үлкейту',exact:true}).click();
    await page.locator('.km-viewport').evaluate((node:HTMLElement)=>{node.scrollLeft=200;node.scrollTop=100;});
    const box=await page.locator('.km-viewport').boundingBox();await page.mouse.move(box.x+20,box.y+20);await page.mouse.down();await page.mouse.move(box.x+5,box.y+5);await page.mouse.up();assert.ok(await page.locator('.km-viewport').evaluate((node:HTMLElement)=>node.scrollLeft)>200);
    await page.getByRole('button',{name:'Картаны сыйғызу',exact:true}).click();assert.equal(await page.locator('.km-viewport').evaluate((node:HTMLElement)=>node.scrollLeft),0);
    await page.locator('[data-topic="history_proven"]:visible').click();await page.evaluate(()=>(window as any).switchUser('other'));await page.locator('dialog[open]').waitFor({state:'hidden'});
    assert.equal(await page.locator('[data-count="proven"] strong').innerText(),'0');
    await page.goto('http://127.0.0.1:4198/?main=1&error=1');await page.getByRole('alert').waitFor();assert.equal(await page.locator('[data-count]').count(),0);
    await page.getByRole('button',{name:'Қайта көру',exact:true}).click();await page.waitForFunction(()=>(window as any).feedReads===2);
    await page.getByRole('button',{name:'← Басты бет',exact:true}).click();assert.equal(await page.evaluate(()=>(window as any).lastTab),'dashboard');
    await page.goto('http://127.0.0.1:4198/?main=1&guest=1');await page.getByRole('status').waitFor();assert.equal(await page.evaluate(()=>(window as any).feedReads||0),0);
    await page.goto('http://127.0.0.1:4198/?main=1&pending=1');await page.getByRole('status').waitFor();assert.equal(await page.locator('[data-count]').count(),0);
    await page.goto('http://127.0.0.1:4198/?main=1');await page.locator('[data-count="proven"]').waitFor();
    assert.equal(await page.locator('[data-count="proven"] strong').innerText(),'0');
    await page.screenshot({path:output+'/canonical-history-desktop.png',fullPage:true});
    await page.setViewportSize({width:390,height:950});await page.screenshot({path:output+'/canonical-history-mobile.png',fullPage:true});
    await page.locator('.km-mobile-groups [data-topic="stone_age"]').click();await page.getByRole('button',{name:'Дәлелдеуді жалғастыру →',exact:true}).click();
    const practiceQuestion=ALL_COMBINED_STARTER_QUESTIONS.find(q=>q.status==='published'&&q.topicId==='stone_age')!;
    await page.getByRole('heading',{name:practiceQuestion.questionText,exact:true}).waitFor();
    assert.equal(await page.locator('dialog[open]').count(),0);
    await page.emulateMedia({reducedMotion:'reduce'});await page.goto('http://127.0.0.1:4198/');assert.equal(await page.locator('.km-review_due .km-node-symbol:visible').evaluate((node:HTMLElement)=>getComputedStyle(node).animationName),'none');
    const touchContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const touch=await touchContext.newPage();await touch.goto('http://127.0.0.1:4198/');await touch.locator('.km-mobile-groups [data-topic="history_learning"]').tap();await touch.locator('dialog[open]').waitFor();
    await touch.getByRole('button',{name:'Жабу',exact:true}).tap();await touch.locator('dialog[open]').waitFor({state:'hidden'});
    await touch.getByRole('button',{name:'Математикалық сауаттылық',exact:true}).tap();assert.equal(await touch.locator('.km-mobile-groups [data-topic="math_literacy_review_due"]').getAttribute('data-state'),'review_due');await touchContext.close();
    assert.deepEqual(errors,[]);
    console.log('PASS: all six real engine states, proof/metric/reason parity, zero/null accuracy, KK/RU, desktop zoom, responsive layouts, modal keyboard focus, account reset, error/retry, guest denial, canonical map and reduced motion.');
  }finally{await browser.close();await new Promise<void>(r=>server.close(()=>r()));}
}
