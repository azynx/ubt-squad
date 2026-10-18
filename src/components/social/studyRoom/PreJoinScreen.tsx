import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Settings,
  AlertCircle,
  Volume2,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Loader2,
  Camera,
  CheckCircle2,
  Users
} from 'lucide-react';
import { useMediaDevices } from './useMediaDevices';
import { safePlaySound } from '../../../utils/mediaUtils';

interface PreJoinScreenProps {
  userName: string;
  userAvatar?: string;
  roomTitle: string;
  roomTopic: string;
  participantCount: number;
  initialVideoOn?: boolean;
  initialMicOn?: boolean;
  onJoin: (options: {
    videoEnabled: boolean;
    audioEnabled: boolean;
    videoDeviceId?: string;
    audioDeviceId?: string;
  }) => void;
  onCancel: () => void;
}

export const PreJoinScreen: React.FC<PreJoinScreenProps> = ({
  userName,
  userAvatar,
  roomTitle,
  roomTopic,
  participantCount,
  initialVideoOn = true,
  initialMicOn = true,
  onJoin,
  onCancel
}) => {
  const [isVideoOn, setIsVideoOn] = useState<boolean>(initialVideoOn);
  const [isMicOn, setIsMicOn] = useState<boolean>(initialMicOn);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null);
  const [deviceError, setDeviceError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const {
    cameras,
    microphones,
    selectedCameraId,
    selectedMicrophoneId,
    setSelectedCameraId,
    setSelectedMicrophoneId,
    refreshDevices
  } = useMediaDevices();

  // Acquire preview stream
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    let isCancelled = false;

    async function initPreview() {
      setIsInitializing(true);
      setDeviceError(null);

      // Stop any existing preview tracks
      if (previewStream) {
        previewStream.getTracks().forEach((t) => t.stop());
      }

      try {
        const constraints: MediaStreamConstraints = {
          audio: selectedMicrophoneId ? { deviceId: { exact: selectedMicrophoneId } } : true,
          video: isVideoOn
            ? {
                facingMode: 'user',
                width: { ideal: 640 },
                height: { ideal: 480 },
                ...(selectedCameraId ? { deviceId: { exact: selectedCameraId } } : {})
              }
            : false
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (isCancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        activeStream = stream;
        setPreviewStream(stream);

        // Mute preview mic locally to avoid echo
        const audioTrack = stream.getAudioTracks()[0];
        if (audioTrack) {
          audioTrack.enabled = isMicOn;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }

        refreshDevices();
      } catch (err: any) {
        console.warn('PreJoin media error:', err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setDeviceError('Камера мен микрофонға рұқсат берілмеді. Тек аудио арқылы қосыла аласыз.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setDeviceError('Камера немесе микрофон құрылғысы табылмады.');
        } else {
          setDeviceError('Бейне құрылғысына қосылу мүмкін болмады: ' + (err.message || ''));
        }
      } finally {
        setIsInitializing(false);
      }
    }

    initPreview();

    return () => {
      isCancelled = true;
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isVideoOn, selectedCameraId, selectedMicrophoneId]);

  // Handle local video element binding
  useEffect(() => {
    if (videoRef.current && previewStream && isVideoOn) {
      videoRef.current.srcObject = previewStream;
      videoRef.current.play().catch(() => {});
    }
  }, [previewStream, isVideoOn]);

  const handleToggleVideo = () => {
    setIsVideoOn((prev) => !prev);
  };

  const handleToggleMic = () => {
    const next = !isMicOn;
    setIsMicOn(next);
    if (previewStream) {
      const audioTrack = previewStream.getAudioTracks()[0];
      if (audioTrack) audioTrack.enabled = next;
    }
  };

  const handleConfirmJoin = () => {
    safePlaySound('playChime');
    // Stop local preview tracks so real WebRTCCallSession can acquire clean tracks
    if (previewStream) {
      previewStream.getTracks().forEach((t) => t.stop());
    }
    onJoin({
      videoEnabled: isVideoOn,
      audioEnabled: isMicOn,
      videoDeviceId: selectedCameraId || undefined,
      audioDeviceId: selectedMicrophoneId || undefined
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6 relative">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Эфирге қосылу
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{roomTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{roomTopic}</p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs text-slate-300">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>{participantCount} қатысушы</span>
          </div>
        </div>

        {/* Video Preview Card */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner">
          {isVideoOn && !deviceError ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover -scale-x-100"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg ring-4 ring-slate-800">
                {userAvatar || userName?.slice(0, 2).toUpperCase() || 'UB'}
              </div>
              <span className="text-sm font-medium text-slate-300">{userName}</span>
              <span className="text-xs text-slate-500">Камера сөндірулі</span>
            </div>
          )}

          {isInitializing && (
            <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
            </div>
          )}

          {/* Quick Floating Preview Controls */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-700/60 shadow-lg">
            <button
              type="button"
              onClick={handleToggleMic}
              aria-label={isMicOn ? 'Микрофонды өшіру' : 'Микрофонды қосу'}
              className={`p-3 rounded-xl transition-all cursor-pointer ${
                isMicOn
                  ? 'bg-slate-800 text-white hover:bg-slate-700'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30'
              }`}
            >
              {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={handleToggleVideo}
              aria-label={isVideoOn ? 'Камераны өшіру' : 'Камераны қосу'}
              className={`p-3 rounded-xl transition-all cursor-pointer ${
                isVideoOn
                  ? 'bg-slate-800 text-white hover:bg-slate-700'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30'
              }`}
            >
              {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              aria-label="Құрылғыларды баптау"
              className={`p-3 rounded-xl transition-all cursor-pointer ${
                showSettings ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Diagnostic Error Banner */}
        {deviceError && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <span>{deviceError}</span>
          </div>
        )}

        {/* Device Selection Drawer */}
        {showSettings && (
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 flex flex-col gap-3 animate-in fade-in duration-200">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Камера құрылғысы
              </label>
              <select
                value={selectedCameraId}
                onChange={(e) => setSelectedCameraId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
              >
                {cameras.map((cam) => (
                  <option key={cam.deviceId} value={cam.deviceId}>
                    {cam.label}
                  </option>
                ))}
                {cameras.length === 0 && <option value="">Камера табылмады</option>}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Микрофон құрылғысы
              </label>
              <select
                value={selectedMicrophoneId}
                onChange={(e) => setSelectedMicrophoneId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
              >
                {microphones.map((mic) => (
                  <option key={mic.deviceId} value={mic.deviceId}>
                    {mic.label}
                  </option>
                ))}
                {microphones.length === 0 && <option value="">Микрофон табылмады</option>}
              </select>
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-3 rounded-2xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 text-sm font-medium transition-colors cursor-pointer"
          >
            Бас тарту
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsVideoOn(false);
                setIsMicOn(true);
                handleConfirmJoin();
              }}
              className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors cursor-pointer"
            >
              Тек аудио
            </button>

            <button
              type="button"
              onClick={handleConfirmJoin}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-400/20 flex items-center gap-2 transition-all cursor-pointer active:scale-95"
            >
              <span>Қоңырауға қосылу</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
