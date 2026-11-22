import React, { useCallback, useEffect, useState } from 'react';
import { Trophy, X } from 'lucide-react';
import { satApi } from '../api';
import { getQuestion } from '../bank';
import { SKILL_NAME } from '../blueprint';
import { POST_KINDS, POST_LIMITS, checkText, cleanText, type BoardRow, type HallPost, type PostKind } from '../community';
import { useSatText, type CopyKey } from '../i18n';
import { MarginNote } from '../ui/Rex';
import { HallPostCard } from './HallPostCard';
import { errorKey, useMuted } from './hallState';

interface Board {
  day: string;
  rows: BoardRow[];
  done: boolean;
  correct: number | null;
}

function DailyBoard({ version, onDaily }: { version: number; onDaily: () => void }) {
  const { t } = useSatText();
  const [board, setBoard] = useState<Board | null>(null);

  useEffect(() => {
    let alive = true;
    satApi<Board>('/api/sat/daily').then((data) => alive && setBoard(data)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [version]);

  return (
    <aside className="st-board">
      <h3><Trophy aria-hidden="true" />{t('dailyBoard')}</h3>
      <p className="st-muted">{t('taskDailyText')}</p>
      {board?.done ? (
        <p className="st-board-mine">{t('dailyDone')}: <b>{board.correct}/5</b></p>
      ) : (
        <button type="button" className="st-btn" onClick={onDaily}>{t('start')}</button>
      )}
      {board && (board.rows.length ? (
        <ol>
          {board.rows.map((row) => (
            <li key={row.rank} data-mine={row.mine}>
              <span>{row.rank}</span>
              <b>{row.name}</b>
              <em>{row.correct}/5</em>
            </li>
          ))}
        </ol>
      ) : (
        <p className="st-muted">{t('dailyEmpty')}</p>
      ))}
    </aside>
  );
}

interface Props {
  signedIn: boolean;
  /** A question brought over from a session to ask about. */
  attach: string | null;
  onDetach: () => void;
  boardVersion: number;
  onDaily: () => void;
  onOpenQuestion: (id: string) => void;
}

export function StudyHall({ signedIn, attach, onDetach, boardVersion, onDaily, onOpenQuestion }: Props) {
  const { t } = useSatText();
  const [posts, setPosts] = useState<HallPost[] | null>(null);
  const [moderator, setModerator] = useState(false);
  const [failed, setFailed] = useState<CopyKey | null>(null);
  const [filter, setFilter] = useState<PostKind | null>(null);
  const [kind, setKind] = useState<PostKind>('question');
  const [text, setText] = useState('');
  const [status, setStatus] = useState<CopyKey | null>(null);
  const [busy, setBusy] = useState(false);
  const { muted, mute, unmuteAll } = useMuted();

  const load = useCallback(async () => {
    if (!signedIn) return;
    setFailed(null);
    try {
      const data = await satApi<{ posts: HallPost[]; moderator: boolean }>('/api/sat/hall');
      setPosts(data.posts);
      setModerator(data.moderator);
    } catch (error) {
      setFailed(errorKey(error));
    }
  }, [signedIn]);

  useEffect(() => void load(), [load]);

  const publish = async () => {
    const clean = cleanText(text);
    const blocked = checkText(clean, POST_LIMITS.min, POST_LIMITS.max);
    if (blocked) {
      setStatus(({ short: 'errShort', long: 'errLong', contact: 'errContact', language: 'errLanguage' } as const)[blocked]);
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const { post } = await satApi<{ post: HallPost }>('/api/sat/hall', 'POST', { kind, text: clean, questionId: attach ?? undefined });
      setPosts((list) => [post, ...(list ?? [])]);
      setText('');
      setStatus('posted');
      onDetach();
    } catch (error) {
      setStatus(errorKey(error));
    } finally {
      setBusy(false);
    }
  };

  const attached = attach ? getQuestion(attach) : null;
  const visible = (posts ?? []).filter((post) => (!filter || post.kind === filter) && !muted.includes(post.author));

  return (
    <div className="st-page">
      <header className="st-page-head">
        <h2>{t('hallTitle')}</h2>
        <p>{t('hallText')}</p>
      </header>

      {!signedIn ? (
        <MarginNote text={t('errSignIn')} size={130} />
      ) : (
        <div className="st-hall">
          <DailyBoard version={boardVersion} onDaily={onDaily} />

          <div className="st-hall-feed">
            <form
              className="st-composer"
              onSubmit={(event) => {
                event.preventDefault();
                void publish();
              }}
            >
              <div className="st-choice">
                {POST_KINDS.map((id) => (
                  <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>{t(id)}</button>
                ))}
              </div>
              {attached && (
                <p className="st-attached-chip">
                  <span>{t('attached')}: <b lang="en">{SKILL_NAME[attached.skill]}</b></span>
                  <button type="button" className="st-icon" onClick={onDetach} aria-label={t('discard')}><X aria-hidden="true" /></button>
                </p>
              )}
              <textarea value={text} maxLength={POST_LIMITS.max} rows={3} onChange={(event) => setText(event.target.value)} aria-label={t('write')} placeholder={t('write')} />
              <div className="st-composer-foot">
                <small>{text.length} / {POST_LIMITS.max}</small>
                <button type="submit" className="st-btn" disabled={busy || !text.trim()}>{t('post')}</button>
              </div>
              {status && <p className="st-post-note" role="status">{t(status)}</p>}
            </form>

            <div className="st-choice st-choice--filter">
              {([null, ...POST_KINDS] as const).map((id) => (
                <button key={id ?? 'all'} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{id ? t(id) : t('kindAll')}</button>
              ))}
              {muted.length > 0 && <button type="button" className="st-link" onClick={unmuteAll}>{t('unmute')}</button>}
            </div>

            {failed && (
              <p className="st-post-note" role="alert">
                {t(failed)} <button type="button" className="st-link" onClick={() => void load()}>{t('retry')}</button>
              </p>
            )}
            {posts && !visible.length && <MarginNote text={t('hallEmpty')} mood="sleep" />}
            {visible.map((post) => (
              <HallPostCard
                key={post.id}
                post={post}
                moderator={moderator}
                muted={muted}
                onMute={mute}
                onGone={(id) => setPosts((list) => (list ?? []).filter((item) => item.id !== id))}
                onOpenQuestion={onOpenQuestion}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
