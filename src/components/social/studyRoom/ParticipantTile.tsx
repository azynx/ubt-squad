import React, { useRef, useEffect } from 'react';
import { Mic, MicOff, Hand, Crown, Radio, Loader2, ScreenShare } from 'lucide-react';
import { PeerConnectionStatus } from '../../../types';

interface ParticipantTileProps {
  participantId: string;
  name: string;
  avatar?: string;
  stream?: MediaStream | null;
  isLocal?: boolean;
  isMicOn?: boolean;
  isVideoOn?: boolean;
  isHandRaised?: boolean;
  isHost?: boolean;
  isScreenShare?: boolean;
  isSpeaking?: boolean;
  isSpotlight?: boolean;
  connectionStatus?: PeerConnectionStatus;
  aspectClass?: string;
}

export const ParticipantTile: React.FC<ParticipantTileProps> = ({
  participantId,
  name,
  avatar,
  stream,
  isLocal = false,
  isMicOn = true,
  isVideoOn = true,
  isHandRaised = false,
  isHost = false,
  isScreenShare = false,
  isSpeaking = false,
  isSpotlight = false,
  connectionStatus = 'connected',
  aspectClass = 'aspect-video'
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream]);

  const initials = avatar || name?.slice(0, 2).toUpperCase() || 'UB';
  const isVideoRendering = Boolean(stream && isVideoOn && stream.getVideoTracks().some((t) => t.enabled));

  return (
    <div
      className={`relative w-full ${aspectClass} rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900/90 border transition-all duration-300 flex items-center justify-center select-none shadow-lg ${
        isSpotlight
          ? 'ring-4 ring-amber-400/80 border-amber-400 shadow-amber-400/20'
          : isSpeaking
          ? 'ring-2 ring-emerald-400/70 border-emerald-400/60'
          : 'border-slate-800/80'
      }`}
    >
      {/* Real Video Stream */}
      {isVideoRendering && stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className={`w-full h-full object-cover ${isLocal && !isScreenShare ? '-scale-x-100' : ''}`}
        />
      ) : (
        /* Camera-Off Fallback (Image 1 & 2 inspired) */
        <div className="flex flex-col items-center justify-center gap-3 p-4">
          <div className="relative">
            {/* Audio Pulse Ring if Speaking */}
            {isSpeaking && (
              <div className="absolute -inset-2.5 rounded-full border-2 border-emerald-400/60 animate-ping" />
            )}
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-xl sm:text-2xl font-bold text-white shadow-xl transition-all duration-200 ${
                isSpeaking
                  ? 'bg-gradient-to-tr from-emerald-500 to-teal-600 ring-4 ring-emerald-400/40'
                  : 'bg-gradient-to-tr from-slate-700 to-slate-800 ring-4 ring-slate-800'
              }`}
            >
              {initials}
            </div>
          </div>
          <span className="text-xs sm:text-sm font-semibold text-slate-300 tracking-tight text-center max-w-[140px] truncate">
            {name} {isLocal && '(Сіз)'}
          </span>
        </div>
      )}

      {/* Top Left Status: Mic State */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
        {!isMicOn && (
          <div className="p-1.5 rounded-full bg-rose-500/90 text-white shadow backdrop-blur-md">
            <MicOff className="w-3.5 h-3.5" />
          </div>
        )}
        {isScreenShare && (
          <div className="px-2 py-1 rounded-full bg-indigo-500/90 text-white text-[10px] font-bold flex items-center gap-1 shadow backdrop-blur-md">
            <ScreenShare className="w-3 h-3" />
            <span>Экран</span>
          </div>
        )}
      </div>

      {/* Top Right Status: Hand Raised / Host */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
        {isHandRaised && (
          <div className="px-2 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-lg animate-bounce">
            <Hand className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Қол көтерді</span>
          </div>
        )}
        {isHost && (
          <div className="p-1.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow backdrop-blur-md" title="Хост">
            <Crown className="w-3.5 h-3.5" />
          </div>
        )}
      </div>

      {/* Reconnecting / Degraded state spinner */}
      {(connectionStatus === 'connecting' || connectionStatus === 'disconnected') && !isLocal && (
        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex flex-col items-center justify-center gap-2 z-20">
          <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
          <span className="text-[11px] text-amber-300 font-medium">Қайта байланысуда...</span>
        </div>
      )}

      {/* Bottom Overlay: Name Bar */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-1.5 bg-slate-950/70 backdrop-blur-md px-2.5 py-1 rounded-xl border border-slate-800/80 max-w-[80%]">
          {isSpeaking && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />}
          <span className="text-xs font-medium text-slate-200 truncate">
            {name} {isLocal && '(Сіз)'}
          </span>
        </div>
      </div>
    </div>
  );
};
