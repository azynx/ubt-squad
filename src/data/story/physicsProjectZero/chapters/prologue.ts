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
  xpReward: 30,
  isPlayable: true,
  scenes: [
    {
      id: 'sc_00_1',
      type: 'story',
      title: 'ЖҰМБАҚ ОҚИҒА',
      locationName: '2147 жыл • NEXUS Агломерациясы',
      backgroundMood: 'crisis',
      narration: [
        '2147 жыл. Жеті физикалық ядромен басқарылатын алып NEXUS қаласы бір түнде қозғалысын тоқтатты.',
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
      speakerText: 'Қош келдіңіз, жаңа курсант. Мен — ARIA, Академияның үйлестіруші жүйесімін. NEXUS қаласы өздігінен жөнделмейді. Себебі құрылғылар емес, әлемнің іргелі Физика заңдары бұғатталған.',
      choices: [
        {
          id: 'c1',
          label: 'Біз қаланы қалай қалпына келтіре аламыз?',
          nextSceneId: 'sc_00_3'
        },
        {
          id: 'c2',
          label: 'Физика заңдары қалай бұғатталуы мүмкін?',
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
      speakerText: 'Сәлем, серіктес! Менің атым — KAI. Мен де осы миссияға тағайындалған курсантпын. Біз механиканың алғашқы ядросына — Транзит секторына аттанамыз. Дайынсың ба?',
      choices: [
        {
          id: 'c_ready',
          label: 'Әрине, миссияны бастайық!',
          nextSceneId: 'sc_00_4'
        },
        {
          id: 'c_cautious',
          label: 'Жүйелерді тексеріп, абайлап кірісейік.',
          nextSceneId: 'sc_00_4'
        }
      ]
    },
    {
      id: 'sc_00_4',
      type: 'checkpoint',
      title: 'МИССИЯ БАСТАЛДЫ',
      locationName: 'Транзит секторына өту шлюзі',
      backgroundMood: 'calm',
      speakerText: 'Академия шлюзі ашылды. Алдыңызда — қозғалысын жоғалтқан алып қала. Механика заңдарын бірінен соң бірін қайта жаңғыртатын кез келді.',
      isCheckpoint: true
    }
  ]
};
