// Find a clan: search, filters, cards, and a preview sheet with join / request.
import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, Search, Unlock, Users, X } from 'lucide-react';
import { FOCUS_LABEL, FOCUSES, REGIONS, clanLevel, type Clan, type ClanFocus } from './model';
import { clanApi, useClanMembers } from './data';
import { AvatarFace } from '../../components/common/AvatarFace';
import { Emblem, LevelRing, TierBadge, pick, type Lang } from './ui';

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
      <div className="cl-chips" role="group" aria-label={L('Бағыт', 'Направление')}>
        <button type="button" className="cl-chip" data-on={!focus || undefined} onClick={() => setFocus('')}>{L('Бәрі', 'Все')}</button>
        {FOCUSES.map((f) => (
          <button key={f} type="button" className="cl-chip" data-on={focus === f || undefined} onClick={() => setFocus(focus === f ? '' : f)}>
            {FOCUS_LABEL[f].emoji} {lang === 'ru' ? FOCUS_LABEL[f].ru : FOCUS_LABEL[f].kk}
          </button>
        ))}
      </div>

      {error ? (
        <p className="cl-empty">{L('Кландар жүктелмеді. Сәлден соң қайта көр.', 'Кланы не загрузились. Попробуй чуть позже.')}</p>
      ) : list === null ? (
        <div className="cl-grid">{Array.from({ length: 6 }, (_, i) => <div key={i} className="cl-card cl-skel" />)}</div>
      ) : shown.length === 0 ? (
        <p className="cl-empty">
          <span aria-hidden>🏕</span>
          {list.length === 0
            ? L('Әзірге клан жоқ. Бірінші клан сенікі болсын!', 'Пока нет ни одного клана. Создай первый!')
            : L('Ештеңе табылмады. Сүзгіні өзгертіп көр.', 'Ничего не нашлось. Измени фильтры.')}
        </p>
      ) : (
        <div className="cl-grid">
          {shown.map((c, i) => {
            const lv = clanLevel(c.xpTotal);
            return (
              <button key={c.id} type="button" className="cl-card" style={{ ['--c' as string]: c.color, animationDelay: `${Math.min(i, 12) * 40}ms` }} onClick={() => setOpen(c)}>
                <Emblem clan={c} size={56} />
                <span className="cl-card-main">
                  <b>{c.name} <small>[{c.tag}]</small></b>
                  <span className="cl-card-meta">
                    <TierBadge tier={c.tier} lang={lang} />
                    <span><Users size={13} /> {c.memberCount}/{lv.maxMembers}</span>
                    <span>{c.open ? <Unlock size={13} /> : <Lock size={13} />}</span>
                  </span>
                  <span className="cl-card-sub">{FOCUS_LABEL[c.focus]?.emoji} {c.region}</span>
                </span>
                <span className="cl-card-lv">{L('Дең.', 'Ур.')} {lv.level}</span>
              </button>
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
        onToast(r.status === 'joined' ? L(`«${clan.name}» кланына қош келдің! 🎉`, `Добро пожаловать в «${clan.name}»! 🎉`) : L('Өтінім жіберілді. Көшбасшы жауабын күт.', 'Заявка отправлена. Жди ответа лидера.'), 'ok');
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
        <button type="button" className="cl-x" onClick={onClose} aria-label={L('Жабу', 'Закрыть')}><X size={18} /></button>
        <div className="cl-sheet-head">
          <Emblem clan={clan} size={84} />
          <div>
            <h2>{clan.name} <small>[{clan.tag}]</small></h2>
            {clan.motto && <p className="cl-motto">«{clan.motto}»</p>}
            <span className="cl-card-meta">
              <TierBadge tier={clan.tier} lang={lang} />
              <span>{FOCUS_LABEL[clan.focus]?.emoji} {lang === 'ru' ? FOCUS_LABEL[clan.focus]?.ru : FOCUS_LABEL[clan.focus]?.kk}</span>
              <span>📍 {clan.region}</span>
            </span>
          </div>
          <LevelRing xpTotal={clan.xpTotal} />
        </div>
        <div className="cl-sheet-stats">
          <div><b>{clan.memberCount}/{lv.maxMembers}</b><span>{L('мүше', 'участников')}</span></div>
          <div><b>{clan.xpTotal.toLocaleString('ru-RU')}</b><span>XP</span></div>
          <div><b>{clan.ownerName}</b><span>{L('көшбасшы', 'лидер')}</span></div>
        </div>
        <div className="cl-faces">
          {(members ?? []).slice(0, 12).map((m) => (
            <span key={m.uid} title={m.name}><AvatarFace avatar={m.avatar} fill /></span>
          ))}
        </div>
        {!clan.open && !requested && (
          <textarea className="cl-note" maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} placeholder={L('Өзің туралы бір сөйлем (міндетті емес)', 'Пара слов о себе (необязательно)')} />
        )}
        <button type="button" className="cl-btn cl-btn--big" disabled={busy || (full && !requested)} onClick={act}>
          {full && !requested
            ? L('Орын жоқ', 'Мест нет')
            : requested
              ? L('Өтінімді қайтару', 'Отозвать заявку')
              : clan.open
                ? L('Кланға кіру ⚔️', 'Вступить ⚔️')
                : L('Өтінім жіберу 📨', 'Отправить заявку 📨')}
        </button>
      </div>
    </div>,
    document.body,
  );
}
