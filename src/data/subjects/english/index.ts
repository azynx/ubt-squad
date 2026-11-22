import type { SubjectContent } from '../types';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/english.json.
export const content: SubjectContent = {
  subjectId: 'english',
  textbooks: [
    {
      title: 'Excel for Kazakhstan',
      grade: '7–9',
      authors: 'Virginia Evans, Jenny Dooley, Bob Obee',
      publisher: 'Express Publishing',
      year: '2018–2019',
    },
    {
      title: 'Action for Kazakhstan',
      grade: '10–11',
      authors: 'Virginia Evans, Jenny Dooley',
      publisher: 'Express Publishing',
      year: '2019–2020',
    },
    {
      title: 'Aspect for Kazakhstan',
      grade: '10–11',
      authors: 'Jenny Dooley, Bob Obee',
      publisher: 'Express Publishing',
      year: '2019–2020',
    },
    {
      title: 'Solutions Kazakhstan Edition',
      grade: '10–11',
      authors: 'Tim Falla, Paul A Davies',
      publisher: 'Oxford University Press',
      year: '2019',
    },
  ],
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Ағылшын-тілі.pdf',
  topics: {
    'english@2026/topic/01': {
      sources: [
        'Excel for Kazakhstan, Grade 7–9, Express Publishing, 2018–2019.',
        'Action for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
      ],
      blocks: [
        {
          id: 'eng-01-syn-ant',
          title: 'Синонимдер мен антонимдер',
          goal: 'Контекстке сай дәл синоним мен антоним таңдау',
          steps: [
            {
              kind: 'card',
              title: 'Синоним және антоним',
              text: 'Синонимдер мағынасы жақын, бірақ реңкі мен тіркесуі бөлек сөздер (rapid — swift). Антонимдер қарама-қарсы мағына береді (scarce — abundant).',
              visual: {
                kind: 'table',
                rows: [
                  ['mandatory', 'compulsory ≠ optional'],
                  ['generous', 'kind ≠ stingy'],
                  ['ancient', 'old ≠ modern'],
                ],
              },
            },
            {
              kind: 'choice',
              prompt: '«scarce» (сирек, тапшы) сөзінің антонимін таңдаңыз:',
              options: ['rare', 'abundant', 'narrow', 'fragile'],
              answer: 1,
              explain: 'Scarce — тапшы/сирек, оның антонимі — abundant (мол, жеткілікті).',
            },
            {
              kind: 'match',
              prompt: 'Сөздерді синонимдерімен сәйкестендіріңіз:',
              pairs: [
                ['permit', 'allow'],
                ['rapid', 'swift'],
                ['enormous', 'huge'],
                ['refuse', 'reject'],
              ],
            },
            {
              kind: 'fill',
              sentence: 'Wearing a seatbelt is ___ in Kazakhstan; every driver must wear one.',
              answer: 'mandatory',
              options: ['mandatory', 'optional', 'scarce', 'ancient'],
            },
            {
              kind: 'truefalse',
              statement: '«High» сөзі адамдардың бойына (a high boy) қатысты дұрыс қолданылады.',
              answer: false,
              explain: 'Адам мен ағаштың бойына tall (a tall boy), ал тау мен ғимаратқа high (a high mountain) қолданылады.',
            },
          ],
        },
        {
          id: 'eng-01-collocations',
          title: 'Коллокациялар: Make / Do / Take',
          goal: 'Ағылшын тілінің тұрақты лексикалық тіркестерін меңгеру',
          steps: [
            {
              kind: 'card',
              title: 'Make vs Do',
              text: 'MAKE жаңа нәтиже, шешім немесе дыбыс тудыруға (make a decision, make a mistake), ал DO жұмыс, тапсырма және әрекетке (do homework, do research) қолданылады.',
              visual: {
                kind: 'table',
                rows: [
                  ['MAKE', 'a decision, a mistake, progress, an effort'],
                  ['DO', 'homework, research, a favour, your best'],
                  ['TAKE', 'a photo, notes, part in, care of'],
                ],
              },
            },
            {
              kind: 'fill',
              sentence: 'It is hard to ___ a final decision without enough information.',
              answer: 'make',
              options: ['make', 'do', 'say', 'tell'],
            },
            {
              kind: 'choice',
              prompt: 'Қай тіркес ағылшын тілінде ДҰРЫС?',
              options: ['strong rain', 'heavy rain', 'thick tea', 'tall mountain'],
              answer: 1,
              explain: '«Қатты жаңбыр» — heavy rain, «қою шай» — strong tea, «биік тау» — high mountain.',
            },
            {
              kind: 'match',
              prompt: 'Етістікті дұрыс зат есіммен жұптаңыз:',
              pairs: [
                ['do', 'a favour'],
                ['make', 'progress'],
                ['pay', 'attention'],
                ['take', 'part in'],
              ],
            },
            {
              kind: 'truefalse',
              statement: '«Зерттеу жүргізу» тіркесі ағылшынша «do research» болып айтылады.',
              answer: true,
              explain: 'Research сөзімен do етістігі тіркеседі: do research.',
            },
          ],
        },
        {
          id: 'eng-01-phrasals-idioms',
          title: 'Фразалық етістіктер және идиомалар',
          goal: 'Жиі келетін фразалық етістіктер мен идиомаларды ажырату',
          steps: [
            {
              kind: 'card',
              title: 'Phrasal Verbs & Idioms',
              text: 'Фразалық етістіктерде предлог мағынаны түбегейлі өзгертеді: look after (күту), look up (сөздіктен іздеу), put off (кейінге қалдыру), give up (тастау).',
            },
            {
              kind: 'match',
              prompt: 'Фразалық етістіктерді мағынасымен сәйкестендіріңіз:',
              pairs: [
                ['put off', 'postpone'],
                ['give up', 'stop trying'],
                ['look after', 'take care of'],
                ['run out of', 'have none left'],
              ],
            },
            {
              kind: 'choice',
              prompt: '«Once in a blue moon» идиомасының мағынасы қандай?',
              options: ['Өте жиі', 'Өте сирек', 'Өте қымбат', 'Өте оңай'],
              answer: 1,
              explain: 'Once in a blue moon — өте сирек кездесетін жағдай (very rarely).',
            },
            {
              kind: 'fill',
              sentence: 'I am really looking forward to ___ you at the conference.',
              answer: 'meeting',
              options: ['meeting', 'meet', 'met', 'meets'],
            },
            {
              kind: 'choice',
              prompt: 'Қай сөйлемде borrow / lend дұрыс қолданылған?',
              options: [
                'Can you borrow me your dictionary?',
                'Can I lend your dictionary?',
                'Can I borrow your dictionary?',
                'He borrowed me 500 tenge.',
              ],
              answer: 2,
              explain: 'Borrow — біреуден қарызға алу (I borrow from you), lend — біреуге қарызға беру (You lend me).',
            },
          ],
        },
      ],
    },

    'english@2026/topic/02': {
      sources: [
        'Aspect for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
        'Solutions Kazakhstan Edition, Oxford University Press, 2019.',
      ],
      blocks: [
        {
          id: 'eng-02-articles',
          title: 'Артикльдер: A / An / The / Ø',
          goal: 'Дыбыс ережесін және географиялық атаулардағы артикльді дұрыс қою',
          steps: [
            {
              kind: 'card',
              title: 'Дыбысқа қарай a/an және the',
              text: 'A/an таңдағанда әріпке емес, дыбысқа қараймыз: a university [ju:], an hour [auə]. Өзен, теңіз, мұхит, тау тізбегі the алады; жеке тау, көл, құрлық — артикльсіз.',
              visual: {
                kind: 'table',
                rows: [
                  ['THE', 'the Nile, the Alps, the USA, the piano'],
                  ['Ø (жоқ)', 'Mount Everest, Lake Balkhash, Asia, football'],
                ],
              },
            },
            {
              kind: 'choice',
              prompt: 'Қай тіркесте «an» артиклі ДҰРЫС қойылған?',
              options: ['an university', 'an European city', 'an honest person', 'an useful book'],
              answer: 2,
              explain: 'Honest сөзінде h оқылмайды, дауысты дыбыстан басталады → an honest person.',
            },
            {
              kind: 'fill',
              sentence: '___ Caspian Sea is the largest inland body of water on Earth.',
              answer: 'The',
              options: ['The', 'A', 'An', '—'],
            },
            {
              kind: 'match',
              prompt: 'Атауларды дұрыс артикльмен сәйкестендіріңіз:',
              pairs: [
                ['___ Alps', 'the (тау тізбегі)'],
                ['___ Mount Everest', 'Ø (жеке тау)'],
                ['___ hour', 'an (дауысты дыбыс)'],
                ['___ uniform', 'a ([ju:] дыбысы)'],
              ],
            },
            {
              kind: 'truefalse',
              statement: '«Play the football» — ағылшын тілінде грамматикалық дұрыс тіркес.',
              answer: false,
              explain: 'Спорт түрлерімен артикль қойылмайды (play football), ал музыкалық аспаптармен the қойылады (play the piano).',
            },
          ],
        },
        {
          id: 'eng-02-prepositions-conj',
          title: 'Предлогтар мен жалғаулықтар',
          goal: 'In/on/at, for/since/during және although/despite айырмасын қолдану',
          steps: [
            {
              kind: 'card',
              title: 'Уақыт предлогтары және қарсылық жалғаулықтары',
              text: 'At — нақты сәт (at 7 pm), on — күн/дата (on Friday), in — ай/жыл/мезгіл (in 2026). Although + сөйлем, ал Despite / In spite of + зат есім немесе V-ing.',
              visual: {
                kind: 'formula',
                text: 'Although + S + V   |   Despite + Noun / V-ing',
                caption: 'Ең жиі ҰБТ қақпаны',
              },
            },
            {
              kind: 'fill',
              sentence: '___ the bad weather, the hiking trip was not cancelled.',
              answer: 'Despite',
              options: ['Despite', 'Although', 'Even though', 'Whereas'],
            },
            {
              kind: 'match',
              prompt: 'Предлогтарды дұрыс мысалмен жұптаңыз:',
              pairs: [
                ['at', 'noon / 8 o\'clock'],
                ['on', 'May 9th / Tuesday'],
                ['in', '2026 / July'],
                ['since', 'childhood / 2020'],
              ],
            },
            {
              kind: 'choice',
              prompt: 'Дұрыс предлогты таңдаңыз: She is very keen ___ learning foreign languages.',
              options: ['at', 'on', 'of', 'for'],
              answer: 1,
              explain: 'Тұрақты тіркес: be keen ON something (бір нәрсеге құмар болу).',
            },
            {
              kind: 'truefalse',
              statement: '«We met on last Monday» сөйлемінде «on» предлогы артық.',
              answer: true,
              explain: 'Last, next, this, every сөздерінің алдына уақыт предлогы қойылмайды: We met last Monday.',
            },
          ],
        },
        {
          id: 'eng-02-word-formation',
          title: 'Сөзжасам (Word-formation)',
          goal: 'Префикс пен суффикс арқылы дұрыс сөз табын жасау',
          steps: [
            {
              kind: 'card',
              title: 'Префикстер мен суффикстер',
              text: 'Болымсыз префикстер түбірдің алғашқы әрпіне тәуелді: im- (p/m алдында: impossible), il- (l: illegal), ir- (r: irregular). Суффикстер сөз табын өзгертеді: decide → decision (noun) → decisive (adj).',
            },
            {
              kind: 'match',
              prompt: 'Сөздерді дұрыс болымсыз префиксімен сәйкестендіріңіз:',
              pairs: [
                ['possible', 'im-'],
                ['legal', 'il-'],
                ['regular', 'ir-'],
                ['agree', 'dis-'],
              ],
            },
            {
              kind: 'fill',
              sentence: 'Her ___ in the competition inspired the whole school. (SUCCEED)',
              answer: 'success',
              options: ['success', 'successful', 'successfully', 'succeeding'],
            },
            {
              kind: 'choice',
              prompt: '«High» сын есімінен жасалған дұрыс зат есімді табыңыз:',
              options: ['highness', 'height', 'highth', 'highment'],
              answer: 1,
              explain: 'High → height (биіктік), long → length, wide → width, strong → strength.',
            },
            {
              kind: 'truefalse',
              statement: '«Friendly» сөзі -ly суффиксімен аяқталғандықтан үстеу болып саналады.',
              answer: false,
              explain: 'Friendly, lovely, lonely, silly — зат есім + -ly арқылы жасалған СЫН ЕСІМДЕР (adjectives).',
            },
          ],
        },
      ],
    },

    'english@2026/topic/03': {
      sources: [
        'Action for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
        'Excel for Kazakhstan, Grade 7–9, Express Publishing, 2018–2019.',
      ],
      blocks: [
        {
          id: 'eng-03-nouns-adj',
          title: 'Зат есім, есімдік және сын есім',
          goal: 'Саналмайтын зат есімдер мен сын есім шырайларын дұрыс қолдану',
          steps: [
            {
              kind: 'card',
              title: 'Uncountable Nouns & Adjectives',
              text: 'Advice, news, information, furniture, luggage саналмайды — жекеше етістік алады. Сын есімде -ed адам сезімін (bored), -ing заттың қасиетін (boring) білдіреді.',
            },
            {
              kind: 'choice',
              prompt: 'Қай сөйлем грамматикалық тұрғыдан ДҰРЫС?',
              options: [
                'He gave me a good advice.',
                'The news are very exciting.',
                'She gave me a piece of useful advice.',
                'There are many furnitures in the room.',
              ],
              answer: 2,
              explain: 'Advice саналмайды: a/an және -s алмайды, a piece of advice түрінде қолданылады.',
            },
            {
              kind: 'fill',
              sentence: 'The lecture was so ___ that several students nearly fell asleep.',
              answer: 'boring',
              options: ['boring', 'bored', 'bore', 'boredom'],
            },
            {
              kind: 'match',
              prompt: 'Зат есімдерді ерекше көпше түрімен жұптаңыз:',
              pairs: [
                ['child', 'children'],
                ['tooth', 'teeth'],
                ['mouse', 'mice'],
                ['sheep', 'sheep'],
              ],
            },
            {
              kind: 'truefalse',
              statement: '«The soup smells deliciously» сөйлемі дұрыс құрылған.',
              answer: false,
              explain: 'Smell, taste, look, sound, feel сезім етістіктерінен кейін сын есім қойылады: The soup smells delicious.',
            },
          ],
        },
        {
          id: 'eng-03-tenses',
          title: 'Етістік шақтары (Verb Tenses)',
          goal: 'Уақыт маркерлері арқылы 12 шақтың дұрысын таңдау',
          steps: [
            {
              kind: 'card',
              title: 'Негізгі шақ маркерлері',
              text: 'Present Perfect (have/has + V3) — already, yet, since, for. Past Simple (V2) — yesterday, ago, in 2015. Past Perfect (had + V3) — өткендегі басқа әрекеттен бұрын болған іс.',
              visual: {
                kind: 'table',
                rows: [
                  ['since / for / yet', 'Present Perfect (have/has + V3)'],
                  ['yesterday / ago', 'Past Simple (V2)'],
                  ['by the time + V2', 'Past Perfect (had + V3)'],
                ],
              },
            },
            {
              kind: 'fill',
              sentence: 'When we reached the station, the train ___ already ___.',
              answer: 'had left',
              options: ['had left', 'has left', 'left', 'was leaving'],
            },
            {
              kind: 'choice',
              prompt: 'Дұрыс шақты таңдаңыз: I ___ in Astana since 2018.',
              options: ['live', 'lived', 'have lived', 'am living'],
              answer: 2,
              explain: 'Since 2018 — 2018 жылдан бері қазірге дейін жалғасқан әрекет → Present Perfect (have lived).',
            },
            {
              kind: 'order',
              prompt: 'Оқиғаларды уақыт ретімен (ең бұрынғысынан болашаққа қарай) орналастырыңыз:',
              items: [
                'Past Perfect (had done)',
                'Past Simple (did)',
                'Present Continuous (is doing)',
                'Future Simple (will do)',
              ],
            },
            {
              kind: 'truefalse',
              statement: '«I am knowing the answer» сөйлемі дұрыс, себебі іс-әрекет дәл қазір болып жатыр.',
              answer: false,
              explain: 'Know — күй-жағдай етістігі (stative verb), Continuous шағында қолданылмайды: I know the answer.',
            },
          ],
        },
        {
          id: 'eng-03-modals',
          title: 'Модальды етістіктер (Modal Verbs)',
          goal: 'Міндет, тыйым, кеңес және өткенге болжам модальдарын ажырату',
          steps: [
            {
              kind: 'card',
              title: 'Mustn\'t vs Don\'t have to',
              text: 'Mustn\'t — қатаң тыйым (болмайды!), ал don\'t have to — міндетті емес (қажеті жоқ). Өткенге сенімді болжам: must have + V3, өкініш: should have + V3.',
            },
            {
              kind: 'choice',
              prompt: '«Бұл мұражайға кіру тегін, билет сатып алудың қажеті жоқ»:',
              options: [
                'You mustn\'t buy a ticket.',
                'You don\'t have to buy a ticket.',
                'You can\'t buy a ticket.',
                'You shouldn\'t have bought a ticket.',
              ],
              answer: 1,
              explain: 'Қажеттілік жоқ болса don\'t have to / needn\'t қолданылады.',
            },
            {
              kind: 'match',
              prompt: 'Модальды құрылымдарды мағынасымен сәйкестендіріңіз:',
              pairs: [
                ['mustn\'t', 'қатаң тыйым'],
                ['don\'t have to', 'қажеті жоқ'],
                ['should have done', 'өткенге өкініш/кеңес'],
                ['must have done', 'өткенге сенімді болжам'],
              ],
            },
            {
              kind: 'fill',
              sentence: 'The ground is completely wet. It ___ heavily during the night.',
              answer: 'must have rained',
              options: ['must have rained', 'must rain', 'should rain', 'can\'t rain'],
            },
            {
              kind: 'truefalse',
              statement: 'Must етістігінің өткен шағы ретінде «had to» қолданылады.',
              answer: true,
              explain: 'Must тек осы шақта қолданылады, өткен міндеттеме үшін had to алынады.',
            },
          ],
        },
      ],
    },

    'english@2026/topic/04': {
      sources: [
        'Action for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
        'Aspect for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
      ],
      blocks: [
        {
          id: 'eng-04-word-order-tags',
          title: 'Сөз тәртібі және сұрақ түрлері',
          goal: 'SVOMPT тәртібі мен Tag/Subject сұрақтарын дұрыс құру',
          steps: [
            {
              kind: 'card',
              title: 'SVOMPT және Tag Questions',
              text: 'Хабарлы сөйлем реті: Subject → Verb → Object → Manner → Place → Time. Tag question-да болымды сөйлемге болымсыз құйрық, ал never/hardly бар сөйлемге БОЛЫМДЫ құйрық жалғанады.',
            },
            {
              kind: 'order',
              prompt: 'Ағылшын хабарлы сөйлемінің дұрыс сөз тәртібін құрастырыңыз:',
              items: ['Subject (She)', 'Verb (sang)', 'Object (a song)', 'Place (at school)', 'Time (yesterday)'],
            },
            {
              kind: 'fill',
              sentence: 'He rarely misses his English classes, ___?',
              answer: 'does he',
              options: ['does he', 'doesn\'t he', 'is he', 'did he'],
            },
            {
              kind: 'choice',
              prompt: 'Бастауышқа қойылған ДҰРЫС сұрақты табыңыз:',
              options: [
                'Who did invent the telephone?',
                'Who invented the telephone?',
                'Who was invent the telephone?',
                'Who does invented the telephone?',
              ],
              answer: 1,
              explain: 'Subject question-да көмекші do/does/did қойылмайды: Who invented the telephone?',
            },
            {
              kind: 'match',
              prompt: 'Ерекше Tag question түрлерін жұптаңыз:',
              pairs: [
                ['I am right,', 'aren\'t I?'],
                ['Let\'s start,', 'shall we?'],
                ['Nobody called,', 'did they?'],
                ['Open the door,', 'will you?'],
              ],
            },
          ],
        },
        {
          id: 'eng-04-passive',
          title: 'Ырықсыз етіс (Passive Voice)',
          goal: 'Әртүрлі шақтардағы Passive Voice формуласын меңгеру',
          steps: [
            {
              kind: 'card',
              title: 'Passive Voice формуласы',
              text: 'Passive Voice әрқашан «to be (керекті шақта) + V3» арқылы жасалады. Continuous-та being, Perfect-те been міндетті. Орындаушы — by, құрал — with.',
              visual: {
                kind: 'formula',
                text: 'BE (in required tense) + V3',
                caption: 'is built / was built / is being built / has been built',
              },
            },
            {
              kind: 'fill',
              sentence: 'A new sports centre ___ in our district right now.',
              answer: 'is being built',
              options: ['is being built', 'is building', 'was built', 'has built'],
            },
            {
              kind: 'choice',
              prompt: '«They will announce the winner tomorrow» сөйлемінің Passive түрі:',
              options: [
                'The winner will announce tomorrow.',
                'The winner will be announced tomorrow.',
                'The winner is announced tomorrow.',
                'The winner will been announced tomorrow.',
              ],
              answer: 1,
              explain: 'Future Simple Passive формуласы: will be + V3.',
            },
            {
              kind: 'match',
              prompt: 'Active шақты сәйкес Passive формасымен жұптаңыз:',
              pairs: [
                ['writes', 'is written'],
                ['wrote', 'was written'],
                ['has written', 'has been written'],
                ['must write', 'must be written'],
              ],
            },
            {
              kind: 'truefalse',
              statement: '«The letter was written by a red pen» сөйлемінде «by» предлогы дұрыс қолданылған.',
              answer: false,
              explain: 'Құралды (қалам, пышақ) білдіру үшін by емес, WITH қойылады: with a red pen.',
            },
          ],
        },
        {
          id: 'eng-04-reported-clauses',
          title: 'Төлеу сөз және бағыныңқы сөйлемдер',
          goal: 'Reported Speech пен Relative Clauses ережелерін қолдану',
          steps: [
            {
              kind: 'card',
              title: 'Reported Speech & Relative Clauses',
              text: 'Төлеу сөзде басыңқы етістік өткен шақта болса, шақ бір қадам артқа шегінеді, ал сұраулы сөйлем ТУРА ретке көшеді. Үтірден кейін (Non-defining) THAT қолданылмайды!',
            },
            {
              kind: 'choice',
              prompt: '«Where do you live?» сұрағының дұрыс төлеу сөз (Reported Speech) түрі:',
              options: [
                'She asked where did I live.',
                'She asked where I lived.',
                'She asked where do I live.',
                'She asked that where I lived.',
              ],
              answer: 1,
              explain: 'Төлеу сұрақта көмекші did қолданылмайды, сөз тәртібі хабарлы болады және шақ өткенге ауысады.',
            },
            {
              kind: 'fill',
              sentence: 'Almaty, ___ is located near the Tian Shan mountains, is a green city.',
              answer: 'which',
              options: ['which', 'that', 'who', 'what'],
            },
            {
              kind: 'choice',
              prompt: 'Дұрыс шақты таңдаңыз: I will text you as soon as I ___ home.',
              options: ['will get', 'get', 'got', 'am getting'],
              answer: 1,
              explain: 'Мезгіл бағыныңқы сөйлемде (as soon as, when, until) болашақ мағына үшін Present Simple қойылады.',
            },
            {
              kind: 'truefalse',
              statement: 'Төлеу сөзде «tomorrow» сөзі «the next day» немесе «the following day» болып өзгереді.',
              answer: true,
              explain: 'Уақыт маркерлері төлеу сөзде ауысады: tomorrow → the next/following day, yesterday → the day before.',
            },
          ],
        },
      ],
    },

    'english@2026/topic/05': {
      sources: [
        'Action for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
        'Solutions Kazakhstan Edition, Upper-Intermediate, Oxford University Press, 2019.',
      ],
      blocks: [
        {
          id: 'eng-05-conditionals',
          title: 'Шартты сөйлемдер (Conditionals)',
          goal: '0, 1, 2, 3 және аралас шартты сөйлемдерді дәл құру',
          steps: [
            {
              kind: 'card',
              title: 'Шартты сөйлемнің 4 негізгі түрі',
              text: 'Zero: If + V1, V1. First: If + V1, will + V1. Second: If + V2 (were), would + V1. Third: If + had V3, would have + V3.',
              visual: {
                kind: 'table',
                rows: [
                  ['1st (нақты)', 'If it rains, I will stay.'],
                  ['2nd (қиял)', 'If I were you, I would go.'],
                  ['3rd (өткен)', 'If I had known, I would have called.'],
                ],
              },
            },
            {
              kind: 'fill',
              sentence: 'If I ___ his phone number yesterday, I would have called him.',
              answer: 'had known',
              options: ['had known', 'knew', 'know', 'would know'],
            },
            {
              kind: 'match',
              prompt: 'Шарт бөлігін дұрыс нәтиже бөлігімен сәйкестендіріңіз:',
              pairs: [
                ['If you heat water to 100°C,', 'it boils.'],
                ['If she studies hard,', 'she will pass the exam.'],
                ['If I had a million dollars,', 'I would travel the world.'],
                ['If they had left earlier,', 'they wouldn\'t have missed the flight.'],
              ],
            },
            {
              kind: 'choice',
              prompt: 'Қай сөйлемде «unless» ДҰРЫС қолданылған?',
              options: [
                'Unless you don\'t hurry, we will be late.',
                'Unless you hurry, we will be late.',
                'Unless you will hurry, we will be late.',
                'Unless you didn\'t hurry, we will be late.',
              ],
              answer: 1,
              explain: 'Unless = if not, сондықтан болымсыз not және will қосылмайды.',
            },
            {
              kind: 'truefalse',
              statement: '«I wish I had studied harder for yesterday\'s test» сөйлемі өткен іске өкінішті дұрыс білдіреді.',
              answer: true,
              explain: 'Өткен уақытқа өкініш I wish + Past Perfect (had + V3) арқылы жасалады.',
            },
          ],
        },
        {
          id: 'eng-05-inf-gerund',
          title: 'Инфинитив және Герундий',
          goal: 'V+to, V+ing және мағынасы өзгеретін етістіктерді ажырату',
          steps: [
            {
              kind: 'card',
              title: 'To + V1 vs V-ing',
              text: 'Предлогтардан кейін әрқашан герундий (V-ing) келеді. Stop + V-ing — әдетті доғару, ал stop + to V1 — басқа іс үшін тоқтау.',
            },
            {
              kind: 'fill',
              sentence: 'She suggested ___ to the National Museum on Sunday.',
              answer: 'going',
              options: ['going', 'to go', 'go', 'gone'],
            },
            {
              kind: 'choice',
              prompt: '«Ол темекі шегуді тастады» сөйлемінің дұрыс аудармасы:',
              options: [
                'He stopped to smoke.',
                'He stopped smoking.',
                'He stopped smoke.',
                'He stopped for smoking.',
              ],
              answer: 1,
              explain: 'Stop + V-ing = іс-әрекетті біржола доғару. Stop + to V1 = темекі шегу үшін тоқтау.',
            },
            {
              kind: 'match',
              prompt: 'Етістіктерді олардан кейін келетін формамен жұптаңыз:',
              pairs: [
                ['enjoy / avoid', 'V-ing (Gerund)'],
                ['decide / refuse', 'to + V1 (Full Infinitive)'],
                ['let / make (Active)', 'V1 (Bare Infinitive)'],
                ['interested in', 'V-ing (after preposition)'],
              ],
            },
            {
              kind: 'truefalse',
              statement: 'Passive Voice-та «make» етістігінен кейін «to» қолданылады: He was made to wait.',
              answer: true,
              explain: 'Active-те make + object + V1, ал Passive-те be made + to V1 болады.',
            },
          ],
        },
        {
          id: 'eng-05-causative-used',
          title: 'Causative, Complex Object және Used to',
          goal: 'Have something done және used to / be used to құрылымдарын ажырату',
          steps: [
            {
              kind: 'card',
              title: 'Үш маңызды құрылым',
              text: 'Causative: have/get + object + V3 (істі біреуге жасату). Used to + V1 — бұрынғы әдет; be/get used to + V-ing — бір нәрсеге үйрену.',
              visual: {
                kind: 'table',
                rows: [
                  ['have + car + repaired', 'машинаны жөндету (Causative)'],
                  ['used to + V1', 'бұрын істейтінмін (қазір жоқ)'],
                  ['be used to + V-ing', 'қазір үйренгенмін'],
                ],
              },
            },
            {
              kind: 'fill',
              sentence: 'I am finally used to ___ up at 6 a.m. every weekday.',
              answer: 'waking',
              options: ['waking', 'wake', 'woke', 'woken'],
            },
            {
              kind: 'choice',
              prompt: '«Мен кеше телефонымды жөндеттім» сөйлемінің Causative түрі:',
              options: [
                'I repaired my phone yesterday.',
                'I had my phone repaired yesterday.',
                'I had repaired my phone yesterday.',
                'I got my phone repairing yesterday.',
              ],
              answer: 1,
              explain: 'Causative формуласы: have/get + object + V3 → had my phone repaired.',
            },
            {
              kind: 'choice',
              prompt: 'Complex Subject дұрыс құрылған сөйлемді табыңыз:',
              options: [
                'He is known be a brilliant scientist.',
                'He is known to be a brilliant scientist.',
                'He knows to be a brilliant scientist.',
                'He is knowing to be a brilliant scientist.',
              ],
              answer: 1,
              explain: 'Complex Subject: Subject + is known/said/believed + to + V1.',
            },
            {
              kind: 'truefalse',
              statement: '«Did you used to play chess?» сөйлемі дұрыс жазылған.',
              answer: false,
              explain: 'Did көмекшісі бар сұраулы сөйлемде d түсіп қалады: Did you use to play chess?',
            },
          ],
        },
      ],
    },

    'english@2026/topic/06': {
      sources: [
        'Aspect for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
        'Action for Kazakhstan, Grade 11, Express Publishing, 2020.',
      ],
      blocks: [
        {
          id: 'eng-06-agreement',
          title: 'Бастауыш пен баяндауыштың қиысуы',
          goal: 'Күрделі бастауыштарда жекеше/көпше етістікті қатесіз таңдау',
          steps: [
            {
              kind: 'card',
              title: 'Subject-Verb Agreement қақпандары',
              text: 'A number of + көпше етістік (are), The number of + жекеше етістік (is). Neither...nor / Either...or — етістік жақын бастауышпен қиысады. Everyone, each, news — әрқашан жекеше!',
            },
            {
              kind: 'fill',
              sentence: 'The number of applicants this year ___ significantly higher than last year.',
              answer: 'is',
              options: ['is', 'are', 'were', 'have'],
            },
            {
              kind: 'choice',
              prompt: 'Дұрыс нұсқаны таңдаңыз: Neither the coach nor the players ___ satisfied with the draw.',
              options: ['was', 'were', 'is', 'has been'],
              answer: 1,
              explain: 'Neither ... nor құрылымында етістік өзіне жақын бастауышпен (the players — көпше) қиысады → were.',
            },
            {
              kind: 'match',
              prompt: 'Бастауышты дұрыс етістікпен сәйкестендіріңіз:',
              pairs: [
                ['Everyone in the room', 'knows the answer'],
                ['The police', 'are investigating the case'],
                ['A number of students', 'have passed the exam'],
                ['Ten kilometres', 'is too far to walk'],
              ],
            },
            {
              kind: 'truefalse',
              statement: '«The teacher, along with her students, are visiting the museum» сөйлемі дұрыс.',
              answer: false,
              explain: 'Along with / as well as / together with болғанда етістік БІРІНШІ бастауышпен (the teacher — жекеше) қиысады: is visiting.',
            },
          ],
        },
        {
          id: 'eng-06-common-errors',
          title: 'Сөйлеу нормасы және жиі қателер',
          goal: 'So/such, too/enough, another/other және қос болымсыздық қателерін түзету',
          steps: [
            {
              kind: 'card',
              title: 'So vs Such, Too vs Enough',
              text: 'So + сын есім/үстеу (so fast), ал such + (a/an) + сын есім + зат есім (such a fast car). Enough сын есімнен КЕЙІН (old enough), бірақ зат есімнен БҰРЫН (enough time) тұрады.',
            },
            {
              kind: 'fill',
              sentence: 'It was ___ an inspiring speech that everyone applauded for five minutes.',
              answer: 'such',
              options: ['such', 'so', 'too', 'very'],
            },
            {
              kind: 'choice',
              prompt: 'Қай сөйлем грамматикалық тұрғыдан ДҰРЫС?',
              options: [
                'I don\'t know nothing about it.',
                'She is enough old to drive.',
                'He works as a software engineer.',
                'Give me other cup of tea, please.',
              ],
              answer: 2,
              explain: 'Мамандық пен рөлді білдіру үшін as қолданылады (works as a software engineer). Басқа нұсқаларда қос болымсыздық, enough орны және another қате.',
            },
            {
              kind: 'match',
              prompt: 'Ережелерді дұрыс мысалмен жұптаңыз:',
              pairs: [
                ['so + adj', 'so difficult'],
                ['such + adj + uncountable', 'such bad weather'],
                ['adj + enough', 'strong enough'],
                ['another + singular', 'another chance'],
              ],
            },
            {
              kind: 'truefalse',
              statement: '«She hardly never drinks coffee» сөйлемінде қос болымсыздық қатесі бар.',
              answer: true,
              explain: 'Hardly болымсыз мағыналы, сондықтан never емес, ever қойылады: She hardly ever drinks coffee.',
            },
          ],
        },
        {
          id: 'eng-06-register-linkers',
          title: 'Стиль, этикет және байланыстырушы сөздер',
          goal: 'Ресми/бейресми тіл мен дискурс маркерлерін дұрыс қолдану',
          steps: [
            {
              kind: 'card',
              title: 'Formal vs Informal & Linkers',
              text: 'Ресми стильде: Dear Sir/Madam → Yours faithfully; Dear Mr Brown → Yours sincerely. Дискурс маркерлері: however (қарсылық), moreover (қосу), therefore (салдар).',
            },
            {
              kind: 'choice',
              prompt: '«Would you mind opening the window?» сұрағына келісім білдіретін дұрыс жауап:',
              options: [
                'Yes, I mind.',
                'No, not at all.',
                'Yes, of course not.',
                'No, I would.',
              ],
              answer: 1,
              explain: '«Қарсы емессіз бе?» дегенге келісу үшін «Жоқ, мүлде қарсы емеспін» — No, not at all / Of course not делінеді.',
            },
            {
              kind: 'fill',
              sentence: 'The experiment was carefully planned; ___, the results were unexpected.',
              answer: 'however',
              options: ['however', 'therefore', 'moreover', 'for example'],
            },
            {
              kind: 'match',
              prompt: 'Байланыстырушы сөздерді қызметімен сәйкестендіріңіз:',
              pairs: [
                ['Moreover', 'қосымша ой қосу'],
                ['Therefore', 'салдар мен қорытынды'],
                ['However', 'қарама-қарсылық'],
                ['For instance', 'мысал келтіру'],
              ],
            },
            {
              kind: 'truefalse',
              statement: '«I couldn\'t agree more» тіркесі сөйлеушінің пікірге толықтай келісетінін білдіреді.',
              answer: true,
              explain: 'Бұдан артық келісу мүмкін емес = 100% келісемін.',
            },
          ],
        },
      ],
    },

    'english@2026/topic/07': {
      sources: [
        'Action for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
        'Aspect for Kazakhstan, Grade 10–11, Express Publishing, 2019–2020.',
      ],
      blocks: [
        {
          id: 'eng-07-strategies',
          title: 'Оқу стратегиялары: Skimming & Scanning',
          goal: 'Мәтіннен негізгі ой мен нақты деректі жылдам табу',
          steps: [
            {
              kind: 'card',
              title: 'Skimming vs Scanning',
              text: 'Skimming — бүкіл мәтіннің басты идеясын 30 секундта ұғу (тақырып, 1-сөйлемдер, қорытынды). Scanning — нақты санды, есімді немесе терминді көзбен жылдам табу.',
            },
            {
              kind: 'order',
              prompt: 'ҰБТ-дағы оқылым мәтінін шешудің тиімді ретін орналастырыңыз:',
              items: [
                'Сұрақтарды оқып, кілт сөздерді белгілеу',
                'Skimming арқылы мәтіннің жалпы мазмұнын түсіну',
                'Scanning арқылы жауап орналасқан сөйлемді табу',
                'Парафразды салыстырып, дұрыс нұсқаны дәлелдеу',
              ],
            },
            {
              kind: 'choice',
              prompt: 'Мәтіннен ғалымның туған жылын тез табу үшін қай стратегия қолданылады?',
              options: ['Skimming', 'Scanning', 'Proofreading', 'Summarizing'],
              answer: 1,
              explain: 'Нақты датаны, санды немесе атауды жылдам іздеу — Scanning.',
            },
            {
              kind: 'match',
              prompt: 'Мәтіндегі сөздерді олардың парафразымен сәйкестендіріңіз:',
              pairs: [
                ['annual', 'once a year'],
                ['free of charge', 'costs nothing'],
                ['shortage', 'lack of'],
                ['established', 'founded'],
              ],
            },
            {
              kind: 'truefalse',
              statement: 'Абзацтың басты идеясы (topic sentence) көбіне сол абзацтың бірінші сөйлемінде беріледі.',
              answer: true,
              explain: 'Ағылшын академиялық және публицистикалық мәтіндерінде topic sentence әдетте абзац басында келеді.',
            },
          ],
        },
        {
          id: 'eng-07-context-clues',
          title: 'Контекстен сөз табу және Reference',
          goal: 'Таныс емес сөзді контекстен анықтап, сілтеме есімдікті дәл табу',
          steps: [
            {
              kind: 'card',
              title: 'Context Clues & Reference',
              text: 'Таныс емес сөздің мағынасын қарама-қарсылық (unlike, whereas), мысал (such as) не анықтама кілттері арқылы табамыз. Есімдікті тексеру үшін оның орнына таңдалған зат есімді қойып оқыңыз.',
            },
            {
              kind: 'choice',
              prompt: '«Unlike her frugal brother who saved every tenge, Dana spent money carelessly.» «Frugal» сөзінің мағынасы:',
              options: ['жомарт', 'үнемшіл', 'жалқау', 'ашушаң'],
              answer: 1,
              explain: 'Unlike (қарама-қарсылық) және saved every tenge тіркесі frugal = үнемшіл (economical) екенін көрсетеді.',
            },
            {
              kind: 'fill',
              sentence: '«Solar panels convert sunlight into electricity. ___ are becoming cheaper every year.» (Сілтеме есімдік)',
              answer: 'They',
              options: ['They', 'It', 'This', 'He'],
            },
            {
              kind: 'choice',
              prompt: '«The museum displays ancient coins, pottery, and jewellery. They attract thousands of visitors.» «They» неге сілтейді?',
              options: [
                'The museum',
                'Visitors',
                'Ancient coins, pottery, and jewellery',
                'Thousands',
              ],
              answer: 2,
              explain: 'They көпше түрде және келушілерді тартатын нәрсе — жәдігерлер (ancient coins, pottery, and jewellery).',
            },
            {
              kind: 'truefalse',
              statement: 'Егер сөйлемде «unlike» немесе «whereas» тұрса, ол таныс емес сөзге қарама-қарсы (антоним) кілт береді.',
              answer: true,
              explain: 'Unlike / whereas / however қарама-қарсылық орнатып, сөздің мағынасын антоним арқылы табуға көмектеседі.',
            },
          ],
        },
        {
          id: 'eng-07-inference-tfng',
          title: 'Астарлы ой және True / False / Not Given',
          goal: 'Автордың мақсатын, логикалық қорытындыны және қақпандарды ажырату',
          steps: [
            {
              kind: 'card',
              title: 'False vs Not Given',
              text: 'Тұжырым мәтінге ҚАРАМА-ҚАЙШЫ келсе — False. Ал ол туралы мәтінде еш дерек БЕРІЛМЕСЕ — Not Given. Always, only, never сияқты шекті сөздерден сақ болыңыз.',
            },
            {
              kind: 'choice',
              prompt: 'Мәтін: «Several volunteers planted trees in the city park last weekend.» Тұжырым: «The volunteers were paid for planting trees.» Бұл:',
              options: ['True', 'False', 'Not Given', 'Main Idea'],
              answer: 2,
              explain: 'Мәтінде оларға ақы төленгені не төленбегені нақты жазылмаған — сондықтан Not Given (тек мәтінге сүйенеміз).',
            },
            {
              kind: 'choice',
              prompt: 'Мәтін: «The library is open from 9 a.m. to 8 p.m. on weekdays, and closes at 5 p.m. on Saturdays.» Қай тұжырым TRUE?',
              options: [
                'The library is open 24 hours a day.',
                'The library stays open later on Tuesday than on Saturday.',
                'The library is always open on Sundays.',
                'The library opens at 8 a.m. on Monday.',
              ],
              answer: 1,
              explain: 'Сейсенбіде (weekday) 20:00-ге дейін, ал сенбіде 17:00-ге дейін ашық, демек сейсенбіде кешірек жабылады.',
            },
            {
              kind: 'match',
              prompt: 'Мәтін сипатын автор мақсатымен сәйкестендіріңіз:',
              pairs: [
                ['Статистика мен бейтарап деректер', 'To inform'],
                ['Аргумент пен әрекетке шақыру', 'To persuade'],
                ['Күлкілі оқиға мен диалог', 'To entertain'],
                ['Қауіп пен сақтық шаралары', 'To warn'],
              ],
            },
            {
              kind: 'truefalse',
              statement: '«Main Idea» сұрағында тек бір абзацта айтылған нақты мысал дұрыс жауап бола алады.',
              answer: false,
              explain: 'Негізгі ой (Main Idea) бүкіл мәтінді қамтитын ортақ идея болуы тиіс, жеке деталь емес.',
            },
          ],
        },
      ],
    },
  },
};
