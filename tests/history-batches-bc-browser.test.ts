import assert from "node:assert/strict";
import express from "express";
import { build } from "esbuild";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";
import { BATCH_CATALOG } from "../server/contentFactory/batchCatalog.generated";
import { hubUnit } from "../server/contentFactory/validation";

// Loopback-only fixture: real content renderer, no auth/Firestore imports or production requests.
const visualUnits=BATCH_CATALOG.filter(e=>['history-b','history-c'].includes(e.manifest.key)).flatMap(e=>e.seeds.filter(u=>u.learningAction==='learn'&&u.payload.ancientVisual).map(hubUnit));
assert.equal(visualUnits.length,76);
const compiled=await build({stdin:{contents:`import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {ContentRenderer} from './src/features/subjectHub/ContentRenderer';import './src/features/subjectHub/subjectHub.css';
fetch('/fixture.json').then(r=>r.json()).then(units=>{function Fixture(){const [index,setIndex]=useState(0);window.showUnit=setIndex;return <main className="sh-panel" style={{maxWidth:1050,margin:'auto',padding:16}}><h1>{units[index].content.title}</h1><ContentRenderer key={units[index].id} unit={units[index]} language="kk"/></main>;}createRoot(document.getElementById('root')).render(<Fixture/>);});`,loader:"tsx",resolveDir:process.cwd()},bundle:true,write:false,outfile:"history.js",format:"iife",external:['/fonts/*'],define:{'import.meta.env':JSON.stringify({DEV:false})}});
const app=express();
app.use('/fonts',express.static(resolve('public/fonts')));
app.get('/fixture.json',(_,res)=>res.json(visualUnits));
app.get('/history.js',(_,res)=>res.type('js').send(compiled.outputFiles.find(f=>f.path.endsWith('.js'))!.text));
app.get('/history.css',(_,res)=>res.type('css').send(compiled.outputFiles.find(f=>f.path.endsWith('.css'))!.text));
app.get('/',(_,res)=>res.type('html').send('<!doctype html><html lang="kk"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/history.css"></head><body style="margin:0;background:#0b1220;color:#f8fafc;font-family:Manrope,system-ui,sans-serif"><div id="root"></div><script src="/history.js"></script></body></html>'));
const server=app.listen(0,'127.0.0.1');await new Promise<void>(r=>server.once('listening',r));
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const browser=await(process.env.HISTORY_WEBKIT==='1'?webkit.launch({headless:true}):chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}));
const output=resolve('../../outputs/history-batches-bc',process.env.HISTORY_WEBKIT==='1'?'webkit':'chromium');mkdirSync(output,{recursive:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors:string[]=[];
 page.on('pageerror',(e:Error)=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${(server.address() as any).port}`);
 await page.locator('[data-history-evidence]').waitFor();
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:width===390?844:1000});
  for(const [i,u] of visualUnits.entries()){
   await page.evaluate((index:number)=>(window as any).showUnit(index),i);
   await page.locator(`[data-history-evidence="${u.content.ancientVisual!.diagramId}"]`).waitFor();
   assert.equal(await page.locator('.ha-evidence-chain li').count(),3);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${u.id}/${width} overflow`);
  }
  await page.getByRole('button',{name:'Уақыт реті',exact:true}).click();
  await page.locator('.ha-evidence-time').waitFor();
  await page.getByRole('button',{name:'Себеп → салдар',exact:true}).click();
  await page.locator('.ha-evidence-cause').waitFor();
  await page.locator('.ha-evidence-chain button').first().click();
  assert.ok(await page.locator('[role="status"]').innerText());
  await page.locator('figcaption summary').click();
  assert.ok((await page.locator('figcaption').innerText()).includes('түпнұсқа'));
  await page.locator('.ha-sources summary').click();
  assert.ok((await page.locator('.ha-sources a').getAttribute('href'))?.includes('#page='));
  await page.locator('.ha-evidence-tabs button').first().focus();
  assert.equal(await page.locator('.ha-evidence-tabs button').first().evaluate((el:Element)=>document.activeElement===el),true);
  await page.screenshot({path:resolve(output,`evidence-${width}.png`)});
 }
 assert.deepEqual(errors,[]);
 console.log('PASS 76 B/C diagrams, desktop/mobile, interactive timelines/causality, source and authenticity disclosure, keyboard focus; local fixture only.');
}finally{await browser.close();await new Promise<void>(r=>server.close(()=>r()));}
