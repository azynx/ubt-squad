import { useMediaDevices } from './studyRoom/useMediaDevices';
import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Mic, MicOff, Video, VideoOff, Hand, Pin, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { getSoundSettings, subscribeSoundSettings, setSoundSettings, unlockSound, safePlaySound } from '../../utils/soundFx';

export function SoundSettingsControl() {
  const settings = useSyncExternalStore(subscribeSoundSettings, getSoundSettings, getSoundSettings);
  return <details className="sr-sound"><summary aria-label="Дыбыс баптаулары">{settings.enabled ? <Volume2 size={18}/> : <VolumeX size={18}/>}</summary><div><label><input type="checkbox" checked={settings.enabled} onChange={e => { setSoundSettings({enabled:e.target.checked}); unlockSound(); safePlaySound('playNotification'); }}/> Дыбыстық әсерлер</label><label>Деңгейі · {settings.volume}%<input aria-label="Дыбыс деңгейі" type="range" min="0" max="100" value={settings.volume} onChange={e => setSoundSettings({volume:Number(e.target.value)})}/></label></div></details>;
}
export function RoomParticipant({ name, avatar, stream, local, camera, mic, hand, active, connecting, onPin }: { name:string; avatar?:string; stream?:MediaStream; local?:boolean; camera:boolean; mic:boolean; hand?:boolean; active?:boolean; connecting?:boolean; onPin?:()=>void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [audioBlocked, setAudioBlocked] = useState(false);
  useEffect(() => { const video=ref.current; if (!video) return; video.srcObject=stream || null; if (stream) void video.play().then(()=>setAudioBlocked(false)).catch(()=>setAudioBlocked(true)); return () => { video.srcObject=null; }; },[stream]);
  const hasVideo = camera && stream?.getVideoTracks().some(t => t.readyState === 'live' && t.enabled);
  return <article className="sr-tile" data-active={!!active} data-local={!!local}>
    {/* Keep remote audio mounted even when the camera is off. */}
    <video ref={ref} autoPlay playsInline muted={local} className={hasVideo ? 'sr-feed' : 'sr-feed sr-audio-only'}/>
    {!hasVideo && <div className="sr-avatar"><span>{avatar || name.slice(0,2)}</span><small>{connecting ? 'Байланыс орнатылуда…' : 'Камера өшірулі'}</small></div>}
    {onPin && <button className="sr-pin" onClick={onPin} aria-label={`${name}: бекіту`} aria-pressed={!!active}><Pin size={15}/></button>}
    {hand && <span className="sr-hand"><Hand size={17}/> Қол көтерілді</span>}
    {audioBlocked && !local && <button className="sr-audio-retry" onClick={() => { void ref.current?.play().then(()=>setAudioBlocked(false)).catch(()=>{}); }}>Дыбысты қосу</button>}
    <footer><strong>{name}</strong>{mic ? <Mic size={15}/> : <MicOff size={15}/>}</footer>
  </article>;
}
export interface RoomJoinOptions {
  videoEnabled: boolean;
  audioEnabled: boolean;
  videoDeviceId?: string;
  audioDeviceId?: string;
}
export function RoomPrejoin({name,avatar,mic,camera,joining,onMic,onCamera,onJoin}:{name:string;avatar?:string;mic:boolean;camera:boolean;joining:boolean;onMic:()=>void;onCamera:()=>void;onJoin:(options: RoomJoinOptions)=>void}) {
  const { cameras, microphones, selectedCameraId, selectedMicrophoneId, setSelectedCameraId, setSelectedMicrophoneId, refreshDevices } = useMediaDevices();
  const [preview,setPreview]=useState<MediaStream>(); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const live=useRef<MediaStream | undefined>(undefined); const mounted=useRef(true);
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false;live.current?.getTracks().forEach(t=>t.stop());};},[]);
  useEffect(()=>{live.current?.getAudioTracks().forEach(t=>t.enabled=mic);live.current?.getVideoTracks().forEach(t=>t.enabled=camera);},[mic,camera]);
  async function testDevices(){setBusy(true);setError('');try{const stream=await navigator.mediaDevices.getUserMedia({video:camera ? {facingMode:'user', ...(selectedCameraId ? {deviceId:{exact:selectedCameraId}} : {})} : false,audio:selectedMicrophoneId ? {deviceId:{exact:selectedMicrophoneId}} : true});if(!mounted.current){stream.getTracks().forEach(t=>t.stop());return;}live.current?.getTracks().forEach(t=>t.stop());live.current=stream;stream.getAudioTracks().forEach(t=>t.enabled=mic);stream.getVideoTracks().forEach(t=>t.enabled=camera);setPreview(stream);void refreshDevices();}catch{if(mounted.current)setError('Камера немесе микрофонға рұқсат берілмеді. Браузер баптауларын тексеріңіз.');}finally{if(mounted.current)setBusy(false);}}
  return <section className="sr-prejoin"><div><span className="sr-eyebrow">БІРГЕ ОҚУ. БІРГЕ ӨСУ.</span><h1>Сквадың дайын.<br/>Сен ше?</h1><p>Камера мен микрофонды тексеріп, ортақ оқу кеңістігіне қосыл.</p><div className="sr-prejoin-actions"><button onClick={onMic} aria-pressed={mic}>{mic?<Mic size={18}/>:<MicOff size={18}/>} Микрофон</button><button onClick={onCamera} aria-pressed={camera}>{camera?<Video size={18}/>:<VideoOff size={18}/>} Камера</button></div><div className="sr-device-selectors"><label>Камера<select aria-label="Камера құрылғысы" value={selectedCameraId} onChange={e=>{live.current?.getTracks().forEach(t=>t.stop());setPreview(undefined);setSelectedCameraId(e.target.value);}}>{cameras.map(d=><option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}</select></label><label>Микрофон<select aria-label="Микрофон құрылғысы" value={selectedMicrophoneId} onChange={e=>{live.current?.getTracks().forEach(t=>t.stop());setPreview(undefined);setSelectedMicrophoneId(e.target.value);}}>{microphones.map(d=><option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}</select></label></div><button className="sr-primary" disabled={joining || busy} onClick={()=>{live.current?.getTracks().forEach(t=>t.stop());setPreview(undefined);onJoin({videoEnabled:camera,audioEnabled:mic,videoDeviceId:selectedCameraId || undefined,audioDeviceId:selectedMicrophoneId || undefined});}}>{joining?<Loader2 className="animate-spin" size={18}/>:<Video size={18}/>} {joining?'Қосылуда…':'Қоңырауға қосылу'}</button>{error&&<p role="alert">{error}</p>}</div><div><RoomParticipant name={name} avatar={avatar} stream={preview} local camera={camera} mic={mic}/><button className="sr-device-check" disabled={busy} onClick={testDevices}>{busy?'Тексерілуде…':'Камераны алдын ала тексеру'}</button></div></section>;
}
