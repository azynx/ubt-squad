import React, { useState } from 'react';
import { Check, Copy, LogIn, MessageSquare, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AvatarFace } from './common/AvatarFace';
import { ChatPanel } from '../features/chat/ChatPanel';
import { useShellLanguage } from './shell/navigation';
import '../features/chat/chat.css';

const DEFAULT_GROUP_ID = 'group-koktuma';

const QUICK = {
  kk: ['Бүгін кім 20 есеп шығарады?', 'Тарихтан бірге тест тапсырайық', 'Пайызды кім түсіндіреді?', 'Бірге оқу бөлмесіне кел'],
  ru: ['Кто сегодня решит 20 задач?', 'Давайте вместе тест по истории', 'Кто объяснит проценты?', 'Заходи в комнату, учимся вместе'],
};

export const SquadChat: React.FC = () => {
  const { currentGroup, currentUser, firebaseUser, allMembers, setActiveTab } = useApp();
  const [lang] = useShellLanguage();
  const [copied, setCopied] = useState(false);
  const ru = lang === 'ru';

  if (!firebaseUser) {
    return (
      <div className="chp">
        <div className="chp-gate">
          <MessageSquare size={44} aria-hidden />
          <h1>{ru ? 'Чат сквада' : 'Сквад чаты'}</h1>
          <p>{ru ? 'Войди, чтобы писать своему скваду.' : 'Сквадыңа жазу үшін жүйеге кір.'}</p>
          <LogIn size={18} />
        </div>
      </div>
    );
  }

  const isDefault = currentGroup.id === DEFAULT_GROUP_ID;
  const online = allMembers.filter((m) => m.status === 'online').length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(currentGroup.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  return (
    <div className="chp">
      <header className="chp-head">
        <div className="chp-title">
          <span className="chp-kicker">{ru ? 'Чат сквада' : 'Сквад чаты'}</span>
          <h1>{currentGroup.name}</h1>
          <p>
            <Users size={14} /> {allMembers.length} {ru ? 'участников' : 'мүше'}
            {online > 0 && <> · <i className="chp-dot" /> {online} online</>}
          </p>
        </div>
        <div className="chp-faces" aria-hidden>
          {allMembers.slice(0, 5).map((m) => (
            <span key={m.id}><AvatarFace avatar={m.avatar} fill /></span>
          ))}
          {allMembers.length > 5 && <span className="chp-more">+{allMembers.length - 5}</span>}
        </div>
        {!isDefault && currentGroup.inviteCode && (
          <button type="button" className="chp-code" onClick={copy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? (ru ? 'Скопировано' : 'Көшірілді') : currentGroup.inviteCode}</span>
          </button>
        )}
      </header>

      {isDefault && (
        <button type="button" className="chp-hint" onClick={() => setActiveTab('team')}>
          <b>{ru ? 'Это общий чат всех учеников.' : 'Бұл — барлық оқушылардың ортақ чаты.'}</b>
          <span>{ru ? 'Создай свой сквад с друзьями или войди по коду →' : 'Достарыңмен өз сквадыңды құр немесе кодпен кір →'}</span>
        </button>
      )}

      <ChatPanel
        path={{ kind: 'group', id: currentGroup.id }}
        me={{ uid: firebaseUser.uid, name: currentUser.name || 'Студент', avatar: currentUser.avatar }}
        lang={lang}
        canModerate={currentGroup.ownerId === firebaseUser.uid}
        quickPrompts={QUICK[lang]}
        onOpenRoom={(code) => {
          try {
            localStorage.setItem('active_study_room_id', code);
          } catch {}
          setActiveTab('study');
        }}
      />
    </div>
  );
};
