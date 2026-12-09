import React, { useEffect, useState } from 'react';
import { CalendarPlus, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { saveBlock } from '../../subjects/progress';
import {
  loadParagraphHomework,
  saveParagraphHomework,
  syncHomeworkToTaskHub,
} from '../homeworkService';
import type { CourseLang, CourseSubject } from '../types';

interface BenchmarkHomeworkPanelProps {
  lessonId: string;
  subject: CourseSubject;
  grade: number;
  paragraphNum: string;
  title: string;
  language: CourseLang;
  checklist: string[];
  textbookTasks: string[];
  untPrompt: string;
}

export const BenchmarkHomeworkPanel: React.FC<BenchmarkHomeworkPanelProps> = ({
  lessonId,
  subject,
  grade,
  paragraphNum,
  title,
  language,
  checklist,
  textbookTasks,
  untPrompt,
}) => {
  const { rewardSubjectLesson } = useApp();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [writtenAnswer, setWrittenAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const saved = loadParagraphHomework(lessonId);
    if (saved) {
      setCheckedSteps(saved.checkedSteps || []);
      setWrittenAnswer(saved.writtenAnswer || '');
      setSubmitted(Boolean(saved.submitted));
    }
  }, [lessonId]);

  const toggleStep = (idx: number) => {
    const next = checkedSteps.includes(idx) ? checkedSteps.filter((x) => x !== idx) : [...checkedSteps, idx];
    setCheckedSteps(next);
    saveParagraphHomework({
      paragraphId: lessonId,
      subject,
      grade,
      paragraphNum,
      title,
      checkedSteps: next,
      writtenAnswer,
      submitted,
    });
  };

  const handleAddToTask = async () => {
    await syncHomeworkToTaskHub({
      paragraphId: lessonId,
      subject,
      grade,
      paragraphNum,
      title,
      done: submitted,
      lang: language,
    });
    setStatusMsg(
      t(
        '📅 Үй тапсырмасы сол жақтағы «Task» тізіміне қосылды!',
        '📅 Домашнее задание добавлено в твой список «Task»!',
      ),
    );
  };

  const handleSubmit = async () => {
    const all = checklist.map((_, i) => i);
    setCheckedSteps(all);
    setSubmitted(true);
    saveParagraphHomework({
      paragraphId: lessonId,
      subject,
      grade,
      paragraphNum,
      title,
      checkedSteps: all,
      writtenAnswer,
      submitted: true,
      submittedAt: new Date().toISOString(),
    });
    saveBlock(subject, `hw_${lessonId}`, 100);
    rewardSubjectLesson(subject, `hw_${lessonId}`);
    await syncHomeworkToTaskHub({
      paragraphId: lessonId,
      subject,
      grade,
      paragraphNum,
      title,
      done: true,
      lang: language,
    });
    setStatusMsg(
      t(
        '✓ Үй тапсырмасы сәтті тапсырылды (+XP) және «Task» бөлімінде белгіленді!',
        '✓ Домашнее задание сдано (+XP) и отмечено в разделе «Task»!',
      ),
    );
  };

  return (
    <section
      style={{
        background: '#ffffff',
        border: '1px solid #dbe3f0',
        borderRadius: 18,
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 800, color: '#0f172a' }}>
            📝 {t('Үй тапсырмасы (Домашнее задание)', 'Домашнее задание (Үй тапсырмасы)')}
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>
            {t(
              'Тапсырманы орындап, «Тапсыру» батырмасын бас — ол сол жақтағы «Task» бөлімімен автоматты түрде синхрондалады.',
              'Выполни задания и нажми «Сдать» — результат автоматически синхронизируется с разделом «Task».',
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleAddToTask()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 13px',
            borderRadius: 10,
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            fontWeight: 700,
            fontSize: 12.5,
            cursor: 'pointer',
          }}
        >
          <CalendarPlus size={14} /> {t('Task тізіміне қосу', 'Добавить в Task')}
        </button>
      </div>

      <div style={{ padding: 14, borderRadius: 13, background: '#f8fbff', border: '1px solid #bfdbfe', display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 13.5, color: '#1e3a8a' }}>
          1. {t('Орындау чек-листі', 'Чек-лист выполнения')} ({checkedSteps.length}/{checklist.length})
        </strong>
        {checklist.map((item, idx) => {
          const checked = checkedSteps.includes(idx);
          return (
            <label
              key={idx}
              style={{
                display: 'flex',
                gap: 9,
                fontSize: 13.5,
                cursor: 'pointer',
                color: checked ? '#059669' : '#1e293b',
                textDecoration: checked ? 'line-through' : 'none',
              }}
            >
              <input type="checkbox" checked={checked} onChange={() => toggleStep(idx)} style={{ marginTop: 3 }} />
              <span>{item}</span>
            </label>
          );
        })}
      </div>

      <div style={{ padding: 14, borderRadius: 13, background: '#fffbeb', border: '1px solid #fde68a', display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14, color: '#92400e' }}>
          2. {t('Оқулықтан міндетті жаттығулар', 'Обязательные упражнения из учебников')}
        </strong>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, lineHeight: 1.6, color: '#1e293b' }}>
          {textbookTasks.map((task, idx) => (
            <li key={idx} style={{ marginBottom: 5 }}>{task}</li>
          ))}
        </ol>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>3. {t('Жазбаша шешім және ҰБТ қорытындысы', 'Письменное решение и вывод к ҰБТ')}</strong>
        <div style={{ fontSize: 13, color: '#475569' }}>{untPrompt}</div>
        <textarea
          value={writtenAnswer}
          onChange={(e) => {
            const val = e.target.value;
            setWrittenAnswer(val);
            saveParagraphHomework({
              paragraphId: lessonId,
              subject,
              grade,
              paragraphNum,
              title,
              checkedSteps,
              writtenAnswer: val,
              submitted,
            });
          }}
          rows={5}
          placeholder={t('Жауаптарыңды осында жаз...', 'Запиши здесь решения и выводы...')}
          style={{ width: '100%', padding: 12, borderRadius: 11, border: '1.5px solid #bfdbfe', fontFamily: 'inherit', fontSize: 13.5 }}
        />
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => void handleSubmit()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 11,
            border: 'none',
            background: subject === 'physics' ? '#1d4ed8' : '#0f766e',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: 13.5,
            cursor: 'pointer',
          }}
        >
          <CheckCircle2 size={15} />{' '}
          {submitted
            ? t('Үй тапсырмасы тапсырылды ✓ (Жаңарту)', 'ДЗ сдано ✓ (Обновить)')
            : t('Үй тапсырмасын тапсыру (+XP)', 'Сдать домашнее задание (+XP)')}
        </button>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 13px', borderRadius: 10, background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontWeight: 700, fontSize: 13 }}>
          {statusMsg}
        </div>
      )}
    </section>
  );
};
