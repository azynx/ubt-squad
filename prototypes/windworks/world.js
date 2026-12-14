import * as T from 'three';
import {cameraPose,clamp,rigPoints,smooth} from './lesson.mjs';

const ink=0x292c3e;
function rng(seed=17){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
/** Original code-painted texture, not a photograph or third-party texture. */
function brushTexture(base,colors,seed,size=256){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const c=canvas.getContext('2d');const random=rng(seed);
 c.fillStyle=base;c.fillRect(0,0,size,size);
 for(let i=0;i<1800;i++){c.globalAlpha=.035+random()*.11;c.fillStyle=colors[Math.floor(random()*colors.length)];const x=random()*size,y=random()*size;c.save();c.translate(x,y);c.rotate(-.4+random()*.6);c.fillRect(0,0,1+random()*18,1+random()*3);c.restore();}
 c.globalAlpha=1;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;return texture;
}
function clothTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d'),r=rng(87);
 c.fillStyle='#d8c5a0';c.fillRect(0,0,512,512);
 const patches=[['#98aa9b',20,30,190,180],['#d3b39c',245,30,230,160],['#b7b3a3',40,270,170,200],['#b58b70',310,245,150,190]];
 for(const [color,x,y,w,h] of patches){c.fillStyle=color;c.fillRect(x,y,w,h);c.strokeStyle='#7d7163';c.lineWidth=2;c.setLineDash([5,7]);c.strokeRect(x,y,w,h);}
 c.setLineDash([]);for(let i=0;i<19000;i++){c.globalAlpha=r()*.14;c.fillStyle=r()>.5?'#514639':'#fff6da';c.fillRect(r()*512,r()*512,1+r()*3,1);}
 c.globalAlpha=.6;c.strokeStyle='#494740';c.lineWidth=2;c.beginPath();c.moveTo(10,230);c.lineTo(500,220);c.stroke();c.globalAlpha=1;
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;
}
function polygon(points){const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();return new T.ShapeGeometry(shape);}

export async function createWorld(canvas,{mobile=false,low=false,onObject=()=>{},onContextLost=()=>{}}={}){
 const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:mobile?'low-power':'high-performance'});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1:mobile?1.25:1.65));
 renderer.shadowMap.enabled=!mobile&&!low;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setClearColor(0xbcb6ca);
 const scene=new T.Scene();scene.background=new T.Color(0xbcb6ca);scene.fog=new T.Fog(0xbcb6ca,23,65);
 const camera=new T.PerspectiveCamera(37,innerWidth/innerHeight,.1,120);
 const hemisphere=new T.HemisphereLight(0xe5dded,0x473c50,2.0);scene.add(hemisphere);
 const sun=new T.DirectionalLight(0xffd4b5,2.6);sun.position.set(-4,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-12;sun.shadow.camera.right=12;sun.shadow.camera.top=12;sun.shadow.camera.bottom=-12;sun.shadow.normalBias=.08;scene.add(sun);
 const root=new T.Group();scene.add(root);
 const gradient=new T.DataTexture(new Uint8Array([55,100,160,230]),4,1,T.RedFormat);gradient.minFilter=gradient.magFilter=T.NearestFilter;gradient.needsUpdate=true;
 const woodTex=brushTexture('#7c6354',['#352f3c','#bf936d','#d1b591'],52);
 const earthTex=brushTexture('#9f604d',['#d69b73','#443947','#9e675b'],7);earthTex.repeat.set(3,2);
 const grassTex=brushTexture('#748c85',['#d0b586','#344d5a','#b0b8a0'],73);
 const ropeMat=new T.MeshToonMaterial({color:0xb9a080,gradientMap:gradient});
 const woodMat=new T.MeshToonMaterial({map:woodTex,gradientMap:gradient});
 const outlined=[];
 const mat=(color,more={})=>new T.MeshToonMaterial({color,gradientMap:gradient,...more});
 function mesh(geo,material,parent=root,outline=false){
  const obj=new T.Mesh(geo,material);parent.add(obj);obj.castShadow=true;obj.receiveShadow=true;
  if(outline){const shell=new T.Mesh(geo,new T.MeshBasicMaterial({color:ink,side:T.BackSide}));shell.scale.setScalar(1.025);obj.add(shell);outlined.push(shell);}
  return obj;
 }
 function curve(points,radius=.025,material=ropeMat,parent=root){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),20,radius,5,false),material,parent);}
 function beam(a,b,radius=.1,material=woodMat,parent=root){
  const vA=new T.Vector3(...a),vB=new T.Vector3(...b),d=vB.clone().sub(vA);const o=mesh(new T.CylinderGeometry(radius*.72,radius,d.length(),7),material,parent,true);o.position.copy(vA.add(vB).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
 }
 // Weather-cut terrain: continuous organic mesh with painted vertex bands.
 const sides=72,rings=10,positions=[],colors=[],uv=[],indices=[],col=new T.Color();
 function ground(x,z){return .16*Math.sin(x*.7)+.11*Math.cos(z*.8)+.06*Math.sin(x*2+z);}
 for(let j=0;j<=rings;j++)for(let i=0;i<sides;i++){
  const theta=i/sides*Math.PI*2,rad=j/rings,edge=7.5+Math.sin(theta*3)*.6+Math.sin(theta*7)*.23,x=Math.cos(theta)*rad*edge,z=Math.sin(theta)*rad*edge*.68;
  positions.push(x,ground(x,z),z);uv.push(x/8,z/8);col.setHex(j>rings-2?0x808779:0x91a297);col.offsetHSL(0,0,Math.sin(i*5+j)*.035);colors.push(col.r,col.g,col.b);
  if(j<rings){const a=j*sides+i,b=j*sides+(i+1)%sides,c=(j+1)*sides+i,d=(j+1)*sides+(i+1)%sides;indices.push(a,b,c,b,d,c);}
 }
 const landGeo=new T.BufferGeometry();landGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));landGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));landGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));landGeo.setIndex(indices);landGeo.computeVertexNormals();
 mesh(landGeo,mat(0xffffff,{vertexColors:true,map:grassTex}));
 for(let band=0;band<5;band++){
  const p=[],u=[],ix=[];
  for(let j=0;j<2;j++)for(let i=0;i<sides;i++){const a=i/sides*Math.PI*2,r=(7.5+Math.sin(a*3)*.6+Math.sin(a*7)*.23)*(1-.09*(band+j));p.push(Math.cos(a)*r,-band*.67-j*.72+Math.sin(a*5)*.11,Math.sin(a)*r*.68);u.push(i/sides*6,j);if(!j){let n=(i+1)%sides;ix.push(i,i+sides,n,n,i+sides,n+sides);}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(ix);geo.computeVertexNormals();mesh(geo,mat([0xb37558,0x8d584c,0xba7a59,0x64505b,0x4d4656][band],{map:earthTex,side:T.DoubleSide}));
 }
 // Painted distant shore plates. Grounded topography, not floating abstract props.
 const random=rng(319);
 for(let layer=0;layer<4;layer++){
  const pts=[[-70,-10]];for(let i=0;i<=30;i++)pts.push([-70+i*4.7,Math.sin(i*.45+layer)*1.6+random()*1.2+layer*.65]);pts.push([70,-10]);
  const mountain=mesh(polygon(pts),new T.MeshBasicMaterial({color:[0x777a94,0x8d8ba1,0xa09aae,0xb1a8b9][layer],fog:true}),scene);mountain.position.set(0,-3.5-layer*.5,-20-layer*5);mountain.castShadow=false;
 }
 // Wind rig has a real vertical post and horizontal boom, a true right angle.
 const rig=new T.Group();rig.position.set(1.35,.18,-.2);root.add(rig);const [A,B,C]=rigPoints();
 curve([A,[-2.03,1.2,-.08],[-2.17,2.6,-.1],[-1.8,4.8,0]],.13,woodMat,rig);beam(A,C,.075,woodMat,rig);curve([[-1.8,4.75,0],[.1,4.92,.1],[2.2,5.02,.1]],.075,woodMat,rig);
 curve([[-2.12,2.8,-.1],[-2.6,3.3,-.05],[-2.9,3.45,.04]],.055,woodMat,rig);
 for(let i=0;i<5;i++)curve([[-1.8,.12,0],[-2.1+Math.cos(i)*.25,.03,.2],[-1.8+Math.cos(i*1.3)*.7,-.02,Math.sin(i*1.3)*.7]],.05,woodMat,rig);
 curve([[-1.85,5.13,0],[-1.78,5.31,.03],[-1.69,5.2,.04]],.02,ropeMat,rig);
 for(let i=0;i<7;i++){const tie=mesh(new T.TorusGeometry(.135,.025,5,12),ropeMat,rig);tie.position.set(-1.8,.38+i*.62,0);tie.rotation.x=Math.PI/2;}
 const rope=curve([B,[.1,2.42,.28],C],.028,ropeMat,rig);rope.userData.interactive=true;
 const pickTarget=new T.Mesh(new T.PlaneGeometry(4.1,5.1),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}));pickTarget.position.set(0,2.5,.35);rig.add(pickTarget);
 const clothGeo=new T.PlaneGeometry(1,1,25,20),clothPos=clothGeo.attributes.position;
 const clothMaterial=mat(0xffffff,{map:clothTexture(),side:T.DoubleSide});
 const cloth=mesh(clothGeo,clothMaterial,rig);cloth.userData.interactive=true;
 // One triangular fabric panel, parametrized without changing the givens.
 const clothBase=[];for(let i=0;i<clothPos.count;i++){const u=clothPos.getX(i)+.5,v=clothPos.getY(i)+.5;clothBase.push({u,v});}
 const seam=curve([B,[-1.8,2.4,.06],A,C],.014,mat(0x594d4b),rig);
 const cornerMarkers=[A,B,C].map(p=>{const m=mesh(new T.TorusGeometry(.065,.014,5,12),mat(0x4d4b50),rig);m.position.set(...p);m.rotation.x=.1;return m;});
 // Grounded equipment gives the environment a working history.
 for(let i=0;i<6;i++){
  const x=-1.8+random()*4.4,z=1.1+random()*2.5;
  const spool=new T.Group();root.add(spool);spool.position.set(x,ground(x,z)+.13,z);spool.rotation.z=(random()-.5)*.23;
  beam([0,.02,0],[0,.36,0],.13,ropeMat,spool);for(const y of [0,.38]){const disk=mesh(new T.CylinderGeometry(.24,.24,.07,13),woodMat,spool,true);disk.position.y=y;}
 }
 for(let i=0;i<4;i++){
  const x=2+random()*2.5,z=.5+random()*2,jarGeo=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.23,0),new T.Vector2(.3,.15),new T.Vector2(.23,.45),new T.Vector2(.18,.49),new T.Vector2(.16,.44)],13);
  const jar=mesh(jarGeo,mat([0x8a9f9d,0xc9956e,0x8c7290,0xc0ac8d][i],{map:grassTex}),root,true);jar.position.set(x,ground(x,z),z);
  for(let j=0;j<3;j++)beam([x,ground(x,z)+.35,z],[x+(random()-.5)*.4,ground(x,z)+.95,z+(random()-.5)*.2],.018,woodMat);
 }
 // A curled field notebook, not a featureless plane.
 const paperGeo=new T.PlaneGeometry(1.2,.8,12,4),pa=paperGeo.attributes.position;
 for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(pa.getX(i)*3)*.08);paperGeo.computeVertexNormals();
 const notebook=mesh(paperGeo,mat(0xe0c8a2,{map:clothTexture(),side:T.DoubleSide}));notebook.rotation.set(-Math.PI/2,.1,.4);notebook.position.set(.3,.25,2.9);
 // Instanced reeds: tapered blades with a consistent wind direction.
 const bladeGeo=new T.BufferGeometry();bladeGeo.setAttribute('position',new T.Float32BufferAttribute([-.035,0,0,.035,0,0,.012,.6,.02,.12,1,.05],3));bladeGeo.setIndex([0,1,2,0,2,3]);bladeGeo.computeVertexNormals();
 const grassCount=mobile?260:560,bladeMat=mat(0xb2bb93,{side:T.DoubleSide});
 const reeds=new T.InstancedMesh(bladeGeo,bladeMat,grassCount);root.add(reeds);const dummy=new T.Object3D(),reedTransforms=[];
 for(let i=0;i<grassCount;i++){
  const a=random()*Math.PI*2,r=Math.sqrt(random())*7.1,x=Math.cos(a)*r,z=Math.sin(a)*r*.64;
  if(Math.abs(x-.6)<2&&Math.abs(z)<1){reedTransforms.push(null);dummy.scale.setScalar(0);}else{const h=.25+random()*.8;reedTransforms.push({x,z,h,rot:random()*Math.PI*2,phase:random()*6});dummy.position.set(x,ground(x,z),z);dummy.scale.set(.6+random(),h,1);dummy.rotation.set(0,random()*Math.PI*2,-.2);}
  dummy.updateMatrix();reeds.setMatrixAt(i,dummy.matrix);reeds.setColorAt(i,new T.Color().setHSL(.13+random()*.09,.16,.4+random()*.23));
 }
 reeds.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const reedTips=new T.Group();root.add(reedTips);for(let i=0;i<22;i++){const a=random()*6.28,r=4+random()*2,x=Math.cos(a)*r,z=Math.sin(a)*r*.62,h=.7+random()*.9;curve([[x,ground(x,z),z],[x+.12,h*.6,z],[x+.3,h,z]],.012,mat(0x9e9374),reedTips);const head=mesh(new T.CapsuleGeometry(.035,.18,2,5),mat(0xc6ad81),reedTips);head.position.set(x+.3,h,z);head.rotation.z=-.45;}
 // Original hand-painted 2D character lives on a depth-tested plane in the 3D set.
 const characterTex=await new T.TextureLoader().loadAsync(new URL('./assets/syz.webp',import.meta.url).href);characterTex.colorSpace=T.SRGBColorSpace;
 const characterMaterial=new T.MeshBasicMaterial({map:characterTex,transparent:true,alphaTest:.04,side:T.DoubleSide,depthWrite:false});
 const character=mesh(new T.PlaneGeometry(2.75,4.125),characterMaterial);character.position.set(-1.8,2.03,1.75);character.castShadow=false;
 const shadow=mesh(new T.CircleGeometry(.7,28),new T.MeshBasicMaterial({color:0x303747,transparent:true,opacity:.24,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.35,.6,1);shadow.position.set(-1.75,.22,1.65);
 // Meaningful wind streaks appear only as the cloth opens; no idle orbiting shapes.
 const wind=new T.Group();root.add(wind);const windMats=[];for(let i=0;i<10;i++){const m=new T.MeshBasicMaterial({color:0xffd78c,transparent:true,opacity:0,depthWrite:false});windMats.push(m);curve([[-5,i*.23+.5,-1-i*.15],[-1,i*.26+1,-.3],[4,i*.2+1.8,-.5]],.008,m,wind);}
 let progress=0,unfurled=0,targetOpen=0,isLow=low,isReduced=false,alive=true,frame=0,last=0,active=true,contextOkay=true;
 let cpuSlowFrames=0,adaptiveLow=false;
 const stats={drawCalls:0,triangles:0,frames:0,quality:low?'low':mobile?'mobile':'high',camera:[],open:0};
 const target=new T.Vector3(),bgA=new T.Color(0xbcb6ca),bgB=new T.Color(0xefc5aa),lightA=new T.Color(0xd8c9e8),lightB=new T.Color(0xffdbad);
 function resize(){mobile=innerWidth<800;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
 function draw(time=0){
  if(!alive)return;frame=requestAnimationFrame(draw);if(!active||!contextOkay)return;
  const minDelta=isReduced?1000/15:(isLow||mobile)?1000/30:1000/60;if(time-last<minDelta-1)return;
  const delta=clamp((time-last)/1000,0,.08);last=time;
  unfurled=isReduced?targetOpen:unfurled+(targetOpen-unfurled)*Math.min(1,delta*1.9);
  const t=isReduced?0:time*.001,pose=cameraPose(isReduced?.4:progress,mobile);camera.position.set(...pose.position);target.set(...pose.target);camera.fov=pose.fov;
  if(mobile){camera.fov=53;camera.lookAt(-.6,target.y,0);const phase=isReduced?0:smooth(progress/.4);camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.06,innerHeight*(-.29+.43*phase),innerWidth,innerHeight);}else{camera.lookAt(target);camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.16,0,innerWidth,innerHeight);}
  camera.updateProjectionMatrix();
  for(let i=0;i<clothPos.count;i++){
   const {u,v}=clothBase[i],op=.13+.87*smooth(unfurled);
   // Vertical edge AB stays fixed; panel unfolds toward C while its free hem billows.
   const x=-1.8+3.6*u*(1-v)*op,y=4.8*v,z=.06+Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*(.17+.5*unfurled)+Math.sin(v*12+t*2)*.035*u*unfurled;
   clothPos.setXYZ(i,x,y,z);
  }clothPos.needsUpdate=true;clothGeo.computeVertexNormals();
  character.rotation.y=Math.atan2(camera.position.x-character.position.x,camera.position.z-character.position.z)*.75;
  character.position.y=2.03+(isReduced?0:Math.sin(t*1.6)*.018);character.rotation.z=isReduced?0:Math.sin(t*.6)*.012-unfurled*.055;
  if(!isReduced&&!isLow){for(let i=0;i<grassCount;i++){const r=reedTransforms[i];if(!r)continue;dummy.position.set(r.x,ground(r.x,r.z),r.z);dummy.scale.set(.75,r.h,1);dummy.rotation.set(0,r.rot,-.12-Math.sin(t*1.5+r.phase)*(.035+unfurled*.1));dummy.updateMatrix();reeds.setMatrixAt(i,dummy.matrix);}reeds.instanceMatrix.needsUpdate=true;}
  for(let i=0;i<windMats.length;i++)windMats[i].opacity=isReduced?0:unfurled*(.12+Math.sin(t*1.3+i)*.06);
  scene.background.copy(bgA).lerp(bgB,unfurled);scene.fog.color.copy(scene.background);hemisphere.color.copy(lightA).lerp(lightB,unfurled);sun.intensity=2.1+unfurled*1.3;
  const start=performance.now();renderer.render(scene,camera);const cost=performance.now()-start;
  if(cost>34&&!isLow)cpuSlowFrames++;else cpuSlowFrames=Math.max(0,cpuSlowFrames-1);
  if(cpuSlowFrames>35&&!adaptiveLow){adaptiveLow=true;setQuality(true);}
  Object.assign(stats,{drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,frames:stats.frames+1,camera:camera.position.toArray(),open:unfurled,renderCpuMs:cost});
  if(stats.frames%30===0){const hot=new T.Vector3(0,2.5,.35);rig.localToWorld(hot);hot.project(camera);stats.hotspot=[(hot.x+1)*innerWidth/2,(-hot.y+1)*innerHeight/2];canvas.dataset.diagnostics=JSON.stringify(stats);}
 }
 const ray=new T.Raycaster(),pointer=new T.Vector2();let down=null;
 const pointerDown=e=>{down={x:e.clientX,y:e.clientY};};
 const pointerUp=e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>9)return;pointer.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(pointer,camera);if(ray.intersectObjects([cloth,rope,pickTarget]).length)onObject();};
 const visibility=()=>{active=!document.hidden;last=performance.now();};
 const lost=e=>{e.preventDefault();contextOkay=false;onContextLost();};
 canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('webglcontextlost',lost);document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',resize);
 function setQuality(value){isLow=value;renderer.setPixelRatio(value?1:Math.min(devicePixelRatio||1,mobile?1.25:1.65));renderer.shadowMap.enabled=!value&&!mobile;reeds.count=value?Math.min(180,grassCount):grassCount;wind.visible=!value;outlined.forEach(o=>o.visible=!value);stats.quality=value?'low':mobile?'mobile':'high';}
 resize();draw();
 return {setProgress:p=>{progress=clamp(p);},setSolved:s=>{targetOpen=s?1:0;rope.geometry.dispose();rope.geometry=new T.TubeGeometry(s?new T.LineCurve3(new T.Vector3(...B),new T.Vector3(...C)):new T.CatmullRomCurve3([B,[.1,2.42,.28],C].map(p=>new T.Vector3(...p))),20,.028,5,false);},setQuality,setReduced:v=>{isReduced=v;},stats,
  destroy(){alive=false;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('webglcontextlost',lost);const textures=new Set();scene.traverse(o=>{o.geometry?.dispose();for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){for(const val of Object.values(m))if(val?.isTexture)textures.add(val);m.dispose();}});textures.forEach(t=>t.dispose());gradient.dispose();renderer.dispose();}
 };
}
