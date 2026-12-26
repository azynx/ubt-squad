import React, { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { MENU, type MenuItem } from './menu';
import { sprite, type Look } from './sprites';
import type { Other } from './presence';
import { roomName } from './map';
import { fmtMinutes } from './session';

type Lang = 'kk' | 'ru';
const t = (lang: Lang, kk: string, ru: string) => (lang === 'ru' ? ru : kk);

function Panel({ title, onClose, children, wide }: { title: string; onClose?: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="sch-veil" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className={`sch-panel${wide ? ' sch-panel--wide' : ''}`} role="dialog" aria-label={title}>
        <header><h2>{title}</h2>{onClose && <button className="sch-x" onClick={onClose} aria-label="×">×</button>}</header>
        {children}
      </div>
    </div>
  );
}

function Portrait({ look }: { look: Look }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    let frame = 0;
    const id = window.setInterval(() => {
      c.imageSmoothingEnabled = false;
      c.clearRect(0, 0, 88, 120);
      c.drawImage(sprite(look, 'down', frame++, true), 0, 0, 88, 120);
    }, 160);
    return () => window.clearInterval(id);
  }, [look]);
  return <canvas ref={ref} width={88} height={120} className="sch-portrait" />;
}

export function LookPicker({ lang, onPick }: { lang: Lang; onPick: (look: Look) => void }) {
  return (
    <Panel title={t(lang, 'SQUAD Academy-ге қош келдің', 'Добро пожаловать в SQUAD Academy')}>
      <p className="sch-sub">{t(lang, 'Кейіпкеріңді таңда: мектепте сені осылай көреді.', 'Выбери персонажа: таким тебя увидят в школе.')}</p>
      <div className="sch-looks">
        {(['boy', 'girl'] as Look[]).map((look) => (
          <button key={look} className="sch-look" onClick={() => onPick(look)}>
            <Portrait look={look} />
            <span>{look === 'boy' ? t(lang, 'Ұл бала', 'Парень') : t(lang, 'Қыз бала', 'Девушка')}</span>
          </button>
        ))}
      </div>
    </Panel>
  );
}

export interface StudyChoice { label: string; tab: string; subject?: string }

const CHOICES = (lang: Lang): (StudyChoice & { icon: string; hint: string })[] => [
  { icon: '📚', label: t(lang, 'Пәндер', 'Предметы'), tab: 'subjects', hint: t(lang, 'Конспект, сабақ, тест', 'Конспект, урок, тест') },
  { icon: '📝', label: t(lang, 'Сынақ ҰБТ', 'Пробный ЕНТ'), tab: 'unt_class', hint: t(lang, 'Нақты ҰБТ форматы', 'Как настоящий ЕНТ') },
  { icon: '🎯', label: t(lang, 'Тренажер', 'Тренажёр'), tab: 'trainer', hint: t(lang, 'Тапсырмаларды пысықта', 'Отработай задания') },
  { icon: '🧩', label: t(lang, 'Қателер банкі', 'Банк ошибок'), tab: 'mistakes', hint: t(lang, 'Қателермен жұмыс', 'Работа над ошибками') },
  { icon: '🗣️', label: 'IELTS', tab: 'ielts_course', hint: 'A1 → C2' },
  { icon: '🗺️', label: t(lang, 'Білім картасы', 'Карта знаний'), tab: 'knowledge_map', hint: t(lang, 'Барлық тақырып', 'Все темы') },
];

const SUBJECT_DESK: Record<string, StudyChoice> = {
  history: { label: 'Қазақстан тарихы', tab: 'subjects', subject: 'history' },
  math: { label: 'Математика', tab: 'subjects', subject: 'math' },
  physics: { label: 'Физика', tab: 'subjects', subject: 'physics' },
};

export function StudyPicker({ lang, open, tired, onStart, onClose }: { lang: Lang; open: string; tired: boolean; onStart: (c: StudyChoice) => void; onClose: () => void }) {
  if (tired) {
    return (
      <Panel title={t(lang, 'Шаршадың 😮‍💨', 'Ты устал 😮‍💨')} onClose={onClose}>
        <p className="sch-sub">{t(lang, 'Энергия аз. Асханада тамақтан немесе демалыс аймағындағы диванда демал.', 'Мало энергии. Поешь в столовой или отдохни на диване в зоне отдыха.')}</p>
        <button className="sch-btn" onClick={onClose}>{t(lang, 'Түсіндім', 'Понятно')}</button>
      </Panel>
    );
  }
  const desk = SUBJECT_DESK[open];
  if (desk) {
    return (
      <Panel title={desk.label} onClose={onClose}>
        <p className="sch-sub">{t(lang, 'Платформа ашылады. Оқып болған соң «Мектепке оралу» батырмасын бас: уақыт есептеледі.', 'Откроется платформа. Закончив, нажми «Вернуться в школу»: время засчитается.')}</p>
        <button className="sch-btn" onClick={() => onStart(desk)}>{t(lang, 'Оқуды бастау', 'Начать учиться')}</button>
      </Panel>
    );
  }
  return (
    <Panel title={t(lang, 'Кітапхана: не оқимыз?', 'Библиотека: что учим?')} onClose={onClose} wide>
      <div className="sch-grid">
        {CHOICES(lang).map((c) => (
          <button key={c.tab} className="sch-card" onClick={() => onStart(c)}>
            <span className="sch-card__icon">{c.icon}</span><b>{c.label}</b><small>{c.hint}</small>
          </button>
        ))}
      </div>
    </Panel>
  );
}

export function Canteen({ lang, shop = false, balance, busy, onBuy, onClose }: { lang: Lang; shop?: boolean; balance: number | null; busy: string | null; onBuy: (m: MenuItem) => void; onClose: () => void }) {
  return (
    <Panel title={shop ? t(lang, 'Саябақтағы дүкен', 'Магазин в парке') : t(lang, 'Асхана', 'Столовая')} onClose={onClose} wide>
      <p className="sch-sub">{t(lang, 'Алтынмен төле, энергияңды толтыр.', 'Плати Алтыном, восполняй энергию.')} <b className="sch-gold">🪙 {balance ?? '…'}</b></p>
      <div className="sch-grid">
        {MENU.filter((m) => (m.place === 'shop') === shop).map((m) => (
          <button key={m.id} className="sch-card" disabled={!!busy || (balance !== null && balance < m.price)} onClick={() => onBuy(m)}>
            <span className="sch-card__icon">{m.emoji}</span><b>{m[lang]}</b>
            <small>⚡ +{m.energy} · 🪙 {m.price}</small>
            {busy === m.id && <i className="sch-spin" />}
          </button>
        ))}
      </div>
    </Panel>
  );
}

interface Row { id: string; name: string; value: number }

export function Leaderboard({ lang, others, todayMin, onClose }: { lang: Lang; others: Other[]; todayMin: number; onClose: () => void }) {
  const [users, setUsers] = useState<Row[] | null>(null);
  const [clans, setClans] = useState<Row[] | null>(null);
  const [tab, setTab] = useState<'week' | 'clans' | 'online'>('week');
  useEffect(() => {
    getDocs(query(collection(db, 'users'), orderBy('weeklyXp', 'desc'), limit(10)))
      .then((s) => setUsers(s.docs.map((d) => ({ id: d.id, name: String(d.data().displayName || d.data().name || '—').slice(0, 30), value: Number(d.data().weeklyXp) || 0 }))))
      .catch(() => setUsers([]));
    getDocs(query(collection(db, 'clans'), orderBy('xpTotal', 'desc'), limit(10)))
      .then((s) => setClans(s.docs.map((d) => ({ id: d.id, name: `${d.data().name || '—'}${d.data().tag ? ` [${d.data().tag}]` : ''}`, value: Number(d.data().xpTotal) || 0 }))))
      .catch(() => setClans([]));
  }, []);
  const list = tab === 'week' ? users : tab === 'clans' ? clans : others.map((o) => ({ id: o.uid, name: o.name, value: 0, room: roomName(o.room, lang) }));
  return (
    <Panel title={t(lang, 'Көшбасшылар тақтасы', 'Доска лидеров')} onClose={onClose} wide>
      <div className="sch-tabs">
        {(['week', 'clans', 'online'] as const).map((k) => (
          <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>
            {k === 'week' ? t(lang, 'Апта XP', 'XP недели') : k === 'clans' ? t(lang, 'Кландар', 'Кланы') : `${t(lang, 'Қазір мектепте', 'Сейчас в школе')} · ${others.length + 1}`}
          </button>
        ))}
      </div>
      <p className="sch-sub">{t(lang, 'Бүгін мектепте оқыдың:', 'Сегодня ты учился в школе:')} <b>{fmtMinutes(todayMin, lang)}</b></p>
      {list === null ? <p className="sch-sub">…</p> : list.length === 0 ? (
        <p className="sch-sub">{tab === 'online' ? t(lang, 'Әзірге тек сен. Досыңды шақыр!', 'Пока только ты. Позови друга!') : t(lang, 'Деректер жоқ.', 'Нет данных.')}</p>
      ) : (
        <ol className="sch-rank">
          {list.map((r: any, i) => (
            <li key={r.id}><span className={`sch-place sch-place--${i + 1}`}>{i + 1}</span><span className="sch-name">{r.name}</span>
              <b>{tab === 'online' ? r.room : tab === 'week' ? `${r.value.toLocaleString()} XP` : `${r.value.toLocaleString()} XP`}</b></li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

export function LabSoon({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  return (
    <Panel title={t(lang, 'Зертхана · жақында', 'Лаборатория · скоро')} onClose={onClose}>
      <p className="sch-sub">{t(lang, 'Мұнда физика мен химия бойынша нақты тәжірибелер болады: өз қолыңмен жасап, нәтижесін көресің.', 'Здесь будут настоящие опыты по физике и химии: делаешь своими руками и видишь результат.')}</p>
      <div className="sch-lab">⚗️ 🔬 🧲 ⚡</div>
      <button className="sch-btn" onClick={onClose}>{t(lang, 'Күтемін!', 'Жду!')}</button>
    </Panel>
  );
}
