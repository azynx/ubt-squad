import {
  SquadGroup,
  SquadMember,
  Achievement,
  DailyMission,
  ChatMessage,
  FriendChallenge,
  MistakeRecord
} from '../types';

export const initialGroup: SquadGroup = {
  id: 'group-koktuma',
  name: 'ҰБТ SQUAD',
  subtitle: 'Бірге дайындал. Бірге өс. Бірге ҰБТ-дан өт.',
  inviteCode: 'KOKTUMA-2026',
  ownerId: 'system',
  daysUntilUbt: 120,
  targetXp: 100000,
  currentXp: 42350,
  createdAt: '2026-09-01'
};

export const initialCurrentUser: SquadMember = {
  id: 'user-me',
  name: 'Мен (Сен)',
  avatar: '🚀',
  status: 'studying',
  statusText: 'ҰБТ-ға дайындалып жатырмын',
  xp: 1850,
  weeklyXp: 620,
  streak: 7,
  questionsToday: 27,
  targetToday: 40,
  totalQuestions: 240,
  correctQuestions: 196,
  accuracy: 82,
  strongestSubject: 'Математикалық сауаттылық',
  weakestSubject: 'Қазақ хандығы кезеңі',
  isCurrentUser: true,
  isAdmin: true
};

export const initialFriends: SquadMember[] = [
  {
    id: 'user-ali',
    name: 'Али',
    avatar: '🦁',
    status: 'studying',
    statusText: 'Тарих тесттерін қайталап отыр',
    xp: 2420,
    weeklyXp: 850,
    streak: 9,
    questionsToday: 32,
    targetToday: 40,
    totalQuestions: 310,
    correctQuestions: 268,
    accuracy: 86,
    strongestSubject: 'Қазақстан тарихы',
    weakestSubject: 'Ықтималдық'
  },
  {
    id: 'user-daniyar',
    name: 'Данияр',
    avatar: '🐺',
    status: 'studying',
    statusText: 'Қателер банкімен жұмыс істеуде',
    xp: 2150,
    weeklyXp: 740,
    streak: 6,
    questionsToday: 24,
    targetToday: 35,
    totalQuestions: 280,
    correctQuestions: 232,
    accuracy: 83,
    strongestSubject: 'Геометрия және логика',
    weakestSubject: 'Кеңес дәуірі'
  },
  {
    id: 'user-aruzhan',
    name: 'Аружан',
    avatar: '🦊',
    status: 'resting',
    statusText: 'Шай ішіп, үзіліс жасауда',
    xp: 1980,
    weeklyXp: 690,
    streak: 12,
    questionsToday: 30,
    targetToday: 30,
    totalQuestions: 260,
    correctQuestions: 228,
    accuracy: 88,
    strongestSubject: 'Математикалық сауаттылық',
    weakestSubject: 'Ресей империясы кезеңі'
  },
  {
    id: 'user-dimash',
    name: 'Димаш',
    avatar: '🦅',
    status: 'studying',
    statusText: 'Помодоро сессиясында',
    xp: 1720,
    weeklyXp: 580,
    streak: 5,
    questionsToday: 18,
    targetToday: 30,
    totalQuestions: 210,
    correctQuestions: 165,
    accuracy: 79,
    strongestSubject: 'Сақтар мен Ғұндар',
    weakestSubject: 'Пайыз бен пропорция'
  },
  {
    id: 'user-tomiris',
    name: 'Томирис',
    avatar: '👑',
    status: 'offline',
    statusText: 'Соңғы белсенділік: 40 мин бұрын',
    xp: 1540,
    weeklyXp: 510,
    streak: 8,
    questionsToday: 20,
    targetToday: 30,
    totalQuestions: 195,
    correctQuestions: 160,
    accuracy: 82,
    strongestSubject: 'Алаш қайраткерлері',
    weakestSubject: 'Жұмыс және жылдамдық'
  }
];

export const initialDailyMission: DailyMission = {
  id: 'mission-today',
  date: new Date().toISOString().split('T')[0],
  title: 'Бүгінгі трио-мақсат',
  historyTarget: 15,
  historyCompleted: 11,
  mathTarget: 10,
  mathCompleted: 8,
  studyMinutesTarget: 30,
  studyMinutesCompleted: 25,
  rewardXp: 300,
  completed: false
};

export const initialAchievements: Achievement[] = [
  {
    id: 'ach-1',
    title: 'Алғашқы қадам',
    description: 'Алғашқы 10 ҰБТ сұрағын толық шеш',
    icon: '🏅',
    category: 'questions',
    unlocked: true,
    progress: 10,
    maxProgress: 10,
    xpReward: 50
  },
  {
    id: 'ach-2',
    title: 'Серия шебері',
    description: '7 күн қатарынан оқу сериясын үздіксіз сақта',
    icon: '🔥',
    category: 'streak',
    unlocked: true,
    progress: 7,
    maxProgress: 7,
    xpReward: 100
  },
  {
    id: 'ach-3',
    title: 'Тарих сұңқары',
    description: 'Қазақстан тарихынан 100 сұрақты талдап шық',
    icon: '📚',
    category: 'questions',
    unlocked: true,
    progress: 100,
    maxProgress: 100,
    xpReward: 150
  },
  {
    id: 'ach-4',
    title: 'Матсауат королі',
    description: 'Математикалық сауаттылықтан 100 есепті толық шығар',
    icon: '🧮',
    category: 'questions',
    unlocked: false,
    progress: 78,
    maxProgress: 100,
    xpReward: 150
  },
  {
    id: 'ach-5',
    title: 'Мерген снайпер',
    description: 'Жалпы тест дәлдігін 85%-дан жоғары ұста',
    icon: '🎯',
    category: 'accuracy',
    unlocked: false,
    progress: 82,
    maxProgress: 85,
    xpReward: 200
  },
  {
    id: 'ach-6',
    title: 'Қателер аңшысы',
    description: 'Менің қателерім бөліміндегі 20 қатені қайта дұрыс шеш',
    icon: '🧠',
    category: 'study',
    unlocked: true,
    progress: 20,
    maxProgress: 20,
    xpReward: 150
  },
  {
    id: 'ach-7',
    title: 'Темір тәртіп',
    description: 'Помодоро бөлмесінде 5 сағат бірге оқы',
    icon: '⏱',
    category: 'study',
    unlocked: false,
    progress: 3.5,
    maxProgress: 5,
    xpReward: 250
  },
  {
    id: 'ach-8',
    title: 'Гладиатор жеңісі',
    description: 'Достар шайқасында алғашқы жеңіске жет',
    icon: '⚔️',
    category: 'battle',
    unlocked: true,
    progress: 1,
    maxProgress: 1,
    xpReward: 100
  },
  {
    id: 'ach-9',
    title: 'Босстар қаһары',
    description: 'Күнделікті 5 BOSS сұрағын тас-талқан ет',
    icon: '👹',
    category: 'boss',
    unlocked: false,
    progress: 3,
    maxProgress: 5,
    xpReward: 300
  },
  {
    id: 'ach-10',
    title: 'Құпия код сақтаушы',
    description: 'Сквад чатында достармен 10 пайдалы пікір алмас',
    icon: '💬',
    category: 'study',
    unlocked: true,
    progress: 10,
    maxProgress: 10,
    xpReward: 80
  },
  {
    id: 'ach-11',
    title: 'ҰБТ 120 клубы',
    description: 'Тәулігіне 40 сұрақ мақсатын толық жауып шық',
    icon: '⚡',
    category: 'questions',
    unlocked: false,
    progress: 27,
    maxProgress: 40,
    xpReward: 120
  },
  {
    id: 'ach-12',
    title: 'ҰБТ SQUAD Аңызы',
    description: 'Сквадпен бірге 100,000 XP межесіне жет',
    icon: '🏆',
    category: 'streak',
    unlocked: false,
    progress: 42350,
    maxProgress: 100000,
    xpReward: 1000
  }
];

export const initialMistakes: MistakeRecord[] = [
  {
    id: 'mst-1',
    questionId: 'hist-6',
    userAnswerId: 'B',
    timestamp: '2026-09-18 19:40',
    resolved: false,
    mistakeCount: 2,
    notes: 'Тон-жабғу мен Шегуйді қайта қарап шығу керек!'
  },
  {
    id: 'mst-2',
    questionId: 'math-8',
    userAnswerId: 'A',
    timestamp: '2026-09-18 20:15',
    resolved: false,
    mistakeCount: 3,
    notes: 'Орташа жылдамдықты арифметикалық ортамен есептеме!'
  },
  {
    id: 'mst-3',
    questionId: 'math-1',
    userAnswerId: 'B',
    timestamp: '2026-09-17 14:10',
    resolved: true,
    mistakeCount: 1,
    notes: 'Пайызды тізбектей көбейту керек'
  },
  {
    id: 'mst-4',
    questionId: 'hist-13',
    userAnswerId: 'A',
    timestamp: '2026-09-16 11:30',
    resolved: false,
    mistakeCount: 1,
    notes: 'Соңғы қазақ ханы — Кенесары (1841 ж.)'
  }
];

export const initialChatMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    senderId: 'user-ali',
    senderName: 'Али',
    senderAvatar: '🦁',
    text: 'Бүгін кім 20 есеп шығарады? Мен бастап кеттім! 🔥',
    timestamp: '11:15'
  },
  {
    id: 'msg-2',
    senderId: 'user-daniyar',
    senderName: 'Данияр',
    senderAvatar: '🐺',
    text: 'Мен де қосылдым! Математикалық сауаттылықтағы жұмыс пен жылдамдық есептерін пысықтап жатырмын.',
    timestamp: '11:20'
  },
  {
    id: 'msg-3',
    senderId: 'user-aruzhan',
    senderName: 'Аружан',
    senderAvatar: '🦊',
    text: '@Мен, саған қиын сұрақ жібердім, шешіп көрші 👇🧠',
    timestamp: '11:28'
  },
  {
    id: 'msg-4',
    senderId: 'user-dimash',
    senderName: 'Димаш',
    senderAvatar: '🦅',
    text: 'Бүгінгі Boss сұрағы өте қызық екен, Эйлер-Венн дөңгелектерін ұмытпаңдар достар!',
    timestamp: '11:42'
  }
];

export const initialChallenges: FriendChallenge[] = [
  {
    id: 'ch-1',
    fromMemberId: 'user-aruzhan',
    fromMemberName: 'Аружан',
    fromMemberAvatar: '🦊',
    toMemberId: 'user-me',
    questionId: 'math-30',
    note: '@Мен, мынаны шығарып көр 👇 Эйлер-Венн формуласын қолдан!',
    status: 'pending'
  },
  {
    id: 'ch-2',
    fromMemberId: 'user-ali',
    fromMemberName: 'Али',
    fromMemberAvatar: '🦁',
    toMemberId: 'user-me',
    questionId: 'hist-30',
    note: '«Бесеудің хатын» Сталинге кімдер жазғанын білесің бе?',
    status: 'solved',
    friendAnswerId: 'A',
    solvedAt: '2026-09-18 16:30'
  }
];

export const teamWeakTopics = [
  {
    id: 'wt-1',
    topic: 'Пайыз бен пропорция',
    subject: 'Математикалық сауаттылық',
    mistakeCount: 6,
    trend: 'critical',
    advice: 'Пайыздық өзгерістерді кезек-кезек көбейту ережесін бекітіңіз'
  },
  {
    id: 'wt-2',
    topic: 'Қазақ хандығы кезеңі',
    subject: 'Қазақстан тарихы',
    mistakeCount: 7,
    trend: 'critical',
    advice: 'Хандардың билік еткен жылдары мен заңдар жинағын қайталаңыз'
  },
  {
    id: 'wt-3',
    topic: 'Диаграммалар мен графиктер',
    subject: 'Математикалық сауаттылық',
    mistakeCount: 4,
    trend: 'warning',
    advice: 'Дөңгелек диаграмманың бұрыштарын (360°) секторларға бөлуге мән беріңіз'
  },
  {
    id: 'wt-4',
    topic: 'Ресей империясының реформалары',
    subject: 'Қазақстан тарихы',
    mistakeCount: 5,
    trend: 'warning',
    advice: '1822 және 1824 жылғы жарғылардың айырмашылығын есте сақтаңыз'
  }
];
