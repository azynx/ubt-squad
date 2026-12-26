import { apiFetch } from '../../lib/apiFetch';

export class SatApiError extends Error {
  constructor(readonly code: string, readonly status: number) { super(code); }
}

/** JSON in, JSON out. Failures carry the short code the server sent. */
export async function satApi<T>(path: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await apiFetch(path, {
      method,
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new SatApiError('offline', 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new SatApiError(response.status === 429 ? 'rate' : String(data?.error ?? 'failed'), response.status);
  }
  return data as T;
}
