// Squad and clan chat: one listener that survives the sign-in race, ordered by real send time.
import {
  collection,
  doc,
  documentId,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  deleteDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';

export interface ChatItem {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  /** Milliseconds since epoch; old messages get it from their `msg-<ms>` id. */
  sentAt: number;
  replyToId?: string;
  replyToText?: string;
  pending?: boolean;
}

export const CHAT_MAX_LENGTH = 1000;
const HISTORY = 200;

/** Old messages only stored "HH:MM", so their time comes from the `msg-<ms>` id. */
export function sentAtOf(id: string, data: Record<string, unknown>): number {
  if (typeof data.createdAt === 'number' && Number.isFinite(data.createdAt)) return data.createdAt;
  const fromId = /^msg-(\d{12,14})/.exec(id);
  return fromId ? Number(fromId[1]) : 0;
}

export function toChatItem(id: string, data: Record<string, unknown>): ChatItem {
  return {
    id,
    senderId: String(data.senderId ?? ''),
    senderName: String(data.senderName ?? 'Студент'),
    senderAvatar: typeof data.senderAvatar === 'string' ? data.senderAvatar : undefined,
    text: String(data.text ?? ''),
    sentAt: sentAtOf(id, data),
    replyToId: typeof data.replyToId === 'string' ? data.replyToId : undefined,
    replyToText: typeof data.replyToText === 'string' ? data.replyToText : undefined,
  };
}

export type ChatPath = { kind: 'group' | 'clan'; id: string };
const collectionPath = (p: ChatPath) => `${p.kind === 'group' ? 'groups' : 'clans'}/${p.id}/messages`;

/**
 * Live messages. Before this, the listener started before sign-in or before the
 * membership document existed, got "permission-denied" once and never restarted,
 * so sent messages never appeared. Now it retries with a growing delay.
 */
export function watchChat(
  path: ChatPath,
  onItems: (items: ChatItem[]) => void,
  onState: (state: 'live' | 'retrying' | 'failed') => void,
): () => void {
  let stop: Unsubscribe | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let attempt = 0;
  let closed = false;

  const start = () => {
    if (closed) return;
    // Message ids are `msg-<13-digit ms>-…`, so id order is send order, old messages included.
    const q = query(collection(db, collectionPath(path)), orderBy(documentId()), limitToLast(HISTORY));
    stop = onSnapshot(
      q,
      (snap) => {
        attempt = 0;
        onState('live');
        const items = snap.docs.map((d) => toChatItem(d.id, d.data()));
        items.sort((a, b) => a.sentAt - b.sentAt || a.id.localeCompare(b.id));
        onItems(items);
      },
      (error) => {
        stop?.();
        stop = null;
        if (closed) return;
        attempt += 1;
        if (attempt > 6) {
          console.warn('[chat] gave up:', error.code || error.message);
          onState('failed');
          return;
        }
        onState('retrying');
        timer = setTimeout(start, Math.min(8000, 600 * 2 ** attempt));
      },
    );
  };

  start();
  return () => {
    closed = true;
    if (timer) clearTimeout(timer);
    stop?.();
  };
}

export function newMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function sendChat(
  path: ChatPath,
  sender: { uid: string; name: string; avatar?: string },
  text: string,
  reply?: { id: string; text: string },
  id = newMessageId(),
): Promise<string> {
  const clean = text.trim().slice(0, CHAT_MAX_LENGTH);
  if (!clean) throw new Error('empty');
  const now = Date.now();
  const payload: Record<string, unknown> = {
    id,
    senderId: sender.uid,
    senderName: sender.name.slice(0, 60),
    text: clean,
    createdAt: now,
    // Older app versions sort and show this field.
    timestamp: new Date(now).toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit' }),
  };
  if (sender.avatar) payload.senderAvatar = sender.avatar.slice(0, 200);
  if (path.kind === 'group') payload.groupId = path.id;
  if (reply) {
    payload.replyToId = reply.id;
    payload.replyToText = reply.text.slice(0, 160);
  }
  await setDoc(doc(db, collectionPath(path), id), payload);
  return id;
}

export async function deleteChat(path: ChatPath, id: string): Promise<void> {
  await deleteDoc(doc(db, collectionPath(path), id));
}
