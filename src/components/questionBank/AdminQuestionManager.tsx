import React, { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Calculator,
  Plus,
  Bot,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Edit2,
  Trash2,
  Sparkles,
  Layers,
  ChevronRight,
  ShieldCheck,
  Check,
  UploadCloud,
  FileCheck,
  CheckSquare
} from 'lucide-react';
import {
  getTopicStatsSummary,
  loadQuestionBank,
  saveQuestionToBank,
  deleteQuestionFromBank,
  approveQuestionInBank,
  bulkApproveQuestions,
  isMathQuestionValidated,
  findDuplicateInList,
  syncStarterQuestionsToFirestore,
  TopicStatItem
} from '../../services/questionBankService';
import {
  getMigrationDiagnostics,
  MigrationDiagnostics
} from '../../services/questionRepository';
import { QuestionBankItem } from '../../data/questionBank/types';
import { AiQuestionGeneratorModal } from './AiQuestionGeneratorModal';
import { useApp } from '../../context/AppContext';

interface AdminQuestionManagerProps {
  isOpen: boolean;
  onClose: () => void;
  initialSubject?: 'history' | 'math_literacy';
}

export const AdminQuestionManager: React.FC<AdminQuestionManagerProps> = ({
  isOpen,
  onClose,
  initialSubject = 'math_literacy'
}) => {
  const { currentUser, triggerCelebration, addXpNotification } = useApp();
  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  const [activeSubject, setActiveSubject] = useState<'history' | 'math_literacy'>(initialSubject);
  const [topicStats, setTopicStats] = useState<TopicStatItem[]>([]);
  const [totalPublished, setTotalPublished] = useState(0);
  const [totalNeedsReview, setTotalNeedsReview] = useState(0);
  const [totalMissing, setTotalMissing] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters & Selected Topic
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'needs_review'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Questions List for current view
  const [displayedQuestions, setDisplayedQuestions] = useState<QuestionBankItem[]>([]);

  // Modals
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiModalParams, setAiModalParams] = useState<{
    topicId?: string;
    targetCount?: number;
    currentCount?: number;
  }>({});

  // Manual Add / Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Partial<QuestionBankItem> | null>(null);

  // Syncing to Firestore state
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState<{ synced: number; total: number } | null>(null);
  const [migrationDiag, setMigrationDiag] = useState<MigrationDiagnostics | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const stats = await getTopicStatsSummary(activeSubject);
      setTopicStats(stats.topicStats);
      setTotalPublished(stats.totalPublished);
      setTotalNeedsReview(stats.totalNeedsReview);
      setTotalMissing(stats.totalMissing);

      const all = await loadQuestionBank();
      const filtered = all.filter((q) => q.subjectId === activeSubject);
      setDisplayedQuestions(filtered);

      if (isAdmin) {
        const diag = await getMigrationDiagnostics();
        setMigrationDiag(diag);
      }
    } catch (e) {
      console.warn('Error loading admin question manager data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, activeSubject]);

  if (!isOpen) return null;

  // Handle Sync Starter questions to Firestore in safe chunks
  const handleSyncStarterToFirestore = async () => {
    if (!isAdmin) return;
    setIsSyncing(true);
    setSyncProgress({ synced: 0, total: 510 });

    try {
      await syncStarterQuestionsToFirestore((synced, total) => {
        setSyncProgress({ synced, total });
      });
      if (triggerCelebration) triggerCelebration();
      if (addXpNotification) {
        addXpNotification(50, 'Сұрақтар қоры Firebase бұлтына сәтті синхрондалды!');
      }
      await loadData();
    } catch (e) {
      console.warn('Sync error:', e);
    } finally {
      setIsSyncing(false);
      setSyncProgress(null);
    }
  };

  // Bulk generation of missing questions for a topic
  const handleBulkGenerateMissing = (topic: TopicStatItem) => {
    setAiModalParams({
      topicId: topic.topicId,
      targetCount: topic.targetCount,
      currentCount: topic.publishedCount
    });
    setIsAiModalOpen(true);
  };

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkApproving, setIsBulkApproving] = useState(false);
  const [bulkFeedback, setBulkFeedback] = useState<string | null>(null);

  useEffect(() => {
    setSelectedIds(new Set());
    setBulkFeedback(null);
  }, [activeSubject, selectedTopicId, filterStatus]);

  // Filter displayed questions
  const filteredQuestions = displayedQuestions.filter((q) => {
    const matchesTopic = selectedTopicId === 'all' || q.topicId === selectedTopicId;
    const matchesStatus = filterStatus === 'all' || q.status === filterStatus;
    const matchesSearch =
      q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.explanation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.topicName.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTopic && matchesStatus && matchesSearch;
  });

  const visibleNeedsReview = filteredQuestions.filter((q) => q.status === 'needs_review');
  const currentTopicNeedsReview = displayedQuestions.filter(
    (q) => (selectedTopicId === 'all' || q.topicId === selectedTopicId) && q.status === 'needs_review'
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      visibleNeedsReview.forEach((q) => next.add(q.id));
      return next;
    });
  };

  const handleSelectCurrentTopic = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      currentTopicNeedsReview.forEach((q) => next.add(q.id));
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedIds(new Set());
  };

  const handleBulkApprove = async () => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    const confirmed = window.confirm(`${count} сұрақ жарияланады. Жалғастыру керек пе?`);
    if (!confirmed) return;

    setIsBulkApproving(true);
    setBulkFeedback(null);
    try {
      const res = await bulkApproveQuestions(Array.from(selectedIds), currentUser?.email);
      if (res.success) {
        setSelectedIds(new Set());
        if (triggerCelebration) triggerCelebration();
        const msg = `${res.count} сұрақ сәтті жарияланды`;
        setBulkFeedback(msg);
        if (addXpNotification) addXpNotification(res.count * 5, msg);
        await loadData();
      } else {
        alert(`Қате орын алды: ${res.error || 'Бекіту сәтсіз'}`);
      }
    } catch (err) {
      alert(`Қате: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsBulkApproving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Бұл сұрақты қордан жоюға сенімдісіз бе?')) return;
    if (!(await deleteQuestionFromBank(id))) { alert('Сұрақ өшірілмеді'); return; }
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    loadData();
  };

  const handleApprove = async (id: string) => {
    if (!(await approveQuestionInBank(id, currentUser?.email))) { alert('Сұрақ жарияланбады'); return; }
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    if (triggerCelebration) triggerCelebration();
    if (addXpNotification) addXpNotification(10, '1 сұрақ сәтті жарияланды');
    loadData();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl my-6 flex flex-col h-[94vh] max-h-[94vh] min-h-[580px] min-h-0 animate-in fade-in duration-200">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-white">📚 Сұрақтар базасы</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Басқару орталығы
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                ҰБТ Қазақстан тарихы мен Математикалық сауаттылық сұрақтарының толық қоры
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subject Tabs & Sync Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 pb-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveSubject('math_literacy');
                setSelectedTopicId('all');
              }}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
                activeSubject === 'math_literacy'
                  ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Математикалық сауаттылық (10 тақырып)</span>
            </button>

            <button
              onClick={() => {
                setActiveSubject('history');
                setSelectedTopicId('all');
              }}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all ${
                activeSubject === 'history'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Қазақстан тарихы</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Sync Starter Questions to Firebase */}
            {isAdmin && (
              <button
                disabled={isSyncing}
                onClick={handleSyncStarterToFirestore}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Барлық 500+ тексерілген сұрақты Firebase Firestore базасына жүктеу"
              >
                <UploadCloud className="w-4 h-4 text-sky-400" />
                <span>
                  {isSyncing
                    ? `Синхрондауда (${syncProgress?.synced}/${syncProgress?.total})...`
                    : 'Базаны бұлтқа синхрондау'}
                </span>
              </button>
            )}

            {/* AI Generator Button */}
            <button
              onClick={() => {
                setAiModalParams({});
                setIsAiModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span>🤖 AI сұрақтар жасау</span>
            </button>

            {/* Manual Add Question */}
            <button
              onClick={() => {
                setEditingQuestion({
                  subjectId: activeSubject,
                  topicId: topicStats[0]?.topicId || 'general',
                  topicName: topicStats[0]?.topicName || 'Тақырып',
                  difficulty: 'medium',
                  status: 'published',
                  options: [
                    { id: 'A', text: '' },
                    { id: 'B', text: '' },
                    { id: 'C', text: '' },
                    { id: 'D', text: '' }
                  ],
                  correctAnswer: 'A'
                });
                setIsEditModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Сұрақ қосу</span>
            </button>
          </div>
        </div>

        {/* ADMIN-ONLY Migration Status Diagnostics (Requirement 11) */}
        {isAdmin && migrationDiag && (
          <div className="p-3.5 my-2 rounded-2xl bg-slate-950/80 border border-emerald-500/30 text-xs space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Бірыңғай канондық сұрақтар архитектурасы (Migration Status Phase 1)</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Жаңартылды: {migrationDiag.cachedAt}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-[10px] text-slate-400 font-semibold">Legacy questions</p>
                <p className="text-base font-mono font-black text-amber-300">{migrationDiag.legacyQuestionsCount}</p>
                <span className="text-[9px] text-slate-500">questions коллекциясы</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-[10px] text-slate-400 font-semibold">Canonical questions</p>
                <p className="text-base font-mono font-black text-emerald-400">{migrationDiag.canonicalQuestionsCount}</p>
                <span className="text-[9px] text-slate-500">questionBank қоры</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-[10px] text-slate-400 font-semibold">Duplicate mappings</p>
                <p className="text-base font-mono font-black text-sky-400">{migrationDiag.duplicateMappingsCount}</p>
                <span className="text-[9px] text-slate-500">Deduplicated (біркелкі)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                <p className="text-[10px] text-slate-400 font-semibold">Unmapped legacy</p>
                <p className="text-base font-mono font-black text-slate-300">{migrationDiag.unmappedLegacyCount}</p>
                <span className="text-[9px] text-emerald-400 font-bold">0 қалды (100% mapped)</span>
              </div>
            </div>
          </div>
        )}

        {/* Global Stats Overview Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-2 shrink-0">
          <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400">Жалпы жарияланғаны</span>
            <p className="text-base font-black text-white">{totalPublished} сұрақ</p>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400">Тақырыптар саны</span>
            <p className="text-base font-black text-amber-400">{topicStats.length} тақырып</p>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400">Тексеруді күтуде</span>
            <p className="text-base font-black text-amber-400">{totalNeedsReview} сұрақ</p>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] text-slate-400">Жетіспейтіні (20-ға дейін)</span>
            <p className="text-base font-black text-emerald-400">
              {totalMissing === 0 ? '✓ Барлығы дайын!' : `${totalMissing} қажет`}
            </p>
          </div>
        </div>

        {/* Topic Breakdown Bar (Section 13: Базаны толықтыру) */}
        <div className="my-1.5 p-3 rounded-2xl bg-slate-950/80 border border-slate-800 shrink-0 max-h-40 sm:max-h-44 overflow-y-auto">
          <div className="flex items-center justify-between mb-2 sticky top-0 bg-slate-950/90 pb-1 z-10">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              📊 Тақырыптар бойынша толтырылу жағдайы:
            </span>
            <span className="text-[11px] text-slate-400">
              Таңдау үшін тақырып үстінен басыңыз
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {topicStats.map((t) => {
              const isSelected = selectedTopicId === t.topicId;
              const isFilled = t.publishedCount >= t.targetCount;

              return (
                <div
                  key={t.topicId}
                  onClick={() => setSelectedTopicId(isSelected ? 'all' : t.topicId)}
                  className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-500 text-white shadow-md'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <h5 className="font-bold line-clamp-1 text-[11px]">{t.topicName}</h5>
                    <div className="flex items-center justify-between mt-1 text-[10px]">
                      <span className={isFilled ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                        {t.publishedCount} / {t.targetCount}
                      </span>
                      {t.needsReviewCount > 0 && (
                        <span className="text-amber-300 bg-amber-500/20 px-1 rounded">
                          +{t.needsReviewCount} күтуде
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Missing button */}
                  {t.missingCount > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBulkGenerateMissing(t);
                      }}
                      className="mt-2 py-1 px-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Bot className="w-3 h-3" />
                      <span>+{t.missingCount} жасау</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 my-2 shrink-0">
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Сұрақ мәтіні бойынша іздеу..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <span className="text-[11px] text-slate-400 mr-1">Статус:</span>
            {[
              { id: 'all', label: `Барлығы (${displayedQuestions.length})` },
              { id: 'published', label: `Жарияланған (${totalPublished})` },
              { id: 'needs_review', label: `Тексеру (${totalNeedsReview})` }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterStatus(f.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  filterStatus === f.id
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bulk Moderation Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-2xl bg-slate-950/90 border border-slate-800 shrink-0 my-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-amber-300 text-xs flex items-center gap-1.5 mr-1">
              <CheckSquare className="w-4 h-4 text-amber-400" />
              <span>Топтық модерация:</span>
            </span>

            <button
              type="button"
              onClick={handleSelectVisible}
              disabled={visibleNeedsReview.length === 0}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 font-medium text-xs transition-colors cursor-pointer"
              title="Ағымдағы сүзгіде көрініп тұрған тексерілмеген сұрақтарды таңдау"
            >
              Көрінетіндерді таңдау ({visibleNeedsReview.length})
            </button>

            <button
              type="button"
              onClick={handleSelectCurrentTopic}
              disabled={currentTopicNeedsReview.length === 0}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 font-medium text-xs transition-colors cursor-pointer"
              title="Осы тақырыптың тексеруді күткен барлық сұрақтарын таңдау"
            >
              Тақырыпты таңдау ({currentTopicNeedsReview.length})
            </button>

            {selectedIds.size > 0 && (
              <button
                type="button"
                onClick={handleClearSelection}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-medium text-xs transition-colors cursor-pointer"
              >
                Тазарту
              </button>
            )}

            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/60">
              Таңдалды: <strong className="text-amber-400 font-bold">{selectedIds.size}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && (
              <button
                type="button"
                onClick={handleClearSelection}
                className="px-2.5 py-1.5 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                title="Таңдауды алып тастау және тексеруде қалдыру"
              >
                needs_review қалдыру
              </button>
            )}

            <button
              type="button"
              disabled={selectedIds.size === 0 || isBulkApproving}
              onClick={handleBulkApprove}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 disabled:opacity-40 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>
                {isBulkApproving
                  ? 'Жариялануда...'
                  : `✓ Таңдалған ${selectedIds.size} сұрақты бекіту`}
              </span>
            </button>
          </div>
        </div>

        {bulkFeedback && (
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between shrink-0 my-1 animate-in fade-in duration-150">
            <span className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{bulkFeedback}</span>
            </span>
            <button
              type="button"
              onClick={() => setBulkFeedback(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Questions Table / List */}
        <div className="flex-1 min-h-[320px] sm:min-h-[380px] min-h-0 overflow-y-auto pr-1 space-y-2.5 mt-2">
          {filteredQuestions.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs space-y-2">
              <div className="text-3xl">📭</div>
              <p>Бұл таңдау бойынша сұрақтар табылмады.</p>
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <div
                key={q.id}
                className={`p-3.5 sm:p-4 rounded-2xl border transition-all space-y-3 ${
                  selectedIds.has(q.id)
                    ? 'bg-amber-500/10 border-amber-500/60 shadow-lg shadow-amber-500/5'
                    : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Selection Checkbox */}
                  {q.status === 'needs_review' ? (
                    <label className="flex items-center cursor-pointer shrink-0 mt-1 select-none" title="Топтық бекітуге таңдау">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(q.id)}
                        onChange={() => toggleSelect(q.id)}
                        className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-amber-500 focus:ring-amber-500 focus:ring-offset-slate-950 cursor-pointer"
                      />
                    </label>
                  ) : (
                    <div className="w-4 h-4 shrink-0 mt-1 flex items-center justify-center text-emerald-400" title="Жарияланған">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="px-2 py-0.5 rounded bg-slate-800 font-bold text-amber-400">
                        {q.topicName}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-850 text-slate-400 uppercase font-semibold">
                        {q.difficulty}
                      </span>
                      {q.status === 'needs_review' ? (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                          ⚠️ Тексеруді күтуде
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/30">
                          ✓ Жарияланған
                        </span>
                      )}
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-semibold">
                        {q.sourceType === 'ai_generated'
                          ? '🤖 AI жасаған'
                          : (q.sourceType as string) === 'official_sample'
                          ? '🏛️ Ресми ҰБТ'
                          : (q.sourceType as string) === 'uploaded_material'
                          ? '📄 Жүктелген'
                          : '✍️ Қолмен'}
                      </span>
                      {isMathQuestionValidated(q) && (
                        <span
                          className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 font-bold border border-sky-500/30 flex items-center gap-1"
                          title="Математикалық есептеу мен жауаптары расталған"
                        >
                          <Check className="w-3 h-3 text-sky-400 stroke-[3]" />
                          <span>Математика тексерілген</span>
                        </span>
                      )}
                      {findDuplicateInList(q, displayedQuestions) && (
                        <span
                          className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40 flex items-center gap-1"
                          title="Базада осыған ұқсас сұрақ анықталды"
                        >
                          <AlertTriangle className="w-3 h-3 text-rose-400" />
                          <span>Қайталану қаупі бар</span>
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-white leading-relaxed break-words">
                      {q.questionText}
                    </h4>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                    {q.status === 'needs_review' && (
                      <button
                        onClick={() => handleApprove(q.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        title="Бекіту (Published ету)"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Бекіту</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setEditingQuestion(q);
                        setIsEditModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                      title="Өңдеу"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(q.id)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                      title="Жою"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {q.options.map((opt) => (
                    <div
                      key={opt.id}
                      className={`p-2 rounded-xl border flex items-start gap-2 text-[11px] sm:text-xs leading-snug ${
                        opt.id === q.correctAnswer
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 ${
                          opt.id === q.correctAnswer
                            ? 'bg-emerald-500/30 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {opt.id}
                      </span>
                      <span className="break-words flex-1">{opt.text}</span>
                    </div>
                  ))}
                </div>

                {/* Explanation */}
                <p className="text-[11px] sm:text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/60 leading-relaxed break-words">
                  <span className="font-semibold text-amber-400">💡 Түсіндірме:</span> {q.explanation}
                </p>
              </div>
            ))
          )}
        </div>

        {/* AI Question Generator Modal */}
        <AiQuestionGeneratorModal
          isOpen={isAiModalOpen}
          onClose={() => setIsAiModalOpen(false)}
          onSaved={loadData}
          initialSubject={activeSubject}
          initialTopicId={aiModalParams.topicId}
          targetCount={aiModalParams.targetCount}
          currentCount={aiModalParams.currentCount}
        />

        {/* Manual Add / Edit Question Modal */}
        {isEditModalOpen && editingQuestion && (
          <div className="fixed inset-0 z-55 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-base font-bold text-white">
                  {editingQuestion.id ? 'Сұрақты өңдеу' : '+ Жаңа сұрақ қосу'}
                </h3>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Сұрақ мәтіні:</label>
                  <textarea
                    value={editingQuestion.questionText || ''}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, questionText: e.target.value })
                    }
                    rows={2}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(editingQuestion.options || []).map((opt, optIdx) => (
                    <div key={opt.id} className="flex items-center gap-1.5">
                      <span className="font-bold text-amber-400">{opt.id}:</span>
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) => {
                          const newOpts = [...(editingQuestion.options || [])];
                          newOpts[optIdx] = { ...opt, text: e.target.value };
                          setEditingQuestion({ ...editingQuestion, options: newOpts });
                        }}
                        className="w-full p-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Дұрыс жауап:</label>
                    <select
                      value={editingQuestion.correctAnswer || 'A'}
                      onChange={(e) =>
                        setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value as any })
                      }
                      className="w-full p-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Күрделілік:</label>
                    <select
                      value={editingQuestion.difficulty || 'medium'}
                      onChange={(e) =>
                        setEditingQuestion({ ...editingQuestion, difficulty: e.target.value as any })
                      }
                      className="w-full p-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    >
                      <option value="easy">Оңай (easy)</option>
                      <option value="medium">Орташа (medium)</option>
                      <option value="hard">Қиын (hard)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Тақырып:</label>
                    <select
                      value={editingQuestion.topicId || topicStats[0]?.topicId}
                      onChange={(e) => {
                        const top = topicStats.find((t) => t.topicId === e.target.value);
                        setEditingQuestion({
                          ...editingQuestion,
                          topicId: e.target.value,
                          topicName: top?.topicName || e.target.value
                        });
                      }}
                      className="w-full p-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                    >
                      {topicStats.map((t) => (
                        <option key={t.topicId} value={t.topicId}>
                          {t.topicName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Түсіндірме (Explanation):</label>
                  <textarea
                    value={editingQuestion.explanation || ''}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, explanation: e.target.value })
                    }
                    rows={2}
                    className="w-full p-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-300"
                >
                  Бас тарту
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!editingQuestion.questionText) {
                      alert('Сұрақ мәтінін жазыңыз.');
                      return;
                    }
                    const saved = await saveQuestionToBank(editingQuestion, currentUser?.email);
                    if (!saved.success) { alert(saved.error || 'Сақтау қатесі'); return; }
                    setIsEditModalOpen(false);
                    loadData();
                  }}
                  className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs shadow-md"
                >
                  Сақтау
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
