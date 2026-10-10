import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { BATCH_CATALOG } from "../server/contentFactory/batchCatalog.generated";
import { batchReport } from "../server/contentFactory/batches";
import { mergeUnits } from "../server/contentFactory/workflow";
import { registerContentFactory } from "../server/contentFactory/routes";
import { createRequireFirebaseAuth, FOUNDER_EMAIL } from "../server/apiAuth";
import { blockPrivateArtifacts } from "../server/privateArtifacts";
import type { FactoryStore } from "../server/contentFactory/store";

const entry = `import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {ContentFactoryAdmin} from './src/features/contentFactory/ContentFactoryAdmin';
function Preview(){const [role,setRole]=useState('founder');window.switchRole=setRole;window.fixtureRole=role;
window.fixtureApp={firebaseUser:{uid:role,email:role==='founder'?'${FOUNDER_EMAIL}':'student@example.test',emailVerified:true}};
return <ContentFactoryAdmin/>;}createRoot(document.getElementById('root')).render(<Preview/>);`;
const compiled = await build({stdin:{contents:entry,loader:"tsx",resolveDir:process.cwd()},bundle:true,write:false,outfile:"batches.js",format:"iife",
  plugins:[{name:"isolated-batch-auth",setup(b){
    b.onResolve({filter:/context\/AppContext$/},()=>({path:"context",namespace:"fixture"}));
    b.onResolve({filter:/(?:lib\/firebase|^\.\/firebase)$/},()=>({path:"firebase",namespace:"fixture"}));
    b.onLoad({filter:/.*/,namespace:"fixture"},args=>({loader:"ts",contents:args.path==="context"
      ?"export const useApp=()=>window.fixtureApp;"
      :"export const auth={authStateReady:async()=>{},get currentUser(){return {...window.fixtureApp.firebaseUser,getIdToken:async()=>window.fixtureRole};}};"}));
  }}]});
const javascript = compiled.outputFiles.find(f=>f.path.endsWith(".js"))!.text;
assert.ok(!javascript.includes("cf_math_a_principal_square_root_01_v1"),"audit records remain server-only");
let units = structuredClone(BATCH_CATALOG.flatMap(b=>b.seeds));
const original = structuredClone(units);
let mutateCalls = 0;
let failPublication = false;
const store:FactoryStore={read:async()=>structuredClone(units),mutate:async fn=>{
  const updates=fn(structuredClone(units));assert.ok(updates.length<=80);
  if(failPublication && updates.some(u=>u.status==="published") && units.some(u=>u.status==="published"))
    throw new Error("Isolated simulated storage interruption");
  mutateCalls++;units=mergeUnits(units,updates);return updates;
}};
const app=express();
app.use("/api",createRequireFirebaseAuth(async token=>({uid:token,email:token==="founder"?FOUNDER_EMAIL:"student@example.test",email_verified:true} as any)));
app.use(express.json());app.use(blockPrivateArtifacts);registerContentFactory(app,{store});
app.get("/batches.js",(_,res)=>res.type("js").send(javascript));
app.get("/batches.css",(_,res)=>res.type("css").send(compiled.outputFiles.find(f=>f.path.endsWith(".css"))!.text));
app.get("*",(_,res)=>res.type("html").send('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/batches.css"></head><body style="margin:0;background:#0b1220"><div id="root"></div><script src="/batches.js"></script></body></html>'));
const server=app.listen(0,"127.0.0.1");await new Promise<void>(r=>server.once("listening",r));
const origin=`http://127.0.0.1:${(server.address() as any).port}`;
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:"playwright");
const browser=await(process.env.BATCH_WEBKIT==="1"?webkit.launch({headless:true}):chromium.launch({headless:true,executablePath:"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"}));
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors:string[]=[];page.on("pageerror",(e:Error)=>errors.push(e.message));
const output=resolve("../../outputs/audited-batches",process.env.BATCH_WEBKIT==="1"?"webkit":"chromium");mkdirSync(output,{recursive:true});
try{
  await page.goto(origin);
  await page.locator("[data-batch-key]").first().waitFor();
  assert.equal(await page.locator("[data-batch-key]").count(),BATCH_CATALOG.length);
  for(const batch of BATCH_CATALOG){
    const card=page.locator(`[data-batch-key="${batch.manifest.key}"]`);
    const report=batchReport(batch,original,new Date().toISOString());
    assert.ok((await card.innerText()).includes(report.subjectName.kk));
    assert.ok((await card.innerText()).includes(String(report.totalUnits)));
    assert.equal(await card.getByRole("button",{name:"Approve audited batch",exact:true}).isEnabled(),report.approvalReady);
  }
  await page.locator('section[aria-label="Audited batches"]').screenshot({path:resolve(output,"cards-desktop.png")});
  const target=BATCH_CATALOG.find(b=>b.manifest.subjectId==="math")!;
  const other=BATCH_CATALOG.find(b=>b.manifest.subjectId!==target.manifest.subjectId)!;
  await page.locator(`[data-batch-key="${target.manifest.key}"]`).getByRole("button",{name:"Approve audited batch",exact:true}).click();
  const dialog=page.getByRole("dialog");await dialog.waitFor();
  assert.equal(await dialog.getByRole("button",{name:"Confirm batch approval"}).isDisabled(),true);
  await dialog.getByRole("textbox").fill("Founder reviewed the complete audited batch in this isolated test");
  const checks=dialog.getByRole("checkbox");for(let i=0;i<await checks.count();i++)await checks.nth(i).check();
  await dialog.getByRole("button",{name:"Confirm batch approval"}).click();
  await page.waitForFunction((expected:number)=>document.querySelector('dialog [role="status"]')?.textContent?.startsWith(`${expected} approved · 0 still need review`),target.seeds.length);
  assert.equal(units.filter(u=>target.manifest.requiredUnitIds.includes(u.id)&&u.status==="approved").length,target.seeds.length);
  assert.ok(units.every(u=>u.status!=="published"));
  assert.ok(mutateCalls>1);
  assert.deepEqual(units.filter(u=>other.manifest.requiredUnitIds.includes(u.id)),other.seeds);
  await dialog.getByRole("button",{name:"Close report"}).click();
  // Individual publication remains gated before any request is sent.
  const status=page.locator(".cf-layout aside select");await status.selectOption("approved");
  await page.locator(".cf-layout aside button").first().click();
  const individual=page.getByRole("button",{name:"Publish reviewed version",exact:true});
  assert.equal(await individual.isDisabled(),true);
  await page.getByLabel("Editorial reasoning",{exact:false}).fill("Founder reviewed this unit before publication");
  assert.equal(await individual.isDisabled(),true,"unacknowledged warnings block publication");
  const unitChecks=page.locator(".cf-layout .cf-check input");
  for(let i=0;i<await unitChecks.count();i++)await unitChecks.nth(i).check();
  assert.equal(await individual.isEnabled(),true);
  assert.ok(units.every(u=>u.status!=="published"),"UI gating test did not publish individually");
  await page.locator(`[data-batch-key="${target.manifest.key}"]`).getByRole("button",{name:"Publish approved batch",exact:true}).click();
  await dialog.waitFor();
  assert.ok((await dialog.innerText()).includes(`${target.seeds.length} approved units will become visible to students.`));
  const confirm=dialog.getByRole("button",{name:"Confirm publication",exact:true});
  assert.equal(await confirm.isDisabled(),true);
  await dialog.screenshot({path:resolve(output,"publication-confirmation.png")});
  await dialog.getByRole("textbox").fill("Founder explicitly confirms publication in the isolated browser fixture");
  assert.equal(await confirm.isDisabled(),true);
  for(let i=0;i<await checks.count();i++)await checks.nth(i).check();
  failPublication=true;await confirm.click();
  await page.waitForFunction((total:number)=>document.querySelector('dialog [role="status"]')?.textContent?.includes(`80 / ${total} published;`),target.seeds.length);
  assert.equal(units.filter(u=>u.status==="published").length,80);
  assert.equal(await confirm.isDisabled(),true,"failed chunk stops automatic/repeated confirmation until report is reopened");
  await dialog.screenshot({path:resolve(output,"publication-partial-failure.png")});
  await dialog.getByRole("button",{name:"Close report"}).click();
  const targetCard=page.locator(`[data-batch-key="${target.manifest.key}"]`);
  assert.ok((await targetCard.innerText()).includes(`80 / ${target.seeds.length} published`));
  failPublication=false;
  await targetCard.getByRole("button",{name:"Continue publication",exact:true}).click();
  await dialog.waitFor();assert.equal(await confirm.isDisabled(),true,"resumption needs fresh explicit confirmation");
  await dialog.getByRole("textbox").fill("Founder explicitly confirms continuing partially completed publication");
  for(let i=0;i<await checks.count();i++)await checks.nth(i).check();
  await confirm.click();
  await page.waitForFunction((total:number)=>document.querySelector('dialog [role="status"]')?.textContent?.startsWith(`${total} / ${total} published`),target.seeds.length);
  assert.equal(units.filter(u=>u.status==="published").length,target.seeds.length);
  assert.deepEqual(units.filter(u=>other.manifest.requiredUnitIds.includes(u.id)),other.seeds);
  await dialog.getByRole("button",{name:"Close report"}).click();
  assert.ok((await targetCard.innerText()).includes("Published ✓"));
  await page.setViewportSize({width:390,height:844});
  try { await page.waitForFunction(()=>innerWidth===390 && document.documentElement.scrollWidth<=innerWidth+1); }
  catch(error){console.log("Overflow",await page.evaluate(()=>Array.from(document.querySelectorAll('*')).filter(e=>e.scrollWidth>e.clientWidth+2).slice(0,18).map(e=>({tag:e.tagName,cls:e.className,scroll:e.scrollWidth,client:e.clientWidth,overflow:getComputedStyle(e).overflowX}))));await page.screenshot({path:resolve(output,"overflow.png")});throw error;}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.locator('section[aria-label="Audited batches"]').screenshot({path:resolve(output,"cards-mobile.png")});
  await page.locator(`[data-batch-key="${other.manifest.key}"]`).getByRole("button",{name:"View report",exact:true}).click();
  await dialog.waitFor();await dialog.locator("summary").click();
  assert.ok((await dialog.locator("pre").innerText()).includes("contentDigest"));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.screenshot({path:resolve(output,"report-mobile.png")});
  await page.evaluate(()=>(window as any).switchRole("student"));
  await page.getByText("Administrator access required.",{exact:true}).waitFor();
  assert.equal(await page.locator("dialog").count(),0);
  const headers={Authorization:"Bearer student"};
  assert.equal((await page.request.get(origin+`/api/content-factory/batches/${other.manifest.key}/report`,{headers})).status(),403);
  for(const subjectId of new Set(BATCH_CATALOG.map(b=>b.manifest.subjectId))){
    const response=await page.request.get(origin+`/api/learning-content?subjectId=${subjectId}&language=kk`,{headers});
    const visible=(await response.json()).units;
    assert.equal(visible.length,subjectId===target.manifest.subjectId?target.seeds.length:0);
  }
  assert.deepEqual(errors,[]);
  assert.ok(BATCH_CATALOG.flatMap(b=>b.seeds).every(u=>u.status==="needs_review"),"repository records unchanged");
  console.log("PASS generic batch UI: individual publication gates, separate batch confirmation, bounded approval/publication, truthful partial failure/resumption, student visibility, other-subject preservation, private reports, account-switch cleanup, desktop/mobile.");
}finally{await browser.close();await new Promise<void>(r=>server.close(()=>r()));}
