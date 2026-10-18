import type { Material } from '../types';
import { initialMaterials } from '../data/initialMaterials';

export interface MaterialsFeed {
  materials: Material[];
  errors: Record<string, string>;
}

export function watchAccessibleMaterials(
  uid: string | undefined,
  groupId?: string | undefined | ((feed: MaterialsFeed) => void),
  callback?: (feed: MaterialsFeed) => void
): () => void {
  // Support both (uid, callback) and (uid, groupId, callback) invocation signatures
  const actualCallback = typeof groupId === 'function' ? groupId : callback;

  if (typeof actualCallback === 'function') {
    actualCallback({
      materials: initialMaterials || [],
      errors: {}
    });
  }

  return () => {};
}
