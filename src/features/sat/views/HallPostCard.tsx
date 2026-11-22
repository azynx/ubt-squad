import React, { useState } from 'react';
import { EyeOff, Flag, MessageSquare, ThumbsUp, Trash2 } from 'lucide-react';
import { satApi } from '../api';
import { getQuestion } from '../bank';
import { SKILL_NAME } from '../blueprint';
import { POST_LIMITS, checkText, cleanText, type HallPost, type HallReply } from '../community';
import { useSatText, type CopyKey } from '../i18n';
import { ago, errorKey } from './hallState';

const BLOCKED: Record<'short' | 'long' | 'contact' | 'language', CopyKey> = {
  short: 'errShort', long: 'errLong', contact: 'errContact', language: 'errLanguage',
};

interface Props {
  post: HallPost;
  moderator: boolean;
  muted: string[];
  onMute: (author: string) => void;
  onGone: (id: string) => void;
  onOpenQuestion: (id: string) => void;
}

export function HallPostCard({ post: initial, moderator, muted, onMute, onGone, onOpenQuestion }: Props) {
  const { t, lang } = useSatText();
  const [post, setPost] = useState(initial);
  const [replies, setReplies] = useState<HallReply[] | null>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [note, setNote] = useState<CopyKey | null>(null);
  const [busy, setBusy] = useState(false);
  const base = `/api/sat/hall/${post.id}`;
  const attached = post.questionId ? getQuestion(post.questionId) : null;

  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setNote(null);
    try {
      await work();
    } catch (error) {
      setNote(errorKey(error));
    } finally {
      setBusy(false);
    }
  };

  const toggleReplies = () => {
    setOpen(!open);
    if (open || replies) return;
    void run(async () => {
      setReplies((await satApi<{ replies: HallReply[] }>(`${base}/replies`)).replies);
    });
  };

  const send = () => {
    const clean = cleanText(text);
    const blocked = checkText(clean, POST_LIMITS.replyMin, POST_LIMITS.replyMax);
    if (blocked) return setNote(BLOCKED[blocked]);
    void run(async () => {
      const { reply } = await satApi<{ reply: HallReply }>(`${base}/replies`, 'POST', { text: clean });
      setReplies([...(replies ?? []), reply]);
      setPost({ ...post, replies: post.replies + 1 });
      setText('');
    });
  };

  const helpful = () =>
    void run(async () => {
      const result = await satApi<{ voted: boolean; helpful: number }>(`${base}/helpful`, 'POST', {});
      setPost({ ...post, ...result });
    });

  const report = (replyId?: string) =>
    void run(async () => {
      await satApi(`${base}/report`, 'POST', replyId ? { replyId } : {});
      setNote('reported');
    });

  const removePost = () => {
    if (!window.confirm(t('removeSure'))) return;
    void run(async () => {
      await satApi(base, 'DELETE');
      onGone(post.id);
    });
  };

  const removeReply = (id: string) => {
    if (!window.confirm(t('removeSure'))) return;
    void run(async () => {
      await satApi(`${base}/replies/${id}`, 'DELETE');
      setReplies((replies ?? []).filter((reply) => reply.id !== id));
      setPost({ ...post, replies: Math.max(0, post.replies - 1) });
    });
  };

  const restore = (replyId?: string) =>
    void run(async () => {
      await satApi(`${base}/restore`, 'POST', replyId ? { replyId } : {});
      if (replyId) setReplies((replies ?? []).map((reply) => (reply.id === replyId ? { ...reply, hidden: false } : reply)));
      else setPost({ ...post, hidden: false });
    });

  return (
    <article className="st-post" data-kind={post.kind} data-hidden={!!post.hidden}>
      <header>
        <span className="st-initial" aria-hidden="true">{post.name.slice(0, 1).toUpperCase()}</span>
        <b>{post.name}</b>
        <span className="st-kind">{t(post.kind)}</span>
        <time>{ago(post.at, lang)}</time>
      </header>

      {post.hidden && (
        <p className="st-hidden">
          {t('hidden')}
          {moderator && <button type="button" onClick={() => restore()}>{t('restore')}</button>}
        </p>
      )}

      <p className="st-post-text">{post.text}</p>

      {attached && (
        <button type="button" className="st-attached" onClick={() => onOpenQuestion(attached.id)}>
          <span lang="en">{SKILL_NAME[attached.skill]}</span>
          <b>{t('openQuestion')}</b>
        </button>
      )}

      <footer>
        <button type="button" onClick={helpful} aria-pressed={post.voted} disabled={post.mine}>
          <ThumbsUp aria-hidden="true" />{t('helpful')} {post.helpful > 0 && post.helpful}
        </button>
        <button type="button" onClick={toggleReplies} aria-expanded={open}>
          <MessageSquare aria-hidden="true" />{post.replies} {t('replyWord')}
        </button>
        {!post.mine && (
          <>
            <button type="button" onClick={() => report()} title={t('report')} aria-label={t('report')}><Flag aria-hidden="true" /></button>
            <button type="button" onClick={() => onMute(post.author)} title={t('mute')} aria-label={t('mute')}><EyeOff aria-hidden="true" /></button>
          </>
        )}
        {(post.mine || moderator) && (
          <button type="button" onClick={removePost} title={t('remove')} aria-label={t('remove')}><Trash2 aria-hidden="true" /></button>
        )}
      </footer>

      {note && <p className="st-post-note" role="status">{t(note)}</p>}

      {open && (
        <div className="st-replies">
          {(replies ?? []).filter((reply) => !muted.includes(reply.author)).map((reply) => (
            <div key={reply.id} className="st-reply" data-hidden={!!reply.hidden}>
              <p><b>{reply.name}</b> {reply.text}</p>
              <div>
                <time>{ago(reply.at, lang)}</time>
                {!reply.mine && <button type="button" onClick={() => report(reply.id)}>{t('report')}</button>}
                {moderator && reply.hidden && <button type="button" onClick={() => restore(reply.id)}>{t('restore')}</button>}
                {(reply.mine || moderator) && <button type="button" onClick={() => removeReply(reply.id)}>{t('remove')}</button>}
              </div>
            </div>
          ))}
          <form
            className="st-reply-form"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <input value={text} maxLength={POST_LIMITS.replyMax} onChange={(event) => setText(event.target.value)} aria-label={t('reply')} placeholder={t('reply')} />
            <button type="submit" className="st-btn" disabled={busy || !text.trim()}>{t('reply')}</button>
          </form>
        </div>
      )}
    </article>
  );
}
