import { LevelPicker } from './LevelPicker';
import React, { useState, useEffect } from 'react';
import {
  Play,
  Calculator,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  PlusCircle,
  HelpCircle,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QuizModal } from './QuizModal';
import { EmptyTopicModal } from './EmptyTopicModal';
import { Question } from '../types';
import {
  MATH_LITERACY_SECTIONS,
  TopicDefinition
} from '../data/questionBank/topicStructure';
import {
  generateTopicPractice,
  generateMixedPractice,
  loadUnifiedQuestionBank,
  getTopicQuestionCount,
  topicLevelSummary,
  type QuestionLevel,
  getQuestionsBySubject
} from '../services/questionRepository';
import { canonicalToQuizQuestion } from '../types/canonicalQuestion';

export const MathSection: React.FC = () => {
  const { mistakes, currentUser } = useApp();
  const isAdmin = currentUser?.email === 'dalelhanali517@gmail.com';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');
  const [activeQuiz, setActiveQuiz] = useState<Question[] | null>(null);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizInfoMessage, setQuizInfoMessage] = useState<string | undefined>(undefined);

  // Empty state modal
  const [emptyTopic, setEmptyTopic] = useState<{ id: string; name: string } | null>(null);

  // Question counts per topic
  const [questionCounts, setQuestionCounts] = useState<Record<string, number>>({});
  const [level, setLevel] = useState<QuestionLevel>('mixed');
  const [loadingBank, setLoadingBank] = useState(true);

  // Load question bank on mount
  useEffect(() => {
    let isMounted = true;
    async function init() {
      await loadUnifiedQuestionBank();
      if (!isMounted) return;

      const counts: Record<string, number> = {};
      MATH_LITERACY_SECTIONS.forEach((section) => {
        section.topics.forEach((top) => {
          counts[top.id] = getTopicQuestionCount('math_literacy', top.id);
        });
      });
      setQuestionCounts(counts);
      setLoadingBank(false);
    }
    init();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter topics
  const allTopics = MATH_LITERACY_SECTIONS.flatMap((s) => s.topics);
  const filteredTopics = allTopics.filter((topic) => {
    const matchesSection = selectedSectionId === 'all' || topic.sectionId === selectedSectionId;
    const matchesSearch =
      topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (topic.description && topic.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSection && matchesSearch;
  });

  // Start Full Test (15 questions)
  const handleStartFullTest = async () => {
    const result = await generateMixedPractice('math_literacy', 15, level);
    if (result.totalAvailable === 0) {
      setEmptyTopic({
        id: 'all',
        name: 'Математикалық сауаттылық — Жалпы тест'
      });
      return;
    }
    setQuizTitle('Математикалық сауаттылық — Толық ҰБТ тесті (15 есеп)');
    setQuizInfoMessage(result.message);
    setActiveQuiz(result.questions);
  };

  // Start Topic Practice (10 questions)
  const handleStartTopic = async (topic: TopicDefinition) => {
    const result = await generateTopicPractice('math_literacy', topic.id, 10, level);

    // 1. ZERO-QUESTION TEST BUG FIX: If 0 questions available, DO NOT open test or show 0/0 results
    if (result.totalAvailable === 0) {
      setEmptyTopic({
        id: topic.id,
        name: topic.name
      });
      return;
    }

    // 2. FEWER QUESTIONS THAN REQUESTED: Do not crash, display notification and use available
    setQuizTitle(`Матсауат: ${topic.name}`);
    setQuizInfoMessage(result.message);
    setActiveQuiz(result.questions);
  };

  // Start Logic Trap / Hard Questions
  const handleStartLogicTrap = async () => {
    const all = await getQuestionsBySubject('math_literacy', { status: 'published' });
    const hard = all.filter((q) => q.difficulty === 'hard');
    const questionsToUse = hard.length > 0 ? hard.slice(0, 10) : all.slice(0, 10);

    if (questionsToUse.length === 0) {
      setEmptyTopic({
        id: 'logic_traps',
        name: 'Логикалық қақпан есептер'
      });
      return;
    }

    setQuizTitle('Матсауат — Логикалық қақпан есептер (Күрделі деңгей)');
    setQuizInfoMessage(undefined);
    setActiveQuiz(questionsToUse.map(canonicalToQuizQuestion));
  };

  const openAdminManager = (topicId?: string) => {
    if ((window as any).__openAdminQuestionManager) {
      (window as any).__openAdminQuestionManager('math_literacy', topicId);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Subject Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-sky-950/40 via-slate-900 to-slate-900 border border-sky-500/20 shadow-xl flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 min-w-0">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">🧮</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-sky-500/10 text-sky-400 font-bold text-xs uppercase tracking-wider border border-sky-500/20">
              ҰБТ Міндетті пән
            </span>
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 font-bold text-xs border border-emerald-500/20">
              4 бөлім • 10 тақырып
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Математикалық сауаттылық</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Сандық талқылау, анықсыздық пен статистика, өзгерістер мен кеңістіктік геометриялық есептер.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 min-w-0 max-w-full">
          <LevelPicker level={level} onChange={setLevel} />
          <button
            onClick={handleStartFullTest}
            className="px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>Толық тест бастау (15 есеп)</span>
          </button>
          <button
            onClick={handleStartLogicTrap}
            className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Қақпан есептер</span>
          </button>
          {isAdmin && (
            <button
              onClick={() => openAdminManager()}
              className="px-4 py-3 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-400 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>[ Сұрақтар қоры ]</span>
            </button>
          )}
        </div>
      </div>

      {/* Section Filters & Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Тақырып немесе есеп түрі бойынша іздеу..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
          <button
            onClick={() => setSelectedSectionId('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedSectionId === 'all'
                ? 'bg-sky-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Барлық бөлімдер (10)
          </button>
          {MATH_LITERACY_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => setSelectedSectionId(sec.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedSectionId === sec.id
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {sec.name}
            </button>
          ))}
        </div>
      </div>

      {/* Topics Grid grouped by Section */}
      <div className="space-y-6">
        {MATH_LITERACY_SECTIONS.filter(
          (sec) => selectedSectionId === 'all' || sec.id === selectedSectionId
        ).map((section) => {
          const sectionTopics = section.topics.filter((t) =>
            filteredTopics.some((ft) => ft.id === t.id)
          );

          if (sectionTopics.length === 0) return null;

          return (
            <div key={section.id} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <Layers className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wide">
                  {section.name}
                </h2>
                <span className="text-xs text-slate-500 font-mono">
                  ({sectionTopics.length} тақырып)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sectionTopics.map((topic) => {
                  const count = questionCounts[topic.id] ?? 0;
                  const topicMistakes = mistakes.filter(
                    (m) =>
                      (m.topic || '').toLowerCase().includes(topic.name.toLowerCase()) ||
                      (m.topic || '').toLowerCase().includes(topic.id.toLowerCase())
                  );

                  const hasQuestions = count > 0;

                  return (
                    <div
                      key={topic.id}
                      className="p-5 rounded-3xl bg-slate-900 border border-slate-800 hover:border-sky-500/30 transition-all flex flex-col justify-between group shadow-lg"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                              hasQuestions
                                ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}
                          >
                            {hasQuestions ? `${count} сұрақ · ${topicLevelSummary('math_literacy', topic.id)}` : 'Сұрақтар қосылуда'}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            Мақсат: 20 сұрақ
                          </span>
                        </div>

                        <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-sky-400 transition-colors line-clamp-2">
                          {topic.name}
                        </h3>

                        {topic.description && (
                          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                            {topic.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between text-xs text-slate-400 mt-3 pt-3 border-t border-slate-800/80">
                          <span>Базада: <strong className={hasQuestions ? 'text-white' : 'text-rose-400'}>{count}</strong> сұрақ</span>
                          {topicMistakes.length > 0 ? (
                            <span className="text-rose-400 font-semibold">{topicMistakes.length} қате бар</span>
                          ) : (
                            <span className="text-emerald-400 font-semibold">Қатесіз ✅</span>
                          )}
                        </div>

                        {/* Progress bar towards target 20 */}
                        <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              count >= 20 ? 'bg-emerald-500' : count > 0 ? 'bg-sky-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${Math.min(Math.round((count / 20) * 100), 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-4 mt-3 flex items-center gap-2">
                        <button
                          onClick={() => handleStartTopic(topic)}
                          className="flex-1 py-2.5 rounded-xl bg-slate-800 group-hover:bg-sky-500 group-hover:text-slate-950 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Жаттығуды бастау</span>
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => openAdminManager(topic.id)}
                            title="Сұрақтар қосу немесе өңдеу"
                            className="p-2.5 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-400 transition-colors"
                          >
                            <PlusCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quiz Modal */}
      {activeQuiz && (
        <QuizModal
          questions={activeQuiz}
          title={quizTitle}
          onClose={() => {
            setActiveQuiz(null);
            setQuizInfoMessage(undefined);
          }}
          infoMessage={quizInfoMessage}
        />
      )}

      {/* Zero Question Empty State Modal */}
      {emptyTopic && (
        <EmptyTopicModal
          isOpen={true}
          onClose={() => setEmptyTopic(null)}
          topicName={emptyTopic.name}
          topicId={emptyTopic.id}
          subjectId="math_literacy"
          onAddQuestions={() => {
            setEmptyTopic(null);
            openAdminManager(emptyTopic.id);
          }}
        />
      )}
    </div>
  );
};
