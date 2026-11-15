// Inside your clan: banner, weekly race, members and roles, chat, treasury, league, requests, settings.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Check, ChevronDown, ChevronUp, Crown, LogOut, MessageSquare, Settings, Shield, Swords, Trophy, UserMinus, Users, Wallet, X } from 'lucide-react';
import { AvatarFace } from '../../components/common/AvatarFace';
import { ChatPanel } from '../chat/ChatPanel';
import {
  COLORS, EMBLEMS, FOCUS_LABEL, LIMITS, PERKS, REGIONS, TIER_LABEL, clanLevel, clanScore, msToWeekEnd, weekKey,
  type Clan, type ClanRole,
} from './model';
import { clanApi, useClanMembers, useClanRequests } from './data';
import { LeagueTable } from './LeagueTable';
import { Coin, Confirm, Emblem, LevelRing, Num, TierBadge, pick, type Lang } from './ui';

type Tab = 'home' | 'members' | 'chat' | 'treasury' | 'league' | 'requests' | 'settings';

interface Props {
  clan: Clan;
  me: { uid: string; name: string; avatar?: string };
  myRole: ClanRole;
  balance: number;
  lang: Lang;
  onToast: (text: string, tone: 'ok' | 'err') => void;
}

const ROLE_LABEL: Record<ClanRole, [string, string]> = {
  leader: ['Көшбасшы', 'Лидер'],
  officer: ['Орынбасар', 'Заместитель'],
  member: ['Мүше', 'Участник'],
};

export function ClanHome({ clan, me, myRole, balance, lang, onToast }: Props) {
  const L = pick(lang);
  const [tab, setTab] = useState<Tab>('home');
  const members = useClanMembers(clan.id);
  const staff = myRole === 'leader' || myRole === 'officer';
  const requests = useClanRequests(clan.id, staff);
  const week = weekKey();
  const lv = clanLevel(clan.xpTotal);

  const ranked = useMemo(
    () => (members ?? []).map((m) => ({ ...m, wk: Number(m.week?.[week] ?? 0) })).sort((a, b) => b.wk - a.wk || b.contributed - a.contributed),
    [members, week],
  );
  const weekPoints = ranked.reduce((s, m) => s + m.wk, 0);

  // Celebrate a promotion once per week on this device.
  const celebrated = useRef(false);
  useEffect(() => {
    if (celebrated.current || clan.lastWeek?.moved !== 'up') return;
    const key = `ubt_clan_celebrated_${clan.id}_${clan.lastWeek.week}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
    } catch {}
    celebrated.current = true;
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.3 }, colors: [clan.color, '#ffe14d', '#ffffff'] });
    }
  }, [clan.id, clan.lastWeek, clan.color]);

  const tabs: { id: Tab; icon: React.ReactNode; label: string; badge?: number; show: boolean }[] = [
    { id: 'home', icon: <Trophy size={16} />, label: L('Шолу', 'Обзор'), show: true },
    { id: 'members', icon: <Users size={16} />, label: L('Мүшелер', 'Участники'), show: true },
    { id: 'chat', icon: <MessageSquare size={16} />, label: L('Чат', 'Чат'), show: true },
    { id: 'treasury', icon: <Wallet size={16} />, label: L('Қазына', 'Казна'), show: true },
    { id: 'league', icon: <Swords size={16} />, label: L('Лига', 'Лига'), show: true },
    { id: 'requests', icon: <Shield size={16} />, label: L('Өтінімдер', 'Заявки'), badge: requests.length, show: staff },
    { id: 'settings', icon: <Settings size={16} />, label: L('Баптау', 'Настройки'), show: true },
  ];

  return (
    <div className="cl-home">
      <header
        className="cl-banner"
        data-ornament={clan.perks.includes('ornament') || undefined}
        data-aurora={clan.perks.includes('aurora') || undefined}
        data-gold={clan.perks.includes('banner-gold') || undefined}
        style={{ ['--c' as string]: clan.color }}
      >
        <Emblem clan={clan} size={88} />
        <div className="cl-banner-main">
          <span className="cl-kicker">{FOCUS_LABEL[clan.focus]?.emoji} {lang === 'ru' ? FOCUS_LABEL[clan.focus]?.ru : FOCUS_LABEL[clan.focus]?.kk} · 📍 {clan.region}</span>
          <h1>{clan.name} <small>[{clan.tag}]</small></h1>
          {clan.motto && <p className="cl-motto">«{clan.motto}»</p>}
          <div className="cl-banner-meta">
            <TierBadge tier={clan.tier} lang={lang} />
            <span><Users size={14} /> {clan.memberCount}/{lv.maxMembers}</span>
            <span className="cl-role" data-role={myRole}>{myRole === 'leader' ? <Crown size={13} /> : myRole === 'officer' ? <Shield size={13} /> : null} {lang === 'ru' ? ROLE_LABEL[myRole][1] : ROLE_LABEL[myRole][0]}</span>
          </div>
        </div>
        <div className="cl-banner-level">
          <LevelRing xpTotal={clan.xpTotal} size={84} />
          <small>{lv.to === null ? L('Ең жоғары деңгей', 'Максимальный уровень') : `${(lv.to - clan.xpTotal).toLocaleString('ru-RU')} XP ${L('келесі деңгейге', 'до следующего')}`}</small>
        </div>
      </header>

      {clan.lastWeek && (
        <div className="cl-lastweek" data-moved={clan.lastWeek.moved}>
          {clan.lastWeek.moved === 'up' ? '🚀' : clan.lastWeek.moved === 'down' ? '📉' : '🛡'}{' '}
          {L('Өткен апта', 'Прошлая неделя')}: <b>#{clan.lastWeek.rank}</b> / {clan.lastWeek.of} · {lang === 'ru' ? TIER_LABEL[clan.lastWeek.tier].ru : TIER_LABEL[clan.lastWeek.tier].kk}
          {clan.lastWeek.moved === 'up' && <> → <b>{L('көтерілдіңдер!', 'вы поднялись!')}</b></>}
          {clan.lastWeek.moved === 'down' && <> → {L('бұл апта қайтарамыз!', 'на этой неделе вернём!')}</>}
        </div>
      )}

      <nav className="cl-tabs" role="tablist">
        {tabs.filter((t) => t.show).map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} data-on={tab === t.id || undefined} onClick={() => setTab(t.id)}>
            {t.icon} <span>{t.label}</span>
            {!!t.badge && <i className="cl-badge">{t.badge}</i>}
          </button>
        ))}
      </nav>

      <div className="cl-tab-body" key={tab}>
        {tab === 'home' && (
          <div className="cl-overview">
            <div className="cl-stat-grid">
              <div className="cl-stat" data-tone="yellow"><span>{L('Апталық XP', 'XP за неделю')}</span><b><Num value={weekPoints} /></b></div>
              <div className="cl-stat" data-tone="pink"><span>{L('Лига ұпайы', 'Очки лиги')}</span><b><Num value={clanScore(weekPoints, clan.memberCount)} /></b></div>
              <div className="cl-stat" data-tone="green"><span>{L('Қазына', 'Казна')}</span><b><Coin size={18} /> <Num value={clan.treasury} /></b></div>
              <div className="cl-stat" data-tone="blue"><span>{L('Апта аяқталады', 'Конец недели')}</span><b>{Math.ceil(msToWeekEnd() / 86_400_000)} {L('күн', 'дн.')}</b></div>
            </div>
            <section className="cl-panel">
              <h3>🔥 {L('Аптаның батырлары', 'Герои недели')}</h3>
              {ranked.length === 0 ? (
                <p className="cl-hint">{L('Жүктеліп жатыр…', 'Загрузка…')}</p>
              ) : (
                <ol className="cl-podium">
                  {ranked.slice(0, 5).map((m, i) => (
                    <li key={m.uid} style={{ animationDelay: `${i * 60}ms` }}>
                      <span className="cl-rank">{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>
                      <span className="cl-ava"><AvatarFace avatar={m.avatar} fill /></span>
                      <b>{m.name}{m.uid === me.uid && <small> ({L('сен', 'ты')})</small>}</b>
                      <span className="cl-pts">{m.wk.toLocaleString('ru-RU')} XP</span>
                    </li>
                  ))}
                </ol>
              )}
              <p className="cl-hint">{L('Сабақ, тест, ҰБТ сынағы — кез келген XP кланға да ұпай береді.', 'Уроки, тесты, пробный ЕНТ — любой XP приносит очки и клану.')}</p>
            </section>
          </div>
        )}

        {tab === 'members' && <Members clanId={clan.id} rows={ranked} me={me} myRole={myRole} lang={lang} onToast={onToast} />}

        {tab === 'chat' && (
          <ChatPanel
            path={{ kind: 'clan', id: clan.id }}
            me={me}
            lang={lang}
            canModerate={staff}
            quickPrompts={lang === 'ru' ? ['Кто сегодня в деле? ⚔️', 'Поднимаемся в лиге! 🚀', 'Кто поможет с задачей? 🤝'] : ['Бүгін кім бар? ⚔️', 'Лигада көтерілеміз! 🚀', 'Есепке кім көмектеседі? 🤝']}
          />
        )}

        {tab === 'treasury' && <Treasury clan={clan} balance={balance} staff={staff} lang={lang} onToast={onToast} />}

        {tab === 'league' && <LeagueTable lang={lang} tier={clan.tier} myClanId={clan.id} />}

        {tab === 'requests' && staff && (
          <section className="cl-panel">
            <h3>{L('Кіруге өтінімдер', 'Заявки на вступление')}</h3>
            {requests.length === 0 ? (
              <p className="cl-hint">{L('Жаңа өтінім жоқ.', 'Новых заявок нет.')}</p>
            ) : (
              <ul className="cl-members">
                {requests.map((r) => (
                  <li key={r.uid}>
                    <span className="cl-ava"><AvatarFace avatar={r.avatar} fill /></span>
                    <span className="cl-member-main"><b>{r.name}</b><small>{r.xp.toLocaleString('ru-RU')} XP{r.note ? ` · «${r.note}»` : ''}</small></span>
                    <span className="cl-member-actions">
                      <button type="button" className="cl-icon-btn" data-tone="ok" aria-label={L('Қабылдау', 'Принять')} onClick={() => clanApi.decide(r.uid, true).then(() => onToast(L('Қабылданды!', 'Принят!'), 'ok'), (e) => onToast(e.message, 'err'))}><Check size={16} /></button>
                      <button type="button" className="cl-icon-btn" data-tone="err" aria-label={L('Бас тарту', 'Отклонить')} onClick={() => clanApi.decide(r.uid, false).then(() => {}, (e) => onToast(e.message, 'err'))}><X size={16} /></button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === 'settings' && <ClanSettings clan={clan} myRole={myRole} lang={lang} onToast={onToast} />}
      </div>
    </div>
  );
}

function Members({ clanId, rows, me, myRole, lang, onToast }: {
  clanId: string;
  rows: { uid: string; name: string; avatar?: string; role: ClanRole; wk: number; contributed: number; donated: number }[];
  me: { uid: string };
  myRole: ClanRole;
  lang: Lang;
  onToast: Props['onToast'];
}) {
  const L = pick(lang);
  const [confirm, setConfirm] = useState<{ text: string; run: () => Promise<unknown> } | null>(null);
  const order: Record<ClanRole, number> = { leader: 0, officer: 1, member: 2 };
  const sorted = [...rows].sort((a, b) => order[a.role] - order[b.role] || b.wk - a.wk);
  const act = (p: Promise<unknown>, ok: string) => p.then(() => onToast(ok, 'ok'), (e) => onToast(e.message, 'err'));

  return (
    <section className="cl-panel" data-clan={clanId}>
      <ul className="cl-members">
        {sorted.map((m, i) => {
          const canKick = m.uid !== me.uid && m.role !== 'leader' && (myRole === 'leader' || (myRole === 'officer' && m.role === 'member'));
          return (
            <li key={m.uid} style={{ animationDelay: `${Math.min(i, 15) * 30}ms` }}>
              <span className="cl-ava"><AvatarFace avatar={m.avatar} fill /></span>
              <span className="cl-member-main">
                <b>{m.name}{m.uid === me.uid && <small> ({L('сен', 'ты')})</small>}</b>
                <small>
                  <span className="cl-role" data-role={m.role}>{lang === 'ru' ? ROLE_LABEL[m.role][1] : ROLE_LABEL[m.role][0]}</span>
                  {' · '}{m.wk.toLocaleString('ru-RU')} XP {L('осы апта', 'за неделю')} · <Coin size={12} /> {m.donated}
                </small>
              </span>
              <span className="cl-member-actions">
                {myRole === 'leader' && m.uid !== me.uid && m.role === 'member' && (
                  <button type="button" className="cl-icon-btn" aria-label={L('Орынбасар ету', 'Сделать заместителем')} title={L('Орынбасар ету', 'Сделать заместителем')} onClick={() => act(clanApi.role(m.uid, 'officer'), L('Орынбасар тағайындалды', 'Назначен заместителем'))}><ChevronUp size={16} /></button>
                )}
                {myRole === 'leader' && m.role === 'officer' && (
                  <>
                    <button type="button" className="cl-icon-btn" aria-label={L('Мүше ету', 'Сделать участником')} title={L('Мүше ету', 'Сделать участником')} onClick={() => act(clanApi.role(m.uid, 'member'), L('Дайын', 'Готово'))}><ChevronDown size={16} /></button>
                    <button type="button" className="cl-icon-btn" aria-label={L('Көшбасшылықты беру', 'Передать лидерство')} title={L('Көшбасшылықты беру', 'Передать лидерство')} onClick={() => setConfirm({ text: L(`Көшбасшылықты ${m.name} алады. Сен орынбасар боласың.`, `Лидером станет ${m.name}. Ты станешь заместителем.`), run: () => act(clanApi.role(m.uid, 'leader'), L('Көшбасшы ауысты', 'Лидер сменился')) })}><Crown size={16} /></button>
                  </>
                )}
                {canKick && (
                  <button type="button" className="cl-icon-btn" data-tone="err" aria-label={L('Шығару', 'Исключить')} title={L('Шығару', 'Исключить')} onClick={() => setConfirm({ text: L(`${m.name} кланнан шығарылсын ба?`, `Исключить ${m.name} из клана?`), run: () => act(clanApi.kick(m.uid), L('Шығарылды', 'Исключён')) })}><UserMinus size={16} /></button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {confirm && (
        <Confirm text={confirm.text} yes={L('Иә', 'Да')} no={L('Жоқ', 'Нет')} onNo={() => setConfirm(null)} onYes={() => { void confirm.run(); setConfirm(null); }} />
      )}
    </section>
  );
}

function Treasury({ clan, balance, staff, lang, onToast }: { clan: Clan; balance: number; staff: boolean; lang: Lang; onToast: Props['onToast'] }) {
  const L = pick(lang);
  const [amount, setAmount] = useState(50);
  const [busy, setBusy] = useState(false);
  const lv = clanLevel(clan.xpTotal).level;
  const give = async () => {
    setBusy(true);
    try {
      await clanApi.donate(amount);
      onToast(L(`Қазынаға ${amount} алтын салдың 💰`, `Ты внёс ${amount} алтын в казну 💰`), 'ok');
    } catch (e) {
      onToast(e instanceof Error ? e.message : String(e), 'err');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="cl-treasury">
      <section className="cl-panel cl-vault" style={{ ['--c' as string]: clan.color }}>
        <span className="cl-vault-icon" aria-hidden>🏺</span>
        <div>
          <span className="cl-kicker">{L('Клан қазынасы', 'Казна клана')}</span>
          <b className="cl-vault-sum"><Coin size={26} /> <Num value={clan.treasury} /></b>
          <small>{L('Сенің алтының', 'Твой алтын')}: <Coin size={12} /> {balance.toLocaleString('ru-RU')}</small>
        </div>
        <div className="cl-donate">
          <div className="cl-chips">
            {[20, 50, 100, 250].map((v) => (
              <button key={v} type="button" className="cl-chip" data-on={amount === v || undefined} onClick={() => setAmount(v)} disabled={v > balance}>{v}</button>
            ))}
          </div>
          <button type="button" className="cl-btn" disabled={busy || amount > balance || amount < 10} onClick={give}>{L('Қазынаға салу', 'Внести в казну')}</button>
        </div>
      </section>
      <section className="cl-panel">
        <h3>{L('Жақсартулар', 'Улучшения')}</h3>
        <p className="cl-hint">{L('Тек безендіру: ұпай мен жауапты сатып алуға болмайды — бәрі әділ.', 'Только оформление: очки и ответы не покупаются — всё честно.')}</p>
        <ul className="cl-perks">
          {PERKS.map((p) => {
            const owned = clan.perks.includes(p.id);
            const locked = lv < p.minLevel;
            return (
              <li key={p.id} data-owned={owned || undefined} data-locked={locked || undefined}>
                <span className="cl-perk-emoji" aria-hidden>{p.emoji}</span>
                <span className="cl-member-main">
                  <b>{lang === 'ru' ? p.ru : p.kk}</b>
                  <small>{locked ? L(`${p.minLevel}-деңгейден бастап`, `С ${p.minLevel}-го уровня`) : <><Coin size={12} /> {p.cost}</>}</small>
                </span>
                {owned ? (
                  <span className="cl-owned"><Check size={14} /> {L('Бар', 'Есть')}</span>
                ) : staff ? (
                  <button type="button" className="cl-btn cl-btn--sm" disabled={locked || clan.treasury < p.cost} onClick={() => clanApi.perk(p.id).then(() => onToast(L('Жаңа безендіру ашылды! ✨', 'Открыто новое оформление! ✨'), 'ok'), (e) => onToast(e.message, 'err'))}>
                    {L('Алу', 'Купить')}
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function ClanSettings({ clan, myRole, lang, onToast }: { clan: Clan; myRole: ClanRole; lang: Lang; onToast: Props['onToast'] }) {
  const L = pick(lang);
  const [motto, setMotto] = useState(clan.motto);
  const [emblem, setEmblem] = useState(clan.emblem);
  const [color, setColor] = useState(clan.color);
  const [region, setRegion] = useState(clan.region);
  const [open, setOpen] = useState(clan.open);
  const [leaving, setLeaving] = useState(false);
  const leader = myRole === 'leader';
  const save = () => clanApi.edit({ motto, emblem, color, region, open }).then(() => onToast(L('Сақталды', 'Сохранено'), 'ok'), (e) => onToast(e.message, 'err'));
  const leave = () => clanApi.leave().then(() => onToast(L('Сен кланнан шықтың.', 'Ты вышел из клана.'), 'ok'), (e) => onToast(e.message, 'err'));

  return (
    <div className="cl-settings">
      {leader && (
        <section className="cl-panel cl-form">
          <label>
            <span>{L('Ұран', 'Девиз')}</span>
            <input value={motto} maxLength={LIMITS.motto[1]} onChange={(e) => setMotto(e.target.value)} />
          </label>
          <div className="cl-field">
            <span>{L('Белгі', 'Эмблема')}</span>
            <div className="cl-emblems">
              {EMBLEMS.map((e) => <button key={e} type="button" data-on={emblem === e || undefined} onClick={() => setEmblem(e)} aria-label={e}>{e}</button>)}
            </div>
          </div>
          <div className="cl-field">
            <span>{L('Түсі', 'Цвет')}</span>
            <div className="cl-colors">
              {COLORS.map((c) => <button key={c} type="button" data-on={color === c || undefined} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />)}
            </div>
          </div>
          <label>
            <span>{L('Аймақ', 'Регион')}</span>
            <select value={region} onChange={(e) => setRegion(e.target.value)}>{REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}</select>
          </label>
          <button type="button" className="cl-toggle" data-on={open || undefined} onClick={() => setOpen((v) => !v)}>
            <span><b>{open ? L('Ашық клан', 'Открытый клан') : L('Жабық клан', 'Закрытый клан')}</b><small>{L('Басып ауыстыр', 'Нажми, чтобы сменить')}</small></span>
          </button>
          <button type="button" className="cl-btn" onClick={save}>{L('Сақтау', 'Сохранить')}</button>
        </section>
      )}
      <section className="cl-panel">
        <h3>{L('Кланнан шығу', 'Выйти из клана')}</h3>
        <p className="cl-hint">
          {leader && clan.memberCount > 1
            ? L('Алдымен «Мүшелер» бөлімінде көшбасшылықты орынбасарға бер.', 'Сначала передай лидерство заместителю во вкладке «Участники».')
            : leader
              ? L('Сен — жалғыз мүше. Шықсаң, клан жабылады.', 'Ты единственный участник. Если выйдешь, клан закроется.')
              : L('Қазынаға салған алтын кланда қалады.', 'Внесённый в казну алтын останется в клане.')}
        </p>
        <button type="button" className="cl-btn cl-btn--danger" disabled={leader && clan.memberCount > 1} onClick={() => setLeaving(true)}>
          <LogOut size={16} /> {L('Шығу', 'Выйти')}
        </button>
        {leaving && <Confirm text={L('Кланнан шынымен шығасың ба?', 'Точно выйти из клана?')} yes={L('Шығу', 'Выйти')} no={L('Қалу', 'Остаться')} onNo={() => setLeaving(false)} onYes={() => { setLeaving(false); void leave(); }} />}
      </section>
    </div>
  );
}
