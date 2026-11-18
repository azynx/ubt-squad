import {collection,onSnapshot,query,where} from 'firebase/firestore';
import {auth,db} from '../lib/firebase';
import type {Material} from '../types';

export type MaterialsSource='own'|'group';
export interface MaterialsFeed {materials:Material[];errors:Partial<Record<MaterialsSource,string>>}

/** Independent buckets: a failed group feed never erases successful own materials. */
export function watchAccessibleMaterials(uid:string,groupId:string|undefined,onChange:(feed:MaterialsFeed)=>void):()=>void {
  const buckets:Record<MaterialsSource,Material[]>={own:[],group:[]},errors:MaterialsFeed['errors']={};
  let disposed=false;
  const active=()=>!disposed&&auth.currentUser?.uid===uid;
  const emit=()=>{
    if(!active())return;
    const merged=new Map<string,Material>();
    for(const material of [...buckets.own,...buckets.group])merged.set(material.id,material);
    onChange({materials:[...merged.values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)||a.id.localeCompare(b.id)),errors:{...errors}});
  };
  if(!active())return()=>{disposed=true;};
  const own=query(collection(db,'materials'),where('createdBy','==',uid));
  const queries:[MaterialsSource,ReturnType<typeof query>][]=[['own',own]];
  if(groupId)queries.push(['group',query(collection(db,'materials'),where('visibility','==','group'),where('groupId','==',groupId))]);
  const subscriptions=queries.map(([source,ref])=>onSnapshot(ref,snapshot=>{
    if(!active())return;
    buckets[source]=snapshot.docs.map(d=>({...d.data() as Record<string,unknown>,id:d.id} as unknown as Material)).filter(m=>
      typeof m.createdAt==='string'&&(source==='own'?m.createdBy===uid:m.visibility==='group'&&m.groupId===groupId));
    delete errors[source];emit();
  },error=>{
    if(!active())return;
    buckets[source]=[];
    errors[source]=`Materials ${source}${source==='group'?` (${groupId})`:''}: ${error.message}`;
    emit();
  }));
  return()=>{disposed=true;subscriptions.forEach(unsubscribe=>unsubscribe());};
}
