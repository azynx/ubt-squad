import React, { useMemo } from 'react';
import { PenLine, Search } from 'lucide-react';
import { flowKindOf, type FlowKind, type FlowPost } from '../../types/flow';
import { UserAvatar } from '../common/UserAvatar';
import { FLOW_KIND_ORDER, FLOW_KINDS, timeAgo } from './flowKinds';

interface FlowDiscoverProps {
  posts: FlowPost[];
  onOpenPost: (postId: string) => void;
  onPickKind: (kind: FlowKind) => void;
  onPickTopic: (topic: string) => void;
  onCreate: () => void;
  onSearch: () => void;
}

/**
 * «Шолу»: the map of Flow. Rings are topics that really have posts right now and
 * the list holds only what students wrote, so an empty app looks empty, not staged.
 */
export const FlowDiscover: React.FC<FlowDiscoverProps> = ({ posts, onOpenPost, onPickKind, onPickTopic, onCreate, onSearch }) => {
  const topics = useMemo(() => {
    const counts = new Map<string, { count: number; kind: FlowKind }>();
    for (const post of posts) {
      if (!post.topicName) continue;
      const entry = counts.get(post.topicName);
      counts.set(post.topicName, { count: (entry?.count ?? 0) + 1, kind: entry?.kind ?? flowKindOf(post) });
    }
    return [...counts.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 10);
  }, [posts]);

  const written = useMemo(
    () => posts.filter(post => post.sourceType === 'user_post').sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 12),
    [posts],
  );

  return (
    <section className="fl-discover" aria-label="Шолу">
      <header className="fl-dis-head">
        <h1>
          Бүгін
          <br />
          не ойлаймыз?
        </h1>
        <button type="button" className="fl-round" onClick={onSearch} aria-label="Іздеу">
          <Search size={20} />
        </button>
      </header>

      {topics.length > 0 && (
        <div className="fl-rings" role="list" aria-label="Тақырыптар">
          {topics.map(([name, { kind }]) => {
            const Icon = FLOW_KINDS[kind].icon;
            return (
              <button key={name} type="button" role="listitem" className="fl-ring" data-kind={kind} onClick={() => onPickTopic(name)}>
                <span className="fl-ring-face">
                  <Icon size={22} />
                </span>
                <small>{name}</small>
              </button>
            );
          })}
        </div>
      )}

      <div className="fl-deck" role="list" aria-label="Жазба түрлері">
        {FLOW_KIND_ORDER.map(kind => {
          const meta = FLOW_KINDS[kind];
          const [a, b] = meta.palettes[0];
          return (
            <button
              key={kind}
              type="button"
              role="listitem"
              className="fl-deck-card"
              style={{ '--fl-a': a, '--fl-b': b } as React.CSSProperties}
              onClick={() => onPickKind(kind)}
            >
              <span className="fl-deck-glyph" aria-hidden="true">
                {meta.glyph}
              </span>
              <span className="fl-deck-text">
                <small>{meta.hint}</small>
                <strong>{meta.label}</strong>
              </span>
            </button>
          );
        })}
      </div>

      <h2 className="fl-dis-title">Оқушылар жазғаны</h2>
      {written.length > 0 ? (
        <ul className="fl-list">
          {written.map(post => {
            const kind = flowKindOf(post);
            return (
              <li key={post.id}>
                <button type="button" className="fl-row" onClick={() => onOpenPost(post.id)}>
                  <UserAvatar avatar={post.authorAvatar} name={post.authorName} size="md" />
                  <span className="fl-row-main">
                    <strong>{post.authorName}</strong>
                    <span>{post.questionText}</span>
                  </span>
                  <span className="fl-row-side">
                    <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
                    <em data-kind={kind}>{FLOW_KINDS[kind].label}</em>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="fl-first">
          <p>Мұнда сквадтың ойлары тұрады. Әзірге бос, алғашқы болып сен жаз.</p>
          <button type="button" onClick={onCreate}>
            <PenLine size={16} />
            Жазу
          </button>
        </div>
      )}
    </section>
  );
};
