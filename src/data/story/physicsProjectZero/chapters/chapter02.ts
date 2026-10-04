import { StoryChapter } from '../../../../types/story';

export const CHAPTER_02: StoryChapter = {
  id: 'ch_02_velocity',
  chapterNumber: 2,
  code: 'CH-02',
  title: 'Бақылаудан шыққан пойыз',
  subtitle: 'Бірқалыпты қозғалыс және жылдамдық (v = s / t)',
  locationName: 'NEXUS • Velocity Rail Желісі',
  iconName: 'Zap',
  topicId: 'uniform_motion',
  learningTarget: 'Жылдамдық формуласы (v = s/t), орташа жылдамдық, тұйықталған рельстерді есептеу',
  estimatedMinutes: 6,
  xpReward: 60,
  isPlayable: true,
  scenes: [
    {
      id: 'sc_02_1',
      type: 'story',
      title: 'АВТОНОМДЫ ПОЙЫЗ ТАБЫЛДЫ',
      locationName: 'Velocity Rail • Станция 07',
      backgroundMood: 'alert',
      narration: [
        'Транзит секторы іске қосылған бойда, қаланың негізгі жүрдек маглев-пойызы қозғалысқа түсті.',
        'Алайда оның автоматты тежегіші істен шыққан! Егер оның жылдамдығын дер кезінде анықтап, алдағы тұйықталған блокқа жету уақытын дәл есептемесек, пойыз қауіпті кедергіге соқтығысады.'
      ],
      nextSceneId: 'sc_02_2'
    },
    {
      id: 'sc_02_2',
      type: 'dialogue',
      title: 'KAI-ДІҢ ТҰЗАҚТЫ ҰСЫНЫСЫ',
      locationName: 'Пойызды басқару пульті',
      characterId: 'kai',
      backgroundMood: 'crisis',
      speakerText: 'Пойыз спидометрі 72 км/сағ көрсетіп тұр. Ал алдымыздағы апаттық тежегіш аймаққа дейін бар болғаны 600 метр қалды. Бұл жылдамдықты СИ жүйесіне аудармай бірден секундқа бөлсек бола ма?',
      choices: [
        {
          id: 'c_trap_yes',
          label: 'Иә, сандарды сол күйінде бөле саламыз',
          isCorrectBranch: false,
          nextSceneId: 'sc_02_lesson_1'
        },
        {
          id: 'c_trap_no',
          label: 'Жоқ! Алдымен км/сағ-ты м/с-қа айналдыру керек (3,6-ға бөлу)',
          isCorrectBranch: true,
          nextSceneId: 'sc_02_lesson_1'
        }
      ]
    },
    {
      id: 'sc_02_lesson_1',
      type: 'micro_lesson',
      title: 'БІРҚАЛЫПТЫ ҚОЗҒАЛЫС ЖӘНЕ ЖЫЛДАМДЫҚ',
      locationName: 'SQUAD Терминалы • Конспект',
      backgroundMood: 'lab',
      microLesson: {
        title: 'Түзусызықты бірқалыпты қозғалыс',
        concept: 'Дене кез келген тең уақыт аралығында бірдей орын ауыстырса, бұл — бірқалыпты қозғалыс деп аталады.',
        formula: 'v = s / t  ⟺  s = v · t  ⟺  t = s / v',
        explanation: 'СИ жүйесіндегі бірлік — м/с (метр секундына). Егер жылдамдық км/сағ берілсе, оны 3,6-ға бөлеміз (1 км/сағ = 1000 м / 3600 с = 1/3,6 м/с).',
        diagramNote: '72 км/сағ ÷ 3,6 = 20 м/с. 36 км/сағ ÷ 3,6 = 10 м/с. 108 км/сағ ÷ 3,6 = 30 м/с.',
        example: 'Егер пойыз 20 м/с жылдамдықпен жүрсе, ол 1 секундта 20 метр, ал 10 секундта 200 метр қашықтықты өтеді.'
      },
      nextSceneId: 'sc_02_q1'
    },
    {
      id: 'sc_02_q1',
      type: 'question',
      title: 'УАҚЫТТЫ ЕСЕПТЕУ',
      locationName: 'Velocity Rail • Пульт сенсоры',
      backgroundMood: 'alert',
      question: {
        id: 'q_02_train_time',
        prompt: 'Пойыз түзу рельс бойымен тұрақты 72 км/сағ жылдамдықпен келеді. Ол алдағы 600 метр қашықтықтағы қауіпсіз айрыққа неше секундта жетеді?',
        options: [
          {
            id: 'A',
            text: '30 секундта',
            isCorrect: true,
            misconceptionFeedback: ''
          },
          {
            id: 'B',
            text: '8,3 секундта',
            isCorrect: false,
            misconceptionFeedback: 'Сіз 600-ді 72-ге бөліп қойдыңыз. Алдымен 72 км/сағ-ты м/с-қа ауыстыруды ұмытпаңыз (72 / 3,6 = 20 м/с).'
          },
          {
            id: 'C',
            text: '12 секундта',
            isCorrect: false,
            misconceptionFeedback: 'Формула бойынша: t = s / v = 600 / 20 = 30 с.'
          },
          {
            id: 'D',
            text: '45 секундта',
            isCorrect: false,
            misconceptionFeedback: 'Есептеуді қайта тексеріңіз: t = s / v = 600 м / 20 м/с.'
          }
        ],
        explanation: 'Алдымен жылдамдықты СИ жүйесіне келтіреміз: v = 72 км/сағ = 72 / 3,6 = 20 м/с. Уақытты анықтау: t = s / v = 600 / 20 = 30 секунд.',
        hint: '72 км/сағ жылдамдықты 3,6-ға бөліп, м/с табыңыз. Сосын қашықтықты сол жылдамдыққа бөліңіз.',
        formulaHint: 't = s / v',
        correctConsequence: 'Айрықты ашу уақыты дәл 30-шы секундқа бапталды. Пойыз соқтығысудан аман қалды!',
        wrongConsequence: 'Таймер дәл болмады. Бірліктерді м/с-қа аударуды тексеріңіз.',
        systemRestorationSignal: 'Маглев желісі: 30 секундтық тежеу кестесі орнатылды'
      },
      nextSceneId: 'sc_02_lesson_2'
    },
    {
      id: 'sc_02_lesson_2',
      type: 'micro_lesson',
      title: 'ТҰЗАҚ: ОРТАША ЖЫЛДАМДЫҚ',
      locationName: 'SQUAD Терминалы • Конспект',
      backgroundMood: 'lab',
      microLesson: {
        title: 'Орташа жылдамдықты қалай табамыз?',
        concept: 'Орташа жылдамдық — жылдамдықтардың арифметикалық ортасы ЕМЕС! Ол — барлық жүрілген жолдың сол жолға кеткен барлық уақытқа қатынасы.',
        formula: 'v_орт = s_барлық / t_барлық',
        explanation: 'Егер пойыз жолдың алғашқы жартысын 60 км/сағ, ал екінші жартысын 40 км/сағ жылдамдықпен жүрсе, орташа жылдамдық (60 + 40)/2 = 50 БОЛМАЙДЫ! Себебі жай жүрген бөлікте уақыт көбірек кетеді.',
        diagramNote: 'Екі тең жол үшін: v_орт = 2·v₁·v₂ / (v₁ + v₂). (2 · 60 · 40) / 100 = 48 км/сағ!',
        example: 'ҰБТ-да ең көп кездесетін классикалық тұзақ осы жерде жасырылған.'
      },
      nextSceneId: 'sc_02_q2'
    },
    {
      id: 'sc_02_q2',
      type: 'question',
      title: 'ТҰЗАҚТАН ӨТУ: ОРТАША ЖЫЛДАМДЫҚ',
      locationName: 'Velocity Rail • Қорытынды калибрлеу',
      backgroundMood: 'alert',
      question: {
        id: 'q_02_avg_speed_trap',
        prompt: 'Қалалық экспресс бірінші станцияға дейінгі жолдың 1-жартысын 60 км/сағ жылдамдықпен, ал қалған 2-жартысын 40 км/сағ жылдамдықпен өтті. Барлық жолдағы пойыздың орташа жылдамдығы неге тең?',
        options: [
          {
            id: 'A',
            text: '48 км/сағ',
            isCorrect: true,
            misconceptionFeedback: ''
          },
          {
            id: 'B',
            text: '50 км/сағ',
            isCorrect: false,
            misconceptionFeedback: 'Бұл — классикалық тұзақ! Жылдамдықтардың орташа арифметикасын (60+40)/2 алуға болмайды, себебі уақыттар тең емес.'
          },
          {
            id: 'C',
            text: '52 км/сағ',
            isCorrect: false,
            misconceptionFeedback: 'Орташа жылдамдық баяу қозғалған бөлікке көбірек бейімделеді, себебі онда уақыт көбірек жұмсалады.'
          },
          {
            id: 'D',
            text: '45 км/сағ',
            isCorrect: false,
            misconceptionFeedback: 'Екі тең жол бөлігі үшін гармоникалық орта формуласын қолданыңыз: 2·v₁·v₂ / (v₁ + v₂).'
          }
        ],
        explanation: 'Жолдың жартылары тең болғанда: v_орт = 2·v₁·v₂ / (v₁ + v₂) = 2 · 60 · 40 / (60 + 40) = 4800 / 100 = 48 км/сағ.',
        hint: 'Жолдар тең болғанда арнайы формуланы қолданыңыз: 2·v₁·v₂ / (v₁ + v₂).',
        formulaHint: 'v_орт = (2 · v₁ · v₂) / (v₁ + v₂)',
        correctConsequence: 'Керемет! Сіз ҰБТ-ның ең қауіпті тұзағынан өтіп, Velocity Rail желісін толық бақылауға алдыңыз!',
        wrongConsequence: 'Бұл орташа жылдамдықтың басты ережесі еді. Жауапты талдап, формулаға мән беріңіз.',
        systemRestorationSignal: 'Velocity Rail ядросы: 100% тұрақтанды!'
      },
      nextSceneId: 'sc_02_end'
    },
    {
      id: 'sc_02_end',
      type: 'checkpoint',
      title: '2-ТАРАУ АЯҚТАЛДЫ',
      locationName: 'Velocity Rail станциясы • Сәтті тежелу',
      backgroundMood: 'calm',
      speakerText: 'Пойыз тежегіші толық құлыптан босатылып, қауіпсіз режимге өтті. KAI: «Сен нағыз физиксің! Орташа жылдамдықтың тұзағына түспегеніңе ризамын».',
      isCheckpoint: true,
      nextSceneId: 'sc_02_teaser'
    },
    {
      id: 'sc_02_teaser',
      type: 'teaser',
      title: 'КЕЛЕСІ ТАРАУ: 03 — ҚУҒЫН',
      locationName: 'Үдеу секторының шекарасы',
      backgroundMood: 'crisis',
      speakerText: 'Кенеттен радарда бұзылған дрондар тобы байқалды. Олар үдемелі жылдамдықпен жақындап келеді. Келесі кезеңде сізді «ҮДЕУ» (Acceleration) сыны күтіп тұр...',
      isCheckpoint: false
    }
  ]
};
