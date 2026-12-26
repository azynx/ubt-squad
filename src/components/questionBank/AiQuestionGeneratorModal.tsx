import { apiFetch } from '../../lib/apiFetch';
import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Bot,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Edit2,
  Trash2,
  Check,
  RotateCcw,
  BookOpen,
  Calculator
} from 'lucide-react';
import {
  MATH_LITERACY_SECTIONS,
  KAZAKHSTAN_HISTORY_SECTIONS,
  TopicDefinition
} from '../../data/questionBank/topicStructure';
import { QuestionBankItem } from '../../data/questionBank/types';
import { saveQuestionToBank } from '../../services/questionBankService';

interface AiQuestionGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialSubject?: 'history' | 'math_literacy';
  initialTopicId?: string;
  targetCount?: number;
  currentCount?: number;
}

export const AiQuestionGeneratorModal: React.FC<AiQuestionGeneratorModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  initialSubject = 'math_literacy',
  initialTopicId,
  targetCount = 20,
  currentCount = 0
}) => {
  const [subject, setSubject] = useState<'history' | 'math_literacy'>(initialSubject);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(initialTopicId || '');
  const [count, setCount] = useState<number>(
    targetCount && currentCount !== undefined
      ? Math.min(Math.max(targetCount - currentCount, 5), 20)
      : 10
  );
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'mixed'>('mixed');

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<QuestionBankItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<'config' | 'review'>('config');

  // Edit single item inside review
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<QuestionBankItem | null>(null);

  const sections = subject === 'math_literacy' ? MATH_LITERACY_SECTIONS : KAZAKHSTAN_HISTORY_SECTIONS;
  const allTopics: TopicDefinition[] = sections.flatMap((s) => s.topics);
  const currentTopic = allTopics.find((t) => t.id === selectedTopicId) || allTopics[0];

  // Set default topic if not selected
  React.useEffect(() => {
    if (!selectedTopicId && allTopics.length > 0) {
      setSelectedTopicId(allTopics[0].id);
    }
  }, [subject, selectedTopicId]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMsg(null);

    const chosenTopic = allTopics.find((t) => t.id === selectedTopicId) || allTopics[0];

    try {
      const res = await apiFetch('/api/question-bank/generate-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: subject,
          sectionId: chosenTopic.sectionId,
          topicId: chosenTopic.id,
          topicName: chosenTopic.name,
          count,
          difficulty
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Сұрақтарды генерациялау барысында қате орын алды.');
      }

      setGeneratedQuestions(data.questions || []);
      setActiveStep('review');
    } catch (err: any) {
      setErrorMsg(err.message || 'Қате шықты. Қайталап көріңіз.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Approve a single question
  const handleApproveSingle = async (index: number) => {
    const q = generatedQuestions[index];
    if (!q) return;

    const saved = await saveQuestionToBank({ ...q, status: 'published', visibility: 'public' });
    if (!saved.success) { setErrorMsg(saved.error || 'Сақтау қатесі'); return; }
    setGeneratedQuestions((prev) => prev.filter((_, idx) => idx !== index));

    if (generatedQuestions.length <= 1) {
      onSaved();
      onClose();
    }
  };

  // Approve all reviewed questions
  const handleApproveAll = async () => {
    for (const q of generatedQuestions) {
      const saved = await saveQuestionToBank({ ...q, status: 'published', visibility: 'public' });
      if (!saved.success) { setErrorMsg(saved.error || 'Сақтау қатесі'); return; }
    }
    onSaved();
    onClose();
  };

  // Delete from review
  const handleDeleteItem = (index: number) => {
    setGeneratedQuestions((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Start editing single question
  const handleStartEdit = (index: number) => {
    setEditingIndex(index);
    setEditForm({ ...generatedQuestions[index] });
  };

  // Save edited single question
  const handleSaveEdit = () => {
    if (editingIndex === null || !editForm) return;
    setGeneratedQuestions((prev) => {
      const copy = [...prev];
      copy[editingIndex] = editForm;
      return copy;
    });
    setEditingIndex(null);
    setEditForm(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl my-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">🤖 AI сұрақтар жасау</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                needs_review
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              ҰБТ стандартына сәйкес тың сұрақтар генерациялау. Жасалған сұрақтар алдымен тексеруден өтеді.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: CONFIGURATION */}
        {activeStep === 'config' && (
          <div className="space-y-4">
            {/* Subject Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Пәнді таңдаңыз:</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubject('math_literacy');
                    setSelectedTopicId(MATH_LITERACY_SECTIONS[0].topics[0].id);
                  }}
                  className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    subject === 'math_literacy'
                      ? 'bg-sky-500/15 border-sky-500 text-sky-300 shadow-md'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <Calculator className="w-4 h-4 text-sky-400" />
                  <span>Математикалық сауаттылық (10 тақырып)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubject('history');
                    setSelectedTopicId(KAZAKHSTAN_HISTORY_SECTIONS[0].topics[0].id);
                  }}
                  className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                    subject === 'history'
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300 shadow-md'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>Қазақстан тарихы (4 кезең)</span>
                </button>
              </div>
            </div>

            {/* Topic Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Тақырып:</label>
              <select
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {sections.map((sec) => (
                  <optgroup key={sec.id} label={sec.name}>
                    {sec.topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Count and Difficulty */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Сұрақ саны (1-25):</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={count}
                  onChange={(e) => setCount(Math.min(Math.max(Number(e.target.value) || 1, 1), 25))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Күрделілік:</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="mixed">Аралас (50% оңай, 30% орташа, 20% қиын)</option>
                  <option value="easy">Оңай (easy)</option>
                  <option value="medium">Орташа (medium)</option>
                  <option value="hard">Қиын (hard)</option>
                </select>
              </div>
            </div>

            {/* Launch Generation Button */}
            <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Бас тарту
              </button>
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>AI генерациялауда... (~10-15 сек)</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Сұрақтарды жасау ({count} сұрақ)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: REVIEW & APPROVE SCREEN */}
        {activeStep === 'review' && (
          <div className="space-y-4 max-h-[70vh] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs text-slate-300 font-bold">
                Тексеруге дайын сұрақтар: {generatedQuestions.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStep('config')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Параметрлерге қайту</span>
                </button>
                <button
                  type="button"
                  onClick={handleApproveAll}
                  className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Барлығын бекіту ({generatedQuestions.length})</span>
                </button>
              </div>
            </div>

            {/* Questions Review List */}
            <div className="space-y-3 overflow-y-auto pr-1 flex-1">
              {generatedQuestions.map((q, idx) => {
                const isEditing = editingIndex === idx;

                if (isEditing && editForm) {
                  return (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-800 border border-amber-500/40 space-y-3">
                      <span className="text-xs font-bold text-amber-400">Сұрақты өңдеу #{idx + 1}</span>
                      <textarea
                        value={editForm.questionText}
                        onChange={(e) => setEditForm({ ...editForm, questionText: e.target.value })}
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                        rows={2}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        {editForm.options.map((opt, optIdx) => (
                          <div key={opt.id} className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-amber-400">{opt.id}:</span>
                            <input
                              type="text"
                              value={opt.text}
                              onChange={(e) => {
                                const newOpts = [...editForm.options];
                                newOpts[optIdx] = { ...opt, text: e.target.value };
                                setEditForm({ ...editForm, options: newOpts });
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="text-xs text-slate-300 font-bold">Дұрыс жауап:</label>
                        <select
                          value={editForm.correctAnswer}
                          onChange={(e) => setEditForm({ ...editForm, correctAnswer: e.target.value as any })}
                          className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                        >
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                        </select>
                      </div>

                      <textarea
                        value={editForm.explanation}
                        onChange={(e) => setEditForm({ ...editForm, explanation: e.target.value })}
                        placeholder="Түсіндірме"
                        className="w-full p-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                        rows={2}
                      />

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingIndex(null)}
                          className="px-3 py-1 rounded-lg bg-slate-700 text-xs font-bold text-slate-300"
                        >
                          Бас тарту
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveEdit}
                          className="px-3 py-1 rounded-lg bg-amber-500 text-xs font-black text-slate-950"
                        >
                          Сақтау
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-400">
                            #{idx + 1}
                          </span>
                          <span className="text-[10px] font-bold text-amber-400">
                            {q.difficulty.toUpperCase()}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-white">{q.questionText}</h4>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleApproveSingle(idx)}
                          className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Тексерілді</span>
                        </button>
                        <button
                          onClick={() => handleStartEdit(idx)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                          title="Өңдеу"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(idx)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                          title="Жою"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Options Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt) => (
                        <div
                          key={opt.id}
                          className={`p-2 rounded-xl border flex items-center gap-2 ${
                            opt.id === q.correctAnswer
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-bold'
                              : 'bg-slate-900 border-slate-800 text-slate-300'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center font-bold text-[10px]">
                            {opt.id}
                          </span>
                          <span>{opt.text}</span>
                          {opt.id === q.correctAnswer && (
                            <Check className="w-3.5 h-3.5 ml-auto text-emerald-400" />
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Explanation */}
                    <p className="text-[11px] text-slate-400 bg-slate-900/80 p-2 rounded-xl border border-slate-800/80">
                      💡 <strong>Түсіндірме:</strong> {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
