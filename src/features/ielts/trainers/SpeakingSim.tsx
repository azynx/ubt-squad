import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Bot, CheckCircle2, Loader2, Mic, Square, UserRound, Volume2 } from 'lucide-react';
import { AI_FAILURE_TEXT, checkSpeaking, type AiFailure, type SpeakingFeedback } from '../ai';
import { formatBand } from '../band';
import { SPEAKING_TOPICS } from '../data/speaking';
import { useIeltsLang } from '../i18n';
import { speakExaminer, type SpeakHandle } from '../speech';
import type { Bi, SpeakingTopic } from '../types';
import { formatClock, FreeChip, LockChip, TopBar } from '../ui';
import { countWords } from '../writingAnalysis';
import type { TrainerProps } from './shared';
import { PaidItem } from '../PaidItem';

/** Seconds: [good from, good to, hard stop] for one answer in each part. */
const TIMING: Record<1 | 2 | 3, [number, number, number]> = { 1: [12, 35, 50], 2: [80, 120, 125], 3: [30, 70, 90] };
const PREP_SECONDS = 60;

const MARKERS = [
  'because', 'for example', 'for instance', 'however', 'although', 'having said that', 'on the other hand', 'to be honest',
  'actually', 'as a result', 'i think', "i'd say", 'i suppose', 'it depends', 'looking back', 'in my opinion', 'so', 'but', 'mainly',
];

type Phase = 'ready' | 'prep' | 'recording' | 'review';
type AiState = { state: 'idle' | 'loading' } | { state: 'done'; feedback: SpeakingFeedback; freeLeft: number | null } | { state: 'failed'; reason: AiFailure };

function speakingChecks(transcript: string, seconds: number, part: 1 | 2 | 3, phrases: string[]) {
  const [from, to] = TIMING[part];
  const words = countWords(transcript);
  const lower = transcript.toLowerCase();
  const pace = seconds >= 8 && words > 0 ? Math.round(words / (seconds / 60)) : 0;
  const markers = MARKERS.filter((marker) => lower.includes(marker));
  const used = phrases.filter((phrase) => lower.includes(phrase.replace(/…/g, '').trim().toLowerCase()));
  const checks: Array<{ ok: boolean; label: Bi; detail: Bi }> = [];
  // A typed answer has no duration to judge.
  if (seconds > 0) {
    checks.push({
      ok: seconds >= from,
      label: [`Длина ответа: ${formatClock(seconds)}`, `Жауап ұзақтығы: ${formatClock(seconds)}`],
      detail: seconds < from
        ? [`Коротко. Для этой части нужен ответ от ${from} секунд: добавь причину и пример.`, `Қысқа. Бұл бөлімге кемінде ${from} секундтық жауап керек: себеп пен мысал қос.`]
        : seconds > to
          ? ['Длинно: на экзамене экзаменатор остановил бы тебя раньше.', 'Ұзын: емтиханда емтихан алушы сені ертерек тоқтатар еді.']
          : ['Хорошая длина для этой части.', 'Бұл бөлім үшін жақсы ұзақтық.'],
    });
  }
  if (words > 0 && pace > 0) {
    checks.push({
      ok: pace >= 95 && pace <= 175,
      label: [`Темп, слов в минуту: ${pace}`, `Қарқын, минутына сөз: ${pace}`],
      detail: pace < 95
        ? ['Медленно или с долгими паузами. Естественный темп — 110–160 слов в минуту.', 'Баяу немесе ұзақ үзілістермен. Табиғи қарқын — минутына 110–160 сөз.']
        : pace > 175
          ? ['Очень быстро: следи, чтобы речь оставалась чёткой.', 'Өте жылдам: сөзіңнің анық болуын қадағала.']
          : ['Естественный темп.', 'Табиғи қарқын.'],
    });
  }
  if (words > 0) {
    checks.push({
      ok: markers.length >= (part === 1 ? 1 : 3),
      label: [`Связки в речи: ${markers.length}`, `Сөйлеудегі дәнекерлер: ${markers.length}`],
      detail: markers.length
        ? [`Услышано: ${markers.slice(0, 6).join(', ')}.`, `Естілгені: ${markers.slice(0, 6).join(', ')}.`]
        : ['Добавь because, for example, however — ответ станет связным.', 'because, for example, however сөздерін қос — жауап байланысты болады.'],
    });
    checks.push({
      ok: used.length > 0,
      label: [`Фразы из урока: ${used.length} из ${phrases.length}`, `Сабақтағы тіркестер: ${used.length} / ${phrases.length}`],
      detail: used.length
        ? ['Заготовки звучат в ответе — так и нужно.', 'Дайын тіркестер жауапта естіледі — дәл солай болуы керек.']
        : ['Попробуй вставить хотя бы одну фразу из списка ниже.', 'Төмендегі тізімнен кем дегенде бір тіркес қосып көр.'],
    });
  }
  return { words, checks };
}

function SpeakingSession({ topic, access, update, onExit, onLocked }: { topic: SpeakingTopic; onExit: () => void } & Pick<TrainerProps, 'access' | 'update' | 'onLocked'>) {
  const { t, lang } = useIeltsLang();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [clock, setClock] = useState(0);
  const [notes, setNotes] = useState('');
  const [transcript, setTranscript] = useState('');
  const [live, setLive] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState(false);
  const [recognised, setRecognised] = useState(true);
  const [ai, setAi] = useState<AiState>({ state: 'idle' });
  const [finished, setFinished] = useState(false);

  const voice = useRef<SpeakHandle | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const recognition = useRef<any>(null);
  const heard = useRef({ committed: '', session: '' });
  const recording = useRef(false);
  const startedAt = useRef(0);
  const answerId = useRef(`${topic.id}-${Date.now()}`);
  const urlRef = useRef<string | null>(null);

  const question = topic.questions[index];
  const [, , hardStop] = TIMING[topic.part];

  const say = useCallback(() => {
    voice.current?.cancel();
    voice.current = speakExaminer(question);
  }, [question]);

  useEffect(() => {
    say();
    return () => voice.current?.cancel();
  }, [say]);

  const releaseMic = () => {
    recording.current = false;
    try { recognition.current?.stop(); } catch { /* already stopped */ }
    recognition.current = null;
    if (recorder.current && recorder.current.state !== 'inactive') {
      try { recorder.current.stop(); } catch { /* already stopped */ }
    }
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  };

  useEffect(
    () => () => {
      releaseMic();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  const log = (words: number, band?: number) =>
    update((current) => ({
      ...current,
      xp: current.xp + (band ? 8 : 4),
      speaking: [
        ...current.speaking.filter((item) => item.id !== answerId.current),
        { id: answerId.current, taskId: topic.id, at: new Date().toISOString(), words, band },
      ].slice(-30),
    }));

  const stop = useCallback(() => {
    if (!recording.current) return;
    const seconds = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    const text = `${heard.current.committed} ${heard.current.session}`.replace(/\s+/g, ' ').trim();
    releaseMic();
    setClock(seconds);
    setTranscript(text);
    setRecognised(text.length > 0);
    setPhase('review');
    log(countWords(text));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const record = async () => {
    voice.current?.cancel();
    setMicError(false);
    heard.current = { committed: '', session: '' };
    setLive('');
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setAudioUrl(null);

    let media: MediaStream | null = null;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      // Back to the start of the question, where the way out is offered.
      setMicError(true);
      setPhase('ready');
      return;
    }
    stream.current = media;
    if (typeof MediaRecorder !== 'undefined') {
      try {
        const chunks: Blob[] = [];
        const rec = new MediaRecorder(media);
        rec.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data);
        rec.onstop = () => {
          if (!chunks.length) return;
          const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
          urlRef.current = url;
          setAudioUrl(url);
        };
        rec.start();
        recorder.current = rec;
      } catch {
        recorder.current = null;
      }
    }

    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (Recognition) {
      try {
        const engine = new Recognition();
        engine.lang = 'en-US';
        engine.continuous = true;
        engine.interimResults = true;
        engine.onresult = (event: any) => {
          let text = '';
          for (let i = 0; i < event.results.length; i++) text += `${event.results[i][0].transcript} `;
          heard.current.session = text.trim();
          setLive(`${heard.current.committed} ${heard.current.session}`.trim());
        };
        engine.onerror = () => {};
        engine.onend = () => {
          // Engines stop after a pause: keep what was heard and listen on.
          heard.current.committed = `${heard.current.committed} ${heard.current.session}`.trim();
          heard.current.session = '';
          if (recording.current) {
            try { engine.start(); } catch { /* cannot restart */ }
          }
        };
        engine.start();
        recognition.current = engine;
      } catch {
        recognition.current = null;
      }
    }

    recording.current = true;
    startedAt.current = Date.now();
    setClock(0);
    setPhase('recording');
  };

  // Clock for the preparation minute and for the answer itself.
  useEffect(() => {
    if (phase !== 'prep' && phase !== 'recording') return;
    const began = Date.now();
    const id = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - began) / 1000);
      setClock(seconds);
      if (phase === 'recording' && seconds >= hardStop) stop();
      if (phase === 'prep' && seconds >= PREP_SECONDS) window.clearInterval(id);
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, hardStop, stop]);

  const review = useMemo(() => speakingChecks(transcript, clock, topic.part, topic.phrases), [transcript, clock, topic]);

  const examine = async () => {
    setAi({ state: 'loading' });
    const result = await checkSpeaking({ part: topic.part, question, transcript, seconds: clock, language: lang });
    if (result.ok === true) {
      setAi({ state: 'done', feedback: result.feedback, freeLeft: result.freeLeft });
      log(review.words, result.feedback.overall);
    } else setAi({ state: 'failed', reason: result.reason });
  };

  const next = () => {
    if (index >= topic.questions.length - 1) return setFinished(true);
    answerId.current = `${topic.id}-${Date.now()}`;
    setIndex(index + 1);
    setPhase('ready');
    setTranscript('');
    setLive('');
    setAi({ state: 'idle' });
    setClock(0);
  };

  const again = () => {
    setPhase('ready');
    setAi({ state: 'idle' });
    setClock(0);
  };

  if (finished) {
    return (
      <div className="il-view">
        <TopBar onBack={onExit} label={t(['Все темы', 'Барлық тақырып'])} />
        <section className="il-paper il-stack--lg il-player" data-tone="green">
          <h1 className="il-card-title">{t(['Тема пройдена', 'Тақырып өтілді'])}</h1>
          <p className="il-rich">
            {t([
              'Послушай свои записи ещё раз через день: так ты заметишь паузы и повторы, которые не слышны во время ответа. Затем ответь на те же вопросы снова и сравни.',
              'Жазбаларыңды бір күннен кейін қайта тыңда: сонда жауап беріп тұрғанда байқалмайтын үзілістер мен қайталауларды аңғарасың. Содан кейін сол сұрақтарға қайта жауап беріп, салыстыр.',
            ])}
          </p>
          <div className="il-btn-row">
            <button type="button" className="b-btn" onClick={onExit}>{t(['К списку тем', 'Тақырыптар тізіміне'])}</button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="il-view">
      <TopBar onBack={() => { releaseMic(); onExit(); }} label={t(['Все темы', 'Барлық тақырып'])}>
        <span className="il-chip il-chip--paper">Part {topic.part}</span>
      </TopBar>

      <div className="il-player">
        <div className="il-stack">
          <p className="b-kicker">
            {t(topic.title)} · {t(['вопрос', 'сұрақ'])} {index + 1} / {topic.questions.length}
          </p>
          <div className="il-steps" aria-hidden="true">
            {topic.questions.map((item, position) => (
              <i key={item} data-on={position < index ? 'done' : position === index ? 'now' : undefined} />
            ))}
          </div>
        </div>

        <section className="il-paper il-stack--lg" data-tone="pink" key={question}>
          <div className="il-examiner">
            <div className="il-avatar"><UserRound aria-hidden="true" /></div>
            <div className="il-stack">
              <p className="b-kicker">{t(['Экзаменатор', 'Емтихан алушы'])}</p>
              <p className="il-card-title" lang="en" style={{ fontSize: 'clamp(19px, 2.6vw, 25px)' }}>{question}</p>
              <div>
                <button type="button" className="il-link" onClick={say}>
                  <Volume2 size={15} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                  {t(['Прослушать вопрос', 'Сұрақты тыңдау'])}
                </button>
              </div>
            </div>
          </div>
          {topic.cue && (
            <div className="il-example il-cue" lang="en">
              <strong>You should say:</strong>
              <ul>{topic.cue.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          )}
        </section>

        {phase === 'ready' && (
          <section className="il-sheet il-step il-stack--lg">
            {topic.part === 2 ? (
              <p className="il-rich">
                {t([
                  'У тебя есть минута на подготовку: запиши ключевые слова к каждому пункту. Потом говори до двух минут.',
                  'Дайындалуға бір минутың бар: әр тармаққа түйінді сөздер жаз. Содан кейін екі минутқа дейін сөйле.',
                ])}
              </p>
            ) : (
              <p className="il-rich">
                {topic.part === 1
                  ? t(['Ответь в два-три предложения: ответ, причина, пример.', 'Екі-үш сөйлеммен жауап бер: жауап, себеп, мысал.'])
                  : t(['Ответь развёрнуто: мнение, причина, пример, оговорка.', 'Кеңейтіп жауап бер: пікір, себеп, мысал, ескертпе.'])}
              </p>
            )}
            <div className="il-btn-row">
              {topic.part === 2 && (
                <button type="button" className="b-btn b-btn--paper" onClick={() => { voice.current?.cancel(); setClock(0); setPhase('prep'); }}>
                  {t(['Минута на подготовку', 'Дайындық минуты'])}
                </button>
              )}
              <button type="button" className="il-rec" onClick={record}>
                <Mic aria-hidden="true" /> {t(['Записать ответ', 'Жауапты жазу'])}
              </button>
            </div>
            {micError && (
              <div className="il-note il-note--warn">
                {t([
                  'Нет доступа к микрофону. Разреши его в настройках браузера или ответь вслух и запиши свой ответ текстом.',
                  'Микрофонға рұқсат жоқ. Браузер баптауларында рұқсат бер немесе дауыстап жауап беріп, жауабыңды мәтінмен жаз.',
                ])}{' '}
                <button type="button" className="il-link" onClick={() => { setTranscript(''); setRecognised(false); setClock(0); setPhase('review'); }}>
                  {t(['Написать ответ текстом', 'Жауапты мәтінмен жазу'])}
                </button>
              </div>
            )}
          </section>
        )}

        {phase === 'prep' && (
          <section className="il-sheet il-step il-stack--lg">
            <div className="il-between">
              <h2 className="il-h3">{t(['Подготовка', 'Дайындық'])}</h2>
              <span className="il-timer" data-over={clock >= PREP_SECONDS}>{formatClock(Math.max(0, PREP_SECONDS - clock))}</span>
            </div>
            <textarea
              className="il-input"
              rows={5}
              value={notes}
              placeholder={t(['Ключевые слова: кто, когда, что произошло, почему важно', 'Түйінді сөздер: кім, қашан, не болды, неге маңызды'])}
              aria-label={t(['Заметки', 'Жазбалар'])}
              onChange={(event) => setNotes(event.target.value)}
            />
            <div className="il-btn-row">
              <button type="button" className="il-rec" onClick={record}>
                <Mic aria-hidden="true" /> {t(['Начать говорить', 'Сөйлеуді бастау'])}
              </button>
            </div>
          </section>
        )}

        {phase === 'recording' && (
          <section className="il-sheet il-step il-stack--lg">
            <div className="il-between">
              <button type="button" className="il-rec" data-on="true" onClick={stop}>
                <Square aria-hidden="true" /> {t(['Закончить ответ', 'Жауапты аяқтау'])}
              </button>
              <span className="il-timer">{formatClock(clock)} / {formatClock(hardStop)}</span>
            </div>
            {notes && topic.part === 2 && <div className="il-note" style={{ whiteSpace: 'pre-wrap' }}>{notes}</div>}
            <p className="il-muted" lang="en" aria-live="polite">
              {live || t(['Говори — запись идёт.', 'Сөйле — жазба жүріп жатыр.'])}
            </p>
          </section>
        )}

        {phase === 'review' && (
          <>
            <section className="il-sheet il-step il-stack--lg">
              <h2 className="il-h3">{t(['Твой ответ', 'Сенің жауабың'])}</h2>
              {audioUrl && <audio className="il-playback" controls src={audioUrl} />}
              <div className="il-stack">
                <label className="il-label" htmlFor="il-transcript">
                  {recognised
                    ? t(['Расшифровка (можно поправить)', 'Мәтінге түсірілгені (түзетуге болады)'])
                    : t(['Браузер не распознал речь. Запиши, что ты сказал, — и получишь разбор', 'Браузер сөзіңді танымады. Не айтқаныңды жаз — сонда талдау аласың'])}
                </label>
                <textarea
                  id="il-transcript"
                  className="il-input"
                  lang="en"
                  rows={5}
                  spellCheck={false}
                  value={transcript}
                  onChange={(event) => setTranscript(event.target.value)}
                />
              </div>
              <ul className="il-checks">
                {review.checks.map((check, position) => (
                  <li key={position} data-ok={check.ok}>
                    {check.ok ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
                    <span>
                      {t(check.label)}
                      <small>{t(check.detail)}</small>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="il-btn-row">
                <button type="button" className="b-btn" onClick={examine} disabled={review.words < 12 || ai.state === 'loading'}>
                  {ai.state === 'loading' ? <Loader2 size={18} className="il-spin" aria-hidden="true" /> : <Bot size={18} aria-hidden="true" />}
                  {ai.state === 'loading' ? t(['Экзаменатор слушает…', 'Емтихан алушы тыңдап жатыр…']) : t(['AI-экзаменатор', 'AI-емтихан алушы'])}
                </button>
                <button type="button" className="b-btn b-btn--ghost" onClick={again}>{t(['Ответить ещё раз', 'Қайта жауап беру'])}</button>
                <button type="button" className="b-btn b-btn--paper" onClick={next}>
                  {index >= topic.questions.length - 1 ? t(['Завершить тему', 'Тақырыпты аяқтау']) : t(['Следующий вопрос', 'Келесі сұрақ'])}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
              {review.words < 12 && (
                <p className="il-muted">{t(['AI-экзаменатор оценивает ответы от 12 слов.', 'AI-емтихан алушы 12 сөзден бастап бағалайды.'])}</p>
              )}
            </section>

            {ai.state === 'failed' && (
              <div className="il-note il-note--warn" role="status">
                {t(AI_FAILURE_TEXT[ai.reason])}{' '}
                {ai.reason === 'paywall' && (
                  <button type="button" className="il-link" onClick={() => onLocked('AI-экзаменатор Speaking')}>{t(['Открыть полный курс', 'Толық курсты ашу'])}</button>
                )}
              </div>
            )}

            {ai.state === 'done' && (
              <section className="il-paper il-step il-stack--lg" data-tone="green">
                <div className="il-row" style={{ gap: 22 }}>
                  <div className="il-score" data-tone="green">
                    <span>
                      {formatBand(ai.feedback.overall)}
                      <small>band</small>
                    </span>
                  </div>
                  <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
                    <h2 className="il-card-title">{t(['Ориентировочная оценка AI-экзаменатора', 'AI-емтихан алушының шамамен бағасы'])}</h2>
                    <p className="il-muted">
                      {t([
                        'Ориентировочный тренировочный балл (не официальный IELTS Band Score). Оцениваются беглость, лексика и грамматика по тексту; произношение дополнительно проверяй в Live Voice Call и по аудиозаписи.',
                        'Шамамен жаттығу балы (ресми IELTS Band Score емес). Еркін сөйлеу, лексика және грамматика мәтін бойынша бағаланады; айтылымды Live Voice Call және аудиожазба арқылы тексер.',
                      ])}
                    </p>
                    {ai.freeLeft !== null && !access && (
                      <p className="il-muted">{t([`Бесплатных проверок осталось: ${ai.freeLeft}`, `Қалған тегін тексеру: ${ai.freeLeft}`])}</p>
                    )}
                  </div>
                </div>
                <div className="il-crit">
                  {([
                    ['Fluency and Coherence', ai.feedback.criteria.fluency],
                    ['Lexical Resource', ai.feedback.criteria.lexical],
                    ['Grammatical Range and Accuracy', ai.feedback.criteria.grammar],
                  ] as const).map(([name, item]) => (
                    <div className="il-crit-row" key={name}>
                      <div className="il-crit-band">{formatBand(item.band)}</div>
                      <div>
                        <strong lang="en">{name}</strong>
                        <span>{item.comment}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {ai.feedback.fixes.map((fix, position) => (
                  <div className="il-fix" key={position}>
                    <del lang="en">{fix.quote}</del>
                    <ins lang="en">{fix.better}</ins>
                    <span>{fix.issue}</span>
                  </div>
                ))}
                {ai.feedback.betterAnswer && (
                  <div className="il-example" lang="en">
                    <strong>{t(['Твой ответ на балл выше: ', 'Жауабыңның бір балл жоғары нұсқасы: '])}</strong>
                    {ai.feedback.betterAnswer}
                  </div>
                )}
                {ai.feedback.nextStep && <p className="il-note">{ai.feedback.nextStep}</p>}
              </section>
            )}

            <details className="il-details">
              <summary>{t(['Пример сильного ответа и фразы', 'Мықты жауап үлгісі және тіркестер'])}</summary>
              <div className="il-stack">
                <p className="il-model" lang="en" style={{ color: 'var(--b-text)' }}>{topic.sample}</p>
                <div className="il-chips" lang="en">
                  {topic.phrases.map((phrase) => <span className="il-chip" key={phrase} style={{ whiteSpace: 'normal' }}>{phrase}</span>)}
                </div>
              </div>
            </details>
          </>
        )}
      </div>
    </div>
  );
}

interface MaterialStory {
  id: string;
  category: 'person' | 'place' | 'event' | 'object';
  title: string;
  notes: string;
  reuseCount: number;
  linkedTopics: string[];
}

const SPEAKING_MATERIAL_KEY = 'ubt_ielts_speaking_materials_v1';

const DEFAULT_MATERIALS: MaterialStory[] = [
  {
    id: 'mat-mentor',
    category: 'person',
    title: 'My grandfather / school physics teacher',
    notes: 'Patient, taught me how to break complex problems into small steps; works for: person who influenced you, good teacher, someone you admire, useful advice.',
    reuseCount: 0,
    linkedTopics: ['sp-p2-person'],
  },
  {
    id: 'mat-almaty-mountains',
    category: 'place',
    title: 'Shymbulak / Big Almaty Lake at sunrise',
    notes: 'Crisp mountain air, turquoise water, escape from urban noise; works for: favourite place, quiet place, outdoor trip, memorable photo.',
    reuseCount: 0,
    linkedTopics: ['sp-p2-place'],
  },
];

function loadMaterials(): MaterialStory[] {
  try {
    const raw = localStorage.getItem(SPEAKING_MATERIAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch { /* ignore */ }
  return DEFAULT_MATERIALS;
}

export function SpeakingSim({ access, progress, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [active, setActive] = useState<SpeakingTopic | null>(null);
  const [materials, setMaterials] = useState<MaterialStory[]>(() => loadMaterials());
  const [matTitle, setMatTitle] = useState('');
  const [matCat, setMatCat] = useState<MaterialStory['category']>('person');
  const [matNotes, setMatNotes] = useState('');
  const [showWeakOnly, setShowWeakOnly] = useState(false);

  const persistMaterials = (next: MaterialStory[]) => {
    setMaterials(next);
    try { localStorage.setItem(SPEAKING_MATERIAL_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const addMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim() || !matNotes.trim()) return;
    persistMaterials([
      {
        id: `mat-${Date.now()}`,
        category: matCat,
        title: matTitle.trim(),
        notes: matNotes.trim(),
        reuseCount: 0,
        linkedTopics: [],
      },
      ...materials,
    ]);
    setMatTitle('');
    setMatNotes('');
  };

  const bumpReuse = (id: string) => {
    persistMaterials(materials.map((m) => (m.id === id ? { ...m, reuseCount: m.reuseCount + 1 } : m)));
  };

  const weakTopicIds = useMemo(() => {
    const weak = new Set<string>();
    for (const rec of progress.speaking) {
      if ((rec.band !== undefined && rec.band < 6.5) || rec.words < 65) weak.add(rec.taskId);
    }
    return weak;
  }, [progress.speaking]);

  if (active) return (
    <PaidItem key={active.id} pack="speaking" item={active} onBack={() => setActive(null)} onLocked={onLocked}>
      {(full) => <SpeakingSession topic={full} access={access} update={update} onLocked={onLocked} onExit={() => setActive(null)} />}
    </PaidItem>
  );

  const parts: Array<[1 | 2 | 3, Bi]> = [
    [1, ['вопросы о тебе, 2–3 предложения', 'өзің туралы сұрақтар, 2–3 сөйлем']],
    [2, ['карточка, минута подготовки, рассказ до двух минут', 'карточка, дайындық минуты, екі минутқа дейін әңгіме']],
    [3, ['обсуждение, развёрнутое мнение', 'талқылау, кеңейтілген пікір']],
  ];

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <h1 className="il-h2">Speaking Studio · Cue Cards &amp; Material Bank</h1>
        <p className="il-lead">
          {t([
            'Экзаменатор задаёт вопрос голосом, ты отвечаешь в микрофон. После ответа — запись, расшифровка, разбор длины и темпа, а AI-экзаменатор даёт ориентировочную оценку (не официальный IELTS Band Score).',
            'Емтихан алушы сұрақты дауыспен қояды, сен микрофонға жауап бересің. Жауаптан кейін — жазба, мәтінге түсіру, ұзақтық пен қарқынды талдау және AI-бағалау (ресми IELTS Band Score емес).',
          ])}
        </p>
        <div className="il-row" style={{ flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="il-chip" onClick={() => setShowWeakOnly((v) => !v)} style={{ cursor: 'pointer', fontWeight: 800 }}>
            {showWeakOnly
              ? t([`Показать все темы (${SPEAKING_TOPICS.length})`, `Барлық тақырып (${SPEAKING_TOPICS.length})`])
              : t([`🎯 Слабые темы (${weakTopicIds.size})`, `🎯 Әлсіз тақырыптар (${weakTopicIds.size})`])}
          </button>
          <span className="il-chip">
            {t([`История ответов: ${progress.speaking.length}`, `Жауаптар тарихы: ${progress.speaking.length}`])}
          </span>
        </div>
      </div>

      {/* Reusable Story / Material Bank (adapt 1 strong story to 5+ Part 2 cue cards!) */}
      <details className="il-details">
        <summary>
          {t([
            `📦 Банк универсальных историй (Material Bank · ${materials.length}) — адаптируй 1 историю под 5+ карточек Part 2`,
            `📦 Әмбебап оқиғалар банкі (Material Bank · ${materials.length}) — 1 оқиғаны 5+ Part 2 карточкасына қолдан`,
          ])}
        </summary>
        <div className="il-stack" style={{ marginTop: 10 }}>
          <div style={{ display: 'grid', gap: 8 }}>
            {materials.map((m) => (
              <div key={m.id} className="il-paper" style={{ padding: '10px 14px', display: 'grid', gap: 4 }}>
                <div className="il-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <strong>[{m.category.toUpperCase()}] {m.title}</strong>
                  <button type="button" className="il-chip" style={{ cursor: 'pointer' }} onClick={() => bumpReuse(m.id)}>
                    ♻️ {t([`Использовал в ответе (${m.reuseCount})`, `Жауапта қолдандым (${m.reuseCount})`])}
                  </button>
                </div>
                <p className="il-muted" style={{ margin: 0 }}>{m.notes}</p>
              </div>
            ))}
          </div>
          <form onSubmit={addMaterial} style={{ display: 'grid', gap: 8, marginTop: 6 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <select value={matCat} onChange={(e) => setMatCat(e.target.value as any)} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #cbd5e1' }}>
                <option value="person">Person</option>
                <option value="place">Place</option>
                <option value="event">Event</option>
                <option value="object">Object / Skill</option>
              </select>
              <input value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder={t(['Название истории (напр. Поездка в Бурабай)', 'Оқиға атауы (мыс. Бурабайға сапар)'])} style={{ flex: 1, minWidth: 180, padding: '8px 10px', borderRadius: 10, border: '1px solid #cbd5e1' }} />
            </div>
            <input value={matNotes} onChange={(e) => setMatNotes(e.target.value)} placeholder={t(['Ключевые детали + к каким темам Part 2 подходит...', 'Негізгі деректер + қай Part 2 тақырыптарына сай келеді...'])} style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #cbd5e1' }} />
            <button type="submit" className="b-btn" style={{ justifySelf: 'start' }}>{t(['Сохранить в Material Bank', 'Material Bank-ке сақтау'])}</button>
          </form>
        </div>
      </details>

      {parts.map(([part, note]) => {
        const list = SPEAKING_TOPICS.filter((topic) => topic.part === part && (!showWeakOnly || weakTopicIds.has(topic.id)));
        if (showWeakOnly && list.length === 0) return null;
        return (
        <section className="il-stack" key={part}>
          <h2 className="il-h3">Part {part} · {t(note)}</h2>
          <div className="il-setlist">
            {list.map((topic) => {
              const open = access || !!topic.free;
              const tries = progress.speaking.filter((item) => item.taskId === topic.id).length;
              const isWeak = weakTopicIds.has(topic.id);
              return (
                <button key={topic.id} type="button" className="il-set" data-tone="pink" onClick={() => (open ? setActive(topic) : onLocked())}>
                  <div className="il-row">
                    {topic.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                    <span className="il-chip">{topic.questions.length} {t(['вопр.', 'сұрақ'])}</span>
                    {isWeak && <span className="il-chip" style={{ background: '#fee2e2', color: '#991b1b' }}>🎯 {t(['Повторить', 'Қайталау'])}</span>}
                  </div>
                  <strong>{t(topic.title)}</strong>
                  <span className="il-muted" lang="en">{topic.questions[0]}</span>
                  {tries > 0 && <span className="il-muted">{t(['Ответов записано:', 'Жазылған жауап:'])} {tries}</span>}
                </button>
              );
            })}
          </div>
        </section>
      );})}
      <p className="il-note">
        {t([
          'Запись голоса не сохраняется на сервере курса: она остаётся в этой вкладке. Речь в текст переводит твой браузер (в Chrome звук при этом обрабатывает сервис распознавания Google). AI-экзаменатору передаётся только текст ответа.',
          'Дауыс жазбасы курс серверінде сақталмайды: ол осы қойындыда қалады. Сөзді мәтінге браузерің айналдырады (Chrome-да дыбысты Google тану қызметі өңдейді). AI-емтихан алушыға тек жауап мәтіні беріледі.',
        ])}
      </p>
    </div>
  );
}
