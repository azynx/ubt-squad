import React, { useState } from 'react';
import { Check, ChevronDown, Copy, Send, Swords } from 'lucide-react';
import { AvatarFace } from './common/AvatarFace';
import { ProfileLegendShowcase } from '../features/legends/ProfileLegendShowcase';
import { useApp } from '../context/AppContext';
import { useShellLanguage } from './shell/navigation';

export function TeamPanel({onSelect}: {onSelect: (id: string, target: 'battle' | 'challenges') => void}) {
  const { group, friends, currentUser } = useApp();
  const [lang] = useShellLanguage();
  const ru = lang === 'ru';
  const [copyState, setCopy] = useState<'idle' | 'done' | 'manual'>('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(group.inviteCode);
      setCopy('done');
    } catch { setCopy('manual'); }
  }

  return <>
    <div className="crew-invite">
      <div>
        <strong>{ru ? 'Пригласить друзей' : 'Достарды шақыру'}</strong>
        <p aria-live="polite">{copyState === 'done' ? (ru ? 'Код скопирован' : 'Код көшірілді') :
          copyState === 'manual' ? (ru ? 'Скопируй код вручную' : 'Кодты көшіріп ал') :
          (ru ? 'Поделись кодом сквада' : 'Сквад кодымен бөліс')}</p>
      </div>
      {group.inviteCode && (copyState === 'manual' ? <code>{group.inviteCode}</code> :
        <button className="crew-action" type="button" onClick={copy} title={ru ? 'Скопировать код' : 'Кодты көшіру'}>
          {copyState === 'done' ? <Check size={17}/> : <Copy size={17}/>} {group.inviteCode}
        </button>)}
    </div>
    <div className="crew-list">
      {[currentUser, ...friends].map(m => {
        const me = m.id === currentUser.id;
        return <details key={m.id} className="crew-member">
          <summary className="crew-row">
            <span className="crew-person">
              <span className="shrink-0 rounded-full overflow-hidden w-11 h-11"><AvatarFace avatar={m.avatar} fill/></span>
              <strong>{m.name || m.displayName || m.username}{me && (ru ? ' · Ты' : ' · Сен')}
                <small>{(m.xp ?? 0).toLocaleString()} XP · 🔥 {m.streak ?? 0}</small>
              </strong>
            </span>
            <ChevronDown className="shrink-0" size={18}/>
          </summary>
          <div className="crew-more">
            <div className="crew-row">
              <span>{ru ? 'Точность' : 'Дәлдік'} · {m.accuracy == null ? '—' : m.accuracy + '%'}</span>
              <span>{ru ? 'Сегодня' : 'Бүгін'} · {m.questionsToday ?? '—'}</span>
            </div>
            {m.strongestSubject && <p>{ru ? 'Сильная тема' : 'Мықты тақырып'} · {m.strongestSubject}</p>}
            {m.weakestSubject && <p>{ru ? 'Повторить' : 'Қайталау'} · {m.weakestSubject}</p>}
            {!me && <div className="crew-row">
              <button type="button" className="crew-action" onClick={() => onSelect(m.id, 'challenges')}>
                <Send size={16}/>{ru ? 'Задание' : 'Тапсырма'}
              </button>
              <button type="button" className="crew-action" onClick={() => onSelect(m.id, 'battle')}>
                <Swords size={16}/>{ru ? 'Битва' : 'Шайқас'}
              </button>
            </div>}
          </div>
        </details>;
      })}
    </div>
    <ProfileLegendShowcase/>
  </>;
}
