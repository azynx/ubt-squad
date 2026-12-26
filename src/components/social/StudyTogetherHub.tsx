import React, { useState, useEffect } from 'react';
import {
  Users,
  Flame,
  GraduationCap,
  Zap,
  Clock,
  Scale,
  HelpCircle,
  Shield,
  Video
} from 'lucide-react';
import { SquadActionHeader } from './SquadActionHeader';
import { StudyRoomView } from './StudyRoomView';
import { StudyRoomLobby } from './StudyRoomLobby';
import { HotSeatView } from './HotSeatView';
import { YouAreTeacherView } from './YouAreTeacherView';
import { WhoKnowsView } from './WhoKnowsView';
import { SixtySecondFeynmanView } from './SixtySecondFeynmanView';
import { DebateView } from './DebateView';
import { FriendQuestionsView } from './FriendQuestionsView';
import { SquadMissionsView } from './SquadMissionsView';

export type SocialTab =
  | 'room'
  | 'hotseat'
  | 'teacher'
  | 'whoknows'
  | 'feynman'
  | 'debate'
  | 'questions'
  | 'missions';

interface StudyTogetherHubProps {
  initialTab?: SocialTab;
}

export const StudyTogetherHub: React.FC<StudyTogetherHubProps> = ({ initialTab = 'room' }) => {
  const [activeTab, setActiveTab] = useState<SocialTab>(initialTab);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const urlParam = new URLSearchParams(window.location.search).get('room');
      if (urlParam) return urlParam;
      return localStorage.getItem('active_study_room_id');
    }
    return null;
  });

  const tabs = [
    { id: 'room', label: '🏠 Study Room', icon: Video, badge: 'Live эфир' },
    { id: 'hotseat', label: 'Ыстық орын', icon: Flame, badge: 'Кезекпен' },
    { id: 'teacher', label: 'Сен — мұғалім', icon: GraduationCap },
    { id: 'whoknows', label: 'Кім біледі?', icon: Zap, badge: 'Блиц' },
    { id: 'feynman', label: '60с Фейнман', icon: Clock },
    { id: 'debate', label: 'Пікірталас', icon: Scale },
    { id: 'questions', label: 'Сұрақ қой', icon: HelpCircle },
    { id: 'missions', label: 'Сквад миссиялары', icon: Shield }
  ];

  return (
    <div id="study-together-hub" className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Real-time Squad Header with Create, Join, and Invite controls */}
      {!activeRoomId && <SquadActionHeader />}

      {/* Sub-navigation bar (hidden when inside a focused Study Room session) */}
      {!activeRoomId && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 sm:p-2.5 shadow-lg overflow-x-auto custom-scrollbar">
          <div className="flex items-center gap-1.5 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`social-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as SocialTab)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black scale-100'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isActive
                          ? 'bg-slate-950 text-amber-300'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Render Active View */}
      <div>
        {activeTab === 'room' && (
          activeRoomId ? (
            <StudyRoomView
              roomId={activeRoomId}
              onLeave={() => {
                setActiveRoomId(null);
                localStorage.removeItem('active_study_room_id');
              }}
            />
          ) : (
            <StudyRoomLobby
              onSelectRoom={(roomId) => {
                setActiveRoomId(roomId);
                localStorage.setItem('active_study_room_id', roomId);
              }}
            />
          )
        )}
        {activeTab === 'hotseat' && <HotSeatView />}
        {activeTab === 'teacher' && <YouAreTeacherView />}
        {activeTab === 'whoknows' && <WhoKnowsView />}
        {activeTab === 'feynman' && <SixtySecondFeynmanView />}
        {activeTab === 'debate' && <DebateView />}
        {activeTab === 'questions' && <FriendQuestionsView />}
        {activeTab === 'missions' && <SquadMissionsView />}
      </div>
    </div>
  );
};
