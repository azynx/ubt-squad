import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/apiFetch';

export interface PlanInfo { plan: 'free' | 'pro'; until?: string; chat: { used: number; limit: number | null } }

/** The learner's plan as the server sees it (entitlements/{uid}). Guests and errors count as free. */
export function usePlan() {
  const [info, setInfo] = useState<PlanInfo | null>(null);
  const reload = () => {
    apiFetch('/api/me/plan')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setInfo(d ?? { plan: 'free', chat: { used: 0, limit: 5 } }))
      .catch(() => setInfo({ plan: 'free', chat: { used: 0, limit: 5 } }));
  };
  useEffect(reload, []);
  return { info, reload };
}
