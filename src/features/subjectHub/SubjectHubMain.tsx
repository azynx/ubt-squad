import React, { useState, useMemo } from 'react';
import { ArrowLeft, Sparkles, BookOpen, Clock, Play } from 'lucide-react';
import { buildKnowledgeWorlds, WorldSkillNode } from '../knowledgeWorlds/worldDefinitions';
import { WorldNodeCard } from '../knowledgeWorlds/WorldNodeCard';
import { WorldMasteryDashboard } from '../knowledgeWorlds/WorldMasteryDashboard';
import { SquadWorldMissions } from '../knowledgeWorlds/SquadWorldMissions';
import { LessonRenderer } from '../lessonEngine/LessonRenderer';
import { DEFAULT_UNIVERSAL_LESSONS } from '../lessonEngine/defaultLessons';
import { LessonDocument, MasteryState } from '../lessonEngine/types';
import { useApp } from '../../context/AppContext';

export function SubjectHubMain({ subjectId }: { subjectId: string }) {
  const { setActiveTab } = useApp();

  const [userMasteryRecord, setUserMasteryRecord] = useState<Record<string, MasteryState>>(() => {
    try {
      const saved = localStorage.getItem('ubt_squad_worlds_mastery');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const worlds = useMemo(() => buildKnowledgeWorlds(userMasteryRecord), [userMasteryRecord]);
  const world = worlds.find((w) => w.subjectId === subjectId) || worlds[0];

  const [activeLesson, setActiveLesson] = useState<LessonDocument | null>(null);

  const handleOpenLesson = (node: WorldSkillNode) => {
    const matched = DEFAULT_UNIVERSAL_LESSONS.find(
      (l) => l.topicId === node.id || l.subjectId === subjectId
    );

    if (matched) {
      setActiveLesson(matched);
    } else {
      const dynamicLesson: LessonDocument = {
        id: `hub_lesson_${node.id}`,
        subjectId: world.subjectId,
        unitId: `unit_${node.code}`,
        topicId: node.id,
        topicName: node.title,
        title: {
          kk: node.title,
          ru: node.title
        },
        difficulty: 'standard',
        estimatedMinutes: 12,
        order: 1,
        revisionScheduleDays: [1, 3, 7, 21],
        learningCycle: {
          learnBlocks: [
            {
              type: 'theory',
              id: `th_${node.id}`,
              title: `${node.title}: Теориялық конспект`,
              content: `Бұл сабақта ҰБT талаптарына сай «${node.title}» бойынша маңызды анықтамалар мен ережелер жинақталған.\n\nТеорияны оқып шығып, төмендегі тапсырмалар арқылы біліміңізді бекітіңіз.`,
              keyTakeaways: [
                'ҰБТ сұрақтарының негізгі типтері',
                'Ережелерді жаттап қана қоймай, логикалық мәнін түсіну'
              ]
            }
          ],
          tryBlocks: [
            {
              type: 'multiple_choice',
              id: `try_${node.id}`,
              question: `«${node.title}» тақырыбы бойынша негізгі анықтаманы көрсетіңіз:`,
              options: [
                {
                  id: 'a',
                  text: 'Бұл тақырып ҰБТ спецификациясында бар басты бөлім',
                  isCorrect: true,
                  explanation: 'Дұрыс! Бұл міндетті бағдарламаға толық кіреді.'
                },
                {
                  id: 'b',
                  text: 'Бұл тақырып тестілеуде кездеспейді',
                  isCorrect: false,
                  explanation: 'Қате. Спецификацияда нақты бекітілген.'
                }
              ]
            }
          ],
          proveBlocks: [
            {
              type: 'multiple_choice',
              id: `prove_${node.id}`,
              question: `Дербес тексеру: «${node.title}» бойынша тест тапсырмасы:`,
              options: [
                { id: '1', text: 'Жалпылама жауап', isCorrect: false, explanation: 'Қайта оқыңыз.' },
                { id: '2', text: 'Нақты академиялық жауап', isCorrect: true, explanation: 'Дұрыс!' }
              ]
            }
          ],
          rememberBlocks: [
            {
              type: 'summary',
              id: `sum_${node.id}`,
              title: 'Сабақты қорытындылау',
              recapPoints: [`${node.title} негіздері меңгерілді.`],
              untExamTip: 'Тұрақты қайталап отырыңыз.'
            }
          ]
        }
      };
      setActiveLesson(dynamicLesson);
    }
  };

  const handleLessonComplete = (
    lessonId: string,
    stats: { xpEarned: number; accuracy: number; timeSpentSeconds: number }
  ) => {
    if (activeLesson) {
      const topicId = activeLesson.topicId;
      const nextStatus: MasteryState = stats.accuracy >= 0.8 ? 'mastered' : 'practiced';
      const updated = { ...userMasteryRecord, [topicId]: nextStatus };
      setUserMasteryRecord(updated);
      try {
        localStorage.setItem('ubt_squad_worlds_mastery', JSON.stringify(updated));
      } catch (err) {
        console.warn('Could not cache mastery:', err);
      }
    }
  };

  if (activeLesson) {
    return (
      <LessonRenderer
        lesson={activeLesson}
        language="kk"
        onBack={() => setActiveLesson(null)}
        onComplete={handleLessonComplete}
      />
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner */}
      <div className="kw-glass-card p-6 relative overflow-hidden">
        <div
          className="absolute -right-20 -top-20 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: world.themeColor }}
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <button
                onClick={() => setActiveTab('worlds')}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer font-bold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Барлық ғаламдар</span>
              </button>
              <span className="text-slate-600">·</span>
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {world.name.kk}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">{world.loreName.kk}</h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              {world.description.kk}
            </p>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900 border border-slate-800 self-start sm:self-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center font-mono font-bold text-indigo-300 text-sm">
              {world.overallMasteryPercent}%
            </div>
            <div className="text-xs">
              <span className="text-slate-400 block font-medium">Шынайы меңгеру:</span>
              <strong className="text-white">
                {world.masteredSkills} / {world.totalSkills} дағды
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Squad Mission for this subject */}
      <SquadWorldMissions worldSubjectName={world.name.kk} />

      {/* Units & Skill Nodes */}
      <div className="space-y-6">
        {world.units.map((unit) => (
          <div key={unit.id} className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 font-mono text-xs font-bold flex items-center justify-center">
                  {unit.code}
                </span>
                <h3 className="text-sm font-bold text-white">{unit.loreName}</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {unit.nodes.length} тақырыптық дағды
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {unit.nodes.map((node) => (
                <WorldNodeCard
                  key={node.id}
                  node={node}
                  subjectColor={world.themeColor}
                  onOpenLesson={handleOpenLesson}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Mastery Dashboard */}
      <WorldMasteryDashboard world={world} onOpenRevisionNode={handleOpenLesson} />
    </div>
  );
}

export default SubjectHubMain;
