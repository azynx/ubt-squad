import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, GraduationCap, Sparkles, Target, X } from 'lucide-react';
import { SUBJECTS } from '../../../data/subjects/meta';
import type { StudentLearningProfile } from '../services/eduFirebaseService';
import '../eduFoundation.css';

const PROFILE_SUBJECTS = SUBJECTS.filter((s) => !s.mandatory);

const POPULAR_PAIRS: Array<{ labelKk: string; labelRu: string; pair: [string, string] }> = [
  { labelKk: 'Математика + Физика', labelRu: 'Математика + Физика', pair: ['math', 'physics'] },
  { labelKk: 'Биология + Химия', labelRu: 'Биология + Химия', pair: ['biology', 'chemistry'] },
  { labelKk: 'География + Математика', labelRu: 'География + Математика', pair: ['geography', 'math'] },
  { labelKk: 'Математика + Информатика', labelRu: 'Математика + Информатика', pair: ['math', 'cs'] },
  { labelKk: 'Дүниежүзі тарихы + Құқық', labelRu: 'Всемирная история + Право', pair: ['world_history', 'law'] },
  { labelKk: 'Ағылшын + Дүниежүзі тарихы', labelRu: 'Английский + Всемирная история', pair: ['english', 'world_history'] },
];

interface SubjectOnboardingModalProps {
  language?: 'kk' | 'ru';
  initial?: StudentLearningProfile | null;
  onComplete: (profile: Omit<StudentLearningProfile, 'userId' | 'updatedAt'>) => void;
  onSkip?: () => void;
}

export const SubjectOnboardingModal: React.FC<SubjectOnboardingModalProps> = ({
  language = 'kk',
  initial,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState(0);
  const [grade, setGrade] = useState<number>(initial?.grade || 11);
  const [studyLang, setStudyLang] = useState<'kk' | 'ru'>(initial?.language || language);
  const [selectedPair, setSelectedPair] = useState<string[]>(initial?.profileSubjects || ['math', 'physics']);
  const [targetScore, setTargetScore] = useState<number>(initial?.targetScore || 120);
  const [dailyMinutes, setDailyMinutes] = useState<number>(initial?.dailyMinutes || 90);
  const [studyDaysPerWeek, setStudyDaysPerWeek] = useState<number>(initial?.studyDaysPerWeek || 5);
  const [currentLevel, setCurrentLevel] = useState<'starter' | 'intermediate' | 'advanced'>(
    initial?.currentLevel || 'intermediate',
  );
  const [focusChallenge, setFocusChallenge] = useState<'theory' | 'practice' | 'dates_formulas' | 'time_management'>(
    initial?.focusChallenge || 'practice',
  );

  const t = (kk: string, ru: string) => (studyLang === 'ru' ? ru : kk);

  const toggleProfileSubject = (id: string) => {
    setSelectedPair((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const canProceed = step !== 1 || selectedPair.length === 2;

  const finish = () => {
    const pair: [string, string] = [selectedPair[0] || 'math', selectedPair[1] || 'physics'];
    onComplete({
      grade,
      language: studyLang,
      profileSubjects: pair,
      targetScore,
      dailyMinutes,
      studyDaysPerWeek,
      currentLevel,
      focusChallenge,
      completedOnboarding: true,
    });
  };

  return (
    <div className="edu-modal-backdrop" role="dialog" aria-modal="true" aria-label={t('Жеке оқу жоспарын баптау', 'Настройка учебного профиля')}>
      <div className="edu-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span className="edu-kicker">
            <Sparkles size={13} />
            {t(`Қадам ${step + 1} / 4 · Жеке ҰБТ профилі`, `Шаг ${step + 1} / 4 · Персональный профиль ҰБТ`)}
          </span>
          {onSkip && (
            <button type="button" className="edu-btn edu-btn--ghost edu-btn--sm" onClick={onSkip} aria-label={t('Өткізу', 'Пропустить')}>
              <X size={15} />
            </button>
          )}
        </div>

        <div className="edu-step-dots">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`edu-step-dot ${i < step ? 'edu-step-dot--done' : i === step ? 'edu-step-dot--active' : ''}`}
            />
          ))}
        </div>

        {/* STEP 1: Grade & Language */}
        {step === 0 && (
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: 23, fontWeight: 800 }}>
              {t('Қай сыныпта оқисың және қай тілде дайындаласың?', 'В каком классе ты учишься и на каком языке готовишься?')}
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--edu-text-muted)' }}>
              {t('Оқулықтар мен пәндер бағдарламасын дәл сенің сыныбыңа сәйкес реттейміз.', 'Подстроим каталог учебников, курсов и ИИ-Учителя точно под твой класс и язык.')}
            </p>

            <span className="edu-kicker">{t('Оқу тілі', 'Язык обучения')}</span>
            <div style={{ display: 'flex', gap: 10, margin: '8px 0 18px' }}>
              {([['kk', 'Қазақ тілі'], ['ru', 'Русский язык']] as const).map(([code, lbl]) => (
                <button
                  key={code}
                  type="button"
                  className="edu-choice-btn"
                  style={{ flex: 1 }}
                  aria-pressed={studyLang === code}
                  onClick={() => setStudyLang(code)}
                >
                  <strong style={{ fontSize: 15 }}>{lbl}</strong>
                </button>
              ))}
            </div>

            <span className="edu-kicker">{t('Сыныбың (5–11)', 'Твой класс (5–11)')}</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 8, marginTop: 8 }}>
              {[5, 6, 7, 8, 9, 10, 11].map((g) => (
                <button
                  key={g}
                  type="button"
                  className="edu-choice-btn"
                  style={{ alignItems: 'center' }}
                  aria-pressed={grade === g}
                  onClick={() => setGrade(g)}
                >
                  <strong style={{ fontSize: 18 }}>{g}</strong>
                  <span style={{ fontSize: 11.5 }}>{t('сынып', 'класс')}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Profile Subjects */}
        {step === 1 && (
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: 23, fontWeight: 800 }}>
              {t('ҰБТ-да қандай 2 бейіндік пән таңдайсың?', 'Какие 2 профильных предмета ҰБТ ты выбираешь?')}
            </h2>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--edu-text-muted)' }}>
              {t('Міндетті 3 пән (Қазақстан тарихы, Матсауаттылық, Оқу сауаттылығы) автоматты қосылады.', '3 обязательных предмета (История КЗ, Матграмотность, Грамотность чтения) подключаются автоматически.')}
            </p>

            <span className="edu-kicker">{t('Танымал комбинациялар', 'Популярные комбинации')}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '8px 0 14px' }}>
              {POPULAR_PAIRS.map((p, i) => {
                const isActive = selectedPair.includes(p.pair[0]) && selectedPair.includes(p.pair[1]);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`edu-chip ${isActive ? 'edu-chip--active' : ''}`}
                    onClick={() => setSelectedPair([...p.pair])}
                  >
                    {t(p.labelKk, p.labelRu)}
                  </button>
                );
              })}
            </div>

            <span className="edu-kicker">
              {t(`Немесе қолмен 2 пән таңда (${selectedPair.length}/2)`, `Или выбери 2 предмета вручную (${selectedPair.length}/2)`)}
            </span>
            <div className="edu-choice-grid">
              {PROFILE_SUBJECTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="edu-choice-btn"
                  aria-pressed={selectedPair.includes(s.id)}
                  onClick={() => toggleProfileSubject(s.id)}
                >
                  <strong style={{ fontSize: 13.5 }}>{t(s.kk, s.ru)}</strong>
                  <span style={{ fontSize: 11, color: 'rgba(20,21,25,0.65)' }}>{s.gradeSpan || '5–11'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Target Score & Daily Commitment */}
        {step === 2 && (
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: 23, fontWeight: 800 }}>
              {t('ҰБТ мақсатты балың және күндік уақытың қандай?', 'Какая цель по баллам ҰБТ и сколько времени готов учиться?')}
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--edu-text-muted)' }}>
              {t('Бұл ақпарат пәндер ішіндегі күндік қарқын мен ұсынылатын сабақтарды есептеуге көмектеседі.', 'Мы настроим темп подготовки и список «Следующие уроки» под твой реальный график.')}
            </p>

            <div style={{ padding: 16, borderRadius: 14, background: '#f9f8f4', border: '1.5px solid rgba(20,21,25,0.14)', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="edu-kicker"><Target size={13} /> {t('Мақсатты ҰБТ балы', 'Целевой балл ҰБТ')}</span>
                <strong style={{ fontSize: 22, fontFamily: 'var(--edu-font-mono)' }}>{targetScore} / 140</strong>
              </div>
              <input
                type="range"
                min={65}
                max={140}
                step={5}
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#141519' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--edu-text-muted)' }}>
                <span>65 ({t('шекті', 'порог')})</span>
                <span>100 ({t('грант', 'грант')})</span>
                <span>125+ ({t('ТОП ЖОО', 'ТОП ВУЗ')})</span>
                <span>140</span>
              </div>
            </div>

            <span className="edu-kicker"><Clock size={13} /> {t('Күніне қанша уақыт оқуға дайынсың?', 'Сколько времени в день готов уделять?')}</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, margin: '8px 0 16px' }}>
              {[
                { m: 30, l: '30 мин' },
                { m: 60, l: t('1 сағ', '1 час') },
                { m: 120, l: t('2 сағ', '2 часа') },
                { m: 180, l: t('3+ сағ', '3+ часа') },
              ].map((opt) => (
                <button
                  key={opt.m}
                  type="button"
                  className="edu-choice-btn"
                  style={{ alignItems: 'center' }}
                  aria-pressed={dailyMinutes === opt.m}
                  onClick={() => setDailyMinutes(opt.m)}
                >
                  <strong>{opt.l}</strong>
                </button>
              ))}
            </div>

            <span className="edu-kicker">{t('Аптасына неше күн?', 'Сколько дней в неделю?')}</span>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              {[3, 5, 6, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  className="edu-choice-btn"
                  style={{ flex: 1, alignItems: 'center' }}
                  aria-pressed={studyDaysPerWeek === d}
                  onClick={() => setStudyDaysPerWeek(d)}
                >
                  <strong>{d} {t('күн', 'дн.')}</strong>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Readiness Level & Focus */}
        {step === 3 && (
          <div>
            <h2 style={{ margin: '0 0 6px', fontSize: 23, fontWeight: 800 }}>
              {t('Қазіргі деңгейің және ең көп көмек керек тұсың?', 'Твой текущий уровень и главная сложность?')}
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--edu-text-muted)' }}>
              {t('ЖИ-Мұғалім осы деңгейге сай түсіндіру тереңдігін таңдайды.', 'ИИ-Учитель подстроит глубину объяснений и тренировки под твои ответы.')}
            </p>

            <span className="edu-kicker"><GraduationCap size={13} /> {t('Қазіргі деңгейің', 'Текущий уровень')}</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, margin: '8px 0 18px' }}>
              {([
                ['starter', t('Бастауыш (0–65 б.)', 'Базовый (0–65 б.)'), t('Нөлден жүйелі бастаймын', 'Начинаю системно с основ')],
                ['intermediate', t('Орташа (65–100 б.)', 'Средний (65–100 б.)'), t('Негізі бар, олқылықтарды жабамын', 'Есть база, закрываю пробелы')],
                ['advanced', t('Жоғары (100+ б.)', 'Уверенный (100+ б.)'), t('125–140 баллға дәлдеймін', 'Цель 125–140 баллов')],
              ] as const).map(([id, title, desc]) => (
                <button
                  key={id}
                  type="button"
                  className="edu-choice-btn"
                  aria-pressed={currentLevel === id}
                  onClick={() => setCurrentLevel(id)}
                >
                  <strong style={{ fontSize: 13.5 }}>{title}</strong>
                  <span style={{ fontSize: 11.5, color: 'rgba(20,21,25,0.65)' }}>{desc}</span>
                </button>
              ))}
            </div>

            <span className="edu-kicker">{t('Ең қиын бөлім қайсы?', 'Что даётся сложнее всего?')}</span>
            <div className="edu-choice-grid">
              {([
                ['theory', t('Теорияны түсіну', 'Понимание теории')],
                ['practice', t('Есеп шығару / тест', 'Решение задач и тестов')],
                ['dates_formulas', t('Даталар мен формулалар', 'Запоминание дат и формул')],
                ['time_management', t('Уақыт жетпеуі (тайминг)', 'Нехватка времени на ҰБТ')],
              ] as const).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  className="edu-choice-btn"
                  aria-pressed={focusChallenge === id}
                  onClick={() => setFocusChallenge(id)}
                >
                  <strong style={{ fontSize: 13 }}>{lbl}</strong>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, paddingTop: 16, borderTop: '1px solid rgba(20,21,25,0.1)' }}>
          {step > 0 ? (
            <button type="button" className="edu-btn edu-btn--ghost" onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft size={15} /> {t('Артқа', 'Назад')}
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button type="button" className="edu-btn edu-btn--coral" disabled={!canProceed} onClick={() => setStep((s) => s + 1)}>
              {t('Келесі', 'Далее')} <ArrowRight size={15} />
            </button>
          ) : (
            <button type="button" className="edu-btn edu-btn--coral" onClick={finish}>
              <Check size={16} /> {t('Жеке жоспарды ашу', 'Сохранить и открыть предметы')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
