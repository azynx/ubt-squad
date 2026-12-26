import { apiFetch } from '../../lib/apiFetch';
import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Plus,
  Sparkles,
  Layers,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Edit3,
  Search,
  Upload,
  RefreshCw,
  BookOpen,
  Filter,
  Check,
  X,
  Users
} from 'lucide-react';
import {
  QuestionBankItem,
  SourceMaterial,
  ExamVariant,
  MockSubjectId,
  ExamBlueprint
} from '../../types/mockUnt';
import { ALL_EXAM_SUBJECTS, POPULAR_PROFILE_PAIRS } from '../../data/mockUnt/subjectsConfig';
import {
  getAllQuestionsAdmin,
  saveQuestionToBank,
  deleteQuestionFromBank,
  getSourceMaterials,
  saveSourceMaterial,
  getSavedVariants,
  assembleExamVariant,
  getActiveBlueprint
} from '../../services/mockUntService';
import { useApp } from '../../context/AppContext';

export const MockAdminDashboard: React.FC = () => {
  const { currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'bank' | 'review' | 'upload' | 'generate' | 'variants' | 'access'>('bank');
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [materials, setMaterials] = useState<SourceMaterial[]>([]);
  const [variants, setVariants] = useState<ExamVariant[]>([]);
  const [blueprint, setBlueprint] = useState<ExamBlueprint | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // AI Question Generation Form State
  const [genSubject, setGenSubject] = useState<MockSubjectId>('history');
  const [genTopic, setGenTopic] = useState<string>('');
  const [genCount, setGenCount] = useState<number>(10);
  const [genDifficulty, setGenDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedDrafts, setGeneratedDrafts] = useState<QuestionBankItem[]>([]);

  // Source Material Upload Form State
  const [uploadSubject, setUploadSubject] = useState<MockSubjectId>('history');
  const [uploadTopic, setUploadTopic] = useState<string>('');
  const [uploadSourceType, setUploadSourceType] = useState<string>('pdf');
  const [uploadYear, setUploadYear] = useState<string>('2025');
  const [uploadText, setUploadText] = useState<string>('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isParsingSource, setIsParsingSource] = useState<boolean>(false);
  const [parsedSourceQuestions, setParsedSourceQuestions] = useState<any[]>([]);

  // Variant Assembly State
  const [selectedPairKey, setSelectedPairKey] = useState<string>('math_cs');
  const [isAssemblingVariant, setIsAssemblingVariant] = useState<boolean>(false);
  const [variantAssembleMessage, setVariantAssembleMessage] = useState<string | null>(null);

  // Question Edit Modal
  const [editingQuestion, setEditingQuestion] = useState<QuestionBankItem | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [qList, mList, vList, bp] = await Promise.all([
      getAllQuestionsAdmin(),
      getSourceMaterials(),
      getSavedVariants(),
      getActiveBlueprint()
    ]);
    setQuestions(qList);
    setMaterials(mList);
    setVariants(vList);
    setBlueprint(bp);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered Questions
  const filteredQuestions = questions.filter((q) => {
    const matchesSearch =
      q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.topicName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = selectedSubjectFilter === 'all' || q.subjectId === selectedSubjectFilter;
    const matchesStatus = selectedStatusFilter === 'all' || q.status === selectedStatusFilter;
    return matchesSearch && matchesSubject && matchesStatus;
  });

  const needsReviewCount = questions.filter((q) => q.status === 'needs_review' || q.status === 'draft').length;

  // 1. AI Question Generator Handler
  const handleGenerateQuestions = async () => {
    setIsGenerating(true);
    try {
      const subjectName = ALL_EXAM_SUBJECTS[genSubject]?.name || genSubject;
      const res = await apiFetch('/api/mock-unt/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: genSubject,
          subjectName,
          topicName: genTopic || undefined,
          count: genCount,
          difficulty: genDifficulty
        })
      });

      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        const drafts: QuestionBankItem[] = data.questions.map((q: any, i: number) => ({
          id: `ai-gen-${Date.now()}-${i}`,
          questionText: q.questionText,
          options: q.options,
          correctAnswer: q.correctAnswer || 'A',
          explanation: q.explanation || '',
          subjectId: genSubject,
          topicId: 'ai-generated',
          topicName: q.topicName || genTopic || subjectName,
          difficulty: q.difficulty || genDifficulty,
          questionType: 'single',
          sourceType: 'ai_generated',
          sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
          status: 'draft',
          createdAt: new Date().toISOString(),
          createdBy: currentUser?.email || 'admin',
          usageCount: 0
        }));
        setGeneratedDrafts(drafts);
      } else {
        alert(data.error || 'Сұрақтар жасауда қате орын алды.');
      }
    } catch (err: any) {
      alert(err.message || 'Сұрақтар жасауда қате шықты.');
    } finally {
      setIsGenerating(false);
    }
  };

  // 2. Approve Draft Questions
  const handleApproveQuestion = async (q: QuestionBankItem) => {
    try { await saveQuestionToBank({
      ...q,
      status: 'published'
    }); } catch (err) { alert(String(err)); return; }
    setQuestions((prev) => [
      q,
      ...prev.filter((item) => item.id !== q.id)
    ]);
    setGeneratedDrafts((prev) => prev.filter((item) => item.id !== q.id));
  };

  const handleApproveAllDrafts = async () => {
    for (const q of generatedDrafts) {
      try { await saveQuestionToBank({ ...q, status: 'published' }); } catch (err) { alert(String(err)); return; }
    }
    setQuestions((prev) => [...generatedDrafts.map((d) => ({ ...d, status: 'published' as const })), ...prev]);
    setGeneratedDrafts([]);
    alert(`Барлық ${generatedDrafts.length} сұрақ базаға бекітілді!`);
  };

  // 3. Source File Parse Handler
  const handleParseSource = async () => {
    if (!uploadText.trim() && !uploadFile) {
      alert('Файл жүктеңіз немесе мәтінді қойыңыз!');
      return;
    }

    setIsParsingSource(true);
    try {
      let fileBase64: string | undefined = undefined;
      if (uploadFile) {
        const buffer = await uploadFile.arrayBuffer();
        fileBase64 = btoa(
          new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
        );
      }

      const subjectName = ALL_EXAM_SUBJECTS[uploadSubject]?.name || uploadSubject;

      const res = await apiFetch('/api/mock-unt/parse-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64,
          fileName: uploadFile?.name,
          fileMime: uploadFile?.type,
          rawText: uploadText,
          subjectId: uploadSubject,
          subjectName,
          topicName: uploadTopic,
          sourceType: uploadSourceType,
          yearOrVersion: uploadYear
        })
      });

      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        setParsedSourceQuestions(data.questions);

        // Save material record
        const matRecord: SourceMaterial = {
          id: `mat-${Date.now()}`,
          title: data.sourceTitle || uploadFile?.name || `${subjectName} материалы`,
          subjectId: uploadSubject,
          topicName: uploadTopic,
          sourceType: uploadSourceType as any,
          yearOrVersion: uploadYear,
          rawTextLength: data.textExtracted?.length || uploadText.length,
          questionsExtractedCount: data.questions.length,
          status: 'parsed',
          createdAt: new Date().toISOString(),
          createdBy: currentUser?.email || 'admin'
        };
        await saveSourceMaterial(matRecord);
        setMaterials((prev) => [matRecord, ...prev]);
      } else {
        alert(data.error || 'Құжаттан сұрақтарды анықтау мүмкін болмады.');
      }
    } catch (err: any) {
      alert(err.message || 'Материалды талдауда қате орын алды.');
    } finally {
      setIsParsingSource(false);
    }
  };

  // 4. Save Parsed Questions to Bank
  const handleSaveParsedQuestion = async (rawQ: any, asPublished: boolean = true) => {
    const item: Partial<QuestionBankItem> = {
      id: `src-q-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      questionText: rawQ.questionText,
      options: rawQ.options,
      correctAnswer: rawQ.correctAnswer || 'A',
      explanation: rawQ.explanation || '',
      subjectId: uploadSubject,
      topicId: 'source-extracted',
      topicName: rawQ.topicName || uploadTopic || ALL_EXAM_SUBJECTS[uploadSubject]?.name,
      difficulty: rawQ.difficulty || 'medium',
      questionType: 'single',
      sourceType: 'source_extracted',
      sourceReference: 'ҰБТ форматына бейімделген пробный нұсқа',
      status: rawQ.needsReview ? 'needs_review' : asPublished ? 'published' : 'draft',
      reviewNote: rawQ.reviewReason,
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.email || 'admin',
      usageCount: 0
    };

    try { await saveQuestionToBank(item); } catch (err) { alert(String(err)); return; }
    setQuestions((prev) => [item as QuestionBankItem, ...prev]);
    setParsedSourceQuestions((prev) => prev.filter((p) => p.questionText !== rawQ.questionText));
  };

  // 5. Assemble New Mock Variant
  const handleAssembleVariant = async () => {
    if (!blueprint) return;
    setIsAssemblingVariant(true);
    setVariantAssembleMessage(null);

    const pair = POPULAR_PROFILE_PAIRS.find((p) => p.key === selectedPairKey) || POPULAR_PROFILE_PAIRS[0];

    try {
      const result = await assembleExamVariant({
        blueprint,
        profileSlot1: pair.slot1,
        profileSlot2: pair.slot2,
        variantNumber: variants.length + 1,
        createdBy: currentUser?.email || 'admin'
      });

      setVariants((prev) => [result.variant, ...prev]);
      if (result.warnings && result.warnings.length > 0) {
        setVariantAssembleMessage(result.warnings.join('\n'));
      } else {
        setVariantAssembleMessage(`✅ «${result.variant.title}» сәтті жасалып, сақталды! (${result.questions.length} сұрақ)`);
      }
    } catch (err: any) {
      alert(err.message || 'Нұсқа құрастыруда қате орын алды.');
    } finally {
      setIsAssemblingVariant(false);
    }
  };

  // 6. Delete Question
  const handleDeleteQuestion = async (id: string) => {
    if (confirm('Сұрақты өшіруді растайсыз ба?')) {
      try { await deleteQuestionFromBank(id); } catch (err) { alert(String(err)); return; }
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    }
  };

  // 7. Save Edited Question
  const handleSaveEdit = async () => {
    if (!editingQuestion) return;
    try { await saveQuestionToBank(editingQuestion); } catch (err) { alert(String(err)); return; }
    setQuestions((prev) => prev.map((q) => (q.id === editingQuestion.id ? editingQuestion : q)));
    setEditingQuestion(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs font-bold uppercase tracking-wider text-amber-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Әкімшілік Басқару Панелі</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            🛠 Пробный ҰБТ басқару
          </h2>
          <p className="text-xs text-slate-400">
            Сұрақтар базасы, AI генерация, материалдар талдауы және нұсқалар генераторы
          </p>
        </div>

        {/* Quick Stats Badges */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-slate-800 border border-slate-700 text-center">
            <span className="block text-lg font-black text-amber-400">{questions.length}</span>
            <span className="text-[10px] text-slate-400 uppercase font-bold">База сұрағы</span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-slate-800 border border-slate-700 text-center">
            <span className="block text-lg font-black text-emerald-400">{variants.length}</span>
            <span className="text-[10px] text-slate-400 uppercase font-bold">Нұсқалар</span>
          </div>
          {needsReviewCount > 0 && (
            <div className="px-4 py-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-center">
              <span className="block text-lg font-black text-rose-400">{needsReviewCount}</span>
              <span className="text-[10px] text-rose-300 uppercase font-bold">Тексеру қажет</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('bank')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
            activeTab === 'bank'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Сұрақтар базасы ({questions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('generate')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
            activeTab === 'generate'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>🤖 AI жаңа сұрақтар жасау</span>
        </button>

        <button
          onClick={() => setActiveTab('upload')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
            activeTab === 'upload'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>+ Материал жүктеу & AI</span>
        </button>

        <button
          onClick={() => setActiveTab('variants')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
            activeTab === 'variants'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
              : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>🎯 Жаңа нұсқа жасау ({variants.length})</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: QUESTION BANK LIST & MANAGEMENT */}
      {/* ======================================================== */}
      {activeTab === 'bank' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Сұрақ мәтіні немесе тақырып бойынша іздеу..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
            >
              <option value="all">Барлық пәндер</option>
              {Object.values(ALL_EXAM_SUBJECTS).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
            >
              <option value="all">Барлық статустар</option>
              <option value="published">Тексерілді / Жарияланған</option>
              <option value="needs_review">Тексеруді қажет етеді</option>
              <option value="draft">Жоба (Draft)</option>
            </select>
          </div>

          {/* List */}
          <div className="space-y-3">
            {filteredQuestions.map((q) => {
              const sMeta = ALL_EXAM_SUBJECTS[q.subjectId];
              return (
                <div
                  key={q.id}
                  className={`p-5 rounded-2xl bg-slate-900 border transition-all ${
                    q.status === 'needs_review'
                      ? 'border-rose-500/40 bg-rose-500/5'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold">
                        {sMeta?.icon} {sMeta?.shortName || q.subjectId}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">
                        • {q.topicName}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-mono">
                        {q.difficulty}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {q.status === 'needs_review' ? (
                        <span className="px-2.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[11px] font-bold">
                          ⚠️ Тексеру қажет
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                          ✅ Жарияланған
                        </span>
                      )}

                      <button
                        onClick={() => setEditingQuestion(q)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                        title="Өңдеу"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                        title="Өшіру"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-white mb-3">{q.questionText}</p>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs mb-3">
                    {q.options.map((opt) => (
                      <div
                        key={opt.id}
                        className={`p-2 rounded-xl border ${
                          opt.id === q.correctAnswer
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 font-bold'
                            : 'bg-slate-850 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="font-bold mr-1.5">{opt.id})</span>
                        <span>{opt.text}</span>
                      </div>
                    ))}
                  </div>

                  {q.explanation && (
                    <div className="text-xs text-slate-400 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/80">
                      <strong className="text-slate-300">Түсіндірме:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: AI QUESTION GENERATION */}
      {/* ======================================================== */}
      {activeTab === 'generate' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>🤖 AI жаңа түпнұсқа сұрақтар генерациясы</span>
            </h3>
            <p className="text-xs text-slate-400">
              ҰБТ стандартына сәйкес академиялық талаптармен жаңа сұрақтар жасаңыз. Сұрақтар алдымен тексеру кезегіне түседі.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Пән:</label>
                <select
                  value={genSubject}
                  onChange={(e) => setGenSubject(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
                >
                  {Object.values(ALL_EXAM_SUBJECTS).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Тақырып (міндетті емес):</label>
                <input
                  type="text"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  placeholder="Мысалы: Түрік қағанаты немесе Квадраттық теңдеулер"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Сұрақтар саны:</label>
                <select
                  value={genCount}
                  onChange={(e) => setGenCount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
                >
                  <option value={10}>10 сұрақ</option>
                  <option value={20}>20 сұрақ</option>
                  <option value={30}>30 сұрақ</option>
                  <option value={50}>50 сұрақ</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Күрделілік:</label>
                <select
                  value={genDifficulty}
                  onChange={(e) => setGenDifficulty(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
                >
                  <option value="easy">Оңай (Easy)</option>
                  <option value="medium">Орташа (Medium)</option>
                  <option value="hard">Күрделі (Hard)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateQuestions}
              disabled={isGenerating}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow"
            >
              {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isGenerating ? 'AI сұрақтарды құрастыруда...' : 'Сұрақтарды құрастыру (AI)'}</span>
            </button>
          </div>

          {/* Generated Drafts Review Queue */}
          {generatedDrafts.length > 0 && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-amber-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Жасалған сұрақтарды қарап шығу ({generatedDrafts.length})</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Тексеріп, мақұлдаған сұрақтар сынақтар базасына енеді.
                  </p>
                </div>

                <button
                  onClick={handleApproveAllDrafts}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider"
                >
                  Барлығын мақұлдау ({generatedDrafts.length})
                </button>
              </div>

              <div className="space-y-3">
                {generatedDrafts.map((d, i) => (
                  <div key={d.id} className="p-4 rounded-2xl bg-slate-850 border border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-400">№{i + 1}. {d.topicName}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveQuestion(d)}
                          className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold text-xs hover:bg-emerald-500/30"
                        >
                          ✅ Бекіту
                        </button>
                        <button
                          onClick={() => setGeneratedDrafts((prev) => prev.filter((item) => item.id !== d.id))}
                          className="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400"
                        >
                          ❌ Жою
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-white">{d.questionText}</p>
                    <div className="grid sm:grid-cols-2 gap-2 text-xs">
                      {d.options.map((opt) => (
                        <div
                          key={opt.id}
                          className={`p-2 rounded-lg border ${
                            opt.id === d.correctAnswer
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 font-bold'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          {opt.id}) {opt.text}
                        </div>
                      ))}
                    </div>
                    <div className="text-xs text-slate-400 bg-slate-900 p-2 rounded-lg">
                      <strong className="text-amber-400">Түсіндірме:</strong> {d.explanation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: SOURCE MATERIAL UPLOAD & PARSER */}
      {/* ======================================================== */}
      {activeTab === 'upload' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-amber-400" />
              <span>📚 База материалдарын жүктеу және AI талдау</span>
            </h3>
            <p className="text-xs text-slate-400">
              PDF, TXT, DOCX, спецификация немесе сканерленген тест беттерін жүктеңіз. AI олардан ҰБТ сұрақтарын тауып, құрылымдайды.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Пән:</label>
                <select
                  value={uploadSubject}
                  onChange={(e) => setUploadSubject(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
                >
                  {Object.values(ALL_EXAM_SUBJECTS).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Тақырыбы / Бөлімі:</label>
                <input
                  type="text"
                  value={uploadTopic}
                  onChange={(e) => setUploadTopic(e.target.value)}
                  placeholder="Мысалы: Орта ғасырлар тарихы"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Жыл / Нұсқа:</label>
                <input
                  type="text"
                  value={uploadYear}
                  onChange={(e) => setUploadYear(e.target.value)}
                  placeholder="2025"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            {/* File input */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Файл таңдаңыз (PDF, TXT, DOCX):</label>
              <input
                type="file"
                accept=".pdf,.txt,.docx,.png,.jpg,.jpeg"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-300"
              />
            </div>

            {/* Text input fallback */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Немесе мәтінді тікелей қойыңыз:</label>
              <textarea
                value={uploadText}
                onChange={(e) => setUploadText(e.target.value)}
                placeholder="Сұрақтар немесе оқулық мәтінін осында көшіріп қойыңыз..."
                className="w-full h-32 p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
              />
            </div>

            <button
              onClick={handleParseSource}
              disabled={isParsingSource}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2"
            >
              {isParsingSource ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>{isParsingSource ? 'Құжат талдануда (AI)...' : 'Материалды талдау & Сұрақтарды шығару'}</span>
            </button>
          </div>

          {/* Parsed questions preview */}
          {parsedSourceQuestions.length > 0 && (
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <h4 className="text-sm font-black text-white flex items-center gap-2">
                <span>Табылған сұрақтар ({parsedSourceQuestions.length})</span>
              </h4>

              <div className="space-y-3">
                {parsedSourceQuestions.map((pq, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">№{i + 1}. {pq.topicName}</span>
                      <div className="flex gap-2">
                        {pq.needsReview && (
                          <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold text-[10px]">
                            ⚠️ Тексеру қажет
                          </span>
                        )}
                        <button
                          onClick={() => handleSaveParsedQuestion(pq, !pq.needsReview)}
                          className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-black text-xs hover:bg-amber-400"
                        >
                          Базаға қосу
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-white">{pq.questionText}</p>
                    <div className="grid sm:grid-cols-2 gap-2 text-xs">
                      {pq.options.map((opt: any) => (
                        <div
                          key={opt.id}
                          className={`p-2 rounded-lg border ${
                            opt.id === pq.correctAnswer
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 font-bold'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          {opt.id}) {opt.text}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: MOCK EXAM VARIANT GENERATOR */}
      {/* ======================================================== */}
      {activeTab === 'variants' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-400" />
              <span>🎯 Жаңа нұсқа жасау (Автоматты құрастыру)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Базадағы тексерілген сұрақтар мен емтихан спецификациясы (Blueprint) негізінде жаңа 120 сұрақтық бірегей нұсқаны автоматты құрастырыңыз.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Профильдік пәндер жұбы:
                </label>
                <select
                  value={selectedPairKey}
                  onChange={(e) => setSelectedPairKey(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
                >
                  {POPULAR_PROFILE_PAIRS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Спецификация форматы:
                </label>
                <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-300">
                  {blueprint?.title || 'ҰБТ 2025/2026 стандарты'} (120 сұрақ, 140 балл)
                </div>
              </div>
            </div>

            <button
              onClick={handleAssembleVariant}
              disabled={isAssemblingVariant}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow"
            >
              {isAssemblingVariant ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
              <span>{isAssemblingVariant ? 'Нұсқа құрастырылуда...' : 'Жаңа нұсқа жасау (Assemble Variant)'}</span>
            </button>

            {variantAssembleMessage && (
              <div className="p-3 rounded-xl bg-slate-800 border border-amber-500/30 text-xs text-amber-300 whitespace-pre-line font-medium">
                {variantAssembleMessage}
              </div>
            )}
          </div>

          {/* Variants List */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <h4 className="text-sm font-black text-white">
              Дайын нұсқалар тізімі ({variants.length})
            </h4>

            {variants.length === 0 ? (
              <p className="text-xs text-slate-400">Әзірге нұсқалар жоқ. Жоғарыдағы батырмамен алғашқы нұсқаны жасаңыз.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {variants.map((v) => (
                  <div key={v.id} className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{v.title}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                        {v.totalQuestions} сұрақ
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Профиль: {v.profileSubjectNames}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Question Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Сұрақты өңдеу</h3>
              <button
                onClick={() => setEditingQuestion(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Сұрақ мәтіні:</label>
              <textarea
                value={editingQuestion.questionText}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, questionText: e.target.value })}
                className="w-full h-24 p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300">Жауап нұсқалары және дұрыс жауап:</label>
              {editingQuestion.options.map((opt, idx) => (
                <div key={opt.id} className="flex items-center gap-2">
                  <span className="w-8 text-center text-xs font-bold text-slate-300">{opt.id})</span>
                  <input
                    type="text"
                    value={opt.text}
                    onChange={(e) => {
                      const updatedOpts = [...editingQuestion.options];
                      updatedOpts[idx] = { ...opt, text: e.target.value };
                      setEditingQuestion({ ...editingQuestion, options: updatedOpts });
                    }}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={editingQuestion.correctAnswer === opt.id}
                    onChange={() => setEditingQuestion({ ...editingQuestion, correctAnswer: opt.id })}
                    className="w-4 h-4 text-amber-500"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Түсіндірме (Explanation):</label>
              <textarea
                value={editingQuestion.explanation}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, explanation: e.target.value })}
                className="w-full h-20 p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Болдырмау
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black"
              >
                Сақтау
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
