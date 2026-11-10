import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { apiFetch } from '../../lib/apiFetch';

/**
 * «Түсінбедім» helper: sends the step to the SQUAD assistant and shows a plain explanation.
 * It uses the same server quota as the chat (5 a day on the free plan, unlimited on Pro).
 */
export function AskAi({ prompt, label = 'Түсінбедім — қарапайым түсіндір' }: { prompt: string; label?: string }) {
  const [state, setState] = useState<{ busy?: boolean; reply?: string; error?: string }>({});
  const ask = async () => {
    setState({ busy: true });
    try {
      const r = await apiFetch('/api/ai/squad-chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', text: prompt }] }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) return setState({ error: 'ИИ түсіндіруі үшін аккаунтқа кір.' });
      if (!r.ok) return setState({ error: d.error || 'Қате шықты. Қайта көр.' });
      setState({ reply: String(d.reply ?? '') });
    } catch {
      setState({ error: 'Байланыс жоқ. Интернетті тексер.' });
    }
  };
  if (state.reply) return <div className="gm-ai" role="status"><span className="gm-ai-badge"><Sparkles size={14} aria-hidden="true" />SQUAD түсіндіреді</span><p>{state.reply}</p></div>;
  return (
    <div className="gm-ai-ask">
      <button type="button" className="gm-ai-btn" onClick={ask} disabled={state.busy}>
        <Sparkles size={16} aria-hidden="true" />{state.busy ? 'Ойлануда…' : label}
      </button>
      {state.error && <small className="gm-ai-error" role="alert">{state.error}</small>}
    </div>
  );
}

export const explainPrompt = (title: string, text: string) =>
  `ҰБТ-ға дайындалып жүрген оқушыға «${title}» тақырыбын өте қарапайым тілмен түсіндір: 4–6 қысқа сөйлем, бір өмірлік мысал, керек болса формуланы қалай қолдануды көрсет. Мәтін: ${text}`;

export const whyPrompt = (question: string, right: string, explain?: string) =>
  `Сұрақ: ${question}\nДұрыс жауап: ${right}${explain ? `\nҚысқа түсініктеме: ${explain}` : ''}\nНеге дәл осы жауап дұрыс екенін қадамдап, қарапайым тілмен 4–5 сөйлеммен түсіндір.`;
