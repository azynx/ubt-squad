import { useCallback, useEffect, useRef, useState } from 'react';
import { decodePlanner } from './domain';
import { loadPlanner, persistPlanner, plannerKey } from './storage';
import type { PlannerState } from './types';
const browserStorage = { getItem:(key:string)=>window.localStorage.getItem(key), setItem:(key:string,value:string)=>window.localStorage.setItem(key,value) };
/** Mount with key=ownerId: account switches cannot retain another account's state. */
export function usePlannerStore(ownerId: string) {
  const [initial] = useState(()=>loadPlanner(browserStorage,ownerId));
  const [state,setState] = useState(initial.state);
  const [status,setStatus] = useState<'saved'|'unavailable'|'corrupt'>(initial.status);
  const current = useRef(state), dirty = useRef(false);
  const update = useCallback((change:(state:PlannerState)=>PlannerState) => {
    const loaded = loadPlanner(browserStorage,ownerId);
    if (loaded.status==='corrupt') { setStatus('corrupt'); return false; }
    const next = change(dirty.current||loaded.status==='unavailable'?current.current:loaded.state);
    if (!decodePlanner(JSON.stringify(next))) return false;
    current.current=next; setState(next);
    const saved = persistPlanner(browserStorage,ownerId,next);
    dirty.current=!saved; setStatus(saved?'saved':'unavailable'); return true;
  },[ownerId]);
  useEffect(()=> {
    const onStorage = (event:StorageEvent) => {
      if (event.key!==plannerKey(ownerId)||dirty.current) return;
      const loaded = loadPlanner(browserStorage,ownerId);
      if (loaded.status==='saved') {current.current=loaded.state;setState(loaded.state);}
      setStatus(loaded.status);
    };
    window.addEventListener('storage',onStorage); return ()=>window.removeEventListener('storage',onStorage);
  },[ownerId]);
  const retry = () => {
    if (!dirty.current) { const loaded=loadPlanner(browserStorage,ownerId); current.current=loaded.state;setState(loaded.state);setStatus(loaded.status); return; }
    // Never silently overwrite a corrupted backup.
    if (loadPlanner(browserStorage,ownerId).status==='corrupt') {setStatus('corrupt');return;}
    if (persistPlanner(browserStorage,ownerId,current.current)) {dirty.current=false;setStatus('saved');}
  };
  return {state,status,update,retry};
}
