import { apiFetch } from '../../lib/apiFetch';
import type { LearningUnit } from './types';

export async function loadReviewedContent(
  subjectId: string,
  language: string,
  signal?: AbortSignal
): Promise<LearningUnit[]> {
  const url = `/api/learning-content?subjectId=${encodeURIComponent(subjectId)}&language=${encodeURIComponent(language)}`;

  let response: Response;
  try {
    response = await apiFetch(url, { signal });
  } catch (err: any) {
    if (signal?.aborted) throw err;
    throw { status: null, code: 'transport-failed' };
  }

  if (response.ok) {
    let data: any;
    try {
      data = await response.json();
    } catch {
      throw { status: 200, code: 'malformed-response' };
    }

    if (!data || !Array.isArray(data.units)) {
      throw { status: 200, code: 'malformed-response' };
    }

    for (const u of data.units) {
      if (
        !u ||
        typeof u !== 'object' ||
        u.status !== 'published' ||
        u.subjectId !== subjectId
      ) {
        throw { status: 200, code: 'malformed-response' };
      }
    }

    return data.units;
  }

  let code: string;
  try {
    const json = await response.json();
    const rawCode = json?.code;
    if (typeof rawCode === 'string' && /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/i.test(rawCode) && !rawCode.includes('secret')) {
      code = rawCode;
    } else {
      code = response.status === 401 ? 'unauthenticated' :
             response.status === 403 ? 'permission-denied' :
             response.status === 404 ? 'not-found' : 'unavailable';
    }
  } catch {
    code = response.status === 401 ? 'unauthenticated' :
           response.status === 403 ? 'permission-denied' :
           response.status === 404 ? 'not-found' : 'unavailable';
  }

  console.warn({
    operation: 'loadReviewedContent',
    status: response.status,
    code,
  });

  throw { status: response.status, code };
}
