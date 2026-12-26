import React from 'react';
import { UserAvatar } from '../../components/common/UserAvatar';
import { classFor, rankFor } from './rank';
import './rank.css';

interface RankCardProps {
  name?: string;
  avatar?: string;
  xp?: number;
  streak?: number;
  subjects?: string[];
}

/** Anime-style hero card: the first chosen subject sets the class and colours. */
export function RankCard({ name, avatar, xp = 0, streak = 0, subjects = [] }: RankCardProps) {
  const rank = rankFor(xp);
  const hero = classFor(subjects[0]);
  const style = { '--rk-from': hero.from, '--rk-to': hero.to } as React.CSSProperties;

  return (
    <section className="rk" style={style} aria-label={`Деңгей ${rank.level}, ранг ${rank.letter}`}>
      <div className="rk-lines" aria-hidden="true" />
      <div className="rk-top">
        <UserAvatar avatar={avatar} name={name} size="xl" className="rk-avatar" />
        <div className="rk-who">
          <span className="rk-class">
            {hero.icon} {hero.name}
          </span>
          <strong>{name}</strong>
          <span className="rk-title">
            {rank.title} · {rank.level}-деңгей
          </span>
        </div>
        <b className="rk-letter" data-rank={rank.letter}>
          {rank.letter}
        </b>
      </div>

      <div className="rk-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(rank.progress * 100)}>
        <i style={{ width: `${Math.max(3, rank.progress * 100)}%` }} />
      </div>
      <p className="rk-next">
        <span>{xp} XP</span>
        <span>келесі деңгейге {rank.xpToNext} XP</span>
        {streak > 0 && <span>🔥 {streak} күн</span>}
      </p>

      {subjects.length > 1 && (
        <ul className="rk-classes">
          {subjects.map((s) => {
            const c = classFor(s);
            return (
              <li key={s} title={s}>
                {c.icon} {c.name}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
