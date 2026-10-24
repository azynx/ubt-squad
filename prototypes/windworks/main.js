import {judgeRope,clamp,smooth} from './lesson.mjs';

const $=s=>document.querySelector(s),canvas=$('#world');
let world=null,solved=false,low=matchMedia('(max-width:800px)').matches,animating=false;
const media=matchMedia('(prefers-reduced-motion:reduce)');let reduced=media.matches;
const stats={ready:false,mode:'loading',solved:false,attempts:0,progress:0,motion:!reduced};
Object.defineProperty(window,'windworksDiagnostics',{get:()=>({...stats,...world?.stats})});
function updateMotion(){
 $('#motion').setAttribute('aria-pressed',String(reduced));$('#motion').textContent=reduced?'Қозғалыс: аз':'Қозғалыс: қосулы';stats.motion=!reduced;world?.setReduced(reduced);
}
function updateQuality(){world?.setQuality(low);$('#quality').setAttribute('aria-pressed',String(low));$('#quality').textContent=low?'Толық көрініс':'Жеңіл режим';}
function cameraScroll(){
 const max=document.documentElement.scrollHeight-innerHeight,progress=clamp(scrollY/Math.max(1,max));stats.progress=progress;world?.setProgress(progress);$('#scroll-progress').style.width=`${progress*100}%`;document.body.dataset.scrolled=String(scrollY>100);
 $('#chapter').textContent=progress<.3?'01 / ЖЕЛ ҰЙҚЫДА':progress<.67?'02 / АРҚАНДЫ ТАҢДА':solved?'03 / ЖЕЛ ОЯНДЫ':'03 / БІР ШЕШІМ ҚАЛДЫ';
}
function goToExperiment(){const panel=$('#experiment');panel.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});}
function useFallback(message){$('#fallback').src=new URL('./assets/concept-world.webp',import.meta.url).href;document.body.classList.add('fallback');stats.mode='illustrated-fallback';$('#renderer-status').textContent=message;}
function transitionWorld(){
 if(reduced){world?.setSolved(true);return;}
 animating=true;const wipe=$('#wipe');wipe.style.visibility='visible';
 const animation=wipe.animate([{transform:'translateX(-120%) rotate(-8deg)'},{transform:'translateX(0%) rotate(-3deg)',offset:.48},{transform:'translateX(120%) rotate(5deg)'}],{duration:1400,easing:'cubic-bezier(.65,0,.25,1)'});
 // Curtain is a canvas sail crossing the lens. Lighting/fabric change underneath.
 setTimeout(()=>world?.setSolved(true),520);
 animation.finished.catch(()=>{}).finally(()=>{wipe.style.visibility='hidden';animating=false;});
}
for(const button of document.querySelectorAll('[data-rope]'))button.addEventListener('click',()=>{
 const value=Number(button.dataset.rope),result=judgeRope(value);stats.attempts++;document.querySelectorAll('[data-rope]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 const feedback=$('#feedback');feedback.className='feedback '+(result.correct?'correct':'incorrect');
 if(result.correct){
  feedback.textContent='Дәл өзі: √(6² + 8²) = √100 = 10 м. Қос катеттен керме арқанның ұзындығын таптың.';
  if(!solved){solved=true;stats.solved=true;document.body.dataset.solved='true';transitionWorld();document.querySelectorAll('[data-rope]').forEach(b=>b.disabled=true);}
  $('#reveal-text').textContent='10 м арқан екі ұшты дәл қосты. Желкен ашылды. Бұл — Пифагор теоремасының әрекеті, жай ғана жатталған формула емес.';
  $('#reveal-title').innerHTML='Шешім табылды.<br>Жел <em>оянды.</em>';
 }else{
  feedback.textContent=result.reason==='short'?'9² = 81, ал 6² + 8² = 100. Пифагор теңдігі орындалмайды — арқан қысқа. Квадрат түбірін қолданып көр.':'14 м — катеттердің қосындысы. Керме арқан — гипотенуза: c² = 6² + 8². Қайта байқап көр.';
 }
 cameraScroll();
});
$('#hint').addEventListener('click',()=>{$('#hint-copy').hidden=!$('#hint-copy').hidden;$('#hint').textContent=$('#hint-copy').hidden?'Кішкентай көмек ↗':'Көмекті жасыру ↗';});
$('#object-label').addEventListener('click',()=>{$('[data-rope="9"]').focus({preventScroll:true});});
$('#quality').addEventListener('click',()=>{low=!low;updateQuality();});
$('#motion').addEventListener('click',()=>{reduced=!reduced;updateMotion();});
media.addEventListener('change',e=>{reduced=e.matches;updateMotion();});
$('#reset').addEventListener('click',()=>{
 if(animating)return;
 solved=false;stats.solved=false;stats.attempts=0;world?.setSolved(false);document.body.dataset.solved='false';
 document.querySelectorAll('[data-rope]').forEach(b=>{b.setAttribute('aria-pressed','false');b.disabled=false;});
 $('#feedback').textContent='Сыз күтіп тұр. Жел де.';$('#feedback').className='feedback';$('#reveal-title').innerHTML='Түсінгенде,<br>әлем <em>ашылады.</em>';
 $('#reveal-text').textContent='Арқанды дұрыс таңда. Желкен жайылып, шеберханаға таң атады.';goToExperiment();
});
addEventListener('scroll',cameraScroll,{passive:true});addEventListener('resize',cameraScroll);updateMotion();cameraScroll();
// Only load this isolated renderer. No auth/Firebase/telemetry or course writes.
if(new URLSearchParams(location.search).has('fallback')){
 useFallback('Иллюстрациялық режим');stats.ready=true;
}else try{
 const {createWorld}=await import('./world.js');
 world=await createWorld(canvas,{mobile:innerWidth<800,low,onObject:goToExperiment,onContextLost:()=>useFallback('3D тоқтады · тапсырма қолжетімді')});
 stats.mode='webgl';stats.ready=true;document.body.classList.add('world-ready');$('#renderer-status').textContent='3D / ЖЕЛ ШЕБЕРХАНАСЫ';world.setSolved(solved);updateMotion();updateQuality();cameraScroll();
}catch(error){
 // Real fallback stays labelled; the educational controls remain fully usable.
 console.warn({operation:'windworks.createWorld',code:'webgl-unavailable'});useFallback('3D қолжетімсіз · иллюстрациялық режим');stats.ready=true;
}
addEventListener('pagehide',e=>{if(!e.persisted)world?.destroy();});
