import { StoryChapter } from '../../../../types/story';

export const PROLOGUE_CHAPTER: StoryChapter = {
  id: 'ch_00_prologue',
  chapterNumber: 0,
  code: 'CH-00',
  title: 'Ояну',
  subtitle: 'ZERO EVENT оқиғасы',
  locationName: 'SQUAD Академиясы — Бас Штаб',
  iconName: 'Sparkles',
  topicId: 'physics_intro',
  learningTarget: 'NEXUS қаласының дағдарысын және физикалық заңдардың маңызын ұғыну',
  estimatedMinutes: 3,
  missions: [{ id: '0.1', title: 'ZERO EVENT', skillIds: ['observation', 'evidence'], estimatedMinutes: 3, sceneIds: ['sc_00_1', 'sc_00_2', 'sc_00_3', 'sc_00_4'], checkpoint: true }],
  xpReward: 30,
  isPlayable: true,
  scenes: [
    {
      id: 'sc_00_1',
      type: 'evidence',
      world: 'academy',
      missionId: '0.1',
      proof: { kind: 'select', prompt: 'Қай белгі басқару жүйесінің бұзылғанын көрсетеді?', options: [{ id: 'signal', text: 'Пойыз навигациясы мен нақты қозғалысы сәйкес емес.' }, { id: 'night', text: 'Қалада түн болды.' }, { id: 'name', text: 'Қаланың аты NEXUS.' }], answer: 'signal' },
      successText: 'Телеметрия қайшылығы белгіленді. ARIA байланысқа шықты.',
      failureText: 'Сигнал расталмады. Құрылғы көрсеткіші мен қозғалысты салыстыр.',
      explanation: 'Бақылауды болжамнан ажыратамыз. Физика заңдары жоғалған жоқ; жеті сектордың басқару модельдері бұзылды.',
      title: 'ЖҰМБАҚ ОҚИҒА',
      locationName: '2147 жыл • NEXUS Агломерациясы',
      backgroundMood: 'crisis',
      narration: [
        '2147 жыл. NEXUS қаласының жеті механикалық басқару секторы дұрыс модельдерін жоғалтты.',
        'Қаланың жүрдек пойыздары рельстен шықты, автоматтандырылған дрон желілері ауада қатып қалды, энергия ағыны бұзылды.',
        'Бұл апат тарихқа «ZERO EVENT» (Нөлдік оқиға) деген атпен енді.'
      ],
      nextSceneId: 'sc_00_2'
    },
    {
      id: 'sc_00_2',
      type: 'dialogue',
      title: 'БАЙЛАНЫС ОРНАТЫЛДЫ',
      locationName: 'SQUAD Академиясы — Бақылау залы',
      characterId: 'aria',
      backgroundMood: 'alert',
      world: 'academy',
      speakerText: 'Мен ARIA. SQUAD Академиясына қош келдің. Жеті сектордың басқару модельдері істен шықты. Себебі белгісіз. Сен өлшемдер арқылы құрылғыларды қауіпсіз қайта баптайсың.',
      choices: [
        {
          id: 'c1',
          label: 'Біз қаланы қалай қалпына келтіре аламыз?',
          consequenceText: 'ARIA: Бірінші қадам — нақты қозғалысты өлшемдермен салыстыру.',
          nextSceneId: 'sc_00_3'
        },
        {
          id: 'c2',
          label: 'Физика заңдары қалай бұғатталуы мүмкін?',
          consequenceText: 'ARIA: Заңдар өзгерген жоқ. Бағдарламадағы модельдер өзгертілген болуы мүмкін.',
          nextSceneId: 'sc_00_3'
        }
      ]
    },
    {
      id: 'sc_00_3',
      type: 'dialogue',
      title: 'СЕРІКТЕСПЕН ТАНЫСУ',
      locationName: 'SQUAD Академиясы — Дайындық секторы',
      characterId: 'kai',
      backgroundMood: 'lab',
      world: 'academy',
      speakerText: 'Мен KAI. Бүгін серіктеспіз. Транзит секторынан бір дрон рұқсатсыз ұшып шықты. Сен тексересің бе, әлде менің бағамыма сенеміз бе?',
      choices: [
        {
          id: 'c_ready',
          label: 'Әрине, миссияны бастайық!',
          memory: { trustedKai: 'yes', riskPreference: 'direct' },
          consequenceText: 'KAI: Сенімің үшін рахмет. Бірақ мен қателессем, тоқтат.',
          nextSceneId: 'sc_00_4'
        },
        {
          id: 'c_cautious',
          label: 'Жүйелерді тексеріп, абайлап кірісейік.',
          memory: { trustedKai: 'check', riskPreference: 'safe' },
          consequenceText: 'KAI: Екі рет тексеру — жаман әдет емес. Мен тросты дайындаймын.',
          nextSceneId: 'sc_00_4'
        }
      ]
    },
    {
      id: 'sc_00_4',
      type: 'chapter_result',
      world: 'academy',
      title: 'МИССИЯ БАСТАЛДЫ',
      locationName: 'Транзит секторына өту шлюзі',
      backgroundMood: 'calm',
      speakerText: 'Академия шлюзі ашылды. Алдыңызда — қозғалысын жоғалтқан алып қала. Механика заңдарын бірінен соң бірін қайта жаңғыртатын кез келді.',
      isCheckpoint: true
    }
  ]
};
