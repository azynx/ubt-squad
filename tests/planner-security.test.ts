import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initializeApp,deleteApp} from 'firebase/app';
import {initializeApp as adminApp,deleteApp as deleteAdminApp} from 'firebase-admin/app';
import {getFirestore as adminFirestore} from 'firebase-admin/firestore';
import {getFirestore,connectFirestoreEmulator,doc,collection,query,where,getDocs,getDoc,setDoc,updateDoc,deleteDoc,terminate} from 'firebase/firestore';
import {plannerOwnerUid} from '../src/features/planner/plannerOwner';

test('Planner mounts only for the current Firebase UID, never an email/name/stale profile',()=>{
 assert.equal(plannerOwnerUid('alice','alice','alice',true,false),'alice');
 for(const args of [[undefined,undefined,'alice',false,false],['bob','bob','alice',true,false],['alice','alice','alice@example.com',true,false],['alice','alice','Alice',true,false],['alice','bob','alice',true,false],['alice','alice','alice',true,true]] as const)
  assert.equal(plannerOwnerUid(args[0],args[1],args[2],args[3],args[4]),undefined);
 const main=readFileSync('src/features/planner/SquadPlannerMain.tsx','utf8');
 assert.match(main,/plannerOwnerUid\(auth\.currentUser\?\.uid/);assert.match(main,/key=\{uid\} ownerId=\{uid\}/);
});
test('Materials failures are isolated from Planner/study evidence; no fake materials fallback',()=>{
 const context=readFileSync('src/context/AppContext.tsx','utf8');
 const listener=context.slice(context.indexOf('// 7. Materials'),context.indexOf('// 8. Feynman'));
 assert.match(listener,/watchAccessibleMaterials/);assert.match(listener,/setMaterialsError/);assert.doesNotMatch(listener,/setProfileSetupError|studyError|initialMaterials/);
 assert.doesNotMatch(context,/useState<Material\[\]>\(initialMaterials\)/);
 const planner=readFileSync('src/features/planner/PlannerWorkspace.tsx','utf8');assert.doesNotMatch(planner,/materialsError|studyError/);
});
test('Firestore rules enforce owner/group-scoped Materials and private preparation data',{skip:!process.env.FIRESTORE_EMULATOR_HOST},async()=>{
 const host=process.env.FIRESTORE_EMULATOR_HOST!;assert.match(host,/^(127\.0\.0\.1|localhost):\d+$/);
 const project='demo-ubt-planner';assert.equal(process.env.FIREBASE_PROJECT_ID,project);
 const response=await fetch(`http://${host}/emulator/v1/projects/${project}:securityRules`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({rules:{files:[{name:'firestore.rules',content:readFileSync('firestore.rules','utf8')}]}})});
 assert.equal(response.status,200,await response.text());
 const suffix=Date.now(),alice='alice-'+suffix,bob='bob-'+suffix,alpha='alpha-'+suffix,beta='beta-'+suffix;
 const seedApp=adminApp({projectId:project},'materials-seed-'+suffix),seed=adminFirestore(seedApp);
 const apps:ReturnType<typeof initializeApp>[]=[];const dbs:ReturnType<typeof getFirestore>[]=[];
 const [hostname,port]=host.split(':');
 const client=(name:string,uid?:string)=>{const app=initializeApp({projectId:project},name+'-'+suffix);apps.push(app);const db=getFirestore(app);dbs.push(db);connectFirestoreEmulator(db,hostname,Number(port),uid?{mockUserToken:{sub:uid,email:uid+'@example.com'}}:undefined);return db;};
 const own=client('own',alice),other=client('other',bob),guest=client('guest'),outsider=client('outsider','charlie-'+suffix);
 const deny=(promise:Promise<unknown>)=>assert.rejects(promise,(e:any)=>e.code==='permission-denied');
 const material=(createdBy:string,visibility:'private'|'group',groupId?:string)=>({createdBy,visibility,...(groupId?{groupId}:{}),title:'Material',createdAt:new Date().toISOString()});
 const ownPrivate='own-private-'+suffix,ownShared='own-shared-'+suffix,peerShared='peer-shared-'+suffix,peerPrivate='peer-private-'+suffix,foreign='foreign-'+suffix;
 try{
  await seed.doc('groups/'+alpha).set({ownerId:alice});await seed.doc('groups/'+alpha+'/members/'+bob).set({id:bob});await seed.doc('groups/'+beta).set({ownerId:bob});
  await setDoc(doc(own,'materials',ownPrivate),material(alice,'private'));
  await setDoc(doc(own,'materials',ownShared),material(alice,'group',alpha));
  await setDoc(doc(other,'materials',peerShared),material(bob,'group',alpha));
  await setDoc(doc(other,'materials',peerPrivate),material(bob,'private',alpha));
  await setDoc(doc(other,'materials',foreign),material(bob,'group',beta));
  const ownQuery=query(collection(own,'materials'),where('createdBy','==',alice));
  assert.deepEqual((await getDocs(ownQuery)).docs.map(d=>d.id).sort(),[ownPrivate,ownShared].sort());
  const groupQuery=query(collection(own,'materials'),where('visibility','==','group'),where('groupId','==',alpha));
  assert.deepEqual((await getDocs(groupQuery)).docs.map(d=>d.id).sort(),[ownShared,peerShared].sort());
  for(const id of [ownPrivate,ownShared,peerShared])assert.equal((await getDoc(doc(own,'materials',id))).exists(),true);
  for(const id of [peerPrivate,foreign])await deny(getDoc(doc(own,'materials',id)));
  await deny(getDoc(doc(other,'materials',ownPrivate)));await deny(getDoc(doc(outsider,'materials',peerShared)));
  await deny(getDocs(collection(own,'materials')));
  await deny(getDocs(query(collection(own,'materials'),where('visibility','==','group'))));
  await deny(getDocs(query(collection(own,'materials'),where('visibility','==','group'),where('groupId','==',beta))));
  await deny(getDocs(query(collection(outsider,'materials'),where('visibility','==','group'),where('groupId','==',alpha))));
  await deny(setDoc(doc(own,'materials','foreign-create-'+suffix),material(alice,'group',beta)));
  await deny(setDoc(doc(own,'materials','missing-group-'+suffix),material(alice,'group')));
  await deny(setDoc(doc(own,'materials','spoof-'+suffix),material(bob,'private')));
  await deny(updateDoc(doc(own,'materials',ownShared),{createdBy:bob}));
  await deny(updateDoc(doc(own,'materials',ownShared),{groupId:beta}));
  await deny(updateDoc(doc(other,'materials',ownShared),{title:'Hijack'}));
  await deny(deleteDoc(doc(other,'materials',ownShared)));
  await updateDoc(doc(own,'materials',ownPrivate),{title:'Updated'});
  for(const id of [ownPrivate,ownShared,peerShared,foreign]){await deny(getDoc(doc(guest,'materials',id)));await deny(setDoc(doc(guest,'materials',id),material(alice,'private')));}
  await deny(getDocs(query(collection(guest,'materials'),where('createdBy','==',alice))));
  // The Planner itself has no Firestore paths. Actual shared preparation goals remain owner-only.
  const path=`users/${alice}/studyProfiles/current`;
  const profile={version:1,userId:alice,language:'kk',configurationId:'standard',targetScore:125,examDate:'2028-06-01',studyDaysPerWeek:6,availableMinutesPerDay:35,profileSubjectIds:['biology','chemistry'],selfAssessedLevels:{},updatedAt:new Date().toISOString()};
  assert.equal((await getDoc(doc(own,path))).exists(),false);await setDoc(doc(own,path),profile);assert.equal((await getDoc(doc(own,path))).data()?.targetScore,125);
  for(const db of [other,guest]){await deny(getDoc(doc(db,path)));await deny(setDoc(doc(db,path),profile));await deny(deleteDoc(doc(db,path)));}
  for(const path of [`users/${alice}/planner/current`,`users/${alice}/calendarEvents/event`,`users/${alice}/studyPlans/current`,`planner/${alice}`,`unknown/${alice}`]){
   for(const db of [own,other,guest]){await deny(getDoc(doc(db,path)));await deny(setDoc(doc(db,path),{userId:alice}));}
  }
  await deleteDoc(doc(own,'materials',ownPrivate));await deny(getDoc(doc(own,'materials',ownPrivate)));
 }finally{await Promise.all(dbs.map(db=>terminate(db)));await Promise.all(apps.map(app=>deleteApp(app)));await deleteAdminApp(seedApp);}
});
