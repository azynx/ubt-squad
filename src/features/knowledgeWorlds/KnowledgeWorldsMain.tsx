import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { buildKnowledgeWorlds, KnowledgeWorld, WorldSkillNode } from './worldDefinitions';
import { WorldSelectionHub } from './WorldSelectionHub';
import { WorldExplorationView } from './WorldExplorationView';
import { LessonRenderer } from '../lessonEngine/LessonRenderer';
import { DEFAULT_UNIVERSAL_LESSONS } from '../lessonEngine/defaultLessons';
import { LessonDocument, MasteryState } from '../lessonEngine/types';

export const KnowledgeWorldsMain: React.FC = () => {
  const { currentUser, setActiveTab } = useApp();

  // Local mastery state mapping: nodeId -> MasteryState
  const [userMasteryRecord, setUserMasteryRecord] = useState<Record<string, MasteryState>>(() => {
    try {
      const saved = localStorage.getItem('ubt_squad_worlds_mastery');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const worlds = useMemo(() => buildKnowledgeWorlds(userMasteryRecord), [userMasteryRecord]);

  // Selected world state: null means on the WorldSelectionHub homepage; string means inside dedicated WorldExplorationView
  const [selectedWorldId, setSelectedWorldId] = useState<string | null>(null);
  const [recentlyVisitedWorldId, setRecentlyVisitedWorldId] = useState<string>(() => {
    try {
      return localStorage.getItem('ubt_squad_last_world') || 'world_cs';
    } catch {
      return 'world_cs';
    }
  });

  const [activeLesson, setActiveLesson] = useState<LessonDocument | null>(null);

  const selectedWorld = worlds.find((w) => w.id === selectedWorldId);

  const handleSelectWorld = (worldId: string) => {
    setSelectedWorldId(worldId);
    setRecentlyVisitedWorldId(worldId);
    try {
      localStorage.setItem('ubt_squad_last_world', worldId);
    } catch (err) {
      // ignore
    }
  };

  // Open lesson handler: finds lesson in DEFAULT_UNIVERSAL_LESSONS or generates dynamic lesson doc
  const handleOpenNodeLesson = (node: WorldSkillNode) => {
    const worldSubjectId = selectedWorld?.subjectId || 'cs';

    // Check if matched in built-in default lessons
    const matched = DEFAULT_UNIVERSAL_LESSONS.find(
      (l) => l.topicId === node.id || l.subjectId === worldSubjectId
    );

    if (matched) {
      setActiveLesson(matched);
    } else {
      // Dynamic fallback lesson following the 4-phase universal schema
      const dynamicLesson: LessonDocument = {
        id: `dyn_lesson_${node.id}`,
        subjectId: worldSubjectId,
        unitId: 'unit_default',
        topicId: node.id,
        topicName: node.title,
        title: {
          kk: node.title,
          ru: node.title
        },
        subtitle: {
          kk: `№${node.code} бойынша ҰБТ стандартына сай оқу модулі`,
          ru: `Учебный модуль стандарта ЕНТ по №${node.code}`
        },
        difficulty: 'standard',
        estimatedMinutes: node.estimatedMinutes || 12,
        order: 1,
        revisionScheduleDays: [1, 3, 7, 21],
        learningCycle: {
          learnBlocks: [
            {
              type: 'theory',
              id: `th_${node.id}`,
              title: `${node.title}: Негізгі теориялық тұжырымдар`,
              content: `Бұл бөлімде ҰБТ спецификациясы бойынша «${node.title}» тақырыбының негізгі ұғымдары мен ережелері берілген.\n\nТақырыпты толық меңгеру үшін мысалдарды саралап, төмендегі тәжірибелік тапсырмаларды орындаңыз.`,
              keyTakeaways: [
                'ҰБТ спецификациясындағы басты сұрақ түрлері',
                'Ережелерді жаттап қана қоймай, логикалық мәнін ұғыну',
                'Келесі кезеңдегі сынақты дербес орындау'
              ],
              readTimeMinutes: 3
            },
            {
              type: 'explanation',
              id: `exp_${node.id}`,
              title: 'Түсінік пен нақты мысал',
              formalDefinition: `«${node.title}» — мемлекеттік стандарт пен Ұлттық тестілеу орталығының 2026 жылғы бағдарламасы бойынша міндетті дағды.`,
              analogy:
                'Теорияны өмірлік жағдаятпен байланыстыру күрделі формулалар мен тарихи даталарды ұзақ мерзімді есте сақтауға көмектеседі.',
              coreIdea: 'Жүйелі қайталау арқылы максималды ҰБТ балына қол жеткізу.',
              svgDiagramType: 'flow'
            }
          ],
          tryBlocks: [
            {
              type: 'multiple_choice',
              id: `try_mc_${node.id}`,
              question: `«${node.title}» тақырыбына қатысты ең дұрыс тұжырымды белгілеңіз:`,
              options: [
                {
                  id: 'a',
                  text: 'Бұл тақырып тек теориялық сипатта және есептерде кездеспейді',
                  isCorrect: false,
                  explanation: 'Қате. Бұл тақырып ҰБТ нұсқаларында жиі кездеседі.'
                },
                {
                  id: 'b',
                  text: 'Берілген ережелер мен алгоритмдер ҰБТ спецификациясына толық сай келеді',
                  isCorrect: true,
                  explanation: 'Дұрыс! Бұл модуль ҰТО талаптарына толықтай сәйкестендірілген.'
                },
                {
                  id: 'c',
                  text: 'Тақырып бойынша сұрақтар тест базасында жоқ',
                  isCorrect: false,
                  explanation: 'Қате. Сұрақтар қоры ресми спецификациямен байланысты.'
                }
              ],
              hint: 'Мемлекеттік стандарт пен спецификацияны ескеріңіз.',
              points: 10
            }
          ],
          proveBlocks: [
            {
              type: 'multiple_choice',
              id: `prove_mc_${node.id}`,
              question: `Тәуелсіз бақылау: «${node.title}» сұрағын дербес шешіңіз:`,
              options: [
                { id: '1', text: '1-нұсқа', isCorrect: false, explanation: 'Қайта талдап көріңіз.' },
                {
                  id: '2',
                  text: 'Дұрыс академиялық шешім нұсқасы',
                  isCorrect: true,
                  explanation: 'Дұрыс! Сіз дағдыны дербес дәлелдедіңіз.'
                },
                { id: '3', text: '3-нұсқа', isCorrect: false, explanation: 'Формулаға назар аударыңыз.' }
              ],
              points: 15
            }
          ],
          rememberBlocks: [
            {
              type: 'summary',
              id: `sum_${node.id}`,
              title: 'Сабақ қорытындысы',
              recapPoints: [
                `${node.title} негіздері пысықталды.`,
                'Ұмыту қисығына сәйкес сабақты қайталау кестесіне енгізіңіз.'
              ],
              untExamTip: 'Бұл тақырыпты апта сайын кемінде 1 рет қайталап отырыңыз.'
            }
          ]
        }
      };
      setActiveLesson(dynamicLesson);
    }
  };

  // Completion callback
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

  // 1. ACTIVE LESSON VIEW (Clean, focused, distraction-free)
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

  // 2. DEDICATED WORLD EXPLORATION SCREEN (When a world is selected)
  if (selectedWorld) {
    return (
      <WorldExplorationView
        world={selectedWorld}
        onBackToWorlds={() => setSelectedWorldId(null)}
        onOpenLesson={handleOpenNodeLesson}
        onOpenStudyRoom={() => setActiveTab('study')}
      />
    );
  }

  // 3. KNOWLEDGE WORLDS HOMEPAGE (World selection experience)
  return (
    <WorldSelectionHub
      worlds={worlds}
      onSelectWorld={handleSelectWorld}
      onOpenStudyRoom={() => setActiveTab('study')}
      recentlyVisitedWorldId={recentlyVisitedWorldId}
    />
  );
};

export default KnowledgeWorldsMain;
