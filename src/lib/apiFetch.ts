import { auth } from './firebase';

/** Never forward a Firebase token to a third-party URL. */
export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  if (!input.startsWith('/api/') || input.startsWith('//')) throw new Error('Authenticated requests must use a same-origin /api/ URL.');
  const story = input === '/api/story/complete-chapter';
  let user: typeof auth.currentUser;
  try {
    await auth.authStateReady();
    user = auth.currentUser;
    if (!user) throw new Error('Алдымен жүйеге кіріңіз.');
  } catch (error) { if (story) console.error('[story:auth]', error); throw error; }
  const request = async (refresh = false) => {
    const headers = new Headers(init.headers);
    try {
      const token = await user!.getIdToken(refresh);
      if (auth.currentUser?.uid !== user!.uid) throw new Error('Story account changed');
      headers.set('Authorization', `Bearer ${token}`);
    } catch (error) { if (story) console.error('[story:auth]', error); throw error; }
    if (!story) return fetch(input, { ...init, headers });
    const controller = new AbortController();
    const abort = () => controller.abort(init.signal?.reason);
    if (init.signal?.aborted) abort(); else init.signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(() => controller.abort(new Error('Story completion request timed out after 20s')), 20_000);
    try { return await fetch(input, { ...init, headers, signal: controller.signal }); }
    catch (error) { console.error('[story:completion-api]', { operation: 'fetch', url: input }, error); throw error; }
    finally { clearTimeout(timer); init.signal?.removeEventListener('abort', abort); }
  };
  let response = await request();
  // Refresh a rejected token once for every API, retaining main's fallback.
  // Never replay under a different account; Story completion is idempotent.
  if (response.status === 401 && auth.currentUser?.uid === user!.uid) {
    if (story) console.error('[story:auth]', { status: response.status, error: await response.clone().text() });
    try { response = await request(true); }
    catch (error) {
      if (story) throw error;
      // Preserve the original response when a non-Story refresh/retry fails.
    }
  }
  if (story && !response.ok) console.error('[story:completion-api]', { status: response.status, error: await response.clone().text() });
  return response;
}
