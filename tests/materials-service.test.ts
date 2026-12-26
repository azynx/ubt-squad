import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {createContext,runInContext} from 'node:vm';
async function service(){
 const compiled=await build({entryPoints:['src/services/materialsService.ts'],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'materials-test-transport',setup(b){
  b.onResolve({filter:/^firebase\/firestore$/},()=>({path:'sdk',namespace:'materials-test'}));
  b.onResolve({filter:/lib\/firebase$/},()=>({path:'db',namespace:'materials-test'}));
  b.onLoad({filter:/.*/,namespace:'materials-test'},args=>({contents:args.path==='db'?`export const auth=globalThis.auth,db={};`:`
  export const collection=(_db,name)=>({name});export const where=(field,op,value)=>({field,op,value});export const query=(ref,...filters)=>({...ref,filters});
  export const onSnapshot=(ref,callback,error)=>{globalThis.listeners.push({ref,callback,error});return()=>{globalThis.closed++;};};`}));
 }}]});
 const sandbox:any=createContext({module:{exports:{}},auth:{currentUser:{uid:'alice'}},listeners:[],closed:0});runInContext(compiled.outputFiles[0].text,sandbox);return{sandbox,watch:sandbox.module.exports.watchAccessibleMaterials};
}
const snapshot=(values:any[])=>({docs:values.map(value=>({id:value.id,data:()=>value}))});
const mat=(id:string,createdBy:string,visibility='private',groupId?:string)=>({id,createdBy,visibility,groupId,createdAt:'2026-10-07T10:00:00Z'});
test('Materials uses explicit own/current-group queries, merges by canonical document ID and clears empty results',async()=>{
 const {sandbox,watch}=await service();let latest:any;const stop=watch('alice','alpha',(feed:any)=>{latest=feed;});
 assert.equal(sandbox.listeners.length,2);
 assert.equal(JSON.stringify(sandbox.listeners[0].ref.filters),JSON.stringify([{field:'createdBy',op:'==',value:'alice'}]));
 assert.equal(JSON.stringify(sandbox.listeners[1].ref.filters),JSON.stringify([{field:'visibility',op:'==',value:'group'},{field:'groupId',op:'==',value:'alpha'}]));
 const own=mat('private','alice'),shared=mat('shared','alice','group','alpha'),peer=mat('peer','bob','group','alpha');
 sandbox.listeners[0].callback(snapshot([own,shared]));sandbox.listeners[1].callback(snapshot([shared,peer,mat('foreign','bob','group','beta')]));
 assert.deepEqual(Array.from(latest.materials,(m:any)=>m.id).sort(),['peer','private','shared']);
 sandbox.listeners[1].callback(snapshot([]));assert.deepEqual(Array.from(latest.materials,(m:any)=>m.id).sort(),['private','shared']);
 sandbox.listeners[0].callback(snapshot([]));assert.equal(latest.materials.length,0);stop();assert.equal(sandbox.closed,2);
});
test('each denied Materials source clears only its own bucket, reports the real error and cannot poison other features',async()=>{
 const {sandbox,watch}=await service();let latest:any;watch('alice','alpha',(feed:any)=>{latest=feed;});
 sandbox.listeners[0].callback(snapshot([mat('private','alice')]));sandbox.listeners[1].callback(snapshot([mat('peer','bob','group','alpha')]));
 sandbox.listeners[1].error(new Error('Missing or insufficient permissions.'));
 assert.deepEqual(Array.from(latest.materials,(m:any)=>m.id),['private']);assert.match(latest.errors.group,/Missing or insufficient permissions/);
 sandbox.listeners[1].callback(snapshot([mat('peer','bob','group','alpha')]));assert.equal(latest.errors.group,undefined);
 sandbox.listeners[0].error(new Error('own failure'));assert.deepEqual(Array.from(latest.materials,(m:any)=>m.id),['peer']);assert.match(latest.errors.own,/own failure/);
});
test('signed-out/mismatched identities create no reads; disposal and account switches reject stale callbacks',async()=>{
 const {sandbox,watch}=await service();let emits=0;
 watch('bob','alpha',()=>{emits++;});assert.equal(sandbox.listeners.length,0);
 sandbox.auth.currentUser=null;watch('alice','alpha',()=>{emits++;});assert.equal(sandbox.listeners.length,0);
 sandbox.auth.currentUser={uid:'alice'};const stop=watch('alice',undefined,()=>{emits++;});assert.equal(sandbox.listeners.length,1);
 sandbox.auth.currentUser={uid:'bob'};sandbox.listeners[0].callback(snapshot([mat('private','alice')]));assert.equal(emits,0);
 sandbox.auth.currentUser={uid:'alice'};stop();sandbox.listeners[0].callback(snapshot([mat('private','alice')]));sandbox.listeners[0].error(new Error('late failure'));assert.equal(emits,0);assert.equal(sandbox.closed,1);
});
