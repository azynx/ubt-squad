import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react';
import { apiFetch } from '../../../lib/apiFetch';
import { useIeltsLang } from '../i18n';
import { TopBar, formatClock } from '../ui';
import { PERSONAS, type Persona } from '../voicePersonas';
import { joinTranscriptChunk, playCallMemeSfx, startLiveCall, type LiveCall, type MemeSfxKind } from '../voiceLive';
import type { TrainerProps } from './shared';
import { VoiceAvatar, VoiceWave, type AvatarEmotion, type AvatarState } from './VoiceAvatar';
import './voiceCall.css';
import { markAdult } from '../../memes/memeBus';

interface Status { tier: 'free' | 'tester' | 'paid' | 'founder'; limit: number; used: number; adult: boolean; ready: boolean }
interface Line { who: 'me' | 'bot'; text: string }

const API = '/api/ai/ielts/voice';

async function getJson(path: string, init?: RequestInit) {
  const res = await apiFetch(path, init);
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}
const post = (path: string, body: unknown) => getJson(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

/** Live voice partner: three characters, real-time talk with Gemini, minutes counted on the server. */
export function VoiceCall({ onBack, onLocked }: TrainerProps) {
  const { t, lang: uiLang } = useIeltsLang();
  // How the partner explains, and the student's level; remembered in this browser.
  const [lang, setLang] = useState<'ru' | 'kk' | 'en'>(() => { try { const v = localStorage.getItem('il-call-lang'); return v === 'ru' || v === 'kk' || v === 'en' ? v : uiLang; } catch { return uiLang; } });
  const [level, setLevel] = useState<'zero' | 'mid' | 'pro'>(() => { try { const v = localStorage.getItem('il-call-level'); return v === 'zero' || v === 'pro' ? v : 'mid'; } catch { return 'mid'; } });
  useEffect(() => { try { localStorage.setItem('il-call-lang', lang); localStorage.setItem('il-call-level', level); } catch { /* not saved */ } }, [lang, level]);
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ask18, setAsk18] = useState(false);
  const [agree, setAgree] = useState(false);
  const [call, setCall] = useState<{ persona: Persona; session: string; seconds: number; started: number } | null>(null);
  const [phase, setPhase] = useState<'idle' | 'connecting' | 'live'>('idle');
  const [lines, setLines] = useState<Line[]>([]);
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [userActivity, setUserActivity] = useState<'idle' | 'speaking' | 'thinking'>('idle');
  const [interimMe, setInterimMe] = useState('');
  const [emotion, setEmotion] = useState<AvatarEmotion>('idle');
  const [reactionLabel, setReactionLabel] = useState<string | null>(null);
  const [left, setLeft] = useState(0);
  const live = useRef<LiveCall | null>(null);
  const connectAbort = useRef<AbortController | null>(null);
  const emotionResetTimer = useRef<number | null>(null);
  const callRoot = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const newTurn = useRef({ me: true, bot: true });

  const triggerEmotion = (next: AvatarEmotion, label: string | null, holdMs = 4200) => {
    setEmotion(next);
    setReactionLabel(label);
    if (emotionResetTimer.current) window.clearTimeout(emotionResetTimer.current);
    if (next !== 'idle') {
      emotionResetTimer.current = window.setTimeout(() => {
        setEmotion('idle');
        setReactionLabel(null);
      }, holdMs);
    }
  };

  const load = () => getJson(`${API}/status`).then((r) => { if (r.ok) setStatus(r.data); else setError(t(['Не удалось загрузить статус.', 'Күйді жүктеу мүмкін болмады.'])); }).catch(() => setError(t(['Не удалось загрузить. Войди в аккаунт и попробуй снова.', 'Жүктеу мүмкін болмады. Аккаунтқа кіріп, қайта көр.'])));
  useEffect(() => {
    load();
    return () => {
      if (emotionResetTimer.current) window.clearTimeout(emotionResetTimer.current);
      connectAbort.current?.abort();
      live.current?.stop();
    };
  }, []);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' }); }, [lines, interimMe, userActivity]);
  useEffect(() => {
    if (!call || phase !== 'live') return;
    const id = window.setInterval(() => setLeft(Math.max(0, call.seconds - Math.floor((Date.now() - call.started) / 1000))), 250);
    return () => window.clearInterval(id);
  }, [call, phase]);

  const add = (who: 'me' | 'bot', text: string) => setLines((ls) => {
    const fresh = newTurn.current[who];
    newTurn.current[who] = false;
    if (!fresh && ls.length) {
      // Find the active bubble for this speaker (even if user & bot transcripts arrived interleaved)
      for (let idx = ls.length - 1; idx >= Math.max(0, ls.length - 2); idx--) {
        if (ls[idx].who === who) {
          const next = [...ls];
          next[idx] = { who, text: joinTranscriptChunk(ls[idx].text, text) };
          return next;
        }
      }
    }
    const clean = text.trimStart();
    if (!clean) return ls;
    // If Gemini delivered user's inputTranscription slightly after the bot started replying,
    // place the user's bubble right before the currently-streaming bot bubble so order stays natural.
    if (who === 'me' && !newTurn.current.bot && ls.length && ls[ls.length - 1].who === 'bot') {
      return [...ls.slice(-40, -1), { who: 'me', text: clean }, ls[ls.length - 1]];
    }
    return [...ls.slice(-40), { who, text: clean }];
  });

  const start = async (p: Persona) => {
    setError(null);
    if (p.adult && !status?.adult) { setAsk18(true); return; }
    setPhase('connecting'); setLines([]); setInterimMe(''); setUserActivity('idle'); setEmotion('idle'); setReactionLabel(null); newTurn.current = { me: true, bot: true };
    const r = await post(`${API}/token`, { persona: p.id, lang, level }).catch(() => null);
    if (!r || !r.ok) {
      setPhase('idle');
      if (r?.data?.code === 'paywall') { onLocked(); return; }
      setError(r?.data?.code === 'quota' ? t(['Минуты на сегодня закончились. Приходи завтра!', 'Бүгінгі минуттар бітті. Ертең кел!']) : t(['Не удалось начать звонок.', 'Қоңырауды бастау мүмкін болмады.']));
      return;
    }
    const meta = { persona: p, session: r.data.session as string, seconds: r.data.seconds as number, started: Date.now() };
    setCall(meta); setLeft(meta.seconds);
    connectAbort.current?.abort();
    const ac = new AbortController();
    connectAbort.current = ac;
    try {
      const initialPrompt =
        lang === 'kk'
          ? 'Сәлем! Мен дайынмын, бастайық.'
          : lang === 'ru'
            ? 'Привет! Я готов, погнали.'
            : 'Hey! I am ready, let us start.';
      let lastAutoSfxAt = 0;
      live.current = await startLiveCall(
        {
          token: r.data.token,
          model: r.data.model,
          seconds: meta.seconds,
          initialPrompt,
          allowedScripts: 'ru_kk_en',
          signal: ac.signal,
        },
        {
          onUser: (x) => { add('me', x); },
          onUserInterim: (x) => { setInterimMe(x); },
          onUserDone: () => { newTurn.current.me = true; },
          onUserActivity: (st) => {
            setUserActivity(st);
            if (p.id === 'sweet') {
              if (st === 'speaking' || st === 'thinking') {
                triggerEmotion('thinking', t(['💭 Внимательно слушает…', '💭 Мұқият тыңдап тұр…']), 3500);
              }
            }
          },
          onBot: (x) => {
            add('bot', x);
            const nowMs = Date.now();
            // Real-time multi-emotion facial reactions for Emma & fiery badges for Rex
            if (p.id === 'sweet') {
              if (/honestly|excuse me|casanova|flirt|charm|подкат|комплимент|қойшы|свидани/i.test(x)) {
                triggerEmotion('strict', t(['🤨 Серьёзно? К делу!', '🤨 Шын ба? Сабаққа орал!']), 4800);
                if (nowMs - lastAutoSfxAt > 6500) { lastAutoSfxAt = nowMs; playCallMemeSfx('sparkle'); }
              } else if (/stress|pronounce|not quite|careful|wrong|again|actually|ударени|повтори|неправильн|ошибк|внимательн|қате|дұрыс емес|қайтала/i.test(x)) {
                triggerEmotion('strict', t(['🤨 Повтори с ударением', '🤨 Екпінмен қайтала']), 4200);
              } else if (/brilliant|wonderful|excellent|lovely|spot on|well done|proud|impressive|perfect|great job|band 8|отлично|молодец|умница|браво|шикарн|жарайсың|керемет|тамаша/i.test(x)) {
                triggerEmotion('happy', t(['✨ Блестяще!', '✨ Керемет!']), 4600);
                if (nowMs - lastAutoSfxAt > 6500) { lastAutoSfxAt = nowMs; playCallMemeSfx('sparkle'); }
              }
            } else if (p.id === 'savage') {
              if (/албасты|ойбуу|бля|пиздец|сука|нахрен|серьезно|қуып|оттап|bullshit|fuck/i.test(x)) {
                triggerEmotion('strict', t(['🔥 Прожарка!', '🔥 Қатты тексеру!']), 3600);
                if (nowMs - lastAutoSfxAt > 6500) { lastAutoSfxAt = nowMs; playCallMemeSfx('boom'); }
              } else if (/красав|жарайсың|pure gold|вот так|огонь|зың|охуенно|band 8/i.test(x)) {
                triggerEmotion('happy', t(['⚡ Огонь!', '⚡ От жауап!']), 3600);
                if (nowMs - lastAutoSfxAt > 6500) { lastAutoSfxAt = nowMs; playCallMemeSfx('hype'); }
              }
            }
          },
          onSfx: (fx: MemeSfxKind) => playCallMemeSfx(fx),
          onTurn: () => { newTurn.current = { me: true, bot: true }; },
          onLevel: (v) => callRoot.current?.style.setProperty('--lvl', v.toFixed(3)),
          onMicLevel: (v) => callRoot.current?.style.setProperty('--mic', v.toFixed(3)),
          onSpeaking: (w) => setSpeaking(w === 'bot'),
          onClose: (reason) => {
            live.current = null;
            connectAbort.current = null;
            callRoot.current?.style.setProperty('--lvl', '0');
            callRoot.current?.style.setProperty('--mic', '0');
            setPhase('idle'); setCall(null); setMuted(false); setSpeaking(false); setInterimMe(''); setUserActivity('idle'); setEmotion('idle'); setReactionLabel(null);
            if (reason === 'time') setError(t(['Время звонка вышло. До встречи!', 'Қоңырау уақыты бітті. Кездескенше!']));
            if (reason === 'error') setError(t(['Связь прервалась. Попробуй позвонить ещё раз.', 'Байланыс үзілді. Қайта қоңырау шалып көр.']));
            post(`${API}/end`, { session: meta.session }).finally(load);
          },
        },
      );
      setPhase('live');
    } catch (e: any) {
      connectAbort.current = null;
      setPhase('idle'); setCall(null); setEmotion('idle'); setReactionLabel(null);
      post(`${API}/end`, { session: meta.session }).finally(load);
      if (e?.name === 'AbortError') return;
      if (e?.name === 'NotAllowedError') {
        setError(t(['Разреши доступ к микрофону в браузере.', 'Браузерде микрофонға рұқсат бер.']));
      } else if (String(e?.message || '').includes('timeout')) {
        setError(t(['Сервер голоса не ответил за 14 сек. Проверь интернет и нажми «Позвонить» ещё раз.', 'Дауыс сервері 14 секундта жауап бермеді. Интернетті тексеріп, қайта көр.']));
      } else {
        setError(t(['Не удалось подключиться к голосовому звонку. Попробуй ещё раз.', 'Дауыстық қоңырауға қосылу мүмкін болмады. Қайта көр.']));
      }
    }
  };

  const endOrCancelCall = () => {
    if (live.current) {
      live.current.stop();
      return;
    }
    // Cancel in-flight connection immediately so the red button NEVER feels frozen!
    connectAbort.current?.abort();
    connectAbort.current = null;
    if (call) {
      const sid = call.session;
      setPhase('idle');
      setCall(null);
      setEmotion('idle');
      setReactionLabel(null);
      post(`${API}/end`, { session: sid }).finally(load);
    }
  };

  const confirm18 = async () => {
    const r = await post(`${API}/adult`, { confirm: true }).catch(() => null);
    setAsk18(false); setAgree(false);
    if (r?.ok) { markAdult(); setStatus((s) => (s ? { ...s, adult: true } : s)); start(PERSONAS.find((p) => p.adult)!); }
  };

  if (call) {
    const p = call.persona;
    const avatarState: AvatarState =
      phase === 'connecting' ? 'connecting' : speaking ? 'speaking' : muted ? 'muted' : 'listening';
    const levelLabel =
      level === 'zero' ? t(['С нуля', 'Нөлден']) : level === 'pro' ? 'Pro' : t(['Средний', 'Орташа']);

    return (
      <div ref={callRoot} className={`il-call il-call--${p.id}`} style={{ ['--c1' as any]: p.colors[0], ['--c2' as any]: p.colors[1] }}>
        <div className="il-call__top">
          <span className="il-call__live-pill">
            <span className={`il-call__dot${phase === 'live' ? ' is-live' : ''}`} />
            {formatClock(left)}
          </span>
          <span className="il-call__meta-pill">{lang.toUpperCase()} · {levelLabel}</span>
        </div>

        <div className="il-call__stage">
          <VoiceAvatar persona={p.id} state={avatarState} size="lg" emotion={emotion} reactionLabel={reactionLabel} />
          <h2>{p.name}</h2>
          <p className="il-call__state" data-state={avatarState}>
            {phase === 'connecting'
              ? t(['Соединяю…', 'Қосылуда…'])
              : speaking
                ? t(['Говорит…', 'Сөйлеп тұр…'])
                : muted
                  ? t(['Микрофон выключен', 'Микрофон өшірулі'])
                  : userActivity === 'speaking'
                    ? t(['🎙 Слышу тебя…', '🎙 Сені естіп тұрмын…'])
                    : userActivity === 'thinking'
                      ? t(['⚡ Отвечает…', '⚡ Жауап беруде…'])
                      : t(['Слушает тебя…', 'Сені тыңдап тұр…'])}
          </p>
          <VoiceWave active={phase === 'live' && (speaking || !muted)} mode={speaking ? 'bot' : 'mic'} />
        </div>

        <div className="il-call__log" ref={logRef} aria-live="polite">
          {lines.length === 0 && !interimMe && userActivity !== 'speaking' ? (
            <p className="il-call__empty">
              {phase === 'connecting'
                ? t(['Настраиваю голос…', 'Дауысты баптап жатырмын…'])
                : t(['Разговор начался — слушай или говори', 'Әңгіме басталды — тыңда немесе сөйле'])}
            </p>
          ) : (
            <>
              {lines.map((l, i) => (
                <div key={i} className={`il-call__line il-call__line--${l.who}`}>
                  <span className="il-call__who">{l.who === 'bot' ? p.name : t(['🎙 Ты', '🎙 Сен'])}</span>
                  <p className="il-call__msg">{l.text}</p>
                </div>
              ))}
              {(interimMe || (!speaking && !muted && userActivity === 'speaking')) && (
                <div className="il-call__line il-call__line--me il-call__line--live">
                  <span className="il-call__who">{t(['🎙 Ты', '🎙 Сен'])}</span>
                  <p className="il-call__msg">{interimMe || t(['Говоришь…', 'Сөйлеп жатырсың…'])}</p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="il-call__bar">
          <button type="button" className={`il-call__btn${muted ? ' is-on' : ''}`} disabled={phase !== 'live'} onClick={() => { const m = !muted; setMuted(m); live.current?.setMuted(m); }}>
            <span className="il-call__ico">{muted ? <MicOff size={24} aria-hidden="true" /> : <Mic size={24} aria-hidden="true" />}</span>
            <small>{muted ? t(['Включить', 'Қосу']) : t(['Без звука', 'Дыбыссыз'])}</small>
          </button>
          {p.id === 'savage' && (
            <button
              type="button"
              className="il-call__btn"
              disabled={phase !== 'live'}
              onClick={() => playCallMemeSfx('boom')}
              title={t(['Мем-звук (Vine Boom)', 'Мем-дыбыс (Vine Boom)'])}
            >
              <span className="il-call__ico" aria-hidden="true" style={{ fontSize: 20 }}>💥</span>
              <small>{t(['Мем SFX', 'Мем SFX'])}</small>
            </button>
          )}
          <button type="button" className="il-call__btn il-call__btn--end" onClick={endOrCancelCall}>
            <span className="il-call__ico"><PhoneOff size={24} aria-hidden="true" /></span>
            <small>{t(['Завершить', 'Аяқтау'])}</small>
          </button>
        </div>
      </div>
    );
  }

  const leftToday = status ? Math.max(0, status.limit - status.used) : 0;
  return (
    <div className="il-stack--lg">
      <TopBar onBack={onBack} label={t(['AI-звонок', 'AI-қоңырау'])} />
      <div className="il-stack">
        <h2 className="il-h2">{t(['Поговори с AI вживую', 'AI-мен тікелей сөйлес'])}</h2>
        <p className="il-muted">{t(['Живой репетитор английского голосом: с нуля, для разговора и для IELTS. Выбери, на каком языке объяснять, свой уровень и собеседника — он сам начнёт разговор.', 'Ағылшын тілінің дауыстық тірі репетиторы: нөлден бастап, сөйлесуге және IELTS-ке. Түсіндіру тілін, деңгейіңді және әңгімелесушіні таңда — ол әңгімені өзі бастайды.'])}</p>
        <div className="il-call-pick">
          <span>{t(['Объяснять на', 'Түсіндіру тілі'])}</span>
          {([['ru', 'Русский'], ['kk', 'Қазақша'], ['en', 'English']] as const).map(([id, label]) => (
            <button key={id} type="button" className={lang === id ? 'is-on' : ''} aria-pressed={lang === id} onClick={() => setLang(id)}>{label}</button>
          ))}
        </div>
        <div className="il-call-pick">
          <span>{t(['Мой уровень', 'Менің деңгейім'])}</span>
          {([['zero', ['С нуля', 'Нөлден']], ['mid', ['Средний', 'Орташа']], ['pro', ['Продвинутый', 'Жоғары']]] as const).map(([id, label]) => (
            <button key={id} type="button" className={level === id ? 'is-on' : ''} aria-pressed={level === id} onClick={() => setLevel(id)}>{t(label)}</button>
          ))}
        </div>
        {status && status.tier !== 'free' && (
          <p className="il-chip il-chip--ink">{t(['Сегодня осталось', 'Бүгін қалды'])}: {formatClock(leftToday)} / {formatClock(status.limit)}{status.tier === 'tester' ? ` · ${t(['тестировщик', 'тестілеуші'])}` : ''}</p>
        )}
      </div>
      {status?.tier === 'free' && (
        <div className="il-paper il-stack" data-tone="yellow">
          <strong>{t(['AI-звонки — платная функция', 'AI-қоңырау — ақылы мүмкіндік'])}</strong>
          <p className="il-muted">{t(['Каждый звонок — это живой собеседник, который слышит тебя и отвечает голосом. Подключи доступ, чтобы звонить каждый день.', 'Әр қоңырау — сені естіп, дауыспен жауап беретін тірі әңгімелесуші. Күн сайын қоңырау шалу үшін қолжетімділікті қос.'])}</p>
          <button type="button" className="b-btn" onClick={() => onLocked('Живой AI-звонок')}>{t(['Подключить доступ', 'Қолжетімділікті қосу'])}</button>
        </div>
      )}
      <div className="il-call-cards">
        {PERSONAS.map((p) => (
          <button key={p.id} type="button" className="il-call-card" style={{ ['--c1' as any]: p.colors[0], ['--c2' as any]: p.colors[1] }}
            disabled={!status || status.tier === 'free' || leftToday < 10 || phase !== 'idle'} onClick={() => start(p)}>
            <span className="il-call-card__face"><VoiceAvatar persona={p.id} state="idle" size="sm" /></span>
            {p.adult && <span className="il-call-card__18">18+</span>}
            <strong>{t(p.title)}</strong>
            <p>{t(p.text)}</p>
            <span className="il-call-card__go"><Phone size={15} aria-hidden="true" /> {phase === 'connecting' ? t(['Соединяю…', 'Қосылуда…']) : t(['Позвонить', 'Қоңырау шалу'])}</span>
          </button>
        ))}
      </div>
      {error && <p className="il-call__err" role="alert">{error}</p>}
      <p className="il-muted il-call__note">{t(['Нужны микрофон и наушники — так собеседник не услышит сам себя. Голос обрабатывает Google Gemini.', 'Микрофон мен құлаққап керек — сонда әңгімелесуші өз дауысын естімейді. Дауысты Google Gemini өңдейді.'])}</p>

      {ask18 && (
        <div className="il-call-modal" role="dialog" aria-modal="true">
          <div className="il-paper il-stack" data-tone="pink">
            <strong>🔞 {t(['Только для взрослых', 'Тек ересектерге'])}</strong>
            <p>{t(['Рекс говорит грубо и использует ненормативную лексику (мат). Этот режим только для тех, кому исполнилось 18 лет.', 'Рекс дөрекі сөйлейді және балағат сөздерді қолданады. Бұл режим тек 18 жасқа толғандарға арналған.'])}</p>
            <label className="il-call-modal__check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> {t(['Мне есть 18 лет, и я согласен(на) на мат в разговоре', 'Маған 18 жас толды, әңгімедегі балағатқа келісемін'])}</label>
            <div className="il-call__bar">
              <button type="button" className="b-btn b-btn--ghost" onClick={() => { setAsk18(false); setAgree(false); }}>{t(['Отмена', 'Болдырмау'])}</button>
              <button type="button" className="b-btn" disabled={!agree} onClick={confirm18}>{t(['Подтвердить', 'Растау'])}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
