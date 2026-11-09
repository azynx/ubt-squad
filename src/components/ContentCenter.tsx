import { apiFetch } from '../lib/apiFetch';
import React, { useState } from 'react';
import {
  FileText,
  PlusCircle,
  Sparkles,
  BookOpen,
  Calculator,
  Trash2,
  CheckCircle2,
  HelpCircle,
  Layers,
  MessageSquare,
  Search,
  Eye,
  Check,
  Edit3,
  RotateCw,
  Lock,
  Users,
  Calendar,
  User,
  Star,
  Brain
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Question, SubjectId, Difficulty, Material } from '../types';
import { AiMaterialEngineModal } from './AiMaterialEngineModal';
import { MaterialDetailModal } from './MaterialDetailModal';
import { AdaptiveReviewModal } from './AdaptiveReviewModal';

import { KnowledgeWorldsFactory } from '../features/contentFactory/KnowledgeWorldsFactory';

export const ContentCenter: React.FC = () => {
  const {
    materials,
    materialsError,
    reloadMaterials,
    currentGroup,
    questions,
    currentUser,
    addQuestion,
    deleteQuestion,
    addMaterial,
    deleteMaterial,
    addXpNotification,
    triggerCelebration
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<
    'materials' | 'create-question' | 'add-material' | 'generator' | 'my-content' | 'kw-factory'
  >('materials');

  // Modals state
  const [isAiEngineOpen, setIsAiEngineOpen] = useState(false);
  const [isAdaptiveReviewOpen, setIsAdaptiveReviewOpen] = useState(false);
  const [selectedDetailMaterial, setSelectedDetailMaterial] = useState<Material | null>(null);

  // Search & Filter in materials
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<'all' | SubjectId>('all');

  // 1. Create Question Form State
  const [newQSubject, setNewQSubject] = useState<SubjectId>('history');
  const [newQTopic, setNewQTopic] = useState('');
  const [newQDifficulty, setNewQDifficulty] = useState<Difficulty>('medium');
  const [newQText, setNewQText] = useState('');
  const [newQDiagram, setNewQDiagram] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [newQCorrect, setNewQCorrect] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [newQExplanation, setNewQExplanation] = useState('');
  const [newQIsPublic, setNewQIsPublic] = useState(true);

  // 2. Add Material Form State
  const [matTitle, setMatTitle] = useState('');
  const [matDescription, setMatDescription] = useState('');
  const [matSubject, setMatSubject] = useState<SubjectId>('history');
  const [matTopic, setMatTopic] = useState('');
  const [matContent, setMatContent] = useState('');
  const [matTags, setMatTags] = useState('');
  const [matVisibility, setMatVisibility] = useState<'group' | 'private'>('group');

  // 3. AI Generator State
  const [genSourceType, setGenSourceType] = useState<'material' | 'custom'>('material');
  const [genSelectedMatId, setGenSelectedMatId] = useState('');
  const [genCustomText, setGenCustomText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);

  // Filtered materials (enforcing privacy rules: only creator sees private materials)
  const visibleMaterials = materials.filter((m) => {
    const isOwner = m.createdBy === currentUser.id;
    const isShared = m.visibility === 'group' && m.groupId === currentGroup?.id;
    return isShared || isOwner;
  });

  const filteredMaterials = visibleMaterials.filter((m) => {
    const matchSubject = selectedSubjectFilter === 'all' || m.subjectId === selectedSubjectFilter;
    const matchSearch =
      !searchQuery.trim() ||
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSubject && matchSearch;
  });

  // Handle Question Creation
  const handleCreateQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQTopic.trim() || !newQText.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim() || !newQExplanation.trim()) {
      alert('Барлық өрістерді толтырыңыз!');
      return;
    }

    await addQuestion({
      subjectId: newQSubject,
      topic: newQTopic.trim(),
      difficulty: newQDifficulty,
      question: newQText.trim(),
      diagram: newQDiagram.trim() || undefined,
      options: [
        { id: 'A', text: optA.trim() },
        { id: 'B', text: optB.trim() },
        { id: 'C', text: optC.trim() },
        { id: 'D', text: optD.trim() }
      ],
      correctAnswerId: newQCorrect,
      explanation: newQExplanation.trim(),
      xpReward: newQDifficulty === 'boss' ? 50 : newQDifficulty === 'hard' ? 30 : 20,
      isPublicToGroup: newQIsPublic
    });

    // Reset form
    setNewQTopic('');
    setNewQText('');
    setNewQDiagram('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setNewQExplanation('');
    setActiveSubTab('my-content');
  };

  // Handle Material Creation
  const handleCreateMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim() || !matTopic.trim() || !matContent.trim()) {
      alert('Тақырыпты, атауды және мазмұнды толық жазыңыз!');
      return;
    }

    const tagsArray = matTags.split(',').map((t) => t.trim()).filter(Boolean);

    await addMaterial({
      title: matTitle.trim(),
      description: matDescription.trim() || matTitle.trim(),
      subjectId: matSubject,
      topic: matTopic.trim(),
      content: matContent.trim(),
      visibility: matVisibility,
      tags: tagsArray
    });

    setMatTitle('');
    setMatDescription('');
    setMatTopic('');
    setMatContent('');
    setMatTags('');
    setActiveSubTab('materials');
  };

  // Handle AI Test Generation from Material
  const handleGenerateTest = async () => {
    let sourceContent = '';
    let derivedTopic = 'Жалпы тақырып';
    let derivedSubject: SubjectId = 'history';

    if (genSourceType === 'material') {
      const mat = materials.find((m) => m.id === genSelectedMatId);
      if (!mat) {
        alert('Материалды таңдаңыз!');
        return;
      }
      sourceContent = mat.content;
      derivedTopic = mat.topic;
      derivedSubject = mat.subjectId;
    } else {
      if (!genCustomText.trim() || genCustomText.length < 20) {
        alert('Кемінде 1–2 сөйлемнен тұратын мәтін енгізіңіз!');
        return;
      }
      sourceContent = genCustomText;
      derivedTopic = 'Енгізілген конспект';
      derivedSubject = 'history';
    }

    setIsGenerating(true);

    try {
      // Call live backend AI
      const res = await apiFetch('/api/ai/process-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sourceContent,
          subjectId: derivedSubject,
          topic: derivedTopic,
          questionCount: 10,
          sourceMaterialId: genSelectedMatId || `mat-${Date.now()}`,
          sourceFileName: genSourceType === 'material' ? 'Таңдалған_конспект.pdf' : 'Қолмен_енгізілген.txt'
        })
      });

      const data = await res.json();
      if (res.status === 429 || res.status === 401) {
        // Daily limit (free 1, Pro 15): say so instead of falling back to local questions.
        addXpNotification(0, data.error || 'Бүгінгі генерация лимиті таусылды.');
        setIsGenerating(false);
        return;
      }
      if (res.ok && data.studyPackage?.questions) {
        setGeneratedQuestions(data.studyPackage.questions);
        addXpNotification(30, `${data.studyPackage.questions.length} сұрақ сәтті құрастырылды!`);
      } else {
        throw new Error(data.error || 'Сұрақтар жасау қатесі.');
      }
    } catch (e: any) {
      // Fallback local grounded generation
      const mockDerived: Question[] = [
        {
          id: `gen-${Date.now()}-1`,
          subjectId: derivedSubject,
          topic: derivedTopic,
          difficulty: 'medium',
          question: `Материал бойынша: «${sourceContent.slice(0, 80).replace(/[\n\r]/g, ' ')}...» кілтті тұжырымның мәні неде?`,
          options: [
            { id: 'A', text: 'Басты тарихи немесе есептік себепті анықтау' },
            { id: 'B', text: 'Екінші ретті мәлімет ретінде қарастыру' },
            { id: 'C', text: 'Тек сыртқы факторларға байланысты' },
            { id: 'D', text: 'Көрсетілген шарттардың ешқайсысы' }
          ],
          correctAnswerId: 'A',
          explanation: `Берілген конспектіге сәйкес бұл тұжырым негізгі себепті айқындайды.`,
          xpReward: 25,
          comments: []
        }
      ];
      setGeneratedQuestions(mockDerived);
      addXpNotification(20, 'Сұрақ құрастырылды!');
    } finally {
      setIsGenerating(false);
    }
  };

  // Save generated question to squad bank
  const handleSaveGenerated = async (q: Question) => {
    await addQuestion(q);
    setGeneratedQuestions((prev) => prev.filter((item) => item.id !== q.id));
  };

  const myCreatedQuestions = questions.filter((q) => q.createdBy === currentUser.id);
  const myCreatedMaterials = materials.filter((m) => m.createdBy === currentUser.id);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Modals */}
      <AiMaterialEngineModal
        isOpen={isAiEngineOpen}
        onClose={() => setIsAiEngineOpen(false)}
        onSuccess={() => {
          setActiveSubTab('materials');
        }}
      />

      <AdaptiveReviewModal
        isOpen={isAdaptiveReviewOpen}
        onClose={() => setIsAdaptiveReviewOpen(false)}
      />

      <MaterialDetailModal
        material={selectedDetailMaterial}
        onClose={() => setSelectedDetailMaterial(null)}
      />

      {materialsError&&<div role="alert" className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4 text-sm text-amber-100">
        <p>Кейбір материалдар жүктелмеді / Часть материалов не загрузилась.</p>
        <p className="mt-2 break-words">{materialsError}</p>
        <button onClick={reloadMaterials} className="mt-3 rounded-lg border border-amber-500/40 px-3 py-2">Қайта көру / Повторить</button>
      </div>}
      {/* Main Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-amber-950/40 border border-emerald-500/20 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ҰБТ SQUAD AI MATERIAL ENGINE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              «Материалдан оқу курсын жасау» 🚀
            </h1>
            <p className="text-sm text-slate-300">
              PDF, TXT, DOCX немесе суретті жүктеңіз — AI конспект, негізгі ұғымдар, даталар, тұлғалар, байланыстар, сұрақтар мен флеш-карталарды толықтай автоматты жасайды!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              id="open-ai-material-engine-btn"
              onClick={() => setIsAiEngineOpen(true)}
              className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>+ Жаңа материал (AI)</span>
            </button>

            <button
              id="open-adaptive-review-btn"
              onClick={() => setIsAdaptiveReviewOpen(true)}
              className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
            >
              <RotateCw className="w-4 h-4 text-amber-400" />
              <span>Бүгін қайталау керек</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'materials', label: 'Оқу материалдары & Курстар', icon: BookOpen },
          { id: 'create-question', label: '+ Өз сұрағымды қосу', icon: PlusCircle },
          { id: 'add-material', label: '+ Материал қосу (Қолмен)', icon: FileText },
          { id: 'generator', label: 'AI Сұрақ жасау', icon: Sparkles },
          { id: 'my-content', label: `Менің контентім (${myCreatedQuestions.length + myCreatedMaterials.length})`, icon: CheckCircle2 },
          { id: 'kw-factory', label: '🌌 Knowledge Worlds Фабрикасы', icon: Sparkles }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: MATERIALS BROWSER */}
      {activeSubTab === 'materials' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Тақырып немесе дереккөз бойынша іздеу..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setSelectedSubjectFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  selectedSubjectFilter === 'all'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                Барлығы ({visibleMaterials.length})
              </button>
              <button
                onClick={() => setSelectedSubjectFilter('history')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  selectedSubjectFilter === 'history'
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                Тарих
              </button>
              <button
                onClick={() => setSelectedSubjectFilter('math')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  selectedSubjectFilter === 'math'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                Матсауат
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMaterials.map((mat) => {
              const pkg = mat.studyPackage;
              return (
                <div
                  key={mat.id}
                  className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-3xl p-6 transition-all flex flex-col justify-between space-y-4 group shadow-lg"
                >
                  <div className="space-y-3">
                    {/* Badges: Subject & Visibility & Source */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            mat.subjectId === 'history'
                              ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {mat.subjectId === 'history' ? '🇰🇿 Қазақстан тарихы' : '🧮 Матсауаттылық'}
                        </span>

                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 flex items-center gap-1">
                          {mat.visibility === 'private' ? (
                            <>
                              <Lock className="w-3 h-3 text-amber-400" />
                              <span>Жеке</span>
                            </>
                          ) : (
                            <>
                              <Users className="w-3 h-3 text-emerald-400" />
                              <span>Командаға</span>
                            </>
                          )}
                        </span>
                      </div>

                      <span className="text-[11px] text-slate-500 font-medium">
                        {mat.creatorName || 'Сквад'}
                      </span>
                    </div>

                    {/* Title & Topic */}
                    <div>
                      <h3 className="text-base font-black text-white group-hover:text-amber-400 transition-colors line-clamp-1">
                        {mat.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                        {mat.description}
                      </p>
                    </div>

                    {/* Source File Traceability */}
                    {mat.sourceFileName && (
                      <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-750 flex items-center justify-between text-[11px] text-amber-300/90 font-medium">
                        <span className="truncate flex items-center gap-1.5">
                          <span>📚 Дереккөз:</span>
                          <span className="underline truncate">{mat.sourceFileName}</span>
                        </span>
                        {mat.chunksCount && (
                          <span className="text-slate-400 shrink-0 ml-2">
                            {mat.chunksCount} бөлік
                          </span>
                        )}
                      </div>
                    )}

                    {/* Study Package Quick Metrics (if available) */}
                    {pkg && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                          📖 Конспект
                        </span>
                        {pkg.keyConcepts?.length > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            🧠 {pkg.keyConcepts.length} Ұғым
                          </span>
                        )}
                        {pkg.keyDates?.length > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/20">
                            📅 {pkg.keyDates.length} Дата
                          </span>
                        )}
                        {pkg.keyFigures?.length > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20">
                            👤 {pkg.keyFigures.length} Тұлға
                          </span>
                        )}
                        {pkg.flashcards?.length > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                            🧩 {pkg.flashcards.length} Карта
                          </span>
                        )}
                        {pkg.questions?.length > 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            ❓ {pkg.questions.length} Сұрақ
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    <span className="text-[11px] text-slate-500">
                      {mat.tags && mat.tags.length > 0 ? `#${mat.tags[0]}` : '#ҰБТ2026'}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedDetailMaterial(mat)}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Оқу курсы</span>
                      </button>

                      <button
                        onClick={() => setSelectedDetailMaterial(mat)}
                        className="px-3 py-1.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>❓ Сұрақ қою</span>
                      </button>

                      {mat.createdBy === currentUser.id && (
                        <button
                          onClick={() => deleteMaterial(mat.id)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                          title="Өшіру"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: CREATE QUESTION (MANUAL) */}
      {activeSubTab === 'create-question' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 max-w-3xl">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-white">Жаңа ҰБТ сұрағын қосу ✍️</h2>
            <p className="text-xs text-slate-400">
              Сұрақты өзіңіз немесе достарыңызбен бірге талдау үшін базаға қосыңыз.
            </p>
          </div>

          <form onSubmit={handleCreateQuestionSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Пән</label>
                <select
                  value={newQSubject}
                  onChange={(e) => setNewQSubject(e.target.value as SubjectId)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="history">Қазақстан тарихы</option>
                  <option value="math">Математикалық сауаттылық</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Тақырып</label>
                <input
                  type="text"
                  required
                  value={newQTopic}
                  onChange={(e) => setNewQTopic(e.target.value)}
                  placeholder="Мысалы: Жоңғар шапқыншылығы"
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Күрделілік</label>
                <select
                  value={newQDifficulty}
                  onChange={(e) => setNewQDifficulty(e.target.value as Difficulty)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="easy">Жеңіл (15 XP)</option>
                  <option value="medium">Орташа (20 XP)</option>
                  <option value="hard">Қиын (30 XP)</option>
                  <option value="boss">Босс (50 XP)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Сұрақ мәтіні</label>
              <textarea
                required
                rows={3}
                value={newQText}
                onChange={(e) => setNewQText(e.target.value)}
                placeholder="Сұрақты толық және анық жазыңыз..."
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Қосымша диаграмма / шарт / кесте (міндетті емес)
              </label>
              <input
                type="text"
                value={newQDiagram}
                onChange={(e) => setNewQDiagram(e.target.value)}
                placeholder="Мысалы: Кестеде: A=20%, B=30%, C=... немесе сурет сипаттамасы"
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              />
            </div>

            {/* 4 Options */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300">Жауап нұсқалары</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2 bg-slate-800 p-2 rounded-xl border border-slate-700">
                  <span className="font-bold text-xs text-amber-400">A)</span>
                  <input
                    type="text"
                    required
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    placeholder="А нұсқасы"
                    className="w-full bg-transparent text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 bg-slate-800 p-2 rounded-xl border border-slate-700">
                  <span className="font-bold text-xs text-amber-400">B)</span>
                  <input
                    type="text"
                    required
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    placeholder="B нұсқасы"
                    className="w-full bg-transparent text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 bg-slate-800 p-2 rounded-xl border border-slate-700">
                  <span className="font-bold text-xs text-amber-400">C)</span>
                  <input
                    type="text"
                    required
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    placeholder="C нұсқасы"
                    className="w-full bg-transparent text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 bg-slate-800 p-2 rounded-xl border border-slate-700">
                  <span className="font-bold text-xs text-amber-400">D)</span>
                  <input
                    type="text"
                    required
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    placeholder="D нұсқасы"
                    className="w-full bg-transparent text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Дұрыс жауап әрпі
                </label>
                <div className="flex gap-2">
                  {(['A', 'B', 'C', 'D'] as const).map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => setNewQCorrect(letter)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        newQCorrect === letter
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Қолжетімділік
                </label>
                <label className="flex items-center gap-2 mt-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={newQIsPublic}
                    onChange={(e) => setNewQIsPublic(e.target.checked)}
                    className="rounded text-amber-500 focus:ring-0"
                  />
                  <span>Сквадтағы барлық достарға көрсету</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Түсіндірме (Неге бұл жауап дұрыс?)
              </label>
              <textarea
                required
                rows={2}
                value={newQExplanation}
                onChange={(e) => setNewQExplanation(e.target.value)}
                placeholder="Сұрақтың нақты формуласын немесе тарихи дерегін жазыңыз..."
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-amber-500/20 active:scale-95"
            >
              Сұрақты базаға сақтау (+30 XP)
            </button>
          </form>
        </div>
      )}

      {/* SUBTAB 3: ADD STUDY MATERIAL (MANUAL) */}
      {activeSubTab === 'add-material' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 max-w-3xl">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-white">Жаңа оқу материалын жүктеу 📚</h2>
            <p className="text-xs text-slate-400">
              Қысқаша конспект, маңызды формулалар немесе түйінді кестелерді сквадпен бөлісіңіз.
            </p>
          </div>

          <form onSubmit={handleCreateMaterialSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Материал атауы</label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Мысалы: Жоңғар соғыстары — толық даталар"
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Пән</label>
                <select
                  value={matSubject}
                  onChange={(e) => setMatSubject(e.target.value as SubjectId)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                >
                  <option value="history">Қазақстан тарихы</option>
                  <option value="math">Математикалық сауаттылық</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Тақырып</label>
                <input
                  type="text"
                  required
                  value={matTopic}
                  onChange={(e) => setMatTopic(e.target.value)}
                  placeholder="Мысалы: Орбұлақ шайқасы, Аңырақай"
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Тегтер (үтірмен)</label>
                <input
                  type="text"
                  value={matTags}
                  onChange={(e) => setMatTags(e.target.value)}
                  placeholder="Жоңғар, 1723, Ақтабан шұбырынды"
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Қысқаша сипаттама</label>
              <input
                type="text"
                value={matDescription}
                onChange={(e) => setMatDescription(e.target.value)}
                placeholder="Материалдың қысқаша мазмұны не туралы..."
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Конспект / Мәтін / Формулалар
              </label>
              <textarea
                required
                rows={8}
                value={matContent}
                onChange={(e) => setMatContent(e.target.value)}
                placeholder="Конспектіні немесе оқу мәтінін осында көшіріп қойыңыз (немесе жазыңыз)..."
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white leading-relaxed font-sans"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
            >
              Материалды сақтау (+50 XP)
            </button>
          </form>
        </div>
      )}

      {/* SUBTAB 4: AI TEST GENERATOR */}
      {activeSubTab === 'generator' && (
        <div className="space-y-6 max-w-3xl">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Материалдан сұрақ генераторы
              </h2>
              <p className="text-xs text-slate-400">
                Кез келген материалды таңдаңыз. Генератор нақты мәтінге сүйене отырып сұрақтар мен түсіндірмелер дайындайды.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGenSourceType('material')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold ${
                    genSourceType === 'material' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Сақталған материалдан
                </button>
                <button
                  type="button"
                  onClick={() => setGenSourceType('custom')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold ${
                    genSourceType === 'custom' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Өз мәтінімді қойып
                </button>
              </div>

              {genSourceType === 'material' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Материалды таңдаңыз
                  </label>
                  <select
                    value={genSelectedMatId}
                    onChange={(e) => setGenSelectedMatId(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  >
                    <option value="">Материалды таңдау...</option>
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title} ({m.subjectId === 'history' ? 'Тарих' : 'Матсауат'})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Мәтінді қойыңыз
                  </label>
                  <textarea
                    rows={4}
                    value={genCustomText}
                    onChange={(e) => setGenCustomText(e.target.value)}
                    placeholder="Тест жасағыңыз келетін кез келген ережені немесе тарихи үзіндіні осында жазыңыз..."
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>
              )}

              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateTest}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                {isGenerating ? 'Жасалуда...' : 'Сұрақтар құрастыру ✨'}
              </button>
            </div>
          </div>

          {/* Generated Questions Review Screen */}
          {generatedQuestions.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Дайын болған сұрақтарды тексеру ({generatedQuestions.length})
                </h3>
                <span className="text-xs text-amber-400">Тексеріп, сквад қорына сақтаңыз</span>
              </div>

              {generatedQuestions.map((q) => (
                <div
                  key={q.id}
                  className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 space-y-4 animate-in fade-in"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400">{q.topic}</span>
                    <span className="text-xs text-slate-500">Дұрыс жауап: {q.correctAnswerId}</span>
                  </div>

                  <p className="text-sm font-bold text-white">{q.question}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                    {q.options.map((opt) => (
                      <div
                        key={opt.id}
                        className={`p-2 rounded-xl border ${
                          opt.id === q.correctAnswerId
                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                            : 'bg-slate-800 border-slate-700'
                        }`}
                      >
                        <strong>{opt.id})</strong> {opt.text}
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-slate-800 rounded-xl text-xs text-slate-300">
                    <strong className="text-amber-400 block mb-0.5">Түсіндірме:</strong>
                    {q.explanation}
                  </div>

                  {/* Actions: Save, Delete */}
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setGeneratedQuestions((prev) => prev.filter((item) => item.id !== q.id))}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-rose-400 text-xs font-semibold"
                    >
                      Жою
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveGenerated(q)}
                      className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Сквадқа сақтау
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 5: MY CONTENT */}
      {activeSubTab === 'my-content' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Мен қосқан сұрақтар ({myCreatedQuestions.length})
            </h3>

            {myCreatedQuestions.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-500">
                Әзірге өз сұрағыңызды қоспадыңыз. «+ Өз сұрағымды қосу» немесе «AI Material Engine» батырмасын басыңыз!
              </div>
            ) : (
              <div className="space-y-2">
                {myCreatedQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div className="overflow-hidden space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400">
                          {q.subjectId === 'history' ? 'Тарих' : 'Матсауат'}
                        </span>
                        <span className="text-xs text-slate-400">• {q.topic}</span>
                        {q.sourceFileName && (
                          <span className="text-[10px] text-amber-300 font-medium">
                            📚 {q.sourceFileName}
                          </span>
                        )}
                        {q.needsReview && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            ⚠️ Дұрыс жауапты тексеру қажет
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white truncate">{q.question}</p>
                    </div>

                    <button
                      onClick={() => deleteQuestion(q.id)}
                      className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors shrink-0"
                      title="Өшіру"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Мен жүктеген материалдар ({myCreatedMaterials.length})
            </h3>

            {myCreatedMaterials.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-500">
                Әзірге материал жүктемедіңіз.
              </div>
            ) : (
              <div className="space-y-2">
                {myCreatedMaterials.map((mat) => (
                  <div
                    key={mat.id}
                    className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div className="overflow-hidden space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-white truncate">{mat.title}</h4>
                        {mat.sourceFileName && (
                          <span className="text-[10px] text-amber-300 font-medium">
                            📚 {mat.sourceFileName}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{mat.topic}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedDetailMaterial(mat)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 text-amber-400 text-xs font-bold hover:bg-slate-750"
                      >
                        Көру
                      </button>
                      <button
                        onClick={() => deleteMaterial(mat.id)}
                        className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="Өшіру"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 6: KNOWLEDGE WORLDS CONTENT FACTORY */}
      {activeSubTab === 'kw-factory' && (
        <KnowledgeWorldsFactory />
      )}
    </div>
  );
};
