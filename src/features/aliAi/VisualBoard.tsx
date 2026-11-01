import React, { useEffect, useState } from 'react';
import { ArrowDown, Square, Volume2 } from 'lucide-react';

export interface VisualItem {
  label: string;
  text: string;
  emoji: string;
}

export interface VisualAnswer {
  kind: 'timeline' | 'chain' | 'compare' | 'steps';
  title: string;
  joke: string;
  items: VisualItem[];
  analogy: string;
  check: string;
}

/** Reads text aloud with the device's own voices. Few devices ship a Kazakh one. */
function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  return voices.find((v) => v.lang.toLowerCase().startsWith('kk')) ?? voices.find((v) => v.lang.toLowerCase().startsWith('ru'));
}

const spoken = (v: VisualAnswer) =>
  [v.title, v.joke, ...v.items.map((i) => `${i.label}. ${i.text}`), v.analogy, v.check].join('. ');

function SpeakButton({ answer }: { answer: VisualAnswer }) {
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!supported) return null;

  const toggle = () => {
    window.speechSynthesis.cancel();
    if (speaking) return setSpeaking(false);
    const utterance = new SpeechSynthesisUtterance(spoken(answer));
    const voice = pickVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'kk-KZ';
    utterance.onend = utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  return (
    <button type="button" className="vb-speak" onClick={toggle}>
      {speaking ? <Square size={16} /> : <Volume2 size={16} />}
      {speaking ? 'Тоқтату' : 'Тыңдау'}
    </button>
  );
}

const delay = (i: number) => ({ animationDelay: `${0.12 + i * 0.16}s` }) as React.CSSProperties;

function Items({ answer }: { answer: VisualAnswer }) {
  const { kind, items } = answer;

  if (kind === 'compare') {
    return (
      <div className="vb-compare">
        {items.slice(0, 2).map((item, i) => (
          <article key={item.label} className="vb-card" data-side={i} style={delay(i)}>
            <span className="vb-emoji">{item.emoji}</span>
            <b>{item.label}</b>
            <p>{item.text}</p>
          </article>
        ))}
        <span className="vb-vs">VS</span>
      </div>
    );
  }

  return (
    <ol className="vb-list" data-kind={kind}>
      {items.map((item, i) => (
        <li key={item.label} style={delay(i)}>
          <span className="vb-node">{kind === 'steps' ? i + 1 : item.emoji}</span>
          <div className="vb-card">
            <b>{item.label}</b>
            <p>{item.text}</p>
          </div>
          {kind === 'chain' && i < items.length - 1 && <ArrowDown className="vb-arrow" size={22} aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

/** A small animated lesson drawn from the tutor's structured answer. */
export function VisualBoard({ answer }: { answer: VisualAnswer }) {
  return (
    <article className="vb">
      <header className="vb-head">
        <h4>{answer.title}</h4>
        <SpeakButton answer={answer} />
      </header>

      <div className="vb-joke">
        <img src="/curator_ali.jpg" alt="" />
        <p>{answer.joke}</p>
      </div>

      <Items answer={answer} />

      {answer.analogy && (
        <p className="vb-note" style={delay(answer.items.length)}>
          <b>🧠 Фейнманша:</b> {answer.analogy}
        </p>
      )}
      {answer.check && (
        <p className="vb-note vb-check" style={delay(answer.items.length + 1)}>
          <b>🎯 Енді сен:</b> {answer.check}
        </p>
      )}
    </article>
  );
}
