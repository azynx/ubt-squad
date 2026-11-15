// Found a clan: choose the path, see what is still missing, design the banner, upload a logo.
import React, { useState } from 'react';
import { Check, Crown, Lock, Target, Unlock } from 'lucide-react';
import {
  CLAN_PRICE, COLORS, EMBLEMS, FOCUS_LABEL, FOCUSES, LIMITS, REGIONS, TAG_RE, founderChecks,
  type ClanFocus, type ClanPath,
} from './model';
import { clanApi, type MeDoc } from './data';
import { EmblemIcon, FocusIcon } from './icons';
import { LogoPicker } from './LogoPicker';
import { ClanLogo, Coin, TierBadge, pick, type Lang } from './ui';

interface Props {
  me: MeDoc;
  balance: number;
  lang: Lang;
  onToast: (text: string, tone: 'ok' | 'err') => void;
}

const CHECK_LABEL = {
  xp: ['XP жинау', 'Набрать XP'],
  streak: ['Қатарынан күн', 'Дней подряд'],
  questions: ['Шешілген сұрақ', 'Решённых вопросов'],
  accuracy: ['Дәлдік, %', 'Точность, %'],
  altyn: ['Алтын (құру бағасы)', 'Алтын (цена создания)'],
} as const;

export function ClanCreate({ me, balance, lang, onToast }: Props) {
  const L = pick(lang);
  const [path, setPath] = useState<ClanPath>('leader');
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [motto, setMotto] = useState('');
  const [emblem, setEmblem] = useState<string>(EMBLEMS[0]);
  const [color, setColor] = useState<string>(COLORS[3]);
  const [region, setRegion] = useState<string>(REGIONS[0]);
  const [focus, setFocus] = useState<ClanFocus>('unt');
  const [open, setOpen] = useState(true);
  const [logo, setLogo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const verdict = founderChecks(path, { xp: me.xp, streak: me.streak, totalQuestions: me.totalQuestions, accuracy: me.accuracy }, balance);
  const tagOk = tag.length >= LIMITS.tag[0] && TAG_RE.test(tag);
  const nameOk = name.trim().length >= LIMITS.name[0];
  const ready = verdict.ok && tagOk && nameOk && !busy;

  const submit = async () => {
    setBusy(true);
    try {
      await clanApi.create({ name, tag, motto, emblem, color, region, focus, path, open });
      if (logo) {
        await clanApi.logo(logo).catch((e) => onToast(e instanceof Error ? e.message : String(e), 'err'));
      }
      onToast(L('Клан құрылды. Енді достарыңды шақыр.', 'Клан создан. Теперь зови друзей.'), 'ok');
    } catch (e) {
      onToast(e instanceof Error ? e.message : String(e), 'err');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="cl-create">
      <div className="cl-create-side">
        <div className="cl-paths">
          {(['leader', 'subject'] as ClanPath[]).map((p) => (
            <button key={p} type="button" className="cl-path" data-on={path === p || undefined} onClick={() => setPath(p)}>
              <span className="cl-path-icon">{p === 'leader' ? <Crown size={22} /> : <Target size={22} />}</span>
              <b>{p === 'leader' ? L('Көшбасшы', 'Лидер') : L('Пән шебері', 'Мастер предмета')}</b>
              <small>
                {p === 'leader'
                  ? L('Тұрақты оқисың және басқаларды жетелейсің.', 'Учишься стабильно и ведёшь других.')
                  : L('Бір бағытта мықтысың — сол бойынша клан құр.', 'Силён в направлении — собери клан по нему.')}
              </small>
            </button>
          ))}
        </div>

        <section className="cl-panel">
          <h3 className="cl-h3">{L('Шарттар', 'Условия')}</h3>
          <ul className="cl-checks">
            {verdict.checks.map((c) => {
              const done = c.have >= c.need;
              const pct = Math.min(100, Math.round((c.have / c.need) * 100));
              const label = CHECK_LABEL[c.key as keyof typeof CHECK_LABEL];
              return (
                <li key={c.key} data-done={done || undefined}>
                  <span className="cl-check-icon">{done ? <Check size={14} /> : <Lock size={13} />}</span>
                  <span className="cl-check-text">
                    {lang === 'ru' ? label[1] : label[0]}
                    <small>{Math.min(c.have, c.need).toLocaleString('ru-RU')} / {c.need.toLocaleString('ru-RU')}</small>
                  </span>
                  <span className="cl-bar"><i style={{ width: `${pct}%` }} /></span>
                </li>
              );
            })}
          </ul>
          {!verdict.ok && (
            <p className="cl-hint">{L('Сабақ оқып, тест шешіп жүрсең, шарттар өзі толады. Әзірге бар кланға кір.', 'Учись и решай тесты — условия заполнятся сами. А пока вступи в готовый клан.')}</p>
          )}
        </section>
      </div>

      <section className="cl-panel cl-form">
        <div className="cl-preview" style={{ ['--c' as string]: color }}>
          <span className="cl-preview-tag" aria-hidden>{tag || 'TAG'}</span>
          <ClanLogo clan={{ id: '', emblem, color, perks: [] }} src={logo} size={84} shape="angled" />
          <div>
            <span className="cl-label">{L('Алдын ала қарау', 'Предпросмотр')}</span>
            <b>{name.trim() || L('Клан атауы', 'Название клана')}</b>
            <span className="cl-preview-motto">{motto.trim() || L('Ұран осында болады', 'Здесь будет девиз')}</span>
            <TierBadge tier="bronze" lang={lang} size={18} />
          </div>
        </div>

        <LogoPicker lang={lang} value={logo} color={color} onPick={setLogo} onRemove={() => setLogo(null)} onError={(t) => onToast(t, 'err')} />

        <div className="cl-form-row">
          <label>
            <span>{L('Атауы', 'Название')}</span>
            <input value={name} maxLength={LIMITS.name[1]} onChange={(e) => setName(e.target.value)} placeholder={L('Мысалы: Дала қырандары', 'Например: Степные орлы')} />
          </label>
          <label>
            <span>{L('Тег (2–5 таңба)', 'Тег (2–5 символов)')}</span>
            <input value={tag} maxLength={LIMITS.tag[1]} onChange={(e) => setTag(e.target.value.toUpperCase().replace(/\s/g, ''))} placeholder="DALA" aria-invalid={!!tag && !tagOk} />
          </label>
        </div>
        <label>
          <span>{L('Ұран', 'Девиз')}</span>
          <input value={motto} maxLength={LIMITS.motto[1]} onChange={(e) => setMotto(e.target.value)} placeholder={L('Бірге — грантқа!', 'Вместе — к гранту!')} />
        </label>

        <div className="cl-field">
          <span>{L('Белгі (логотип болмаса)', 'Эмблема (если нет логотипа)')}</span>
          <div className="cl-emblems">
            {EMBLEMS.map((e) => (
              <button key={e} type="button" data-on={emblem === e || undefined} onClick={() => setEmblem(e)} aria-label={e}>
                <EmblemIcon id={e} size={20} />
              </button>
            ))}
          </div>
        </div>
        <div className="cl-field">
          <span>{L('Клан түсі', 'Цвет клана')}</span>
          <div className="cl-colors">
            {COLORS.map((c) => (
              <button key={c} type="button" data-on={color === c || undefined} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />
            ))}
          </div>
        </div>
        <div className="cl-field">
          <span>{path === 'subject' ? L('Қай пән бойынша', 'По какому предмету') : L('Бағыты', 'Направление')}</span>
          <div className="cl-chips cl-chips--scroll">
            {FOCUSES.map((f) => (
              <button key={f} type="button" className="cl-chip" data-on={focus === f || undefined} onClick={() => setFocus(f)}>
                <FocusIcon focus={f} /> {lang === 'ru' ? FOCUS_LABEL[f].ru : FOCUS_LABEL[f].kk}
              </button>
            ))}
          </div>
        </div>
        <div className="cl-form-row">
          <label>
            <span>{L('Аймақ', 'Регион')}</span>
            <select value={region} onChange={(e) => setRegion(e.target.value)}>
              {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </label>
          <button type="button" className="cl-toggle" data-on={open || undefined} onClick={() => setOpen((v) => !v)}>
            {open ? <Unlock size={16} /> : <Lock size={16} />}
            <span>
              <b>{open ? L('Ашық клан', 'Открытый клан') : L('Жабық клан', 'Закрытый клан')}</b>
              <small>{open ? L('Кез келген адам бірден кіреді.', 'Любой может вступить сразу.') : L('Кіру — тек сенің рұқсатыңмен.', 'Только с твоего одобрения.')}</small>
            </span>
          </button>
        </div>

        <button type="button" className="cl-btn cl-btn--big" disabled={!ready} onClick={submit}>
          <span>{L('Клан құру', 'Создать клан')} <i className="cl-btn-sep" /> <Coin size={18} /> {CLAN_PRICE}</span>
        </button>
      </section>
    </div>
  );
}
