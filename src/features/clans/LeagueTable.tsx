// Weekly league: clans in one tier ranked by points per member; top and bottom 20% move.
import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, RotateCw } from 'lucide-react';
import { PROMOTE_SHARE, SCORE_FLOOR, TIERS, TIER_LABEL, msToWeekEnd, type LeagueTier, type Standing } from './model';
import { clanApi } from './data';
import { pick, type Lang } from './ui';

function countdown(ms: number, lang: Lang) {
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return lang === 'ru' ? `${d} д ${h} ч ${m} мин` : `${d} к ${h} сағ ${m} мин`;
}

export function LeagueTable({ lang, tier: initial, myClanId }: { lang: Lang; tier: LeagueTier; myClanId?: string | null }) {
  const L = pick(lang);
  const [tier, setTier] = useState<LeagueTier>(initial);
  const [rows, setRows] = useState<Standing[] | null>(null);
  const [error, setError] = useState('');
  const [nonce, setNonce] = useState(0);
  const [left, setLeft] = useState(msToWeekEnd());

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
  useEffect(() => {
    const t = setInterval(() => setLeft(msToWeekEnd()), 30_000);
    return () => clearInterval(t);
  }, []);

  const n = rows?.length ?? 0;
  const move = n >= 3 ? Math.max(1, Math.floor(n * PROMOTE_SHARE)) : 0;
  const top = TIERS.indexOf(tier) === TIERS.length - 1;
  const bottom = TIERS.indexOf(tier) === 0;

  return (
    <section className="cl-league">
      <div className="cl-tiers" role="tablist">
        {TIERS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tier === t} data-tier={t} data-on={tier === t || undefined} onClick={() => setTier(t)}>
            <span aria-hidden>{TIER_LABEL[t].emoji}</span> {lang === 'ru' ? TIER_LABEL[t].ru : TIER_LABEL[t].kk}
          </button>
        ))}
      </div>
      <p className="cl-league-note">
        ⏳ {L('Апта соңына дейін', 'До конца недели')}: <b>{countdown(left, lang)}</b>.{' '}
        {L(
          `Ұпай = аптадағы XP ÷ мүше саны (кемі ${SCORE_FLOOR}). Үздік 20% жоғары лигаға көтеріледі, соңғы 20% төмендейді.`,
          `Очки = XP за неделю ÷ число участников (минимум ${SCORE_FLOOR}). Лучшие 20% поднимаются, последние 20% опускаются.`,
        )}
      </p>
      {error ? (
        <div className="cl-empty">
          {error}
          <button type="button" className="cl-btn cl-btn--ghost" onClick={() => setNonce((x) => x + 1)}><RotateCw size={14} /> {L('Қайта', 'Ещё раз')}</button>
        </div>
      ) : rows === null ? (
        <div className="cl-empty"><Loader2 className="cl-spin" size={20} /></div>
      ) : rows.length === 0 ? (
        <p className="cl-empty">{L('Бұл лигада әзірге клан жоқ.', 'В этой лиге пока нет кланов.')}</p>
      ) : (
        <ol className="cl-rows">
          {rows.map((r, i) => {
            const zone = !top && i < move ? 'up' : !bottom && i >= n - move ? 'down' : undefined;
            return (
              <li key={r.clanId} data-me={r.clanId === myClanId || undefined} data-zone={zone} style={{ ['--c' as string]: r.color, animationDelay: `${Math.min(i, 15) * 30}ms` }}>
                <span className="cl-rank">{r.rank <= 3 ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}</span>
                <span className="cl-row-emblem" aria-hidden>{r.emblem}</span>
                <span className="cl-row-name"><b>{r.name}</b><small>[{r.tag}] · {r.region} · {r.memberCount} 👤</small></span>
                <span className="cl-row-score">
                  <b>{r.score.toLocaleString('ru-RU')}</b>
                  <small>{r.points.toLocaleString('ru-RU')} XP</small>
                </span>
                {zone === 'up' && <ArrowUp size={16} className="cl-zone-up" aria-label={L('көтеріледі', 'повышение')} />}
                {zone === 'down' && <ArrowDown size={16} className="cl-zone-down" aria-label={L('төмендейді', 'понижение')} />}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
