import React from 'react';
import { ParticipantTile } from './ParticipantTile';
import { RemoteParticipantStream } from '../../../utils/webrtcSignaling';
import { StudyRoomPresence } from '../../../types';

interface ParticipantDisplay {
  uid: string;
  name: string;
  avatar?: string;
  stream?: MediaStream | null;
  isLocal: boolean;
  isMicOn: boolean;
  isVideoOn: boolean;
  isHandRaised: boolean;
  isHost: boolean;
  isScreenShare: boolean;
  isSpeaking: boolean;
  isSpotlight: boolean;
}

interface CallStageProps {
  localUid: string;
  localName: string;
  localAvatar?: string;
  localStream: MediaStream | null;
  isMicOn: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  isHandRaised: boolean;
  isHost: boolean;
  remoteStreams: Map<string, RemoteParticipantStream>;
  presence: Record<string, StudyRoomPresence>;
  spotlightUid?: string | null;
  isGameActive?: boolean;
}

export const CallStage: React.FC<CallStageProps> = ({
  localUid,
  localName,
  localAvatar,
  localStream,
  isMicOn,
  isVideoOn,
  isScreenSharing,
  isHandRaised,
  isHost,
  remoteStreams,
  presence,
  spotlightUid,
  isGameActive = false
}) => {
  // Build unified list of participants
  const participants: ParticipantDisplay[] = [];

  // Local user
  participants.push({
    uid: localUid,
    name: localName,
    avatar: localAvatar,
    stream: localStream,
    isLocal: true,
    isMicOn,
    isVideoOn,
    isHandRaised,
    isHost,
    isScreenShare: isScreenSharing,
    isSpeaking: false,
    isSpotlight: spotlightUid === localUid
  });

  // Remote users with streams or presence
  for (const [uid, remote] of remoteStreams.entries()) {
    const p = presence[uid];
    participants.push({
      uid,
      name: p?.name || `Қатысушы ${uid.slice(0, 4)}`,
      avatar: p?.avatar,
      stream: remote.stream,
      isLocal: false,
      isMicOn: p?.micEnabled ?? !remote.isAudioMuted,
      isVideoOn: p?.cameraEnabled ?? !remote.isVideoMuted,
      isHandRaised: p?.handRaised || false,
      isHost: p?.role === 'creator' || p?.role === 'host',
      isScreenShare: false,
      isSpeaking: remote.isSpeaking || false,
      isSpotlight: spotlightUid === uid
    });
  }

  // Also include online presence users without streams yet (up to total 4 mesh slots)
  Object.values(presence).forEach((p) => {
    if (
      p.uid !== localUid &&
      !remoteStreams.has(p.uid) &&
      p.isOnline !== false &&
      participants.length < 4
    ) {
      participants.push({
        uid: p.uid,
        name: p.name || 'Оқушы',
        avatar: p.avatar,
        stream: null,
        isLocal: false,
        isMicOn: p.micEnabled ?? false,
        isVideoOn: p.cameraEnabled ?? false,
        isHandRaised: p.handRaised || false,
        isHost: p.role === 'creator' || p.role === 'host',
        isScreenShare: false,
        isSpeaking: false,
        isSpotlight: spotlightUid === p.uid
      });
    }
  });

  // CASE 1: Game is active -> Compact top/side video strip so game is center stage!
  if (isGameActive) {
    return (
      <div className="w-full shrink-0 flex items-center justify-center gap-2 sm:gap-3 py-2 px-3 overflow-x-auto no-scrollbar">
        {participants.map((p) => (
          <div key={p.uid} className="w-24 sm:w-32 md:w-36 shrink-0">
            <ParticipantTile
              participantId={p.uid}
              name={p.name}
              avatar={p.avatar}
              stream={p.stream}
              isLocal={p.isLocal}
              isMicOn={p.isMicOn}
              isVideoOn={p.isVideoOn}
              isHandRaised={p.isHandRaised}
              isHost={p.isHost}
              isScreenShare={p.isScreenShare}
              isSpeaking={p.isSpeaking}
              isSpotlight={p.isSpotlight}
              aspectClass="aspect-video"
            />
          </div>
        ))}
      </div>
    );
  }

  // CASE 2: Spotlight (Screen share or active speaker pinned)
  const spotlightParticipant = participants.find((p) => p.isSpotlight || p.isScreenShare);
  if (spotlightParticipant && participants.length > 1) {
    const others = participants.filter((p) => p.uid !== spotlightParticipant.uid);
    return (
      <div className="w-full h-full flex flex-col md:flex-row gap-3 p-3 overflow-hidden">
        {/* Main Spotlight Surface */}
        <div className="flex-1 h-full min-h-0 flex items-center justify-center">
          <ParticipantTile
            participantId={spotlightParticipant.uid}
            name={spotlightParticipant.name}
            avatar={spotlightParticipant.avatar}
            stream={spotlightParticipant.stream}
            isLocal={spotlightParticipant.isLocal}
            isMicOn={spotlightParticipant.isMicOn}
            isVideoOn={spotlightParticipant.isVideoOn}
            isHandRaised={spotlightParticipant.isHandRaised}
            isHost={spotlightParticipant.isHost}
            isScreenShare={spotlightParticipant.isScreenShare}
            isSpeaking={spotlightParticipant.isSpeaking}
            isSpotlight={true}
            aspectClass="h-full w-full max-h-[80vh]"
          />
        </div>
        {/* Side / Bottom Filmstrip of other participants */}
        <div className="flex md:flex-col gap-2 shrink-0 overflow-x-auto md:overflow-y-auto w-full md:w-48 lg:w-56 max-h-[30vh] md:max-h-full">
          {others.map((p) => (
            <div key={p.uid} className="w-32 md:w-full shrink-0">
              <ParticipantTile
                participantId={p.uid}
                name={p.name}
                avatar={p.avatar}
                stream={p.stream}
                isLocal={p.isLocal}
                isMicOn={p.isMicOn}
                isVideoOn={p.isVideoOn}
                isHandRaised={p.isHandRaised}
                isHost={p.isHost}
                isScreenShare={p.isScreenShare}
                isSpeaking={p.isSpeaking}
                isSpotlight={false}
                aspectClass="aspect-video"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // CASE 3: Normal Grid Layout (1 to 4 tiles - matching Reference Image 1 & 2)
  const count = participants.length;

  let gridClass = 'grid-cols-1';
  if (count === 2) {
    gridClass = 'grid-cols-1 sm:grid-cols-2';
  } else if (count >= 3) {
    gridClass = 'grid-cols-1 sm:grid-cols-2';
  }

  return (
    <div className="w-full h-full p-3 sm:p-4 md:p-6 flex items-center justify-center overflow-y-auto">
      <div
        className={`grid ${gridClass} gap-3 sm:gap-4 md:gap-5 w-full max-w-5xl max-h-full items-center justify-center`}
      >
        {participants.map((p) => (
          <div key={p.uid} className="w-full flex items-center justify-center">
            <ParticipantTile
              participantId={p.uid}
              name={p.name}
              avatar={p.avatar}
              stream={p.stream}
              isLocal={p.isLocal}
              isMicOn={p.isMicOn}
              isVideoOn={p.isVideoOn}
              isHandRaised={p.isHandRaised}
              isHost={p.isHost}
              isScreenShare={p.isScreenShare}
              isSpeaking={p.isSpeaking}
              isSpotlight={p.isSpotlight}
              aspectClass={count === 1 ? 'aspect-video max-w-3xl' : 'aspect-video'}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
