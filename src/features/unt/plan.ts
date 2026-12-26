import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/apiFetch';

export interface PlanInfo { plan: 'free' | 'pro'; until?: string; chat: { used: number; limit: number | null } }

const FREE: PlanInfo = { plan: 'free', chat: { used: 0, limit: 5 } };
let cached: { at: number; p: Promise<PlanInfo> } | null = null;
/** One request per minute is enough; many screens ask for the plan at once. */
function fetchPlan(force = false): Promise<PlanInfo> {
  if (!force && cached && Date.now() - cached.at < 60_000) return cached.p;
  const p = apiFetch('/api/me/plan').then((r) => (r.ok ? r.json() : FREE)).catch(() => FREE);
  cached = { at: Date.now(), p };
  return p;
}

/** The learner's plan as the server sees it (entitlements/{uid}). Guests and errors count as free. */
export function usePlan() {
  const [info, setInfo] = useState<PlanInfo | null>(null);
  const reload = () => { fetchPlan(true).then(setInfo); };
  useEffect(() => {
    let alive = true;
    fetchPlan().then((v) => alive && setInfo(v));
    return () => { alive = false; };
  }, []);
  return { info, reload };
}
