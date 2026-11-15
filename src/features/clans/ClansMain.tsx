// «Кландар»: wallet, find or found a clan, or your clan's home. Writes go through /api/clans.
import React, { useCallback, useState } from 'react';
import { Compass, LogIn, PlusCircle, Shield, Swords, Trophy, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { useClan, useClanList, useMeDoc, walletOf } from './data';
import { ClanBrowse } from './ClanBrowse';
import { ClanCreate } from './ClanCreate';
import { ClanHome } from './ClanHome';
import { LeagueTable } from './LeagueTable';
import { TierCrest } from './icons';
import { Coin, Num, Toast, pick } from './ui';
import { TIERS, type ClanRole } from './model';
import './clans.css';

type View = 'browse' | 'create' | 'league';

export default function ClansMain() {
  const { firebaseUser, currentUser } = useApp();
  const [lang] = useShellLanguage();
  const L = pick(lang);
  const uid = firebaseUser?.uid;
  const me = useMeDoc(uid);
  const clan = useClan(me.loaded ? me.clanId : undefined);
  const { list, error } = useClanList(!!uid && me.loaded && !me.clanId);
  const [view, setView] = useState<View>('browse');
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err'; k: number } | null>(null);
  const onToast = useCallback((text: string, tone: 'ok' | 'err') => setToast({ text, tone, k: Date.now() }), []);
  const wallet = walletOf(me);

  if (!uid) {
    return (
      <div className="cl">
        <div className="cl-gate">
          <Shield size={44} />
          <h1>{L('Кландар', 'Кланы')}</h1>
          <p>{L('Кланға кіру немесе клан құру үшін жүйеге кір.', 'Войди, чтобы вступить в клан или создать свой.')}</p>
          <LogIn size={18} />
        </div>
      </div>
    );
  }

  const inClan = me.loaded && me.clanId && clan;

  return (
    <div className="cl">
      <header className="cl-top">
        <div>
          <span className="cl-label">SQUAD · {L('Кландар мен лигалар', 'Кланы и лиги')}</span>
          <h1 className="cl-h1">{inClan ? L('Менің кланым', 'Мой клан') : L('Кландар', 'Кланы')}</h1>
        </div>
        <div className="cl-wallet" title={L('Алтын тек оқу арқылы табылады: әр 10 XP = 1 алтын', 'Алтын зарабатывается только учёбой: каждые 10 XP = 1 алтын')}>
          <Coin size={28} />
          <span>
            <b><Num value={wallet.balance} /></b>
            <small>{L('Алтын', 'Алтын')}</small>
          </span>
        </div>
      </header>

      {!me.loaded || (me.clanId && clan === undefined) ? (
        <div className="cl-loading"><span className="cl-skel cl-skel--cover" /><span className="cl-skel" /><span className="cl-skel" /></div>
      ) : inClan ? (
        <ClanHome
          clan={clan}
          me={{ uid, name: currentUser.name || 'Студент', avatar: currentUser.avatar }}
          myRole={(me.clanRole as ClanRole) || 'member'}
          balance={wallet.balance}
          lang={lang}
          onToast={onToast}
        />
      ) : (
        <>
          <section className="cl-hero">
            <div className="cl-hero-text">
              <span className="cl-label">{L('Командамен жарыс', 'Соревнуйся командой')}</span>
              <h2>{L('Кланыңды тап. Лигада көтеріл.', 'Найди свой клан. Поднимись в лиге.')}</h2>
              <p>
                {L(
                  'Әр XP кланыңа ұпай әкеледі. Апта сайын үздік кландар жоғары лигаға көтеріледі. Сквад — күнделікті бірге оқу үшін, клан — жеңіс үшін.',
                  'Каждый твой XP приносит клану очки. Каждую неделю лучшие кланы поднимаются в лиге. Сквад — чтобы учиться каждый день, клан — чтобы побеждать.',
                )}
              </p>
              <div className="cl-hero-facts">
                <span><Users size={15} /> {L('15–50 мүше', '15–50 участников')}</span>
                <span><Trophy size={15} /> {L('5 лига', '5 лиг')}</span>
                <span><Coin size={15} /> {L('10 XP = 1 алтын', '10 XP = 1 алтын')}</span>
              </div>
            </div>
            <div className="cl-hero-crests" aria-hidden>
              {TIERS.map((t, i) => (
                <span key={t} style={{ animationDelay: `${i * 120}ms` }}><TierCrest tier={t} size={i === TIERS.length - 1 ? 84 : 46 + i * 8} /></span>
              ))}
            </div>
          </section>
          <nav className="cl-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={view === 'browse'} data-on={view === 'browse' || undefined} onClick={() => setView('browse')}><Compass size={16} /> <span>{L('Клан табу', 'Найти клан')}</span></button>
            <button type="button" role="tab" aria-selected={view === 'create'} data-on={view === 'create' || undefined} onClick={() => setView('create')}><PlusCircle size={16} /> <span>{L('Клан құру', 'Создать клан')}</span></button>
            <button type="button" role="tab" aria-selected={view === 'league'} data-on={view === 'league' || undefined} onClick={() => setView('league')}><Swords size={16} /> <span>{L('Лига', 'Лига')}</span></button>
          </nav>
          <div className="cl-tab-body" key={view}>
            {view === 'browse' && <ClanBrowse list={list} error={error} lang={lang} myRequests={me.clanRequests} onToast={onToast} />}
            {view === 'create' && <ClanCreate me={me} balance={wallet.balance} lang={lang} onToast={onToast} />}
            {view === 'league' && <LeagueTable lang={lang} tier="bronze" />}
          </div>
        </>
      )}

      {toast && <Toast key={toast.k} text={toast.text} tone={toast.tone} onDone={() => setToast(null)} />}
    </div>
  );
}
