import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckSquare,
  Clock,
  Copy,
  Flame,
  MessageSquare,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import { m } from '../../../design/motion/Motion';
import { SUBJECTS } from '../../../data/subjects/meta';
import { useApp } from '../../../context/AppContext';
import {
  loadStudyPlanSlots,
  loadStudyTasks,
  saveStudyPlanSlots,
  saveStudyTasks,
  type StudentLearningProfile,
  type StudyPlanSlot,
  type StudyTaskItem,
} from '../services/eduFirebaseService';
import { SubjectIllustration } from './SubjectIllustrations';
import '../eduFoundation.css';

/* ═══════════════════════ 1. TASKS (HOMEWORK + TO-DO LIST) ═══════════════════════ */

export const TasksWorkspaceView: React.FC<{
  language: 'kk' | 'ru';
  profile: StudentLearningProfile | null;
  onOpenSubject: (subjectId: string) => void;
}> = ({ language, profile, onOpenSubject }) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const [tasks, setTasks] = useState<StudyTaskItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [hwTitle, setHwTitle] = useState('');
  const [hwSubject, setHwSubject] = useState(profile?.profileSubjects[0] || 'geography');
  const [hwDue, setHwDue] = useState(t('Бүгін', 'Сегодня'));
  const [hwPriority, setHwPriority] = useState<'high' | 'medium' | 'normal'>('high');

  const [todoInput, setTodoInput] = useState('');
  const [todoFilter, setTodoFilter] = useState<'all' | 'active' | 'done'>('all');

  useEffect(() => {
    void loadStudyTasks().then((list) => {
      if (list.length === 0) {
        const p1 = profile?.profileSubjects[0] || 'math';
        const p2 = profile?.profileSubjects[1] || 'physics';
        const s1 = SUBJECTS.find((s) => s.id === p1);
        const s2 = SUBJECTS.find((s) => s.id === p2);
        const starter: StudyTaskItem[] = [
          {
            id: 'hw_init_1',
            title: t(`${s1?.kk || 'Математика'}: 1-бөлім конспектісін оқу және бекіту`, `${s1?.ru || 'Математика'}: прочитать конспект 1-го раздела`),
            kind: 'homework',
            subjectId: p1,
            dueLabel: t('Бүгін', 'Сегодня'),
            priority: 'high',
            done: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'hw_init_2',
            title: t(`${s2?.kk || 'Физика'}: Ресми PDF оқулықтан 5 бет оқып, маркерлеу`, `${s2?.ru || 'Физика'}: разобрать 5 страниц в PDF-учебнике с маркерами`),
            kind: 'homework',
            subjectId: p2,
            dueLabel: t('Ертең', 'Завтра'),
            priority: 'medium',
            done: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'hw_init_3',
            title: t('Қазақстан тарихы: 15 сұрақтық мини-тест тапсыру', 'История Казахстана: пройти мини-тест из 15 вопросов'),
            kind: 'homework',
            subjectId: 'history',
            dueLabel: t('Осы апта', 'На этой неделе'),
            priority: 'normal',
            done: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'todo_init_1',
            title: t('Қателер банкінен 5 есепті қайта шығару', 'Разобрать 5 ошибок из Банка ошибок'),
            kind: 'todo',
            subjectId: p1,
            dueLabel: t('Бүгін', 'Сегодня'),
            priority: 'medium',
            done: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'todo_init_2',
            title: t('AI Teacher-ден қиын формуланы сұрау', 'Спросить у AI Teacher разбор сложной формулы'),
            kind: 'todo',
            subjectId: p2,
            dueLabel: t('Бүгін', 'Сегодня'),
            priority: 'normal',
            done: false,
            createdAt: new Date().toISOString(),
          },
        ];
        setTasks(starter);
        void saveStudyTasks(starter);
      } else {
        setTasks(list);
      }
      setLoaded(true);
    });
  }, []);

  const persist = (next: StudyTaskItem[]) => {
    setTasks(next);
    void saveStudyTasks(next);
  };

  const addHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;
    const item: StudyTaskItem = {
      id: `hw_${Date.now()}`,
      title: hwTitle.trim(),
      kind: 'homework',
      subjectId: hwSubject,
      dueLabel: hwDue,
      priority: hwPriority,
      done: false,
      createdAt: new Date().toISOString(),
    };
    persist([item, ...tasks]);
    setHwTitle('');
  };

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoInput.trim()) return;
    const item: StudyTaskItem = {
      id: `todo_${Date.now()}`,
      title: todoInput.trim(),
      kind: 'todo',
      subjectId: profile?.profileSubjects[0] || 'history',
      dueLabel: t('Бүгін', 'Сегодня'),
      priority: 'normal',
      done: false,
      createdAt: new Date().toISOString(),
    };
    persist([item, ...tasks]);
    setTodoInput('');
  };

  const toggleItem = (id: string) => {
    persist(tasks.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const removeItem = (id: string) => {
    persist(tasks.filter((it) => it.id !== id));
  };

  const homeworks = tasks.filter((x) => x.kind === 'homework');
  const todos = tasks.filter((x) => {
    if (x.kind !== 'todo') return false;
    if (todoFilter === 'active') return !x.done;
    if (todoFilter === 'done') return x.done;
    return true;
  });

  const doneCount = tasks.filter((x) => x.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="edu-studio-center">
      <div className="edu-section-row">
        <div>
          <span className="edu-kicker"><CheckSquare size={13} /> TASKS · {t('Үй тапсырмасы + To-Do', 'Домашние задания + To-Do')}</span>
          <h1 className="edu-h1" style={{ marginTop: 4 }}>{t('Тапсырмалар мен чек-лист', 'Домашние задания и To-Do лист')}</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderRadius: 14, background: '#f7f8fc', border: '1.5px solid #18181b' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>{t('Орындалды', 'Выполнено')}</div>
            <strong style={{ fontSize: 18, fontFamily: 'var(--edu-font-mono)' }}>{doneCount}/{tasks.length} ({pct}%)</strong>
          </div>
          <div style={{ width: 90 }} className="edu-progress-bar">
            <div className="edu-progress-fill" style={{ width: `${pct}%`, background: '#4f46e5' }} />
          </div>
        </div>
      </div>

      <div className="edu-bottom-split">
        {/* LEFT: Homework Cards by Subject */}
        <div className="edu-lessons-box" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 className="edu-h2">{t('Үй тапсырмалары (Пәндер бойынша)', 'Домашние задания по предметам')}</h2>

          <form onSubmit={addHomework} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) 140px 115px auto', gap: 8 }}>
            <input
              className="edu-input"
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
              placeholder={t('Жаңа үй тапсырмасын жазыңыз...', 'Добавить домашнее задание...')}
            />
            <select className="edu-select" value={hwSubject} onChange={(e) => setHwSubject(e.target.value)}>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{t(s.kk, s.ru)}</option>
              ))}
            </select>
            <select className="edu-select" value={hwPriority} onChange={(e) => setHwPriority(e.target.value as any)}>
              <option value="high">{t('Маңызды', 'Высокий')}</option>
              <option value="medium">{t('Орташа', 'Средний')}</option>
              <option value="normal">{t('Қалыпты', 'Обычный')}</option>
            </select>
            <button type="submit" className="edu-btn edu-btn--coral">
              <Plus size={15} />
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {loaded && homeworks.length === 0 && (
              <p style={{ color: '#64748b', fontSize: 13.5, margin: 0 }}>{t('Әзірге үй тапсырмасы жоқ.', 'Пока нет домашних заданий.')}</p>
            )}
            {homeworks.map((hw) => {
              const subj = SUBJECTS.find((s) => s.id === hw.subjectId);
              const prioColor = hw.priority === 'high' ? '#ef4444' : hw.priority === 'medium' ? '#f59e0b' : '#10b981';
              return (
                <m.div
                  key={hw.id}
                  layout
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 14,
                    border: '1.5px solid #e5e7ef',
                    background: hw.done ? '#f8fafc' : '#ffffff',
                    opacity: hw.done ? 0.68 : 1,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(hw.id)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      border: `2px solid ${hw.done ? '#4f46e5' : '#18181b'}`,
                      background: hw.done ? '#4f46e5' : '#ffffff',
                      color: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                    aria-label="Toggle done"
                  >
                    {hw.done && <Check size={14} strokeWidth={3} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, textDecoration: hw.done ? 'line-through' : 'none' }}>{hw.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, fontSize: 11.5, color: '#64748b' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: prioColor }} />
                      <button
                        type="button"
                        onClick={() => onOpenSubject(hw.subjectId)}
                        style={{ background: 'none', border: 'none', padding: 0, color: '#4f46e5', fontWeight: 700, cursor: 'pointer', fontSize: 11.5 }}
                      >
                        {subj ? t(subj.kk, subj.ru) : hw.subjectId}
                      </button>
                      <span>· {hw.dueLabel}</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => removeItem(hw.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                    <Trash2 size={15} />
                  </button>
                </m.div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Quick Personal To-Do Checklist */}
        <div className="edu-lessons-box" style={{ background: '#fffdf5', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="edu-h2">To-Do {t('тізім', 'лист')}</h2>
            <div style={{ display: 'flex', gap: 4 }}>
              {(['all', 'active', 'done'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`edu-chip ${todoFilter === f ? 'edu-chip--active' : ''}`}
                  style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
                  onClick={() => setTodoFilter(f)}
                >
                  {f === 'all' ? t('Бәрі', 'Все') : f === 'active' ? t('Белсенді', 'Актив') : '✓'}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={addTodo} style={{ display: 'flex', gap: 6 }}>
            <input
              className="edu-input"
              style={{ minHeight: 36 }}
              value={todoInput}
              onChange={(e) => setTodoInput(e.target.value)}
              placeholder={t('Жылдам іс қосу (Enter)...', 'Быстрая задача (Enter)...')}
            />
            <button type="submit" className="edu-btn edu-btn--sm">
              <Plus size={14} />
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {todos.map((td) => (
              <div
                key={td.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 10px',
                  borderRadius: 10,
                  background: '#ffffff',
                  border: '1px solid #eceef2',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(td.id)}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    border: `2px solid ${td.done ? '#0d9488' : '#18181b'}`,
                    background: td.done ? '#0d9488' : '#fff',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  {td.done && <Check size={12} strokeWidth={3} />}
                </button>
                <span style={{ flex: 1, fontSize: 13, fontWeight: 600, textDecoration: td.done ? 'line-through' : 'none', color: td.done ? '#94a3b8' : '#18181b' }}>
                  {td.title}
                </span>
                <button type="button" onClick={() => removeItem(td.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════ 2. WEEKLY STUDY PLAN ═══════════════════════ */

const WEEKDAYS_KK = ['Дүйсенбі', 'Сейсенбі', 'Сәрсенбі', 'Бейсенбі', 'Жұма', 'Сенбі', 'Жексенбі'];
const WEEKDAYS_RU = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

export const StudyPlanWorkspaceView: React.FC<{
  language: 'kk' | 'ru';
  profile: StudentLearningProfile | null;
  onOpenSubject: (subjectId: string) => void;
}> = ({ language, profile, onOpenSubject }) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { setActiveTab } = useApp();
  const [slots, setSlots] = useState<StudyPlanSlot[]>([]);
  const [selectedDay, setSelectedDay] = useState(0);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState(profile?.profileSubjects[0] || 'math');
  const [newMins, setNewMins] = useState(45);

  useEffect(() => {
    void loadStudyPlanSlots().then((list) => {
      if (list.length === 0) {
        const p1 = profile?.profileSubjects[0] || 'math';
        const p2 = profile?.profileSubjects[1] || 'physics';
        const mins = Math.max(30, Math.round((profile?.dailyMinutes || 90) / 2));
        const generated: StudyPlanSlot[] = [
          { id: 'pl_0', dayIndex: 0, subjectId: p1, title: t('Негізгі тақырып + 15 есеп', 'Новая тема + 15 задач'), minutes: mins, done: false },
          { id: 'pl_1', dayIndex: 0, subjectId: 'history', title: t('Даталар мен конспект қайталау', 'Повторение дат и конспекта'), minutes: 30, done: false },
          { id: 'pl_2', dayIndex: 1, subjectId: p2, title: t('PDF оқулық параграфы + AI разбор', 'Параграф PDF учебника + AI разбор'), minutes: mins, done: false },
          { id: 'pl_3', dayIndex: 2, subjectId: 'math_literacy', title: t('Матсауаттылық: логикалық тест', 'Матграмотность: логический тест'), minutes: 35, done: false },
          { id: 'pl_4', dayIndex: 3, subjectId: p1, title: t('Күрделі есептер + Сократ режимі', 'Сложные задачи + тренировка'), minutes: mins, done: false },
          { id: 'pl_5', dayIndex: 4, subjectId: p2, title: t('Бөлім бойынша қорытынды тест', 'Итоговый тест раздела'), minutes: mins, done: false },
          { id: 'pl_6', dayIndex: 5, subjectId: 'history', title: t('Пробный ҰБТ (140 балл)', 'Пробный ҰБТ (140 баллов)'), minutes: 90, done: false },
        ];
        setSlots(generated);
        void saveStudyPlanSlots(generated);
      } else {
        setSlots(list);
      }
    });
  }, []);

  const persist = (next: StudyPlanSlot[]) => {
    setSlots(next);
    void saveStudyPlanSlots(next);
  };

  const addSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    persist([
      ...slots,
      { id: `pl_${Date.now()}`, dayIndex: selectedDay, subjectId: newSubject, title: newTitle.trim(), minutes: newMins, done: false },
    ]);
    setNewTitle('');
  };

  const days = language === 'ru' ? WEEKDAYS_RU : WEEKDAYS_KK;
  const totalMinutes = slots.reduce((sum, s) => sum + s.minutes, 0);
  const daySlots = slots.filter((s) => s.dayIndex === selectedDay);

  return (
    <div className="edu-studio-center">
      <div className="edu-section-row">
        <div>
          <span className="edu-kicker"><CalendarDays size={13} /> STUDY PLAN · {t('Апталық жоспар', 'Недельный план ҰБТ')}</span>
          <h1 className="edu-h1" style={{ marginTop: 4 }}>{t('Жеке оқу жоспары', 'Персональный план подготовки')}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="edu-chip" style={{ cursor: 'default' }}>
            <Clock size={14} /> {(totalMinutes / 60).toFixed(1)} {t('сағ/апта', 'ч/нед')}
          </span>
          <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={() => setActiveTab('squad_planner')}>
            {t('Толық жоспарлаушы →', 'Полный планер →')}
          </button>
        </div>
      </div>

      {/* 7-Day Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
        {days.map((dName, idx) => {
          const count = slots.filter((s) => s.dayIndex === idx).length;
          const active = selectedDay === idx;
          return (
            <button
              key={dName}
              type="button"
              onClick={() => setSelectedDay(idx)}
              style={{
                padding: '12px 8px',
                borderRadius: 14,
                border: `1.5px solid ${active ? '#18181b' : '#e5e7ef'}`,
                background: active ? '#ffe066' : '#ffffff',
                color: '#18181b',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 800 }}>{dName.slice(0, 3)}</div>
              <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>{count} {t('сабақ', 'зан.')}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Schedule */}
      <div className="edu-lessons-box" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="edu-h2">{days[selectedDay]}</h2>
          <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 700 }}>
            {daySlots.reduce((s, x) => s + x.minutes, 0)} мин
          </span>
        </div>

        <form onSubmit={addSlot} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) 150px 90px auto', gap: 8 }}>
          <input className="edu-input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={t('Осы күнге оқу блогын қосу...', 'Добавить блок учёбы на этот день...')} />
          <select className="edu-select" value={newSubject} onChange={(e) => setNewSubject(e.target.value)}>
            {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{t(s.kk, s.ru)}</option>)}
          </select>
          <input className="edu-input" type="number" min={10} max={240} step={5} value={newMins} onChange={(e) => setNewMins(Number(e.target.value))} />
          <button type="submit" className="edu-btn edu-btn--coral"><Plus size={15} /></button>
        </form>

        {daySlots.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 13.5 }}>
            {t('Бұл күн — демалыс немесе қайталау күні. Қаласаңыз сабақ қосыңыз.', 'На этот день ничего не запланировано — день отдыха или повторения.')}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {daySlots.map((sl) => {
              const subj = SUBJECTS.find((s) => s.id === sl.subjectId);
              return (
                <div
                  key={sl.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 14,
                    border: '1.5px solid #e5e7ef',
                    background: sl.done ? '#f0fdfa' : '#ffffff',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => persist(slots.map((x) => (x.id === sl.id ? { ...x, done: !x.done } : x)))}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      border: `2px solid ${sl.done ? '#0d9488' : '#18181b'}`,
                      background: sl.done ? '#0d9488' : '#fff',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    {sl.done && <Check size={14} strokeWidth={3} />}
                  </button>
                  <SubjectIllustration subjectId={sl.subjectId} size={36} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: 14, textDecoration: sl.done ? 'line-through' : 'none' }}>{sl.title}</strong>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      {subj ? t(subj.kk, subj.ru) : sl.subjectId} · {sl.minutes} мин
                    </div>
                  </div>
                  <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={() => onOpenSubject(sl.subjectId)}>
                    {t('Бастау', 'Открыть')}
                  </button>
                  <button type="button" onClick={() => persist(slots.filter((x) => x.id !== sl.id))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ═══════════════════════ 3. STUDY GROUPS & FRIENDS (Ref Image 3 Group + Friends) ═══════════════════════ */

export const StudyGroupsWorkspaceView: React.FC<{ language: 'kk' | 'ru' }> = ({ language }) => {
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { currentGroup, setActiveTab } = useApp();
  const [copied, setCopied] = useState(false);

  const members = useMemo(() => currentGroup?.members || [], [currentGroup]);

  const copyCode = () => {
    if (!currentGroup?.inviteCode) return;
    navigator.clipboard?.writeText(currentGroup.inviteCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="edu-studio-center">
      <div className="edu-section-row">
        <div>
          <span className="edu-kicker"><Users size={13} /> GROUPS · {t('Оқу топтары мен сквад', 'Учебные группы и друзья')}</span>
          <h1 className="edu-h1" style={{ marginTop: 4 }}>{currentGroup?.name || t('Менің оқу тобым', 'Моя учебная группа')}</h1>
        </div>
        {currentGroup?.inviteCode && (
          <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={copyCode}>
            <Copy size={14} /> {copied ? t('Көшірілді!', 'Скопировано!') : `${t('Код:', 'Код:')} ${currentGroup.inviteCode}`}
          </button>
        )}
      </div>

      {/* Quick Collaborative Learning Actions */}
      <div className="edu-learnify-grid">
        {[
          {
            tint: '#ffe066',
            icon: Video,
            title: t('Бірге оқу · Видео бөлме', 'Учиться вместе · Звонок'),
            desc: t('Достармен бірге таймер қойып дайындалу', 'Учебная комната с таймером и друзьями'),
            tab: 'study',
          },
          {
            tint: '#d8c7ff',
            icon: MessageSquare,
            title: t('Сквад чаты', 'Чат группы'),
            desc: t('Тақырып пен есептерді топпен талқылау', 'Обсуждайте задачи и конспекты вместе'),
            tab: 'chat',
          },
          {
            tint: '#c7ecff',
            icon: Swords,
            title: t('Достар шайқасы · Клан', 'Битва друзей · Кланы'),
            desc: t('ҰБТ сұрақтары бойынша жылдам жарыс', 'Быстрые дуэли по 16 предметам ҰБТ'),
            tab: 'battle',
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="edu-course-card" style={{ '--card-tint': card.tint } as React.CSSProperties}>
              <div>
                <span style={{ width: 42, height: 42, borderRadius: 12, background: '#18181b', color: '#fff', display: 'grid', placeItems: 'center' }}>
                  <Icon size={20} />
                </span>
                <h3 className="edu-course-title" style={{ fontSize: 17 }}>{card.title}</h3>
                <p style={{ margin: '6px 0 0', fontSize: 12.5, opacity: 0.78 }}>{card.desc}</p>
              </div>
              <button type="button" className="edu-btn edu-btn--coral edu-btn--sm" onClick={() => setActiveTab(card.tab)}>
                {t('Кіру', 'Открыть')}
              </button>
            </div>
          );
        })}
      </div>

      {/* Real Group Members List */}
      <div className="edu-lessons-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 className="edu-h2">{t(`Топ мүшелері (${members.length})`, `Участники группы (${members.length})`)}</h2>
          <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={() => setActiveTab('clans')}>
            <Shield size={14} /> {t('Кландар лигасы', 'Лига кланов')}
          </button>
        </div>

        {members.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: 13.5, margin: 0 }}>
            {t('Топ мүшелерін көру үшін аккаунтқа кіріңіз немесе шақыру кодымен достарыңызды шақырыңыз.', 'Войдите в аккаунт или пригласите друзей по коду группы.')}
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 10 }}>
            {members.slice(0, 12).map((mem) => (
              <div
                key={mem.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: '1px solid #eceef5',
                  background: '#fafbfe',
                }}
              >
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#ede9fe', color: '#4c1d95', fontWeight: 800, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  {(mem.name || 'U').slice(0, 1).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontSize: 13.5, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mem.name}</strong>
                  <span style={{ fontSize: 11.5, color: '#64748b' }}>
                    {mem.xp || 0} XP · <Flame size={11} style={{ display: 'inline' }} color="#f97316" /> {mem.streak || 1}
                  </span>
                </div>
                <Sparkles size={14} color="#635bff" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
