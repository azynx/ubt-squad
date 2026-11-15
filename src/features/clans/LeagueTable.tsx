// Weekly league: season header with countdown, tier track, podium and ranked rows.
import React, { useEffect, useState } from 'react';
import { ChevronsDown, ChevronsUp, Loader2, RotateCw, Trophy } from 'lucide-react';
import { PROMOTE_SHARE, SCORE_FLOOR, TIERS, TIER_LABEL, msToWeekEnd, weekKey, type LeagueTier, type Standing } from './model';
import { clanApi } from './data';
import { TierCrest } from './icons';
import { ClanLogo, pick, type Lang } from './ui';

function useCountdown() {
  const [left, setLeft] = useState(msToWeekEnd());
  useEffect(() => {
    const t = setInterval(() => setLeft(msToWeekEnd()), 1000);
    return () => clearInterval(t);
  }, []);
  return {
    d: Math.floor(left / 86_400_000),
    h: Math.floor((left % 86_400_000) / 3_600_000),
    m: Math.floor((left % 3_600_000) / 60_000),
    s: Math.floor((left % 60_000) / 1000),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

export function LeagueTable({ lang, tier: initial, myClanId }: { lang: Lang; tier: LeagueTier; myClanId?: string | null }) {
  const L = pick(lang);
  const [tier, setTier] = useState<LeagueTier>(initial);
  const [rows, setRows] = useState<Standing[] | null>(null);
  const [error, setError] = useState('');
  const [nonce, setNonce] = useState(0);
  const cd = useCountdown();
  const week = weekKey().split('-W')[1];

  useEffect(() => setTier(initial), [initial]);
  useEffect(() => {
    let alive = true;
    setRows(null);
    setError('');
    clanApi.standings(tier).then(
      (r) => alive && setRows(r.rows),
      (e) => alive && setError(e instanceof Error ? e.message : String(e)),
    );
    return () => { alive = false; };
  }, [tier, nonce]);

  const n = rows?.length ?? 0;
  const move = n >= 3 ? Math.max(1, Math.floor(n * PROMOTE_SHARE)) : 0;
  const isTop = TIERS.indexOf(tier) === TIERS.length - 1;
  const isBottom = TIERS.indexOf(tier) === 0;
  const best = Math.max(1, rows?.[0]?.score ?? 1);
  const podium = (rows ?? []).slice(0, 3);
  const rest = (rows ?? []).slice(3);

  return (
    <section className="cl-league">
      <div className="cl-season">
        <div className="cl-season-title">
          <span className="cl-label">{L('Апталық маусым', 'Недельный сезон')}</span>
          <h2>{L(`${Number(week)}-апта лигасы`, `Лига ${Number(week)}-й недели`)}</h2>
          <p>
            {L(
              `Ұпай = аптадағы XP ÷ мүше саны (кемі ${SCORE_FLOOR}). Үздік 20% жоғары көтеріледі, соңғы 20% төмен түседі.`,
              `Очки = XP за неделю ÷ участников (минимум ${SCORE_FLOOR}). Лучшие 20% поднимаются, последние 20% опускаются.`,
            )}
          </p>
        </div>
        <div className="cl-countdown" aria-label={L('Апта соңына дейін', 'До конца недели')}>
          {[
            [cd.d, L('күн', 'дн')],
            [cd.h, L('сағ', 'ч')],
            [cd.m, L('мин', 'мин')],
            [cd.s, L('сек', 'сек')],
          ].map(([v, u], i) => (
            <span key={i}><b>{pad(v as number)}</b><small>{u}</small></span>
          ))}
        </div>
      </div>

      <div className="cl-track" role="tablist" aria-label={L('Лигалар', 'Лиги')}>
        {TIERS.map((t, i) => (
          <button key={t} type="button" role="tab" aria-selected={tier === t} data-on={tier === t || undefined} data-passed={TIERS.indexOf(tier) > i || undefined} onClick={() => setTier(t)}>
            <TierCrest tier={t} size={tier === t ? 46 : 36} dim={tier !== t} />
            <span>{lang === 'ru' ? TIER_LABEL[t].ru : TIER_LABEL[t].kk}</span>
          </button>
        ))}
      </div>

      {error ? (
        <div className="cl-empty">
          <p>{error}</p>
          <button type="button" className="cl-btn cl-btn--ghost" onClick={() => setNonce((x) => x + 1)}><span><RotateCw size={14} /> {L('Қайта', 'Ещё раз')}</span></button>
        </div>
      ) : rows === null ? (
        <div className="cl-empty"><Loader2 className="cl-spin" size={22} /></div>
      ) : rows.length === 0 ? (
        <div className="cl-empty"><Trophy size={34} /><p>{L('Бұл лигада әзірге клан жоқ.', 'В этой лиге пока нет кланов.')}</p></div>
      ) : (
        <>
          <div className="cl-podium" data-count={podium.length}>
            {podium.map((r, i) => (
              <div key={r.clanId} className="cl-podium-card" data-place={i + 1} data-me={r.clanId === myClanId || undefined} style={{ ['--c' as string]: r.color }}>
                <span className="cl-podium-rank">{i + 1}</span>
                <ClanLogo clan={{ id: r.clanId, emblem: r.emblem, color: r.color, perks: [], logoV: r.logoV }} size={i === 0 ? 76 : 60} shape="angled" />
                <b>{r.name}</b>
                <small>{r.tag} · {r.region}</small>
                <strong>{r.score.toLocaleString('ru-RU')}</strong>
                <span className="cl-label">{L('ұпай', 'очков')}</span>
              </div>
            ))}
          </div>
          {rest.length > 0 && (
            <ol className="cl-rows" start={4}>
              {rest.map((r, idx) => {
                const i = idx + 3;
                const zone = !isTop && i < move ? 'up' : !isBottom && i >= n - move ? 'down' : undefined;
                return (
                  <li key={r.clanId} data-me={r.clanId === myClanId || undefined} data-zone={zone} style={{ ['--c' as string]: r.color, animationDelay: `${Math.min(idx, 15) * 30}ms` }}>
                    <span className="cl-rank">{r.rank}</span>
                    <ClanLogo clan={{ id: r.clanId, emblem: r.emblem, color: r.color, perks: [], logoV: r.logoV }} size={40} />
                    <span className="cl-row-name">
                      <b>{r.name}</b>
                      <small>{r.tag} · {r.region} · {r.memberCount} {L('мүше', 'уч.')}</small>
                      <span className="cl-row-bar"><i style={{ width: `${Math.round((r.score / best) * 100)}%` }} /></span>
                    </span>
                    <span className="cl-row-score"><b>{r.score.toLocaleString('ru-RU')}</b><small>{r.points.toLocaleString('ru-RU')} XP</small></span>
                    {zone === 'up' ? <ChevronsUp size={18} className="cl-zone-up" /> : zone === 'down' ? <ChevronsDown size={18} className="cl-zone-down" /> : <span />}
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
