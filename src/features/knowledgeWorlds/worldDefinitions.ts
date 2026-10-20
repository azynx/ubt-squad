import { SUBJECT_REGISTRY } from '../../curriculum/registry';
import { OFFICIAL_SPECIFICATIONS } from '../../curriculum/specifications';
import { MasteryState } from '../lessonEngine/types';

export interface WorldSkillNode {
  id: string;
  code: string;
  title: string;
  description?: string;
  status: MasteryState;
  estimatedMinutes: number;
  attemptsCount: number;
  accuracy: number;
  lastPracticedAt?: string;
  isRecommendedNext?: boolean;
  hasLessonAvailable: boolean;
  lessonId?: string;
}

export interface WorldUnit {
  id: string;
  code: string;
  name: string;
  loreName: string;
  iconName?: string;
  nodes: WorldSkillNode[];
  progress: number; // 0 to 100
}

export interface KnowledgeWorld {
  id: string;
  subjectId: string;
  name: {
    kk: string;
    ru: string;
  };
  loreName: {
    kk: string;
    ru: string;
  };
  description: {
    kk: string;
    ru: string;
  };
  themeColor: string; // e.g. '#8577FF'
  secondaryColor: string; // e.g. '#8CDEBD'
  bgGradient: string;
  units: WorldUnit[];
  totalSkills: number;
  masteredSkills: number;
  overallMasteryPercent: number;
  squadMission?: {
    id: string;
    title: string;
    targetCount: number;
    currentCount: number;
    rewardXp: number;
  };
}

// Lore mapping for dynamic generation from official subjects
const WORLD_LORE_CONFIG: Record<
  string,
  {
    loreName: { kk: string; ru: string };
    description: { kk: string; ru: string };
    themeColor: string;
    secondaryColor: string;
    bgGradient: string;
    unitLoreNames: Record<string, { kk: string; ru: string }>;
  }
> = {
  cs: {
    loreName: { kk: 'Цифрлық Нексус (Digital Valley)', ru: 'Цифровой Нексус' },
    description: {
      kk: 'Ақпараттық кодтар, алгоритмдер орманы мен логикалық тізбектер әлемі',
      ru: 'Мир информационных кодов, леса алгоритмов и логических цепей'
    },
    themeColor: '#8577FF',
    secondaryColor: '#8CDEBD',
    bgGradient: 'from-indigo-950/60 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Сандар алқабы (Digital Valley)', ru: 'Долина чисел' },
      '02': { kk: 'Алгоритмдер орманы (Forest of Logic)', ru: 'Лес алгоритмов' },
      '03': { kk: 'Бағдарламалау қаласы (Code City)', ru: 'Город кода' },
      '04': { kk: 'Желілік торап (Network Nexus)', ru: 'Сетевой узел' },
      '05': { kk: 'Шеберлік аренасы (Knowledge Arena)', ru: 'Арена знаний' }
    }
  },
  math: {
    loreName: { kk: 'Математика Патшалығы (Algebra Realm)', ru: 'Королевство Математики' },
    description: {
      kk: 'Алгебралық теңдеулер, функция шыңдары және геометриялық кеңістіктер',
      ru: 'Алгебраические уравнения, вершины функций и геометрические миры'
    },
    themeColor: '#F4D39C',
    secondaryColor: '#8577FF',
    bgGradient: 'from-amber-950/40 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Алгебра патшалығы (Algebra Kingdom)', ru: 'Королевство алгебры' },
      '02': { kk: 'Функция шыңдары (Function Mountains)', ru: 'Горы функций' },
      '03': { kk: 'Геометрия әлемі (Geometry Realm)', ru: 'Мир геометрии' },
      '04': { kk: 'Ықтималдық зертханасы (Probability Lab)', ru: 'Лаборатория вероятности' },
      '05': { kk: 'Шыңдалу аренасы (Challenge Arena)', ru: 'Арена вызовов' }
    }
  },
  math_literacy: {
    loreName: { kk: 'Математикалық Сауаттылық Әлемі', ru: 'Мир Математической Грамотности' },
    description: {
      kk: 'Өмірлік логика, диаграммалар мен қаржылық сауат шеберлігі',
      ru: 'Практическая логика, диаграммы и финансовая грамотность'
    },
    themeColor: '#38BDF8',
    secondaryColor: '#F4D39C',
    bgGradient: 'from-sky-950/40 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Сандық заңдылықтар (Number Patterns)', ru: 'Числовые закономерности' },
      '02': { kk: 'Кестелер мен диаграммалар (Data Matrix)', ru: 'Таблицы и диаграммы' },
      '03': { kk: 'Кеңістіктік ойлау (Spatial Logic)', ru: 'Пространственное мышление' },
      '04': { kk: 'Қаржылық шешімдер (Financial Lab)', ru: 'Финансовые решения' }
    }
  },
  history: {
    loreName: { kk: 'Ұлы Дала Өркениеті (Great Steppe)', ru: 'Цивилизация Великой Степи' },
    description: {
      kk: 'Ежелгі қорғандар, көшпелілер империясы және Қазақ хандығының шежіресі',
      ru: 'Древние курганы, империи кочевников и летопись Казахского ханства'
    },
    themeColor: '#F59E0B',
    secondaryColor: '#8CDEBD',
    bgGradient: 'from-amber-950/50 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Ежелгі өркениеттер (Ancient Civilizations)', ru: 'Древние цивилизации' },
      '02': { kk: 'Дала империялары (Steppe Empires)', ru: 'Степные империи' },
      '03': { kk: 'Қазақ хандығы (Kazakh Khanate)', ru: 'Казахское ханство' },
      '04': { kk: 'Жаңа және қазіргі дәуір (Modern Era)', ru: 'Новая и новейшая история' }
    }
  },
  physics: {
    loreName: { kk: 'Ғарыштық Физика Лабораториясы', ru: 'Космическая Лаборатория Физики' },
    description: {
      kk: 'Механикалық импульс, энергия сақталу заңдары және кванттық құбылыстар',
      ru: 'Механический импульс, сохранение энергии и квантовые явления'
    },
    themeColor: '#8CDEBD',
    secondaryColor: '#8577FF',
    bgGradient: 'from-emerald-950/40 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Механика бекеті (Mechanics Frontier)', ru: 'Механический фронтир' },
      '02': { kk: 'Термодинамика өзегі (Thermodynamics Core)', ru: 'Ядро термодинамики' },
      '03': { kk: 'Электромагнетизм өрісі (EM Field)', ru: 'Электромагнитное поле' },
      '04': { kk: 'Кванттық көкжиек (Quantum Horizon)', ru: 'Квантовый горизонт' }
    }
  },
  biology: {
    loreName: { kk: 'Тіршілік Биосферасы (Bio Matrix)', ru: 'Биосфера Жизни' },
    description: {
      kk: 'Жасушалық биохимия, генетикалық код және экожүйелер динамикасы',
      ru: 'Клеточная биохимия, генетический код и экологические системы'
    },
    themeColor: '#10B981',
    secondaryColor: '#38BDF8',
    bgGradient: 'from-teal-950/40 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Жасушалық ғалам (Cellular Realm)', ru: 'Клеточный мир' },
      '02': { kk: 'Генетикалық матрица (Genetic Matrix)', ru: 'Генетическая матрица' },
      '03': { kk: 'Ағзалар физиологиясы (Physiology)', ru: 'Физиология организмов' },
      '04': { kk: 'Экология және эволюция (Evolution)', ru: 'Экология и эволюция' }
    }
  },
  chemistry: {
    loreName: { kk: 'Молекулалық Алхимия Зертханасы', ru: 'Лаборатория Молекулярной Алхимии' },
    description: {
      kk: 'Атомдық құрылыс, химиялық реакциялар жылдамдығы және органикалық синтез',
      ru: 'Атомное строение, кинетика реакций и органический синтез'
    },
    themeColor: '#EC4899',
    secondaryColor: '#8577FF',
    bgGradient: 'from-pink-950/40 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Атомдар сарайы (Atomic Sanctuary)', ru: 'Святилище атомов' },
      '02': { kk: 'Реакциялар қазаны (Reaction Lab)', ru: 'Лаборатория реакций' },
      '03': { kk: 'Органикалық лабиринт (Organic Nexus)', ru: 'Органический нексус' }
    }
  },
  world_history: {
    loreName: { kk: 'Дүниежүзі Шежіресі (World Chronicler)', ru: 'Мировая Летопись' },
    description: {
      kk: 'Антикалық дәуірден жаһандық саясат пен әлемдік дамуға дейінгі жол',
      ru: 'Путь от античности до глобальной политики и современности'
    },
    themeColor: '#EAB308',
    secondaryColor: '#6366F1',
    bgGradient: 'from-yellow-950/40 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Ежелгі өркениеттер (Ancient World)', ru: 'Древний мир' },
      '02': { kk: 'Орта ғасырлар (Medieval Dynasties)', ru: 'Средневековье' },
      '03': { kk: 'Жаңа заман (Age of Revolutions)', ru: 'Новое время' }
    }
  },
  english: {
    loreName: { kk: 'Ағылшын Тілі Академиясы (English Horizon)', ru: 'Академия Английского Языка' },
    description: {
      kk: 'Грамматикалық құрылымдар, сөздік қоры және ҰБТ мәтіндерін талдау',
      ru: 'Грамматические структуры, лексика и анализ текстов ЕНТ'
    },
    themeColor: '#6366F1',
    secondaryColor: '#8CDEBD',
    bgGradient: 'from-indigo-950/40 via-slate-900 to-slate-950',
    unitLoreNames: {
      '01': { kk: 'Синтаксис сарайы (Syntax Sanctuary)', ru: 'Святилище синтаксиса' },
      '02': { kk: 'Сөздік қоры (Lexicon Realm)', ru: 'Мир лексики' },
      '03': { kk: 'Мәтінді ұғу (Comprehension Lab)', ru: 'Понимание текста' }
    }
  }
};

/**
 * Dynamically constructs Knowledge Worlds from official curriculum registry & specifications.
 * Does NOT hardcode individual worlds into separate pages.
 */
export function buildKnowledgeWorlds(userMasteryRecord?: Record<string, MasteryState>): KnowledgeWorld[] {
  const worlds: KnowledgeWorld[] = [];

  for (const subject of SUBJECT_REGISTRY) {
    const spec = OFFICIAL_SPECIFICATIONS.find((s) => s.subjectId === subject.id);
    const lore = WORLD_LORE_CONFIG[subject.id] || {
      loreName: { kk: `${subject.name.kk} Әлемі`, ru: `Мир: ${subject.name.ru}` },
      description: {
        kk: `ҰБТ-ға арналған ${subject.name.kk} бағдарламасы`,
        ru: `Программа ЕНТ по предмету ${subject.name.ru}`
      },
      themeColor: '#8577FF',
      secondaryColor: '#8CDEBD',
      bgGradient: 'from-slate-900 to-slate-950',
      unitLoreNames: {}
    };

    const units: WorldUnit[] = [];
    let totalSkills = 0;
    let masteredSkills = 0;

    if (spec && spec.sections) {
      spec.sections.forEach((section: any, sIdx: number) => {
        const sectionCode = section.officialCode || String(sIdx + 1).padStart(2, '0');
        const loreUnitName = lore.unitLoreNames[sectionCode]?.kk || section.officialName || `Бөлім ${sIdx + 1}`;

        const nodes: WorldSkillNode[] = (section.topics || []).map((topic: any, tIdx: number) => {
          const nodeId = topic.id || `${subject.id}_${sectionCode}_${tIdx + 1}`;
          const currentStatus: MasteryState = userMasteryRecord?.[nodeId] || (tIdx === 0 && sIdx === 0 ? 'practiced' : 'not_started');

          if (currentStatus === 'mastered') masteredSkills++;
          totalSkills++;

          return {
            id: nodeId,
            code: topic.officialCode || `${sIdx + 1}.${tIdx + 1}`,
            title: topic.officialName || `Тақырып ${tIdx + 1}`,
            status: currentStatus,
            estimatedMinutes: 12,
            attemptsCount: currentStatus === 'not_started' ? 0 : 3,
            accuracy: currentStatus === 'mastered' ? 0.95 : currentStatus === 'practiced' ? 0.8 : 0,
            hasLessonAvailable: true,
            isRecommendedNext: tIdx === 0 && sIdx === 0
          };
        });

        const unitMastered = nodes.filter((n) => n.status === 'mastered').length;
        const unitProgress = nodes.length > 0 ? Math.round((unitMastered / nodes.length) * 100) : 0;

        units.push({
          id: section.id || `${subject.id}_unit_${sIdx + 1}`,
          code: sectionCode,
          name: section.officialName || `Бөлім ${sIdx + 1}`,
          loreName: loreUnitName,
          nodes,
          progress: unitProgress
        });
      });
    }

    const overallMastery = totalSkills > 0 ? Math.round((masteredSkills / totalSkills) * 100) : 0;

    worlds.push({
      id: `world_${subject.id}`,
      subjectId: subject.id,
      name: subject.name,
      loreName: lore.loreName,
      description: lore.description,
      themeColor: lore.themeColor,
      secondaryColor: lore.secondaryColor,
      bgGradient: lore.bgGradient,
      units,
      totalSkills,
      masteredSkills,
      overallMasteryPercent: overallMastery,
      squadMission: {
        id: `mission_${subject.id}`,
        title: `${subject.name.kk} бойынша 10 сұрақ талдау`,
        targetCount: 10,
        currentCount: 4,
        rewardXp: 120
      }
    });
  }

  return worlds;
}
