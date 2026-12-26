import React from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  ScreenShare,
  Hand,
  Gamepad2,
  MessageSquare,
  Users
} from 'lucide-react';

interface CallControlsProps {
  isMicOn: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  isHandRaised: boolean;
  isChatOpen: boolean;
  unreadCount?: number;
  onToggleMic: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  onToggleHandRaise: () => void;
  onToggleChat: () => void;
  onOpenGames: () => void;
  onLeaveCall: () => void;
  supportsScreenShare?: boolean;
}

export const CallControls: React.FC<CallControlsProps> = ({
  isMicOn,
  isVideoOn,
  isScreenSharing,
  isHandRaised,
  isChatOpen,
  unreadCount = 0,
  onToggleMic,
  onToggleVideo,
  onToggleScreenShare,
  onToggleHandRaise,
  onToggleChat,
  onOpenGames,
  onLeaveCall,
  supportsScreenShare = true
}) => {
  return (
    <footer
      aria-label="Қоңырауды басқару тақтасы"
      className="shrink-0 flex items-center justify-center p-3 sm:p-4 z-30 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-center gap-2 sm:gap-3 bg-slate-900/90 backdrop-blur-xl px-4 py-2.5 rounded-3xl border border-slate-800 shadow-2xl max-w-full overflow-x-auto no-scrollbar">
        {/* Microphone Toggle */}
        <button
          type="button"
          onClick={onToggleMic}
          aria-label={isMicOn ? 'Микрофонды өшіру' : 'Микрофонды қосу'}
          className={`min-w-[44px] min-h-[44px] p-3 rounded-2xl flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
            isMicOn
              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
              : 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30'
          }`}
        >
          {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        {/* Camera Toggle */}
        <button
          type="button"
          onClick={onToggleVideo}
          aria-label={isVideoOn ? 'Камераны өшіру' : 'Камераны қосу'}
          className={`min-w-[44px] min-h-[44px] p-3 rounded-2xl flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
            isVideoOn
              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
              : 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30'
          }`}
        >
          {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        {/* Screen Share (Desktop preferred) */}
        {supportsScreenShare && (
          <button
            type="button"
            onClick={onToggleScreenShare}
            aria-label={isScreenSharing ? 'Экран көрсетуді тоқтату' : 'Экранды көрсету'}
            className={`min-w-[44px] min-h-[44px] p-3 rounded-2xl hidden sm:flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              isScreenSharing
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
            }`}
          >
            <ScreenShare className="w-5 h-5" />
          </button>
        )}

        {/* Hand Raise */}
        <button
          type="button"
          onClick={onToggleHandRaise}
          aria-label={isHandRaised ? 'Қолды түсіру' : 'Қол көтеру'}
          className={`min-w-[44px] min-h-[44px] p-3 rounded-2xl flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
            isHandRaised
              ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/30 font-bold'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <Hand className="w-5 h-5" />
        </button>

        <div className="h-6 w-px bg-slate-800 mx-1" />

        {/* Educational Game Suite Launcher */}
        <button
          type="button"
          onClick={onOpenGames}
          aria-label="Ойын мен жаттығуларды ашу"
          className="min-w-[44px] min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-500/40 text-amber-300 hover:from-amber-500/30 hover:to-purple-500/30 flex items-center gap-2 font-semibold text-xs sm:text-sm transition-all cursor-pointer active:scale-95"
        >
          <Gamepad2 className="w-5 h-5 text-amber-400" />
          <span className="hidden md:inline">Ойындар</span>
        </button>

        {/* Chat Toggle */}
        <button
          type="button"
          onClick={onToggleChat}
          aria-label="Чатты ашу немесе жабу"
          className={`min-w-[44px] min-h-[44px] p-3 rounded-2xl relative flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
            isChatOpen
              ? 'bg-slate-700 text-white'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          {unreadCount > 0 && !isChatOpen && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-bold text-[10px] flex items-center justify-center shadow">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <div className="h-6 w-px bg-slate-800 mx-1" />

        {/* Leave Call (Red Pill Button from Reference Image) */}
        <button
          type="button"
          onClick={onLeaveCall}
          aria-label="Қоңыраудан шығу"
          className="min-w-[48px] min-h-[44px] px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5 shadow-lg shadow-rose-600/30 transition-all cursor-pointer active:scale-95"
        >
          <PhoneOff className="w-5 h-5" />
          <span className="hidden sm:inline text-xs sm:text-sm">Шығу</span>
        </button>
      </div>
    </footer>
  );
};
