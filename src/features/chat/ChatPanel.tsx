// Live chat for a squad or a clan: date dividers, replies, optimistic sending, retry states.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, CornerUpLeft, GraduationCap, Loader2, MessageSquare, RotateCw, Send, Trash2, WifiOff, X } from 'lucide-react';
import { AvatarFace } from '../../components/common/AvatarFace';
import { CHAT_MAX_LENGTH, deleteChat, newMessageId, sendChat, watchChat, type ChatItem, type ChatPath } from './chatStore';
import './chat.css';

type Lang = 'kk' | 'ru';
const T = {
  kk: {
    empty: 'Әзірге хабарлама жоқ. Бірінші болып жаз!',
    placeholder: 'Хабарлама жаз…',
    send: 'Жіберу',
    today: 'Бүгін',
    yesterday: 'Кеше',
    retrying: 'Чатқа қосылып жатырмыз…',
    failed: 'Чат жүктелмеді.',
    retry: 'Қайта көру',
    newer: 'Жаңа хабарлама',
    reply: 'Жауап беру',
    remove: 'Өшіру',
    replyTo: 'Жауап',
    sendFailed: 'Жіберілмеді. Қайта басып көр.',
    you: 'Сен',
    loading: 'Жүктеліп жатыр…',
    join: 'Қосылу',
    roomCode: 'Бөлме коды',
  },
  ru: {
    empty: 'Пока нет сообщений. Напиши первым!',
    placeholder: 'Напиши сообщение…',
    send: 'Отправить',
    today: 'Сегодня',
    yesterday: 'Вчера',
    retrying: 'Подключаемся к чату…',
    failed: 'Чат не загрузился.',
    retry: 'Повторить',
    newer: 'Новое сообщение',
    reply: 'Ответить',
    remove: 'Удалить',
    replyTo: 'Ответ',
    sendFailed: 'Не отправилось. Нажми ещё раз.',
    you: 'Ты',
    loading: 'Загрузка…',
    join: 'Войти',
    roomCode: 'Код комнаты',
  },
} as const;

export interface ChatPanelProps {
  path: ChatPath;
  me: { uid: string; name: string; avatar?: string };
  lang?: Lang;
  /** Owners and leaders may remove any message. */
  canModerate?: boolean;
  quickPrompts?: string[];
  onOpenRoom?: (code: string) => void;
  className?: string;
}

const dayKey = (ms: number) => new Date(ms).toDateString();
const timeOf = (ms: number) => (ms ? new Date(ms).toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit' }) : '');

function dayLabel(ms: number, t: (typeof T)[Lang], lang: Lang) {
  const d = new Date(ms);
  const now = new Date();
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return t.today;
  if (d.toDateString() === y.toDateString()) return t.yesterday;
  return d.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'kk-KZ', { day: 'numeric', month: 'long' });
}

function roomCodeIn(text: string): string | null {
  const m = text.match(/Room code:\s*([A-Za-z0-9_-]+)/i) || text.match(/\[Қосылу:\s*([A-Za-z0-9_-]+)\]/i);
  return m ? m[1] : null;
}

export function ChatPanel({ path, me, lang = 'kk', canModerate, quickPrompts, onOpenRoom, className }: ChatPanelProps) {
  const t = T[lang];
  const [items, setItems] = useState<ChatItem[] | null>(null);
  const [pending, setPending] = useState<ChatItem[]>([]);
  const [failedIds, setFailedIds] = useState<Set<string>>(new Set());
  const [state, setState] = useState<'live' | 'retrying' | 'failed'>('live');
  const [text, setText] = useState('');
  const [reply, setReply] = useState<ChatItem | null>(null);
  const [nonce, setNonce] = useState(0);
  const [showNewer, setShowNewer] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setItems(null);
    setState('live');
    return watchChat(path, setItems, setState);
  }, [path.kind, path.id, nonce]);

  // Drop optimistic copies once the server echo arrives.
  useEffect(() => {
    if (!items) return;
    const ids = new Set(items.map((m) => m.id));
    setPending((p) => (p.some((m) => ids.has(m.id)) ? p.filter((m) => !ids.has(m.id)) : p));
  }, [items]);

  const all = useMemo(() => [...(items ?? []), ...pending], [items, pending]);

  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (stick.current) {
      el.scrollTop = el.scrollHeight;
      setShowNewer(false);
    } else if (all.length) setShowNewer(true);
  }, [all.length]);

  const onScroll = () => {
    const el = listRef.current;
    if (!el) return;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (stick.current) setShowNewer(false);
  };

  const toBottom = () => {
    const el = listRef.current;
    if (!el) return;
    stick.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    setShowNewer(false);
  };

  const deliver = async (msg: ChatItem, replyTo?: ChatItem | null) => {
    setFailedIds((s) => {
      const n = new Set(s);
      n.delete(msg.id);
      return n;
    });
    try {
      await sendChat(path, me, msg.text, replyTo ? { id: replyTo.id, text: replyTo.text } : msg.replyToId ? { id: msg.replyToId, text: msg.replyToText || '' } : undefined, msg.id);
    } catch (error) {
      console.warn('[chat] send failed:', error);
      setFailedIds((s) => new Set(s).add(msg.id));
    }
  };

  const submit = (raw: string) => {
    const clean = raw.trim().slice(0, CHAT_MAX_LENGTH);
    if (!clean) return;
    const msg: ChatItem = {
      id: newMessageId(),
      senderId: me.uid,
      senderName: me.name,
      senderAvatar: me.avatar,
      text: clean,
      sentAt: Date.now(),
      replyToId: reply?.id,
      replyToText: reply?.text.slice(0, 160),
      pending: true,
    };
    stick.current = true;
    setPending((p) => [...p, msg]);
    setText('');
    const r = reply;
    setReply(null);
    void deliver(msg, r);
    inputRef.current?.focus();
  };

  const remove = async (m: ChatItem) => {
    try {
      await deleteChat(path, m.id);
    } catch (error) {
      console.warn('[chat] delete failed:', error);
    }
  };

  const rows: React.ReactNode[] = [];
  let lastDay = '';
  let lastSender = '';
  let lastAt = 0;
  for (const m of all) {
    const dk = m.sentAt ? dayKey(m.sentAt) : lastDay;
    if (dk && dk !== lastDay) {
      rows.push(
        <div key={`d-${dk}`} className="ch-day" role="separator">
          <span>{dayLabel(m.sentAt, t, lang)}</span>
        </div>,
      );
      lastDay = dk;
      lastSender = '';
    }
    const mine = m.senderId === me.uid;
    const grouped = lastSender === m.senderId && m.sentAt - lastAt < 4 * 60_000;
    lastSender = m.senderId;
    lastAt = m.sentAt;
    const code = roomCodeIn(m.text);
    const failed = failedIds.has(m.id);
    rows.push(
      <div key={m.id} className="ch-row" data-mine={mine || undefined} data-grouped={grouped || undefined}>
        {!mine && (
          <div className="ch-ava" aria-hidden>
            {!grouped && <AvatarFace avatar={m.senderAvatar} fill />}
          </div>
        )}
        <div className="ch-bubble" data-pending={m.pending || undefined} data-failed={failed || undefined} data-invite={code ? true : undefined}>
          {!mine && !grouped && <b className="ch-name">{m.senderName}</b>}
          {m.replyToText && (
            <span className="ch-quote">
              <CornerUpLeft size={12} /> {m.replyToText}
            </span>
          )}
          {code ? (
            <div className="ch-invite">
              <span className="ch-invite-emoji" aria-hidden><GraduationCap size={24} /></span>
              <div>
                <strong>{m.senderName}</strong>
                <small>
                  {t.roomCode}: <code>{code}</code>
                </small>
              </div>
              {onOpenRoom && (
                <button type="button" className="ch-invite-btn" onClick={() => onOpenRoom(code)}>
                  {t.join}
                </button>
              )}
            </div>
          ) : (
            <p className="ch-text" translate="no">{m.text}</p>
          )}
          <span className="ch-meta">
            {failed ? (
              <button type="button" className="ch-resend" onClick={() => void deliver(m)}>
                <RotateCw size={12} /> {t.sendFailed}
              </button>
            ) : m.pending ? (
              <Loader2 size={12} className="ch-spin" aria-label="…" />
            ) : (
              timeOf(m.sentAt)
            )}
          </span>
          {!m.pending && (
            <span className="ch-actions">
              <button type="button" aria-label={t.reply} title={t.reply} onClick={() => { setReply(m); inputRef.current?.focus(); }}>
                <CornerUpLeft size={14} />
              </button>
              {(mine || canModerate) && (
                <button type="button" aria-label={t.remove} title={t.remove} onClick={() => void remove(m)}>
                  <Trash2 size={14} />
                </button>
              )}
            </span>
          )}
        </div>
      </div>,
    );
  }

  return (
    <section className={`ch ${className ?? ''}`}>
      {state !== 'live' && (
        <div className="ch-banner" data-state={state} role="status">
          {state === 'retrying' ? <Loader2 size={14} className="ch-spin" /> : <WifiOff size={14} />}
          <span>{state === 'retrying' ? t.retrying : t.failed}</span>
          {state === 'failed' && (
            <button type="button" onClick={() => setNonce((n) => n + 1)}>
              {t.retry}
            </button>
          )}
        </div>
      )}

      <div className="ch-list" ref={listRef} onScroll={onScroll} aria-live="polite">
        {items === null && state !== 'failed' ? (
          <div className="ch-empty">
            <Loader2 size={20} className="ch-spin" /> {t.loading}
          </div>
        ) : all.length === 0 ? (
          <div className="ch-empty">
            <span className="ch-empty-emoji" aria-hidden><MessageSquare size={36} /></span>
            {t.empty}
          </div>
        ) : (
          rows
        )}
      </div>

      {showNewer && (
        <button type="button" className="ch-newer" onClick={toBottom}>
          <ArrowDown size={14} /> {t.newer}
        </button>
      )}

      {quickPrompts && quickPrompts.length > 0 && (
        <div className="ch-quick" role="list">
          {quickPrompts.map((p) => (
            <button key={p} type="button" role="listitem" onClick={() => submit(p)}>
              {p}
            </button>
          ))}
        </div>
      )}

      {reply && (
        <div className="ch-replying">
          <CornerUpLeft size={14} />
          <span>
            <b>{t.replyTo}: {reply.senderId === me.uid ? t.you : reply.senderName}</b>
            {reply.text}
          </span>
          <button type="button" aria-label="×" onClick={() => setReply(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      <form
        className="ch-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <textarea
          ref={inputRef}
          value={text}
          rows={1}
          maxLength={CHAT_MAX_LENGTH}
          placeholder={t.placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit(text);
            }
          }}
          aria-label={t.placeholder}
        />
        <button type="submit" className="ch-send" disabled={!text.trim()} aria-label={t.send}>
          <Send size={18} />
        </button>
      </form>
    </section>
  );
}
