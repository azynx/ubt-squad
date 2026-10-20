import React, { useState } from 'react';
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Eye,
  Plus,
  Send,
  Trash2,
  Copy
} from 'lucide-react';
import { LessonDocument, validateLessonDocument } from '../lessonEngine/types';
import { DEFAULT_UNIVERSAL_LESSONS } from '../lessonEngine/defaultLessons';
import { LessonRenderer } from '../lessonEngine/LessonRenderer';

export const KnowledgeWorldsFactory: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'json_import' | 'csv_import' | 'draft_review'>('json_import');
  const [jsonInput, setJsonInput] = useState('');
  const [csvInput, setCsvInput] = useState('');
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    errors: string[];
  } | null>(null);

  // Managed draft lessons
  const [draftLessons, setDraftLessons] = useState<LessonDocument[]>(() => {
    try {
      const saved = localStorage.getItem('kw_factory_drafts');
      return saved ? JSON.parse(saved) : [...DEFAULT_UNIVERSAL_LESSONS];
    } catch {
      return [...DEFAULT_UNIVERSAL_LESSONS];
    }
  });

  const [previewLesson, setPreviewLesson] = useState<LessonDocument | null>(null);
  const [publishSuccessMessage, setPublishSuccessMessage] = useState('');

  // 1. JSON IMPORT HANDLER
  const handleValidateJson = () => {
    setPublishSuccessMessage('');
    try {
      const parsed = JSON.parse(jsonInput);
      const val = validateLessonDocument(parsed);
      setValidationResult(val);

      if (val.isValid) {
        // Check for duplicates
        const exists = draftLessons.some((d) => d.id === parsed.id);
        if (exists) {
          setValidationResult({
            isValid: true,
            errors: ['Ескерту: Бұл ID бар. Импорттау кезінде бұрынғы сабақ жаңартылады.']
          });
        }
      }
    } catch (err: any) {
      setValidationResult({
        isValid: false,
        errors: [`JSON пішімі қате: ${err.message}`]
      });
    }
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonInput) as LessonDocument;
      const filtered = draftLessons.filter((d) => d.id !== parsed.id);
      const updated = [parsed, ...filtered];
      setDraftLessons(updated);
      localStorage.setItem('kw_factory_drafts', JSON.stringify(updated));
      setPublishSuccessMessage(`«${parsed.title.kk}» сабағы сәтті қабылданып, сақталды!`);
      setJsonInput('');
      setValidationResult(null);
      setActiveTab('draft_review');
    } catch (err: any) {
      alert(`Қате: ${err.message}`);
    }
  };

  // 2. CSV QUESTION IMPORT HANDLER
  const handleImportCsv = () => {
    if (!csvInput.trim()) return;
    const lines = csvInput.trim().split('\n');
    let importedQuestionsCount = 0;

    // Format: Question | Option A | Option B | Option C | Option D | Correct (A/B/C/D) | Explanation
    const questions: any[] = [];
    lines.forEach((line, idx) => {
      const parts = line.split('\t').length > 1 ? line.split('\t') : line.split('|');
      if (parts.length >= 6) {
        const qText = parts[0]?.trim();
        const optA = parts[1]?.trim();
        const optB = parts[2]?.trim();
        const optC = parts[3]?.trim();
        const optD = parts[4]?.trim();
        const correctLetter = parts[5]?.trim().toUpperCase();
        const explanation = parts[6]?.trim() || 'Түсіндірме дайындалуда.';

        questions.push({
          type: 'multiple_choice',
          id: `csv_q_${Date.now()}_${idx}`,
          question: qText,
          options: [
            { id: 'a', text: optA, isCorrect: correctLetter === 'A', explanation },
            { id: 'b', text: optB, isCorrect: correctLetter === 'B', explanation },
            { id: 'c', text: optC, isCorrect: correctLetter === 'C', explanation },
            { id: 'd', text: optD, isCorrect: correctLetter === 'D', explanation }
          ],
          points: 10
        });
        importedQuestionsCount++;
      }
    });

    if (questions.length > 0) {
      // Create new draft lesson from CSV questions
      const newLesson: LessonDocument = {
        id: `csv_lesson_${Date.now()}`,
        subjectId: 'cs',
        unitId: 'cs_unit_csv_import',
        topicId: `csv_topic_${Date.now()}`,
        topicName: 'CSV импортталған сұрақтар топтамасы',
        title: {
          kk: `Импортталған сұрақтар пакеті (${questions.length} сұрақ)`,
          ru: `Пакет импортированных вопросов (${questions.length} вопр.)`
        },
        difficulty: 'standard',
        estimatedMinutes: 10,
        order: draftLessons.length + 1,
        revisionScheduleDays: [1, 3, 7, 21],
        learningCycle: {
          learnBlocks: [
            {
              type: 'theory',
              id: 'th_csv_auto',
              title: 'Сұрақтар банкінің теориясы',
              content: 'Бұл сабақ CSV арқылы жедел импортталған сұрақтар негізінде жасалған.',
              keyTakeaways: ['Сұрақтар ҰБТ талаптарына сай талданды.']
            }
          ],
          tryBlocks: questions.slice(0, 1),
          proveBlocks: questions.slice(1),
          rememberBlocks: [
            {
              type: 'summary',
              id: 'sum_csv',
              title: 'Сұрақтар қорытындысы',
              recapPoints: ['Барлық сұрақтар жүйеге енгізілді.'],
              untExamTip: 'Тұрақты қайталап отырыңыз.'
            }
          ]
        }
      };

      const updated = [newLesson, ...draftLessons];
      setDraftLessons(updated);
      localStorage.setItem('kw_factory_drafts', JSON.stringify(updated));
      setPublishSuccessMessage(`${importedQuestionsCount} сұрақ сәтті сабаққа айналдырылды!`);
      setCsvInput('');
      setActiveTab('draft_review');
    } else {
      alert('CSV форматы сәйкес келмеді. Сұрақ | А | В | С | D | Дұрыс әріп форматын сақтаңыз.');
    }
  };

  const handleDeleteDraft = (id: string) => {
    const updated = draftLessons.filter((d) => d.id !== id);
    setDraftLessons(updated);
    localStorage.setItem('kw_factory_drafts', JSON.stringify(updated));
  };

  const handlePublishAll = () => {
    setPublishSuccessMessage(`Барлық ${draftLessons.length} сабақ Knowledge Worlds жүйесіне жарияланды!`);
  };

  if (previewLesson) {
    return (
      <div className="space-y-4">
        <div className="p-3 bg-indigo-950 border border-indigo-500/40 rounded-xl flex items-center justify-between text-xs text-indigo-200">
          <span>👁️ АЛДЫН АЛА КӨРУ РЕЖИМІ (DRAFT PREVIEW): «{previewLesson.title.kk}»</span>
          <button
            onClick={() => setPreviewLesson(null)}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg cursor-pointer"
          >
            Редакторға оралу
          </button>
        </div>
        <LessonRenderer
          lesson={previewLesson}
          language="kk"
          onBack={() => setPreviewLesson(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="kw-glass-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] uppercase font-bold text-teal-400">
                CONTENT FACTORY · KNOWLEDGE WORLDS
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/20">
                Әкімшілік контент фабрикасы
              </span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Сабақтар, пәндер мен тесттер генераторы
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              JSON немесе CSV арқылы жаңа сабақтар қосыңыз, схеманы тексеріңіз және сапасын растаңыз.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePublishAll}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ғаламдарға жариялау ({draftLessons.length})</span>
            </button>
          </div>
        </div>

        {/* Tab selection */}
        <div className="flex items-center gap-2 pt-5 border-t border-slate-800 mt-5">
          <button
            onClick={() => setActiveTab('json_import')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'json_import'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            1. Құрылымды JSON импорттау
          </button>
          <button
            onClick={() => setActiveTab('csv_import')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'csv_import'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            2. CSV / Мәтіндік сұрақтар пакеті
          </button>
          <button
            onClick={() => setActiveTab('draft_review')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'draft_review'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            3. Сабақ қарау және бекіту ({draftLessons.length})
          </button>
        </div>
      </div>

      {publishSuccessMessage && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{publishSuccessMessage}</span>
        </div>
      )}

      {/* 1. JSON IMPORT TAB */}
      {activeTab === 'json_import' && (
        <div className="kw-glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Сабақтың JSON құжатын қойыңыз (LessonDocument):
            </span>
            <button
              onClick={() => {
                setJsonInput(JSON.stringify(DEFAULT_UNIVERSAL_LESSONS[0], null, 2));
              }}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Үлгі JSON-ды толтыру</span>
            </button>
          </div>

          <textarea
            rows={12}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder="{\n  &quot;id&quot;: &quot;cs_lesson_02&quot;,\n  &quot;subjectId&quot;: &quot;cs&quot;,\n  &quot;title&quot;: { &quot;kk&quot;: &quot;...&quot;, &quot;ru&quot;: &quot;...&quot; },\n  &quot;learningCycle&quot;: { ... }\n}"
            className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none focus:border-indigo-500"
          />

          <div className="flex items-center justify-between">
            <button
              onClick={handleValidateJson}
              disabled={!jsonInput.trim()}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Схеманы тексеру (Validate)
            </button>

            {validationResult?.isValid && (
              <button
                onClick={handleImportJson}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Сабақты жүйеге енгізу
              </button>
            )}
          </div>

          {validationResult && (
            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                validationResult.isValid
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                  : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
              }`}
            >
              {validationResult.isValid ? (
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Схема толық сәйкес келеді! Бөлімдер дұрыс толтырылған.</span>
                </div>
              ) : (
                <div>
                  <div className="font-bold mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>Схема қателері анықталды:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 ml-2 font-mono text-[11px]">
                    {validationResult.errors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. CSV IMPORT TAB */}
      {activeTab === 'csv_import' && (
        <div className="kw-glass-card p-6 space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
              CSV немесе кестеден көшірілген сұрақтарды енгізу
            </span>
            <p className="text-xs text-slate-400">
              Формат (әр жол бір сұрақ, бөлу белгісі: таб немесе | ): <br />
              <code className="text-amber-300 font-mono">
                Сұрақ мәтіні | А нұсқасы | В нұсқасы | С нұсқасы | D нұсқасы | Дұрыс әріп (A/B/C/D) | Түсіндірме
              </code>
            </p>
          </div>

          <textarea
            rows={8}
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder={`1 Байтта неше бит бар? | 4 | 8 | 16 | 32 | B | 1 Байт = 8 биттен тұрады.\nRAM деген не? | Жедел жад | Тұрақты жад | Процессор | Бейнекарта | A | RAM жедел жадты білдіреді.`}
            className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none focus:border-teal-500"
          />

          <button
            onClick={handleImportCsv}
            disabled={!csvInput.trim()}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 text-white font-bold text-xs shadow-md shadow-teal-600/30 transition-all cursor-pointer"
          >
            Сұрақтарды өңдеп, сабақ етіп құру
          </button>
        </div>
      )}

      {/* 3. DRAFT REVIEW TAB */}
      {activeTab === 'draft_review' && (
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block px-1">
            Жүйедегі белсенді сабақтар мен жобалар:
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draftLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="kw-glass-card p-5 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">
                      {lesson.subjectId} · {lesson.difficulty}
                    </span>
                    <span className="text-xs text-slate-400">~{lesson.estimatedMinutes} мин</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{lesson.title.kk}</h4>
                  {lesson.subtitle && (
                    <p className="text-xs text-slate-400 mt-0.5">{lesson.subtitle.kk}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <span className="text-xs text-slate-500 font-mono">
                    {lesson.learningCycle.learnBlocks.length} learn ·{' '}
                    {lesson.learningCycle.tryBlocks.length} try ·{' '}
                    {lesson.learningCycle.proveBlocks.length} prove
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPreviewLesson(lesson)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Қарап шығу</span>
                    </button>
                    <button
                      onClick={() => handleDeleteDraft(lesson.id)}
                      className="p-1.5 rounded-lg border border-slate-800 text-slate-500 hover:text-rose-400 hover:border-rose-500/40 cursor-pointer"
                      title="Өшіру"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
