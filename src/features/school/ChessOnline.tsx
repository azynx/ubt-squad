import React, { useState } from 'react';
import { inCheck } from './chessRules';
import { decodePos } from './chessOnlineModel';
import { ChessBoard, LostRow } from './ChessBoard';
import { chessApi, type useMyChessGames } from './chessGames';
import type { Other } from './presence';

type Lang = 'kk' | 'ru';
const t = (lang: Lang, kk: string, ru: string) => (lang === 'ru' ? ru : kk);
type Games = ReturnType<typeof useMyChessGames>;

/** Online chess: who is in the school, invites both ways, and the live game. */
export function ChessOnline({ lang, uid, others, games }: { lang: Lang; uid: string | null; others: Other[]; games: Games }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seen, setSeen] = useState<string | null>(null);

  const run = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key); setError(null);
    try { await fn(); } catch (e: any) { setError(e?.message || t(lang, 'Қате шықты.', 'Ошибка.')); } finally { setBusy(null); }
  };

  if (!uid) return <p className="sch-sub">{t(lang, 'Онлайн ойнау үшін аккаунтқа кір.', 'Чтобы играть онлайн, войди в аккаунт.')}</p>;
  const err = error && <p className="sch-chess__err" role="alert">{error}</p>;

  const g = games.active;
  if (g) {
    const pos = decodePos(g);
    const me = uid === g.white ? 'w' : 'b';
    const foe = me === 'w' ? g.blackName : g.whiteName;
    const mine = pos.turn === me;
    return (
      <>
        <p className="sch-chess__status" role="status">
          {mine ? t(lang, 'Сенің жүрісің', 'Твой ход') : `${foe} ${t(lang, 'ойлануда…', 'думает…')}`}
          {inCheck(pos) ? ` · ${t(lang, 'шах!', 'шах!')}` : ''}
        </p>
        <p className="sch-chess__vs">⚪ {g.whiteName} <b>vs</b> ⚫ {g.blackName}</p>
        <LostRow pos={pos} side={me === 'w' ? 'b' : 'w'} />
        <ChessBoard pos={pos} canMove={busy ? null : me} last={g.last || null} flip={me === 'b'}
          onMove={(m) => run('move', () => chessApi.move(g.id, m.from, m.to, m.promo?.toLowerCase()))} />
        <LostRow pos={pos} side={me} />
        {err}
        <div className="sch-chess__bar">
          <button className="sch-btn sch-btn--ghost" disabled={!!busy} onClick={() => { if (window.confirm(t(lang, 'Берілесің бе?', 'Сдаёшься?'))) run('resign', () => chessApi.resign(g.id)); }}>
            🏳 {t(lang, 'Берілу', 'Сдаться')}
          </button>
        </div>
      </>
    );
  }

  const done = games.finished && games.finished.id !== seen && Date.now() - games.finished.updatedMs < 5 * 60_000 ? games.finished : null;
  const resultText = (r?: string, reason?: string) => {
    if (!done) return '';
    const won = (r === 'white' && done.white === uid) || (r === 'black' && done.black === uid);
    const why = reason === 'resign' ? t(lang, ' (берілді)', ' (сдался)') : reason === 'mate' ? t(lang, ' — мат', ' — мат') : '';
    return r === 'draw' ? t(lang, 'Тең ойын 🤝', 'Ничья 🤝') : won ? `${t(lang, 'Сен жеңдің! 🏆', 'Ты победил! 🏆')}${why}` : `${t(lang, 'Жеңілдің', 'Ты проиграл')}${why}`;
  };

  return (
    <>
      {done && (
        <div className="sch-chess__result">
          <b>{resultText(done.result, done.reason)}</b>
          <span>{done.whiteName} vs {done.blackName}</span>
          <button className="sch-btn" onClick={() => setSeen(done.id)}>OK</button>
        </div>
      )}
      {games.incoming.map((inv) => (
        <div key={inv.id} className="sch-invite">
          <span>♞ <b>{inv.whiteName}</b> {t(lang, 'сені шахматқа шақырады', 'зовёт тебя в шахматы')}</span>
          <button className="sch-btn" disabled={!!busy} onClick={() => run(inv.id, () => chessApi.respond(inv.id, true))}>{t(lang, 'Қабылдау', 'Принять')}</button>
          <button className="sch-btn sch-btn--ghost" disabled={!!busy} onClick={() => run(inv.id, () => chessApi.respond(inv.id, false))}>{t(lang, 'Бас тарту', 'Отказать')}</button>
        </div>
      ))}
      {games.outgoing ? (
        <div className="sch-invite">
          <span><i className="sch-spin sch-spin--inline" /> {t(lang, 'Күтудеміз:', 'Ждём ответа:')} <b>{games.outgoing.blackName}</b></span>
          <button className="sch-btn sch-btn--ghost" disabled={!!busy} onClick={() => run('cancel', () => chessApi.resign(games.outgoing!.id))}>{t(lang, 'Болдырмау', 'Отменить')}</button>
        </div>
      ) : (
        <>
          <p className="sch-sub">{t(lang, 'Мектептегі оқушыны шақыр: ол келіссе, ойын басталады. Сен ақтармен ойнайсың.', 'Позови ученика из школы: когда он согласится, игра начнётся. Ты играешь белыми.')}</p>
          {others.length === 0 ? (
            <p className="sch-sub">{t(lang, 'Қазір мектепте басқа ешкім жоқ. Досыңды шақыр, сосын осында қайта кел!', 'Сейчас в школе больше никого нет. Позови друга и загляни сюда снова!')}</p>
          ) : (
            <ul className="sch-rank">
              {others.map((o) => (
                <li key={o.uid}>
                  <span className="sch-name">{o.state === 'study' ? '📖 ' : ''}{o.name}</span>
                  <button className="sch-btn sch-btn--small" disabled={!!busy} onClick={() => run(o.uid, () => chessApi.invite(o.uid))}>
                    {busy === o.uid ? '…' : t(lang, 'Шақыру', 'Пригласить')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {err}
    </>
  );
}
