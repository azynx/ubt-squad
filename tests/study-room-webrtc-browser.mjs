// Real RTCPeerConnection and current WebRTCCallSession; local HTTP adapter replaces Firestore only.
import { build } from 'esbuild';
import express from 'express';
import assert from 'node:assert/strict';
const firestore=`
export const db={};export const doc=(_,...p)=>p.join('/');export const collection=doc;
export const where=(field,op,value)=>({field,value});export const query=(path,filter)=>({path,filter});
async function read(q){const all=await (await fetch('/signals')).json();return all.filter(([key,v])=>key.startsWith(q.path)&&v[q.filter.field]===q.filter.value).map(([key,value])=>({ref:key,data:()=>value}));}
export const setDoc=async(ref,data)=>{await fetch('/signals',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ref,data})});};
export const deleteDoc=async(ref)=>{await fetch('/signals',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({ref})});};
export const getDocs=async(q)=>({forEach:fn=>{},docs:await read(q)});
export const onSnapshot=(q,callback)=>{let stopped=false;const seen=new Set();let timer;async function poll(){try{const docs=await read(q);const fresh=docs.filter(d=>!seen.has(d.ref));fresh.forEach(d=>seen.add(d.ref));if(!stopped&&fresh.length)await callback({docChanges:()=>fresh.map(doc=>({type:'added',doc}))});}finally{if(!stopped)timer=setTimeout(poll,60);}}void poll();return()=>{stopped=true;clearTimeout(timer);};};
export const apiFetch=(path)=>fetch('/ice');
`;
const entry=`import {WebRTCCallSession,getCachedIceMode,getIceServers} from './src/utils/webrtcSignaling';
window.iceMode=getCachedIceMode;window.ice=getIceServers;
navigator.mediaDevices.getDisplayMedia=async()=>navigator.mediaDevices.getUserMedia({video:true});
window.start=async(uid,video=true)=>{window.states={};window.streams=new Map();window.session=new WebRTCCallSession('integration',uid,streams=>{window.streams=streams;for(const [peer,data]of streams){let v=document.getElementById(peer);if(!v){v=document.createElement('video');v.id=peer;v.autoplay=true;v.muted=true;document.body.append(v);}v.srcObject=data.stream;}},(peer,state)=>window.states[peer]=state);window.local=await window.session.initLocalMedia(video,true);};`;
const built=await build({stdin:{contents:entry,resolveDir:process.cwd(),loader:'ts'},bundle:true,write:false,format:'esm',define:{'import.meta.env':'{}'},plugins:[{name:'local-transport',setup(b){b.onResolve({filter:/firebase\/firestore|lib\/firebase|lib\/apiFetch/},()=>({path:'fixture',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:firestore,loader:'js'}));}}]});
const app=express();app.use(express.json());const signals=new Map();let iceRequests=0;
app.get('/',(_,res)=>res.send('<html><body><script type="module" src="/transport.js"></script></body></html>'));
app.get('/transport.js',(_,res)=>res.type('js').send(built.outputFiles[0].text));
app.get('/ice',(_,res)=>{iceRequests++;res.json({mode:'stun-only',iceServers:[{urls:'stun:stun.l.google.com:19302'}]});});
app.get('/signals',(_,res)=>res.json([...signals]));app.post('/signals',(req,res)=>{signals.set(req.body.ref,req.body.data);res.sendStatus(204);});app.delete('/signals',(req,res)=>{signals.delete(req.body.ref);res.sendStatus(204);});
const server=app.listen(4188,'127.0.0.1');const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({executablePath:process.env.STORY_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try{
 const context=await browser.newContext({permissions:['camera','microphone']});const a=await context.newPage(),b=await context.newPage();
 await Promise.all([a.goto('http://127.0.0.1:4188'),b.goto('http://127.0.0.1:4188')]);await Promise.all([a.waitForFunction(()=>window.start),b.waitForFunction(()=>window.start)]);
 await a.evaluate(()=>window.start('a'));await b.evaluate(()=>window.start('b',false));await a.evaluate(()=>window.session.syncPeers(['a','b']));
 await Promise.all([a.waitForFunction(()=>window.states.b==='connected',null,{timeout:30000}),b.waitForFunction(()=>window.states.a==='connected',null,{timeout:30000})]);
 assert.equal(await a.evaluate(()=>window.iceMode()),'stun-only');assert.equal(iceRequests,2);
 await b.waitForFunction(()=>document.querySelector('video')?.videoWidth>0);
 assert.equal(await b.evaluate(()=>window.session.setCameraEnabled(true)),true);
 assert.equal(await b.evaluate(()=>window.local.getVideoTracks().length),1);
 assert.equal(await a.evaluate(()=>window.session.setMicrophoneEnabled(false)),true);assert.equal(await a.evaluate(()=>window.local.getAudioTracks()[0].enabled),false);
 assert.equal(await a.evaluate(()=>window.session.setCameraEnabled(false)),true);assert.equal(await a.evaluate(()=>window.local.getVideoTracks()[0].enabled),false);
 await a.evaluate(async()=>{window.shared=await window.session.startScreenShare();});
 assert.equal(await a.evaluate(()=>window.session.getScreenSharing()),true);
 assert.equal(await a.evaluate(()=>window.session.peerConnections.get('b').getSenders().some(s=>s.track?.id===window.shared.getVideoTracks()[0].id)),true);
 await a.evaluate(()=>window.session.stopScreenShare());assert.equal(await a.evaluate(()=>window.session.getScreenSharing()),false);
 await a.evaluate(()=>window.session.syncPeers([]));assert.equal(await a.evaluate(()=>window.session.peerConnections.size),0);
 await Promise.all([a.evaluate(()=>window.session.destroy()),b.evaluate(()=>window.session.destroy())]);
 assert.equal(await a.evaluate(()=>window.local.getTracks().every(t=>t.readyState==='ended')),true);assert.equal(await b.evaluate(()=>window.local.getTracks().every(t=>t.readyState==='ended')),true);
 console.log('PASS real WebRTC: two local browser peers connected, remote video decoded, ICE API used, audio-only camera acquisition, mic/camera toggles, screen track replacement/restoration, peer removal, cleanup. Firestore and screen picker are test adapters.');
}finally{await browser.close();server.close();}
