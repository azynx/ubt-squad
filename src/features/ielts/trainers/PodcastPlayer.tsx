import React, { useEffect, useRef, useState } from 'react';
import { Captions, CaptionsOff, Pause, Play, Radio, RotateCcw } from 'lucide-react';
import { PODCASTS, type PodcastEpisode } from '../data/podcasts';
import { useIeltsLang } from '../i18n';
import { speakText, type SpeakHandle } from '../speech';
import { ChoiceOptions, TopBar } from '../ui';
import type { TrainerProps } from './shared';

const HOSTS = { emma: { name: 'Emma', tone: '#ff7ac6' }, george: { name: 'George', tone: '#5fe0cf' } } as const;

/** One episode «on air»: lines play one after another, the current line is the live subtitle. */
function Episode({ ep, onExit }: { ep: PodcastEpisode; onExit: () => void }) {
  const { t, lang } = useIeltsLang();
  const [line, setLine] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [subs, setSubs] = useState(true);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const fallback = useRef<SpeakHandle | null>(null);
  const playingRef = useRef(false);
  const liveRef = useRef<HTMLParagraphElement>(null);

  const stop = () => { playingRef.current = false; setPlaying(false); audio.current?.pause(); fallback.current?.cancel(); };
  useEffect(() => () => stop(), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { liveRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [line]);

  const playFrom = (i: number) => {
    if (i >= ep.lines.length) { stop(); setLine(ep.lines.length); return; }
    setLine(i);
    const next = () => { if (playingRef.current) playFrom(i + 1); };
    const a = new Audio(`/ielts/podcast/${ep.id}/${i}.mp3`);
    audio.current = a;
    a.onended = next;
    a.onerror = () => { fallback.current = speakText(ep.lines[i].text, { rate: 0.95, onEnd: (ok) => ok && next() }); };
    a.play().catch(() => a.onerror?.(new Event('error')));
  };
  const toggle = () => {
    if (playing) { stop(); return; }
    playingRef.current = true; setPlaying(true);
    playFrom(line < 0 || line >= ep.lines.length ? 0 : line);
  };
  const done = line >= ep.lines.length;
  const score = ep.questions.filter((q, i) => picked[i] === q.answer).length;

  return (
    <div className="il-view">
      <TopBar onBack={() => { stop(); onExit(); }} label="SQUAD Radio" />
      <section className="il-radio" data-on={playing || undefined}>
        <div className="il-radio-top">
          <span className="il-radio-live"><i /> {playing ? 'ON AIR' : done ? t(['Эфир окончен', 'Эфир аяқталды']) : t(['Готово к эфиру', 'Эфирге дайын'])}</span>
          <span className="il-chip il-chip--paper">{ep.cefr}</span>
        </div>
        <h1 className="il-radio-title" lang="en">{ep.title}</h1>
        <div className="il-radio-hosts">
          {(['emma', 'george'] as const).map((h) => (
            <span key={h} className="il-radio-host" data-talking={(playing && ep.lines[line]?.who === h) || undefined} style={{ '--h': HOSTS[h].tone } as React.CSSProperties}>
              <b>{HOSTS[h].name[0]}</b>{HOSTS[h].name}
            </span>
          ))}
        </div>
        <div className="il-radio-wave" aria-hidden="true">{Array.from({ length: 28 }, (_, k) => <i key={k} style={{ '--k': k } as React.CSSProperties} />)}</div>
        <div className="il-btn-row">
          <button type="button" className="b-btn" onClick={toggle}>{playing ? <><Pause size={18} aria-hidden="true" /> {t(['Пауза', 'Кідіріс'])}</> : <><Play size={18} aria-hidden="true" /> {line > 0 && !done ? t(['Продолжить', 'Жалғастыру']) : t(['Слушать', 'Тыңдау'])}</>}</button>
          <button type="button" className="b-btn b-btn--paper" onClick={() => { stop(); setLine(-1); }}><RotateCcw size={16} aria-hidden="true" /> {t(['С начала', 'Басынан'])}</button>
          <button type="button" className="b-btn b-btn--paper" aria-pressed={subs} onClick={() => setSubs((s) => !s)}>
            {subs ? <Captions size={16} aria-hidden="true" /> : <CaptionsOff size={16} aria-hidden="true" />} {t(['Субтитры', 'Субтитрлер'])}
          </button>
        </div>
        {subs && (
          <div className="il-radio-subs" lang="en">
            {ep.lines.map((l, i) => (i <= line || done) && (
              <p key={i} ref={i === line ? liveRef : undefined} data-live={i === line || undefined}>
                <b style={{ color: HOSTS[l.who].tone }}>{HOSTS[l.who].name}:</b> {l.text}
              </p>
            ))}
            {line < 0 && <p className="il-muted">{t(['Нажми «Слушать» — субтитры появятся по ходу эфира.', '«Тыңдау» батырмасын бас — субтитрлер эфир барысында шығады.'])}</p>}
          </div>
        )}
      </section>

      <section className="il-paper il-stack" data-tone="yellow">
        <h2 className="il-h3">{t(['Слова выпуска', 'Шығарылым сөздері'])}</h2>
        <dl className="il-glossary">{ep.words.map(([en, ru, kk]) => <div key={en}><dt lang="en">{en}</dt><dd>{lang === 'ru' ? ru : kk}</dd></div>)}</dl>
      </section>

      <section className="il-paper il-stack" data-tone="green">
        <h2 className="il-h3">{t(['Понял ли ты эфир?', 'Эфирді түсіндің бе?'])}</h2>
        {ep.questions.map((q, i) => (
          <div key={i} className="il-stack">
            <p lang="en"><strong>{i + 1}. {q.question}</strong></p>
            <ChoiceOptions options={q.options} picked={picked[i] ?? null} answer={q.answer} revealed={checked} onPick={(v) => setPicked((p) => ({ ...p, [i]: v }))} t={t} />
            {checked && <p className="il-muted">{t(q.why)}</p>}
          </div>
        ))}
        <div className="il-btn-row">
          {!checked
            ? <button type="button" className="b-btn" disabled={Object.keys(picked).length < ep.questions.length} onClick={() => setChecked(true)}>{t(['Проверить', 'Тексеру'])}</button>
            : <span className="il-chip il-chip--paper">{score}/{ep.questions.length}</span>}
        </div>
      </section>
    </div>
  );
}

/** «SQUAD Radio»: course-written podcast episodes with two hosts, live subtitles and questions. */
export function PodcastPlayer({ onBack }: TrainerProps) {
  const { t } = useIeltsLang();
  const [open, setOpen] = useState<PodcastEpisode | null>(null);
  if (open) return <Episode key={open.id} ep={open} onExit={() => setOpen(null)} />;
  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <p className="b-kicker"><Radio size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />SQUAD Radio</p>
        <h1 className="il-h2">{t(['Подкасты с субтитрами', 'Субтитрлі подкастер'])}</h1>
        <p className="il-lead">{t([
          'Как радио-эфир: два ведущих с британским произношением, живые субтитры, слова выпуска и вопросы на понимание. Выпуски написаны для курса.',
          'Радио эфир сияқты: британ айтылымы бар екі жүргізуші, тірі субтитрлер, шығарылым сөздері және түсінуге арналған сұрақтар. Шығарылымдар курс үшін жазылған.',
        ])}</p>
      </div>
      <div className="il-setlist">
        {PODCASTS.map((ep) => (
          <button key={ep.id} type="button" className="il-set" data-tone="pink" onClick={() => setOpen(ep)}>
            <div className="il-row"><span className="il-chip il-chip--tone">{ep.cefr}</span><span className="il-chip il-chip--paper">{ep.lines.length} {t(['реплик', 'реплика'])}</span></div>
            <strong lang="en">{ep.title}</strong>
            <span className="il-muted">{t(ep.about)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
