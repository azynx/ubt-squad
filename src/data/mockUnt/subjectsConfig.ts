import { ExamSubject, ProfilePairOption, MockSubjectId } from '../../types/mockUnt';
import {studySubject} from '../study/subjectCatalog';

export const ALL_EXAM_SUBJECTS: Record<MockSubjectId, ExamSubject> = {
  history: {
    id: 'history',
    name: 'Қазақстан тарихы',
    shortName: 'ҚазТарих',
    isMandatory: true,
    defaultQuestionCount: 20,
    maxScore: 20,
    icon: '🏛️',
    color: 'from-amber-500 to-amber-700',
    description: 'Ежелгі, орта ғасырлар және қазіргі заман тарихы (20 сұрақ)'
  },
  math_literacy: {
    id: 'math_literacy',
    name: 'Математикалық сауаттылық',
    shortName: 'Матсауат',
    isMandatory: true,
    defaultQuestionCount: 10,
    maxScore: 10,
    icon: '📊',
    color: 'from-blue-500 to-blue-700',
    description: 'Логика, диаграммалар, заңдылықтар мен өмірлік есептер (10 сұрақ)'
  },
  reading_literacy: {
    id: 'reading_literacy',
    name: 'Оқу сауаттылығы',
    shortName: 'ОқуСауат',
    isMandatory: true,
    defaultQuestionCount: 10,
    maxScore: 10,
    icon: '📖',
    color: 'from-emerald-500 to-emerald-700',
    description: 'Мәтінді түсіну, негізгі ойды табу, қорытынды жасау (10 сұрақ)'
  },
  math: {
    id: 'math',
    name: 'Математика',
    shortName: 'Математика',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '📐',
    color: 'from-indigo-500 to-indigo-700',
    description: 'Алгебра, тригонометрия, функциялар және геометрия (40 сұрақ, 50 балл)'
  },
  physics: {
    id: 'physics',
    name: 'Физика',
    shortName: 'Физика',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '⚡',
    color: 'from-cyan-500 to-blue-600',
    description: 'Механика, термодинамика, электродинамика, оптика (40 сұрақ, 50 балл)'
  },
  cs: {
    id: 'cs',
    name: 'Информатика',
    shortName: 'Информатика',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '💻',
    color: 'from-purple-500 to-violet-700',
    description: 'Python, алгоритмдер, деректер қоры, желілер, киберқауіпсіздік (40 сұрақ, 50 балл)'
  },
  biology: {
    id: 'biology',
    name: 'Биология',
    shortName: 'Биология',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '🧬',
    color: 'from-green-500 to-emerald-700',
    description: 'Ботаника, зоология, адам анатомиясы, генетика (40 сұрақ, 50 балл)'
  },
  chemistry: {
    id: 'chemistry',
    name: 'Химия',
    shortName: 'Химия',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '🧪',
    color: 'from-rose-500 to-red-700',
    description: 'Бейорганикалық, органикалық химия, реакциялар мен есептер (40 сұрақ, 50 балл)'
  },
  geography: {
    id: 'geography',
    name: 'География',
    shortName: 'География',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '🌍',
    color: 'from-teal-500 to-teal-700',
    description: 'Физикалық, экономикалық география, Қазақстан және әлем (40 сұрақ, 50 балл)'
  },
  world_history: {
    id: 'world_history',
    name: 'Дүниежүзі тарихы',
    shortName: 'ДүниеТарих',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '⚔️',
    color: 'from-orange-500 to-amber-700',
    description: 'Ежелгі өркениеттер, жаңа заман, соғыстар мен дипломатия (40 сұрақ, 50 балл)'
  },
  kazakh_lang: {
    id: 'kazakh_lang',
    name: 'Қазақ тілі мен әдебиеті',
    shortName: 'ҚазТіл',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '✍️',
    color: 'from-yellow-500 to-amber-600',
    description: 'Фонетика, лексика, морфология, синтаксис, әдебиет (40 сұрақ, 50 балл)'
  },
  english: {
    id: 'english',
    name: 'Ағылшын тілі',
    shortName: 'Ағылшын',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '🗽',
    color: 'from-sky-500 to-blue-700',
    description: 'Грамматика, сөздік қор, мәтінмен жұмыс (40 сұрақ, 50 балл)'
  },
  law: {
    id: 'law',
    name: 'Адам. Қоғам. Құқық',
    shortName: 'Құқық',
    isMandatory: false,
    defaultQuestionCount: 40,
    maxScore: 50,
    icon: '⚖️',
    color: 'from-stone-500 to-stone-700',
    description: 'Конституция, мемлекет және құқық негіздері, саясаттану (40 сұрақ, 50 балл)'
  }
};

// Shared identity catalog; mock counts and scoring remain in this existing exam configuration.
Object.values(ALL_EXAM_SUBJECTS).forEach(subject=>{
  const catalog=studySubject(subject.id);
  if(catalog){subject.name=catalog.name.kk;subject.isMandatory=catalog.role==='mandatory';}
});

export const POPULAR_PROFILE_PAIRS: ProfilePairOption[] = [
  {
    key: 'math_cs',
    slot1: 'math',
    slot2: 'cs',
    title: 'Математика + Информатика',
    specialties: 'IT, Бағдарламалау, Киберқауіпсіздік, Жасанды интеллект, Data Science'
  },
  {
    key: 'math_physics',
    slot1: 'math',
    slot2: 'physics',
    title: 'Математика + Физика',
    specialties: 'Инженерия, Робототехника, Құрылыс, Авиация, Энергетика'
  },
  {
    key: 'biology_chemistry',
    slot1: 'biology',
    slot2: 'chemistry',
    title: 'Биология + Химия',
    specialties: 'Жалпы медицина, Фармация, Стоматология, Биотехнология'
  },
  {
    key: 'geography_math',
    slot1: 'geography',
    slot2: 'math',
    title: 'География + Математика',
    specialties: 'Экономика, Менеджмент, Қаржы, Логистика, Маркетинг'
  },
  {
    key: 'world_history_law',
    slot1: 'world_history',
    slot2: 'law',
    title: 'Дүниежүзі тарихы + Құқық',
    specialties: 'Юриспруденция, Халықаралық құқық, Мемлекеттік басқару'
  },
  {
    key: 'english_world_history',
    slot1: 'english',
    slot2: 'world_history',
    title: 'Шет тілі (Ағылшын) + Дүниежүзі тарихы',
    specialties: 'Халықаралық қатынастар, Аударма ісі, Дипломатия, Туризм'
  },
  {
    key: 'geography_world_history',
    slot1: 'geography',
    slot2: 'world_history',
    title: 'География + Дүниежүзі тарихы',
    specialties: 'Туризм, Халықаралық қатынастар, Аймақтану, География және тарих пәні мұғалімі, Археология, Мұрағат ісі'
  },
  {
    key: 'chemistry_physics',
    slot1: 'chemistry',
    slot2: 'physics',
    title: 'Химия + Физика',
    specialties: 'Химиялық технология, Мұнай-газ ісі, Металлургия'
  },
  {
    key: 'biology_geography',
    slot1: 'biology',
    slot2: 'geography',
    title: 'Биология + География',
    specialties: 'Экология, Агрономия, Орман шаруашылығы'
  }
];
