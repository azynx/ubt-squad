import { useMediaDevices } from './studyRoom/useMediaDevices';
import { AvatarFace } from '../common/AvatarFace';
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Mic, MicOff, Video, VideoOff, Hand, Pin, PinOff, Volume2, VolumeX, Loader2, Copy, Check, Share2, UserPlus } from 'lucide-react';
import { getSoundSettings, subscribeSoundSettings, setSoundSettings, unlockSound, safePlaySound } from '../../utils/soundFx';

/** Highlighter colours handed out to participants in join order. */
export const SR_TONES = ['yellow', 'pink', 'green', 'blue', 'orange'] as const;
export type RoomTone = typeof SR_TONES[number];

let sharedAudioContext: AudioContext | null = null;
function audioContext() {
  const Ctx = window.AudioContext || (window as any).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioContext) sharedAudioContext = new Ctx();
  if (sharedAudioContext.state === 'suspended') void sharedAudioContext.resume().catch(() => {});
  return sharedAudioContext;
}

/**
 * Mic level of a stream, 0..1, sampled about eight times a second (cheap enough
 * for low-end phones). Returns 0 while disabled or when the stream has no live audio.
 */
export function useAudioLevel(stream: MediaStream | undefined | null, enabled: boolean) {
  const [level, setLevel] = useState(0);
  const trackId = stream?.getAudioTracks().find(t => t.readyState === 'live')?.id;
  useEffect(() => {
    if (!enabled || !stream || !trackId) { setLevel(0); return; }
    const ctx = audioContext();
    if (!ctx) return;
    let source: MediaStreamAudioSourceNode;
    try { source = ctx.createMediaStreamSource(stream); } catch { return; }
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const timer = window.setInterval(() => {
      analyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i];
      setLevel(Math.min(1, sum / data.length / 70));
    }, 125);
    return () => { window.clearInterval(timer); source.disconnect(); analyser.disconnect(); setLevel(0); };
  }, [stream, trackId, enabled]);
  return level;
}

const SPEAKING_LEVEL = 0.14;

export function SoundSettingsControl() {
  const settings = useSyncExternalStore(subscribeSoundSettings, getSoundSettings, getSoundSettings);
  return <details className="sr-sound"><summary aria-label="Дыбыс баптаулары">{settings.enabled ? <Volume2 size={18}/> : <VolumeX size={18}/>}</summary><div><label><input type="checkbox" checked={settings.enabled} onChange={e => { setSoundSettings({enabled:e.target.checked}); unlockSound(); safePlaySound('playNotification'); }}/> Дыбыстық әсерлер</label><label>Деңгейі · {settings.volume}%<input aria-label="Дыбыс деңгейі" type="range" min="0" max="100" value={settings.volume} onChange={e => setSoundSettings({volume:Number(e.target.value)})}/></label></div></details>;
}

function Equalizer({ level }: { level: number }) {
  return <span className="sr-eq" aria-hidden="true">{[0.6, 1, 0.75].map((k, i) => <i key={i} style={{ transform: `scaleY(${Math.max(0.2, Math.min(1, level * k * 1.6))})` }}/>)}</span>;
}

export function RoomParticipant({ name, avatar, stream, local, camera, mic, hand, active, connecting, failed, tone = 'yellow', badge, onPin }: { name:string; avatar?:string; stream?:MediaStream; local?:boolean; failed?:boolean; camera:boolean; mic:boolean; hand?:boolean; active?:boolean; connecting?:boolean; tone?:RoomTone; badge?:string; onPin?:()=>void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [audioBlocked, setAudioBlocked] = useState(false);
  useEffect(() => { const video=ref.current; if (!video) return; video.srcObject=stream || null; if (stream) void video.play().then(()=>setAudioBlocked(false)).catch(()=>setAudioBlocked(true)); return () => { video.srcObject=null; }; },[stream]);
  // A remote track exists long before any picture arrives: show the avatar until the link is up.
  const hasVideo = camera && !connecting && !failed && stream?.getVideoTracks().some(t => t.readyState === 'live' && t.enabled);
  const level = useAudioLevel(stream, mic);
  const speaking = mic && level > SPEAKING_LEVEL;
  return <article className="sr-tile" data-active={!!active} data-local={!!local} data-tone={tone} data-speaking={speaking} aria-label={`${name}${speaking ? ', сөйлеп тұр' : ''}`}>
    {/* Keep remote audio mounted even when the camera is off. */}
    <video ref={ref} autoPlay playsInline muted={local} className={hasVideo ? 'sr-feed' : 'sr-feed sr-audio-only'}/>
    {!hasVideo && <div className="sr-avatar"><span style={{ ['--sr-ring' as any]: 1 + level * 0.5 }}><AvatarFace avatar={avatar} fallback={name.slice(0,2)} fill /></span><small>{failed ? 'Байланыс орнамады' : connecting ? 'Байланыс орнатылуда…' : 'Камера өшірулі'}</small></div>}
    {connecting && <span className="sr-connecting" title="Қосылуда"><Loader2 size={14} className="animate-spin"/> <span>Қосылуда</span></span>}
    {onPin && <button className="sr-pin" onClick={onPin} aria-label={active ? `${name}: сахнадан түсіру` : `${name}: сахнаға шығару`} aria-pressed={!!active} title={active ? 'Сахнадан түсіру' : 'Сахнаға шығару'}>{active ? <PinOff size={16}/> : <Pin size={16}/>}</button>}
    {badge && <span className="sr-gamebadge">{badge}</span>}
    {hand && <span className="sr-hand" title="Қол көтерді"><Hand size={16}/> <span>Қол көтерді</span></span>}
    {audioBlocked && !local && <button className="sr-audio-retry" onClick={() => { void ref.current?.play().then(()=>setAudioBlocked(false)).catch(()=>{}); }}><Volume2 size={16}/> Дыбысты қосу</button>}
    <footer>
      <strong className="sr-tag">{speaking ? <Equalizer level={level}/> : null}<span>{name}</span></strong>
      <span className="sr-mic" data-on={mic} aria-label={mic ? 'Микрофон қосулы' : 'Микрофон өшірулі'}>{mic ? <Mic size={15}/> : <MicOff size={15}/>}</span>
    </footer>
  </article>;
}

/** Placeholder seat shown while the caller is alone: the invite lives where the friend will appear. */
export function RoomInviteSeat({ code, copiedCode, copiedLink, onCopyCode, onCopyLink }: { code:string; copiedCode:boolean; copiedLink:boolean; onCopyCode:()=>void; onCopyLink:()=>void }) {
  return <article className="sr-tile sr-seat" aria-label="Бос орын">
    <div className="sr-seat-body">
      <span className="sr-seat-icon"><UserPlus size={22}/></span>
      <strong>Бұл орын досыңа</strong>
      <p>Кодты жібер, ол бірден қосылады.</p>
      <button className="sr-code" onClick={onCopyCode} aria-label={`Бөлме кодын көшіру: ${code}`}>{code}{copiedCode ? <Check size={15}/> : <Copy size={15}/>}</button>
      <button className="sr-seat-link" onClick={onCopyLink}>{copiedLink ? <Check size={15}/> : <Share2 size={15}/>} {copiedLink ? 'Сілтеме көшірілді' : 'Сілтемені көшіру'}</button>
    </div>
  </article>;
}

export interface FloatingReaction { id:string; emoji:string; from?:string; x:number }

export function ReactionLayer({ items }: { items: FloatingReaction[] }) {
  return <div className="sr-reactions" aria-hidden="true">{items.map(r => <span key={r.id} style={{ left: `${r.x}%` }}><b>{r.emoji}</b>{r.from && <small>{r.from}</small>}</span>)}</div>;
}

export interface RoomJoinOptions {
  videoEnabled: boolean;
  audioEnabled: boolean;
  videoDeviceId?: string;
  audioDeviceId?: string;
}
export function RoomPrejoin({name,avatar,mic,camera,joining,roomName,others,onMic,onCamera,onJoin}:{name:string;avatar?:string;mic:boolean;camera:boolean;joining:boolean;roomName?:string;others:{uid:string;name:string;avatar?:string}[];onMic:()=>void;onCamera:()=>void;onJoin:(options: RoomJoinOptions)=>void}) {
  const { cameras, microphones, selectedCameraId, selectedMicrophoneId, setSelectedCameraId, setSelectedMicrophoneId, refreshDevices } = useMediaDevices();
  const [preview,setPreview]=useState<MediaStream>(); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const live=useRef<MediaStream | undefined>(undefined); const mounted=useRef(true);
  const level = useAudioLevel(preview, mic);
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;live.current?.getTracks().forEach(t=>t.stop());};},[]);
  useEffect(()=>{live.current?.getAudioTracks().forEach(t=>t.enabled=mic);live.current?.getVideoTracks().forEach(t=>t.enabled=camera);},[mic,camera]);
  async function testDevices(){setBusy(true);setError('');try{const stream=await navigator.mediaDevices.getUserMedia({video:camera ? {facingMode:'user', ...(selectedCameraId ? {deviceId:{exact:selectedCameraId}} : {})} : false,audio:selectedMicrophoneId ? {deviceId:{exact:selectedMicrophoneId}} : true});if(!mounted.current){stream.getTracks().forEach(t=>t.stop());return;}live.current?.getTracks().forEach(t=>t.stop());live.current=stream;stream.getAudioTracks().forEach(t=>t.enabled=mic);stream.getVideoTracks().forEach(t=>t.enabled=camera);setPreview(stream);void refreshDevices();}catch{if(mounted.current)setError('Камера немесе микрофонға рұқсат берілмеді. Браузер баптауларын тексеріңіз.');}finally{if(mounted.current)setBusy(false);}}
  const stopPreview = () => { live.current?.getTracks().forEach(t=>t.stop()); live.current = undefined; setPreview(undefined); };
  return <section className="sr-prejoin" aria-labelledby="sr-prejoin-title">
    <div className="sr-prejoin-preview">
      <RoomParticipant name={name} avatar={avatar} stream={preview} local camera={camera} mic={mic}/>
      <div className="sr-meter" data-on={!!preview && mic}>
        <Mic size={15}/>
        <span><i style={{ transform: `scaleX(${preview && mic ? Math.max(0.03, level) : 0})` }}/></span>
        <small>{!preview ? 'Тексеру басталмады' : mic ? (level > SPEAKING_LEVEL ? 'Естіліп тұр' : 'Бірдеңе айтып көр') : 'Микрофон өшірулі'}</small>
      </div>
      <button className="sr-device-check" disabled={busy} onClick={testDevices}>{busy ? <Loader2 className="animate-spin" size={16}/> : <Video size={16}/>} {busy ? 'Тексерілуде…' : preview ? 'Қайта тексеру' : 'Камера мен микрофонды тексеру'}</button>
    </div>
    <div className="sr-prejoin-copy">
      <span className="sr-eyebrow">SQUAD LIVE · КІРЕР АЛДЫНДА</span>
      <h1 id="sr-prejoin-title">Сквадың дайын.<br/><mark>Сен ше?</mark></h1>
      <p>{roomName ? <>«{roomName}» бөлмесі. </> : null}Камера мен микрофонды қосып-өшіріп, дайын болған кезде кір.</p>
      <div className="sr-roster">
        {others.length ? <><span className="sr-roster-faces">{others.slice(0, 4).map(o => <i key={o.uid} title={o.name}><AvatarFace avatar={o.avatar} fallback={o.name.slice(0, 1)} fill /></i>)}</span><small>{others.length === 1 ? `${others[0].name} күтіп отыр` : `Бөлмеде ${others.length} адам бар`}</small></> : <small>Бөлмеде әзірге ешкім жоқ. Бірінші бол.</small>}
      </div>
      <div className="sr-prejoin-actions">
        <button onClick={onMic} aria-pressed={mic} data-off={!mic}>{mic?<Mic size={20}/>:<MicOff size={20}/>}<span><strong>Микрофон</strong><small>{mic ? 'Қосулы' : 'Өшірулі'}</small></span></button>
        <button onClick={onCamera} aria-pressed={camera} data-off={!camera}>{camera?<Video size={20}/>:<VideoOff size={20}/>}<span><strong>Камера</strong><small>{camera ? 'Қосулы' : 'Өшірулі'}</small></span></button>
      </div>
      <div className="sr-device-selectors">
        <label>Камера<select aria-label="Камера құрылғысы" value={selectedCameraId} onChange={e=>{stopPreview();setSelectedCameraId(e.target.value);}}>{cameras.length ? cameras.map(d=><option key={d.deviceId} value={d.deviceId}>{d.label}</option>) : <option value="">Әдепкі камера</option>}</select></label>
        <label>Микрофон<select aria-label="Микрофон құрылғысы" value={selectedMicrophoneId} onChange={e=>{stopPreview();setSelectedMicrophoneId(e.target.value);}}>{microphones.length ? microphones.map(d=><option key={d.deviceId} value={d.deviceId}>{d.label}</option>) : <option value="">Әдепкі микрофон</option>}</select></label>
      </div>
      <button className="sr-primary" disabled={joining || busy} onClick={()=>{stopPreview();onJoin({videoEnabled:camera,audioEnabled:mic,videoDeviceId:selectedCameraId || undefined,audioDeviceId:selectedMicrophoneId || undefined});}}>{joining?<Loader2 className="animate-spin" size={18}/>:<Video size={18}/>} {joining?'Қосылуда…':'Қоңырауға кіру'}</button>
      {error&&<p className="sr-error" role="alert">{error}</p>}
    </div>
  </section>;
}
