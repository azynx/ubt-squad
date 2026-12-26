// Find a clan: search, filters, HUD-style cards, and a detail sheet with join / request / report.
import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Flag, Lock, MapPin, Search, Unlock, Users, X } from 'lucide-react';
import { FOCUS_LABEL, FOCUSES, REGIONS, clanLevel, type Clan, type ClanFocus } from './model';
import { clanApi, useClanMembers } from './data';
import { FocusIcon } from './icons';
import { AvatarFace } from '../../components/common/AvatarFace';
import { openReport } from '../feedback/bus';
import { ClanLogo, LevelBar, Stat, TierBadge, pick, type Lang } from './ui';

interface Props {
  list: Clan[] | null;
  error: boolean;
  lang: Lang;
  myRequests: string[];
  onToast: (text: string, tone: 'ok' | 'err') => void;
}

export function ClanBrowse({ list, error, lang, myRequests, onToast }: Props) {
  const L = pick(lang);
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('');
  const [focus, setFocus] = useState<ClanFocus | ''>('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [open, setOpen] = useState<Clan | null>(null);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (list ?? []).filter((c) =>
      (!needle || c.name.toLowerCase().includes(needle) || c.tag.toLowerCase().includes(needle)) &&
      (!region || c.region === region) &&
      (!focus || c.focus === focus) &&
      (!onlyOpen || c.open),
    );
  }, [list, q, region, focus, onlyOpen]);

  return (
    <div className="cl-browse">
      <div className="cl-filters">
        <label className="cl-search">
          <Search size={16} aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Клан атауы немесе тег', 'Название или тег клана')} aria-label={L('Іздеу', 'Поиск')} />
        </label>
        <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label={L('Аймақ', 'Регион')}>
          <option value="">{L('Барлық аймақ', 'Все регионы')}</option>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <button type="button" className="cl-chip" data-on={onlyOpen || undefined} onClick={() => setOnlyOpen((v) => !v)}>
          <Unlock size={14} /> {L('Тек ашық', 'Только открытые')}
        </button>
      </div>
      <div className="cl-chips cl-chips--scroll" role="group" aria-label={L('Бағыт', 'Направление')}>
        <button type="button" className="cl-chip" data-on={!focus || undefined} onClick={() => setFocus('')}>{L('Барлығы', 'Все')}</button>
        {FOCUSES.map((f) => (
          <button key={f} type="button" className="cl-chip" data-on={focus === f || undefined} onClick={() => setFocus(focus === f ? '' : f)}>
            <FocusIcon focus={f} /> {lang === 'ru' ? FOCUS_LABEL[f].ru : FOCUS_LABEL[f].kk}
          </button>
        ))}
      </div>

      {error ? (
        <p className="cl-empty">{L('Кландар жүктелмеді. Сәлден соң қайта көр.', 'Кланы не загрузились. Попробуй чуть позже.')}</p>
      ) : list === null ? (
        <div className="cl-grid">{Array.from({ length: 4 }, (_, i) => <div key={i} className="cl-skel" />)}</div>
      ) : shown.length === 0 ? (
        <div className="cl-empty">
          <Users size={34} />
          <p>
            {list.length === 0
              ? L('Әзірге клан жоқ. Бірінші клан сенікі болсын.', 'Пока нет ни одного клана. Создай первый.')
              : L('Ештеңе табылмады. Сүзгіні өзгертіп көр.', 'Ничего не нашлось. Измени фильтры.')}
          </p>
        </div>
      ) : (
        <div className="cl-grid">
          {shown.map((c, i) => {
            const lv = clanLevel(c.xpTotal);
            const requested = myRequests.includes(c.id);
            return (
              <article key={c.id} className="cl-card" style={{ ['--c' as string]: c.color, animationDelay: `${Math.min(i, 12) * 45}ms` }}>
                <ClanLogo clan={c} size={88} shape="angled" />
                <div className="cl-card-body">
                  <header>
                    <h3>{c.name}</h3>
                    <span className="cl-card-tag">{c.tag}</span>
                  </header>
                  <div className="cl-card-meta">
                    <TierBadge tier={c.tier} lang={lang} size={18} />
                    <span><FocusIcon focus={c.focus} size={13} /> {lang === 'ru' ? FOCUS_LABEL[c.focus]?.ru : FOCUS_LABEL[c.focus]?.kk}</span>
                    <span><MapPin size={13} /> {c.region}</span>
                  </div>
                  <div className="cl-card-stats">
                    <Stat value={lv.level} label={L('Деңгей', 'Уровень')} />
                    <Stat value={c.memberCount} of={lv.maxMembers} label={L('Мүше', 'Участники')} />
                    <Stat value={c.xpTotal >= 1000 ? `${(c.xpTotal / 1000).toFixed(c.xpTotal >= 100_000 ? 0 : 1)}K` : c.xpTotal} label="XP" />
                  </div>
                </div>
                <div className="cl-card-actions">
                  <button type="button" className="cl-btn" onClick={() => setOpen(c)}>
                    <span>{c.open ? <Unlock size={15} /> : <Lock size={15} />} {requested ? L('Өтінім', 'Заявка') : c.open ? L('Кіру', 'Вступить') : L('Өтінім', 'Заявка')}</span>
                  </button>
                  <button type="button" className="cl-btn cl-btn--ghost" onClick={() => setOpen(c)}>
                    <span>{L('Толығырақ', 'Подробнее')}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {open && <ClanSheet clan={open} lang={lang} requested={myRequests.includes(open.id)} onClose={() => setOpen(null)} onToast={onToast} />}
    </div>
  );
}

function ClanSheet({ clan, lang, requested, onClose, onToast }: { clan: Clan; lang: Lang; requested: boolean; onClose: () => void; onToast: Props['onToast'] }) {
  const L = pick(lang);
  const members = useClanMembers(clan.id);
  const lv = clanLevel(clan.xpTotal);
  const full = clan.memberCount >= lv.maxMembers;
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const act = async () => {
    setBusy(true);
    try {
      if (requested) {
        await clanApi.cancelRequest(clan.id);
        onToast(L('Өтінім қайтарылды.', 'Заявка отозвана.'), 'ok');
      } else {
        const r = await clanApi.join(clan.id, note);
        onToast(r.status === 'joined' ? L(`«${clan.name}» кланына қош келдің!`, `Добро пожаловать в «${clan.name}»!`) : L('Өтінім жіберілді. Көшбасшы жауабын күт.', 'Заявка отправлена. Жди ответа лидера.'), 'ok');
      }
      onClose();
    } catch (e) {
      onToast(e instanceof Error ? e.message : String(e), 'err');
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="cl cl-sheet-wrap" role="dialog" aria-modal="true" aria-label={clan.name} onClick={onClose}>
      <div className="cl-sheet" style={{ ['--c' as string]: clan.color }} onClick={(e) => e.stopPropagation()}>
        <div className="cl-sheet-cover" aria-hidden><span>{clan.tag}</span></div>
        <button type="button" className="cl-x" onClick={onClose} aria-label={L('Жабу', 'Закрыть')}><X size={18} /></button>
        <div className="cl-sheet-head">
          <ClanLogo clan={clan} size={96} shape="angled" />
          <div className="cl-sheet-title">
            <span className="cl-label">{clan.open ? L('Ашық клан', 'Открытый клан') : L('Жабық клан', 'Закрытый клан')}</span>
            <h2>{clan.name}</h2>
            <div className="cl-card-meta">
              <span className="cl-card-tag">{clan.tag}</span>
              <TierBadge tier={clan.tier} lang={lang} size={18} />
            </div>
          </div>
        </div>
        {clan.motto && <p className="cl-motto">{clan.motto}</p>}
        <LevelBar xpTotal={clan.xpTotal} lang={lang} />
        <div className="cl-hud">
          <Stat value={clan.memberCount} of={lv.maxMembers} label={L('Мүше', 'Участники')} />
          <Stat value={clan.xpTotal.toLocaleString('ru-RU')} label="XP" />
          <Stat value={clan.region} label={L('Аймақ', 'Регион')} />
          <Stat value={clan.ownerName} label={L('Көшбасшы', 'Лидер')} />
        </div>
        <div className="cl-faces">
          {(members ?? []).slice(0, 14).map((m) => (
            <span key={m.uid} title={m.name}><AvatarFace avatar={m.avatar} fill /></span>
          ))}
        </div>
        {!clan.open && !requested && (
          <textarea className="cl-note" maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder={L('Өзің туралы бір сөйлем (міндетті емес)', 'Пара слов о себе (необязательно)')} />
        )}
        <button type="button" className="cl-btn cl-btn--big" disabled={busy || (full && !requested)} onClick={act}>
          <span>
            {full && !requested
              ? L('Орын жоқ', 'Мест нет')
              : requested
                ? L('Өтінімді қайтару', 'Отозвать заявку')
                : clan.open
                  ? L('Кланға кіру', 'Вступить в клан')
                  : L('Өтінім жіберу', 'Отправить заявку')}
          </span>
        </button>
        <button
          type="button"
          className="cl-report"
          onClick={() => openReport({ kind: 'other', itemId: `clan:${clan.id}`, text: `${L('Клан', 'Клан')}: ${clan.name} [${clan.tag}] — ${clan.motto}` })}
        >
          <Flag size={13} /> {L('Шағымдану (атауы, логотипі, ұраны)', 'Пожаловаться (название, логотип, девиз)')}
        </button>
      </div>
    </div>,
    document.body,
  );
}
