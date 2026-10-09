import assert from "node:assert/strict";
import { build } from "esbuild";
import express from "express";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Actual diagram renderer, ContentRenderer and LearningSession. No Firebase or course publication.
const compiled=await build({
  stdin:{resolveDir:process.cwd(),loader:"tsx",contents:`
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {GeometryVisual} from './src/features/subjectHub/geometry/GeometryVisual';
import {LearningSession} from './src/features/subjectHub/LearningSession';
import {GEOMETRY_FIXTURES} from './tests/fixtures/math-geometry';
import './src/features/subjectHub/subjectHub.css';
const input=new URLSearchParams(location.search),lang=input.get('language')||'kk';
window.geometryWrites=[];
function Preview(){
 const [session,setSession]=useState(input.has('session'));
 const unit={id:'geometry-fixture',subjectId:'math',specId:'math@2026',officialTopicId:'math@2026/topic/14',skillId:'math@2026/skill/topic_14_reasoning',action:'apply',recipeAction:'solve',proofType:'apply',language:lang,contentType:'single_select',difficulty:'easy',sourceType:'authored',status:'needs_review',createdAt:'2026-10-09T00:00:00Z',content:{title:'Geometry fixture',body:'AB = 4. Read the authored labels.',prompt:'AB = ?',options:[{id:'a',text:'4'},{id:'b',text:'3'}],correctAnswerIds:['a'],feedback:'AB is the side labelled 4; 3 labels AC.',visual:{kind:'geometry',diagram:GEOMETRY_FIXTURES[0]}}};
 return <main className="sh-page is-focus">{session?<LearningSession units={[unit]} language={lang} onClose={()=>setSession(false)} onFinish={async result=>{window.geometryWrites.push(result);}}/>:<>
  <h1>Geometry architecture fixtures</h1><p className="sh-muted">Test models only; no course content is published.</p>
  {GEOMETRY_FIXTURES.map((diagram,i)=><GeometryVisual key={i} diagram={diagram} language={lang} allowExplore/>)}
  {['pyramid','cylinder','cone','sphere'].map(shape=><GeometryVisual key={shape} diagram={{...GEOMETRY_FIXTURES[5],kind:shape}} language={lang} allowExplore/>)}
  <GeometryVisual diagram={{...GEOMETRY_FIXTURES[1],label:'?'}} language={lang}/>
 </>}</main>;
}createRoot(document.getElementById('root')).render(<Preview/>);`},
  bundle:true,write:false,outfile:"geometry.js",external:["/fonts/*"],format:"iife"
});
const app=express();
app.use("/fonts",express.static("public/fonts"));
app.get("/geometry.js",(_,r)=>r.type("js").send(compiled.outputFiles.find(f=>f.path.endsWith(".js"))!.text));
app.get("/geometry.css",(_,r)=>r.type("css").send(compiled.outputFiles.find(f=>f.path.endsWith(".css"))!.text));
app.get("*",(_,r)=>r.type("html").send('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/geometry.css"></head><body style="margin:0;background:#0b1220"><div id="root"></div><script src="/geometry.js"></script></body></html>'));
const server=app.listen(0,"127.0.0.1");
await new Promise<void>(r=>server.once("listening",r));
const port=(server.address() as {port:number}).port;
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:"playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE??"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"});
const output="docs/math-course/screenshots";mkdirSync(output,{recursive:true});
try {
  for(const width of [320,390,1440]) {
    const page=await browser.newPage({viewport:{width,height:950}});
    const errors:string[]=[]; page.on("pageerror",(e:Error)=>errors.push(e.message));
    await page.goto(`http://127.0.0.1:${port}/`); await page.locator(".sh-geometry").first().waitFor();
    assert.equal(await page.locator(".sh-geometry").count(),11);
    await page.locator(".sh-geometry").last().locator("svg[role=img]").waitFor();
    assert.equal(await page.locator(".sh-geometry svg[role=img]").count(),11);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const angle=page.locator('[data-geometry="angle"]').first();
    await angle.locator("input").fill("90");
    assert.ok((await angle.locator("svg").textContent())!.includes("90°"));
    await angle.locator("input").press("ArrowRight");
    assert.equal(await angle.locator("input").inputValue(),"91");
    const triangle=page.locator('[data-geometry="triangle"]').first();
    await triangle.getByRole("button",{name:"4",exact:true}).click();
    assert.equal(await triangle.locator(".mv-highlight").count(),1);
    assert.equal(await triangle.getByRole("button",{name:"4",exact:true}).getAttribute("aria-pressed"),"true");
    const inertAngle=page.locator('[data-geometry="angle"]').last();
    assert.equal(await inertAngle.locator("input,button").count(),0);
    assert.ok(!(await inertAngle.locator("svg").textContent())!.includes("60°"));
    for(const button of await page.locator(".sh-geometry button").all()) assert.ok((await button.boundingBox())!.height>=44);
    await page.screenshot({path:`${output}/geometry-${width}.png`,fullPage:true});
    await page.goto(`http://127.0.0.1:${port}/?session=1&language=ru`);
    await page.locator(".sh-question").waitFor();
    assert.equal(await page.locator(".sh-geometry").locator("button,input").count(),0);
    assert.equal((await page.evaluate(()=>(window as any).geometryWrites)).length,0);
    await page.getByRole("radio",{name:"4",exact:true}).check();
    await page.getByRole("button",{name:"Проверить ответ",exact:true}).click();
    await page.locator(".sh-feedback.is-correct").waitFor();
    assert.ok((await page.locator(".sh-feedback").textContent())!.includes("AB is the side labelled 4"));
    await page.getByRole("button",{name:"Завершить сессию",exact:true}).click();
    await page.getByText("Сессия сохранена",{exact:true}).waitFor();
    const writes=await page.evaluate(()=>(window as any).geometryWrites);
    assert.equal(writes.length,1);assert.deepEqual(writes[0].submissions[0].selected,["a"]);
    assert.ok(!("mastery" in writes[0]) && !("xp" in writes[0]));
    assert.deepEqual(errors,[]);
    await page.close();
  }
  console.log("PASS: six real diagram families and all five solid templates, 320/390/1440px, keyboard angle exploration, side highlight, assessment controls hidden, actual grading/finish callback; no production units or Firebase writes.");
} finally {await browser.close();await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
