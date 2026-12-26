import React, { useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

// Goals with steps and a deadline. Kept in this browser (per-viewer).
const KEY = 'ubt-goals-v1';
interface Goal { id: string; title: string; deadline?: string; steps: { id: string; text: string; done: boolean }[] }

function load(): Goal[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
const daysLeft = (iso: string) => Math.ceil((new Date(`${iso}T23:59:59`).getTime() - Date.now()) / 86400000);

export function GoalsFolder({ onBack }: { onBack: () => void }) {
  const [goals, setGoals] = useState<Goal[]>(load);
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [stepText, setStepText] = useState<Record<string, string>>({});

  const save = (next: Goal[]) => {
    setGoals(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* not remembered */ }
  };
  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    save([{ id: `g${Date.now()}`, title: title.trim(), deadline: deadline || undefined, steps: [] }, ...goals]);
    setTitle(''); setDeadline('');
  };
  const update = (id: string, fn: (g: Goal) => Goal) => save(goals.map((g) => (g.id === id ? fn(g) : g)));

  return (
    <div className="ln-page" style={{ '--ln-accent': '#1cb0f6' } as React.CSSProperties}>
      <button type="button" className="ln-back" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Папкалар</button>
      <div className="ln-head"><div><span className="ln-kicker">Жоспарла да, орында</span><h1>Мақсаттар</h1></div></div>

      <form className="ln-card ln-form" onSubmit={addGoal}>
        <div className="ln-form-row" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <label className="ln-label">Мақсат<input className="ln-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Мысалы: ҰБТ-ға дейін физиканы толық қайталау" required /></label>
          <label className="ln-label">Мерзімі<input className="ln-input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></label>
        </div>
        <button type="submit" className="ln-btn" style={{ justifySelf: 'start' }}><Plus size={18} aria-hidden="true" />Мақсат қосу</button>
      </form>

      {goals.length === 0 && <p className="ln-empty"><strong>Әзірге мақсат жоқ</strong>Үлкен мақсатты қос та, оны кішкентай қадамдарға бөл.</p>}

      <div className="ln-goals">
        {goals.map((g) => {
          const done = g.steps.filter((s) => s.done).length;
          const left = g.deadline ? daysLeft(g.deadline) : null;
          return (
            <article key={g.id} className="ln-card ln-goal">
              <div className="ln-goal-head">
                <div>
                  <strong>{g.title}</strong>
                  <small>
                    {g.steps.length ? `${done}/${g.steps.length} қадам` : 'Қадам қос'}
                    {left !== null && ` · ${left > 0 ? `${left} күн қалды` : left === 0 ? 'бүгін' : 'мерзімі өтті'}`}
                  </small>
                </div>
                <button type="button" className="ln-x" aria-label={`«${g.title}» мақсатын өшіру`} onClick={() => save(goals.filter((x) => x.id !== g.id))}><Trash2 size={18} /></button>
              </div>
              <div className="ln-bar" style={{ height: 10 }}><i style={{ width: `${g.steps.length ? (done / g.steps.length) * 100 : 0}%` }} /></div>
              {g.steps.length > 0 && (
                <ul className="ln-steps">
                  {g.steps.map((s) => (
                    <li key={s.id} data-done={s.done || undefined}>
                      <label>
                        <input type="checkbox" checked={s.done} onChange={() => update(g.id, (x) => ({ ...x, steps: x.steps.map((y) => (y.id === s.id ? { ...y, done: !y.done } : y)) }))} />
                        <span>{s.text}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              <form className="ln-row" onSubmit={(e) => {
                e.preventDefault();
                const text = (stepText[g.id] || '').trim();
                if (!text) return;
                update(g.id, (x) => ({ ...x, steps: [...x.steps, { id: `s${Date.now()}`, text, done: false }] }));
                setStepText({ ...stepText, [g.id]: '' });
              }}>
                <input className="ln-input" style={{ flex: 1, minWidth: 180 }} aria-label="Жаңа қадам" placeholder="Жаңа қадам…" value={stepText[g.id] || ''} onChange={(e) => setStepText({ ...stepText, [g.id]: e.target.value })} />
                <button type="submit" className="ln-btn ln-btn--ghost"><Plus size={16} aria-hidden="true" />Қадам</button>
              </form>
            </article>
          );
        })}
      </div>
    </div>
  );
}
