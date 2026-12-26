// Progress is saved on the device at once and merged with the account through /api/sat/progress.
// A failed sync never blocks studying; it retries on the next change or when the network returns.
import { useCallback, useEffect, useRef, useState } from 'react';
import { satApi } from './api';
import { emptyProgress, mergeProgress, normalizeProgress } from './progress';
import type { SatProgress } from './types';

const storageKey = (uid: string) => `sat_progress_v1_${uid || 'guest'}`;
export const examKey = (uid: string) => `sat_exam_v1_${uid || 'guest'}`;
const SAVE_DELAY = 2500;

function readLocal(uid: string): SatProgress {
  try {
    return normalizeProgress(JSON.parse(localStorage.getItem(storageKey(uid)) || 'null'));
  } catch {
    return emptyProgress();
  }
}

function writeLocal(uid: string, progress: SatProgress) {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(progress));
  } catch {
    /* private mode or full storage: the session still works from memory */
  }
}

export type SyncState = 'local' | 'synced' | 'pending';
export type UpdateSat = (change: (current: SatProgress) => SatProgress) => void;

export function useSatProgress(uid: string | null) {
  const key = uid ?? '';
  const [progress, setProgress] = useState<SatProgress>(() => readLocal(key));
  const [sync, setSync] = useState<SyncState>('local');
  const latest = useRef(progress);
  const owner = useRef(key);
  const timer = useRef<number | undefined>(undefined);

  const push = useCallback(async (account: string) => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    if (!account || owner.current !== account) return;
    try {
      await satApi('/api/sat/progress', 'PUT', { progress: latest.current });
      if (owner.current === account && timer.current === undefined) setSync('synced');
    } catch {
      if (owner.current === account) setSync('pending');
    }
  }, []);

  const update = useCallback<UpdateSat>((change) => {
    const account = owner.current;
    const next = change(latest.current);
    latest.current = next;
    writeLocal(account, next);
    setProgress(next);
    if (!account) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void push(account), SAVE_DELAY);
  }, [push]);

  useEffect(() => {
    // Each account keeps its own copy: sign-out and sign-in never mix two students.
    owner.current = key;
    let alive = true;
    const local = readLocal(key);
    latest.current = local;
    setProgress(local);
    setSync('local');
    if (!key) return;

    satApi<{ progress: unknown }>('/api/sat/progress')
      .then(({ progress: remote }) => {
        if (!alive) return;
        const merged = mergeProgress(latest.current, normalizeProgress(remote));
        latest.current = merged;
        writeLocal(key, merged);
        setProgress(merged);
        void push(key);
      })
      .catch(() => alive && setSync('pending'));

    const online = () => void push(key);
    window.addEventListener('online', online);
    return () => {
      alive = false;
      window.removeEventListener('online', online);
      if (timer.current !== undefined) void push(key);
    };
  }, [key, push]);

  return { progress, update, sync };
}
