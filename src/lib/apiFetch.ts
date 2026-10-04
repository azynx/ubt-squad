import { auth } from './firebase';

/** Never forward a Firebase token to a third-party URL. */
export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  if (!input.startsWith('/api/') || input.startsWith('//')) {
    throw new Error('Authenticated requests must use a same-origin /api/ URL.');
  }
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) throw new Error('Алдымен жүйеге кіріңіз.');
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${await user.getIdToken()}`);
  return fetch(input, { ...init, headers });
}
