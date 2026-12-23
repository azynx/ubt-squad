import React, { Activity, Suspense, lazy, useState } from 'react';
import { Users, MessagesSquare, Swords, Send, Star, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useShellLanguage } from './shell/navigation';
import './squadHub.css';

const Team = lazy(() => import('./TeamPanel').then(m => ({default: m.TeamPanel})));
const Chat = lazy(() => import('./SquadChat').then(m => ({default: m.SquadChat})));
const Battle = lazy(() => import('./FriendBattle').then(m => ({default: m.FriendBattle})));
const Tasks = lazy(() => import('./FriendChallenges').then(m => ({default: m.FriendChallenges})));

const sections = [
  ['team', Users, 'Команда', 'Команда'],
  ['chat', MessagesSquare, 'Чат', 'Чат'],
  ['battle', Swords, 'Шайқас', 'Битва'],
  ['challenges', Send, 'Тапсырма', 'Задания'],
] as const;
type Section = typeof sections[number][0];

export function SquadHub({active}: {active: Section}) {
  const {currentGroup, currentUser} = useApp();
  return <Workspace key={currentUser.id + ':' + currentGroup.id} active={active}/>;
}

function Workspace({active}: {active: Section}) {
  const {currentGroup, friends, challenges, setActiveTab} = useApp();
  const [lang] = useShellLanguage();
  const ru = lang === 'ru';
  const [member, select] = useState('');
  const selected = friends.find(f => f.id === member)?.id || friends[0]?.id || '';
  const count = challenges.filter(item => item.status === 'pending').length;
  const [visited, setVisited] = useState<Section[]>([active]);
  if (!visited.includes(active)) setVisited([...visited, active]);

  const pick = (target: Section) => {
    setActiveTab(target);
    document.getElementById('sq-main')?.scrollTo({top: 0});
  };
  return <div className="crew">
    <header className="crew-cover">
      <div className="crew-print" aria-hidden="true">
        <Star fill="#ff91be" size={37}/><Zap fill="#ffdf65" size={75}/><Star fill="#60e7c7" size={28}/>
      </div>
      <div className="crew-tag"><Users size={15}/> {ru ? 'МОЙ СКВАД' : 'МЕНІҢ СКВАДЫМ'} · {friends.length + 1}</div>
      <h1>{currentGroup.name || 'UBT SQUAD'}</h1>
      <nav aria-label="SQUAD" className="crew-switch">
        {sections.map(([id, Icon, kk, label]) =>
          <button key={id} type="button" aria-current={active === id ? 'page' : undefined} onClick={() => pick(id)}>
            <Icon size={21} strokeWidth={2.5}/>{ru ? label : kk}
            {id === 'challenges' && count > 0 && <b>{count}</b>}
          </button>)}
      </nav>
    </header>
    {visited.map(id => <Activity key={id} mode={id === active ? 'visible' : 'hidden'}>
      <Suspense fallback={<p role="status">{ru ? 'Загрузка…' : 'Жүктелуде…'}</p>}>
        {id === 'team' && <Team onSelect={(friend, target) => {select(friend); pick(target);}}/>}
        {id === 'chat' && <Chat/>}
        {id === 'battle' && <Battle selected={selected} select={select}/>}
        {id === 'challenges' && <Tasks selected={selected} select={select}/>}
      </Suspense>
    </Activity>)}
  </div>;
}
