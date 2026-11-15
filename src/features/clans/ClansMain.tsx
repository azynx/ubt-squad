// «Кландар»: wallet, find or found a clan, or your clan's home. Writes go through /api/clans.
import React, { useCallback, useState } from 'react';
import { Compass, LogIn, PlusCircle, Swords } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { useClan, useClanList, useMeDoc, walletOf } from './data';
import { ClanBrowse } from './ClanBrowse';
import { ClanCreate } from './ClanCreate';
import { ClanHome } from './ClanHome';
import { LeagueTable } from './LeagueTable';
import { Coin, Num, Toast, pick } from './ui';
import type { ClanRole } from './model';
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
          <span aria-hidden>⚔️</span>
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
          <span className="cl-kicker">SQUAD · {L('Кландар мен лигалар', 'Кланы и лиги')}</span>
          <h1 className="cl-h1">{inClan ? L('Менің кланым', 'Мой клан') : L('Кландар', 'Кланы')}</h1>
        </div>
        <div className="cl-wallet" title={L('Алтын — тек оқу арқылы табылады: әр 10 XP = 1 алтын', 'Алтын зарабатывается только учёбой: каждые 10 XP = 1 алтын')}>
          <Coin size={26} />
          <span>
            <b><Num value={wallet.balance} /></b>
            <small>{L('алтын', 'алтын')}</small>
          </span>
        </div>
      </header>

      {!me.loaded || (me.clanId && clan === undefined) ? (
        <div className="cl-loading"><span className="cl-skel cl-skel--banner" /><span className="cl-skel" /><span className="cl-skel" /></div>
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
          <section className="cl-intro">
            <p>
              {L(
                'Клан — бірге жарысатын үлкен команда. Әр XP кланға ұпай әкеледі, апта сайын лигада жоғары көтерілесіңдер. Сквад — күнделікті бірге оқу үшін, ал клан — жеңіс үшін!',
                'Клан — большая команда, которая соревнуется. Каждый твой XP приносит клану очки, каждую неделю вы поднимаетесь в лиге. Сквад — чтобы учиться каждый день, клан — чтобы побеждать!',
              )}
            </p>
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
