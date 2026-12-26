import type { KonspektTopic } from '../../types';

export const konspekt: KonspektTopic[] = [
  {
    topicId: 'english@2026/topic/01',
    examTips: [
      'ҰБТ-да синоним мен антоним сұрақтарында сөздің сөйлемдегі контекстік мағынасына қараңыз: бір сөз әр контексте түрлі синонимге ие болады.',
      'Make және do етістіктерінің тұрақты тіркестері (make a mistake, do homework, make a decision, do research) жыл сайын келеді.',
      'Фразалық етістіктерде (look after, look forward to, give up, put off, take after) предлог ауысса мағынасы түбегейлі өзгеретінін ұмытпаңыз.',
      'Сырттай ұқсас сөздерді (affect/effect, borrow/lend, say/tell, lay/lie, rob/steal) шатастырмаңыз — бұл ҰБТ-ның сүйікті қақпаны.',
    ],
    sections: [
      {
        heading: 'Синонимдер және антонимдер (Synonyms & Antonyms)',
        text: 'Синонимдер (synonyms) — мағынасы жақын немесе бірдей, бірақ жазылуы мен айтылуы әртүрлі сөздер. Олар реңкіне, ресмилік деңгейіне және тіркесу қабілетіне қарай ерекшеленеді.\n\nАнтонимдер (antonyms) — мағынасы бір-біріне қарама-қарсы сөздер. Ағылшын тілінде антонимдер түбір сөз арқылы (hot — cold) немесе болымсыз префикстер арқылы (possible — impossible, honest — dishonest) жасалады.\n\n- big / large / enormous / vast — үлкен (үлкендік дәрежесі мен тіркесуі әртүрлі)\n- happy / glad / cheerful / delighted — қуанышты\n- ancient / old — modern / contemporary (ежелгі — заманауи)\n- generous — mean / stingy (жомарт — сараң)\n- accept — refuse / reject (қабылдау — бас тарту)',
        terms: [
          ['Synonym', 'мағынасы жақын сөз (мысалы: begin — start — commence)'],
          ['Antonym', 'мағынасы қарама-қарсы сөз (мысалы: brave — cowardly)'],
          ['Gradable antonyms', 'дәрежесі бар антонимдер (hot — warm — cool — cold)'],
          ['Prefixal antonym', 'префикс арқылы жасалған антоним (legal — illegal)'],
        ],
        remember: [
          'Синоним таңдағанда сөз табын сақтаңыз: сын есімге — сын есім, етістікке — етістік.',
          'High тау мен ғимаратқа (high mountain), ал tall адам мен ағашқа (tall boy, tall tree) қолданылады.',
        ],
        visual: {
          kind: 'table',
          rows: [
            ['Сөз (Word)', 'Синоним / Антоним'],
            ['rapid (жылдам)', 'fast, swift / slow, gradual'],
            ['scarce (сирек)', 'rare, limited / abundant, plentiful'],
            ['broad (кең)', 'wide, extensive / narrow'],
            ['permit (рұқсат ету)', 'allow, let / forbid, prohibit'],
            ['mandatory (міндетті)', 'compulsory, obligatory / optional'],
          ],
        },
      },
      {
        heading: 'Лексикалық тіркесімділік (Collocations)',
        text: 'Коллокация (collocation) — тілде табиғи түрде бірге қолданылатын тұрақты сөз тіркестері. ҰБТ-да сөзбе-сөз аударма емес, дәл ағылшын тіліндегі қалыптасқан тіркес тексеріледі.\n\nМысалы, «қатты жаңбыр» strong rain емес, heavy rain деп айтылады; «қою шай» thick tea емес, strong tea болады.\n\n- make: make a decision, make a mistake, make progress, make an effort, make a noise, make friends, make money\n- do: do homework, do housework, do one\'s best, do a favour, do business, do research, do harm\n- take: take a photo, take notes, take part in, take care of, take place, take advantage of\n- have: have a rest, have a shower, have lunch, have fun, have an argument\n- pay: pay attention, pay a visit, pay a fine, pay by card',
        formulas: [
          'make + result / plan / noise / choice',
          'do + work / task / activity / favour',
          'heavy rain / strong wind / high temperature / deep sleep',
        ],
        remember: [
          'Қазақша «шешім қабылдау» — take емес, make a decision.',
          '«Емтихан тапсыру» — pass an exam (сәтті өту), take/sit an exam (қатысу), fail an exam (құлау).',
          '«Үлкен қате» — big mistake немесе serious mistake, бірақ large mistake делінбейді.',
        ],
        example: {
          problem: 'Choose the right collocation: Before you ___ a final decision, please ___ your research carefully.',
          solution: 'Decision сөзімен make, ал research сөзімен do қолданылады. Дұрыс жауап: make / do.',
        },
      },
      {
        heading: 'Көп мағыналы және шатастырылатын сөздер (Polysemy & Confusables)',
        text: 'Көп мағыналы сөздер (polysemantic words) бірнеше байланысты мағынаны білдіреді. Мысалы, run — жүгіру, бизнесті басқару (run a company), бағдарламаны іске қосу (run a programme), су ағу.\n\nОмонимдер (homonyms) жазылуы не айтылуы бірдей, бірақ мағыналары мүлде бөлек сөздер: bank (банк — өзен жағасы), bat (жарқанат — бейсбол таяғы), fair (әділ — жәрмеңке — ақшыл).\n\n- say (something to someone) vs tell (someone something / a story / the truth)\n- borrow (қарызға алу: borrow from) vs lend (қарызға беру: lend to)\n- affect (етістік: әсер ету) vs effect (зат есім: нәтиже, әсер)\n- rob (адамды не банкті тонау) vs steal (затты ұрлау: steal money)\n- rise (өзі көтерілу, салт) vs raise (бірдеңені көтеру, сабақты)',
        terms: [
          ['Polysemantic word', 'бірнеше байланысты мағынасы бар сөз (head, spring, match)'],
          ['Homophone', 'айтылуы бірдей, жазылуы бөлек сөздер (write/right, sea/see)'],
          ['False friend', 'басқа тілдегі сөзге ұқсас, бірақ мағынасы өзге сөз (magazine — журнал, accurate — дәл)'],
        ],
        visual: {
          kind: 'table',
          rows: [
            ['Жұп сөздер', 'Айырмашылығы мен мысалы'],
            ['say / tell', 'He said that he was busy. / He told me a secret.'],
            ['borrow / lend', 'Can I borrow your pen? / Could you lend me your pen?'],
            ['hear / listen to', 'Hear — еріксіз есту; listen to — зейін қойып тыңдау.'],
            ['look / see / watch', 'Look at (қарау), see (көру), watch (қозғалысты бақылау).'],
            ['economic / economical', 'Economic — экономикалық; economical — үнемді.'],
          ],
        },
        remember: [
          'Tell сөзінен кейін тікелей адам аталады (tell him), ал say сөзінен кейін to керек (say to him).',
          'Rob a bank / rob a person, бірақ steal a car / steal a wallet.',
        ],
      },
      {
        heading: 'Тұрақты тіркестер мен фразалық етістіктер (Idioms & Phrasal Verbs)',
        text: 'Идиомалар (idioms / set expressions) — құрамындағы сөздердің тура мағынасынан бөлек, тұтас ауыспалы мағына беретін тіркестер.\n\nФразалық етістіктер (phrasal verbs) — етістік пен предлог немесе үстеудің тіркесінен жасалып, жаңа мағынаға ие болатын бірліктер.\n\n- once in a blue moon — өте сирек; piece of cake — өте оңай\n- break the ice — алғашқы ыңғайсыздықты сейілту; under the weather — сырқаттанып тұру\n- cost an arm and a leg — өте қымбат; hit the nail on the head — дәл тауып айту\n- look after (күту), look for (іздеу), look up (сөздіктен қарау), look forward to + V-ing (асыға күту)\n- give up (тастау), give in (берілу), put off (кейінге қалдыру), put up with (шыдау)\n- take after (ұқсау), take off (ұшып көтерілу / шешу), run out of (таусылу), get over (айығу / жеңу)',
        terms: [
          ['Idiom', 'тұтас ауыспалы мағыналы тұрақты тіркес (spill the beans — құпияны ашу)'],
          ['Phrasal verb', 'етістік + бөлшек тіркесі (turn down — бас тарту, даусын бәсеңдету)'],
          ['Separable phrasal verb', 'толықтауыш ортасына кіре алатын фразалық етістік (turn it off)'],
        ],
        example: {
          problem: 'Find the meaning of the phrasal verb: The meeting was put off until Monday because of the storm.',
          solution: 'Put off = postpone (кейінге қалдыру). Жиналыс дауылға байланысты дүйсенбіге шегерілді.',
        },
        remember: [
          'Look forward to тіркесінен кейін V1 емес, герундий (V-ing) келеді: I look forward to hearing from you.',
          'Есімдік (it, them, him) бөлінетін фразалық етістіктің ортасына қойылады: pick it up (pick up it — қате!).',
        ],
      },
    ],
    sources: [
      'Action for Kazakhstan, Grade 10–11, Virginia Evans, Jenny Dooley, Express Publishing, 2019–2020.',
      'Excel for Kazakhstan, Grade 7–9, Virginia Evans, Jenny Dooley, Express Publishing, 2018–2019.',
    ],
  },
  {
    topicId: 'english@2026/topic/02',
    examTips: [
      'Артикльде әріпке емес, ДЫБЫСҚА қараңыз: a university [ju:], a European, бірақ an hour [auə], an honest man.',
      'Географиялық атауларда өзен, теңіз, мұхит, тау тізбегі, көпше елдер (the USA, the Netherlands) the алады; жеке тау, көл, құрлық, көше — артикльсіз.',
      'Уақыт предлогтарында in/on/at және for/since/during айырмашылығы ҰБТ-да ең жиі кездеседі.',
      'Сөзжасамда болымсыз префикстердің ережесін біліңіз: im- (p, m, b алдында), il- (l алдында), ir- (r алдында).',
    ],
    sections: [
      {
        heading: 'Артикльдер (A / An / The / Zero Article)',
        text: 'Ағылшын тілінде үш артикль жағдайы бар: белгісіз (a/an), белгілі (the) және нөлдік артикль (Ø).\n\nБелгісіз артикль (a/an) тек саналатын жекеше зат есім алдында, зат алғаш аталғанда, мамандық пен жіктеуде қолданылады: a book, an umbrella, She is an engineer, What a nice day!\n\nБелгілі артикль (the) тыңдаушыға таныс затта, әлемде жалғыз заттарда (the Sun, the Earth), күшейтпелі шырайда (the best), реттік сан есімде (the first), музыкалық аспаптарда (play the piano) және ұлттарда (the Kazakhs) қойылады.\n\nНөлдік артикль (Ø) жалпы мағынадағы көпше және саналмайтын зат есімдерде (Cats like milk), тамақ мезгілдерінде (have breakfast), спорт түрлерінде (play football), тілдерде (speak English) және көлік түрлерінде (by bus) қолданылады.',
        formulas: [
          'a + дауыссыз дыбыс (a university, a one-way street)',
          'an + дауысты дыбыс (an hour, an MP3 player, an apple)',
          'the + superlative / ordinal / unique object / river / sea / mountain range',
        ],
        visual: {
          kind: 'table',
          rows: [
            ['THE қойылады', 'Артикльсіз (Ø)'],
            ['Өзен, теңіз, мұхит: the Nile, the Caspian Sea', 'Көл, жеке тау: Lake Balkhash, Mount Everest'],
            ['Тау тізбегі, аралдар тобы: the Alps, the Maldives', 'Құрлық, көпшілік ел, қала: Asia, Kazakhstan, Almaty'],
            ['Республика/Штат/Көпше ел: the UK, the USA, the UAE', 'Көше, алаң, саябақ: Abay Street, Hyde Park'],
            ['Қонақүй, театр, мұражай, газет: the Ritz, the Times', 'Пән, тіл, спорт, тағам: Physics, English, tennis, lunch'],
          ],
        },
        remember: [
          'Go to school / hospital / prison — негізгі мақсатпен бару (артикльсіз); go to the school — ғимаратқа басқа шаруамен бару.',
          'In the morning / in the afternoon / in the evening, бірақ at night / at noon / at midnight.',
        ],
      },
      {
        heading: 'Предлогтар: уақыт, орын және бағыт (Prepositions)',
        text: 'Уақыт предлогтары пирамида қағидасымен есте сақталады: at — нақты сәт (at 7 o\'clock, at noon, at the weekend), on — күн мен дата (on Monday, on May 9th, on my birthday), in — ұзақ кезең (in 2026, in July, in summer, in the 21st century).\n\nОрын предлогтары: at — нүкте не мекеме (at the bus stop, at home, at work), on — беткі қабат (on the table, on the wall, on the second floor), in — ішкі кеңістік, қала, ел (in the box, in Astana, in Kazakhstan).\n\n- for + уақыт аралығы (for two hours) vs since + басталу нүктесі (since 2020) vs during + зат есім (during the lesson)\n- by + мерзімнің шегі (by Friday — жұмаға дейін бітіру) vs until/till (жұмаға дейін созылу)\n- between (екі заттың арасында) vs among (үш және одан көп заттың арасында)\n- into (ішке қарай), onto (үстіне), through (арқылы өту), across (көлденең кесіп өту), along (бойымен)',
        terms: [
          ['Dependent preposition', 'белгілі бір сөзге бекітілген предлог (interested in, afraid of, good at, depend on)'],
          ['In time vs On time', 'in time — кешікпей, ертерек; on time — дәл уақытында (кесте бойынша)'],
        ],
        remember: [
          'Next, last, this, every сөздерінің алдына уақыт предлогы ҚОЙЫЛМАЙДЫ: last week, next Monday (on next Monday — қате!).',
          'Arrive AT (шағын орын: at the station), arrive IN (қала/ел: in Astana), бірақ get TO (get to school), reach Ø (reach Astana).',
          'Жиі сұралатын тіркестер: fond of, proud of, keen on, interested in, responsible for, famous for, different from, married to.',
        ],
      },
      {
        heading: 'Жалғаулықтар (Conjunctions)',
        text: 'Жалғаулықтар сөздерді, сөз тіркестерін және жай сөйлемдерді байланыстырады. Олар салаластырушы (coordinating), сабақтастырушы (subordinating) және жұп (correlative) болып бөлінеді.\n\nСалаластырушы жалғаулықтар FANBOYS мнемоникасымен есте сақталады: For (себебі), And (және), Nor (не... не), But (бірақ), Or (немесе), Yet (дегенмен), So (сондықтан).\n\nСабақтастырушы жалғаулықтар себеп (because, since, as), қарсылық (although, though, even though, whereas), шарт (if, unless, as long as), мезгіл (when, while, before, after, until, as soon as) және мақсатты (so that, in order that) білдіреді.\n\nЖұп жалғаулықтар: both ... and, either ... or, neither ... nor, not only ... but also.',
        formulas: [
          'Although / Even though + Subject + Verb (сөйлем)',
          'Despite / In spite of + Noun / V-ing (зат есім немесе герундий)',
          'Because + Subject + Verb  |  Because of + Noun',
        ],
        example: {
          problem: 'Complete the sentence: ___ the heavy traffic, we arrived at the airport on time.',
          solution: 'Бос орыннан кейін зат есім тіркесі (the heavy traffic) тұр, етістік жоқ. Сондықтан Although емес, Despite немесе In spite of қойылады.',
        },
        remember: [
          'Despite сөзінен кейін OF қойылмайды (despite of — қате!), ал in spite сөзінде OF міндетті (in spite of).',
          'While созылыңқы іс-әрекетті (Past Continuous), ал during тек зат есімді қабылдайды.',
        ],
      },
      {
        heading: 'Сөзжасам (Word-formation)',
        text: 'Ағылшын тілінде жаңа сөз жасаудың негізгі тәсілдері: аффиксация (префикс + түбір + суффикс), бірігу (compounding: notebook, sun-dried) және конверсия (conversion: work — жұмыс / жұмыс істеу).\n\nПрефикстер көбіне сөздің мағынасын өзгертеді (көбіне болымсыз не қайталау мағынасы), ал суффикстер сөз табын өзгертеді.\n\n- Болымсыз префикстер: un- (unhappy), in- (incorrect), im- (impossible, immature), il- (illegal), ir- (irregular), dis- (disagree), mis- (misunderstand — қате түсіну)\n- Зат есім суффикстері: -tion/-sion (creation), -ment (development), -ness (kindness), -ity (ability), -er/-or/-ist (teacher, actor, scientist), -ship (friendship), -hood (childhood)\n- Сын есім суффикстері: -ful (careful), -less (careless), -able/-ible (comfortable), -ous (dangerous), -al (national), -ive (active), -ic (historic)\n- Етістік суффикстері: -ize/-ise (modernize), -ify (simplify), -en (widen), -ate (educate)\n- Үстеу суффиксі: -ly (quick → quickly; happy → happily)',
        visual: {
          kind: 'table',
          rows: [
            ['Түбір сөз', 'Зат есім / Сын есім / Үстеу / Етістік'],
            ['create', 'creation, creator / creative / creatively / create'],
            ['decide', 'decision / decisive / decisively / decide'],
            ['care', 'care, carelessness / careful, careless / carefully'],
            ['succeed', 'success / successful / successfully / succeed'],
            ['nation', 'nation, nationality / national, international / nationalize'],
          ],
        },
        remember: [
          'Қиын сөзжасам: high → height, long → length, wide → width, strong → strength, deep → depth, weigh → weight.',
          'Friendly, lovely, silly, lonely сөздері -ly-ға бітсе де, үстеу емес, СЫН ЕСІМ.',
        ],
      },
    ],
    sources: [
      'Aspect for Kazakhstan, Grade 10–11, Jenny Dooley, Bob Obee, Express Publishing, 2019–2020.',
      'Solutions Kazakhstan Edition, Tim Falla, Paul A Davies, Oxford University Press, 2019.',
    ],
  },
  {
    topicId: 'english@2026/topic/03',
    examTips: [
      'Саналмайтын зат есімдерді жаттаңыз: advice, news, information, furniture, luggage, knowledge, money, hair — оларға a/an және -s жалғанбайды, етістігі ЖЕКЕШЕ болады.',
      'Шақтарда (Tenses) маркер сөздерге қараңыз: since/for/already/yet → Present Perfect; ago/yesterday/in 2010 → Past Simple; by + болашақ уақыт → Future Perfect.',
      'Күй-жағдай етістіктері (Stative verbs: know, believe, understand, love, want, belong, seem) Continuous шағында қолданылмайды.',
      'Модальды етістіктерде mustn\'t (тыйым) мен don\'t have to (қажеті жоқ) арасындағы мағыналық айырмашылық өте жиі сұралады.',
    ],
    sections: [
      {
        heading: 'Зат есім және Есімдік (Nouns & Pronouns)',
        text: 'Зат есімдер саналатын (countable: book — books) және саналмайтын (uncountable: water, advice, information) болып бөлінеді. Кейбір сөздер көпше түрде ережеге бағынбай өзгереді.\n\n- Ерекше көпше түр: man — men, woman — women, child — children, foot — feet, tooth — teeth, mouse — mice, goose — geese, ox — oxen, person — people\n- Жекеше және көпше түрі бірдей: sheep, deer, fish, species, means, aircraft\n- Тек көпше түрдегі зат есімдер: trousers, jeans, scissors, glasses, clothes, police, cattle (етістік — are!)\n- Тәуелдік септік (\'s): жекеше — the boy\'s book; көпше -s-пен бітсе — the boys\' books; ерекше көпше — children\'s toys\n\nЕсімдіктер мен анықтауыштар: some (болымдыда және өтініште), any (сұраулы мен болымсызда), no (болымсыз мағына, етістік болымды болады). Саналатынға many / few / a few, саналмайтынға much / little / a little қолданылады.',
        terms: [
          ['Uncountable noun', 'саналмайтын зат есім: a piece of advice, a slice of bread арқылы саналады'],
          ['Few vs A few', 'few — тым аз (жеткіліксіз); a few — бірнеше (жеткілікті)'],
          ['Little vs A little', 'little — өте аз (жеткіліксіз); a little — аздап (жеткілікті)'],
          ['Reflexive pronouns', 'өздік есімдіктер: myself, yourself, himself, herself, itself, ourselves, themselves'],
        ],
        remember: [
          'News, physics, mathematics, economics, gymnastics сөздері -s-пен бітсе де ЖЕКЕШЕ: The news is good.',
          'Each other — екі адам арасында, one another — көп адам арасында; қазіргі ағылшында екеуі де жиі ауысып қолданылады.',
        ],
      },
      {
        heading: 'Сын есім және Үстеу (Adjectives & Adverbs)',
        text: 'Сын есімдер (adjectives) зат есімді сипаттайды, ал үстеулер (adverbs) етістікті, сын есімді не басқа үстеуді сипаттайды. Бір және екі буынды (-y/-er/-ow) сын есімдерге -er / the -est, көп буындыларға more / the most қосылады.\n\n- Бұрыс шырайлар: good/well — better — the best; bad/badly — worse — the worst; far — farther/further — the farthest/furthest; little — less — the least; many/much — more — the most\n- -ed және -ing айырмашылығы: -ed адамның сезімін (I am bored — мен жалықтым), -ing заттың қасиетін (The film is boring — фильм жалықтырарлық) білдіреді\n- Сын есімдердің реті (OSASCOMP): Opinion → Size → Age → Shape → Colour → Origin → Material → Purpose (a nice small old round brown Kazakh wooden box)\n- Ерекше үстеулер: fast — fast, hard — hard (hardly = әрең), late — late (lately = соңғы кезде), good — well',
        formulas: [
          'as + adj/adv + as (бірдей дәрежеде)',
          'not so/as + adj/adv + as (тең емес)',
          'the + comparative ..., the + comparative ... (неғұрлым ..., соғұрлым ...)',
        ],
        remember: [
          'Feel, look, smell, taste, sound, seem, become етістіктерінен кейін үстеу емес, СЫН ЕСІМ қойылады: The soup smells delicious (deliciously емес!).',
          'Салыстырмалы шырайды күшейту үшін much, far, a lot, a bit қолданылады (much better, бірақ very better — қате!).',
        ],
      },
      {
        heading: 'Етістік және Шақтар жүйесі (Verb Tenses)',
        text: 'Ағылшын тілінде 3 уақыт (Present, Past, Future) және 4 аспект (Simple, Continuous, Perfect, Perfect Continuous) қиылысып, 12 актив шақ құрайды.\n\nSimple — тұрақты, қайталанатын немесе аяқталған факт. Continuous — нақты сәтте болып жатқан үдеріс. Perfect — белгілі бір уақытқа дейінгі нәтиже не тәжірибе. Perfect Continuous — белгілі бір сәтке дейін созылып келе жатқан әрекеттің ұзақтығы.\n\n- Present Simple: V1 / V-s (always, usually, often, every day); кесте бойынша болашақ (The train leaves at 8)\n- Present Continuous: am/is/are + V-ing (now, at the moment, Look!); нақты жоспарланған болашақ\n- Present Perfect: have/has + V3 (just, already, yet, ever, never, since, for, recently)\n- Past Simple: V2 / did + V1 (yesterday, last year, two days ago, in 1991)\n- Past Continuous: was/were + V-ing (at 5 pm yesterday, while); ұзақ әрекетті қысқа Past Simple үзеді\n- Past Perfect: had + V3 (by 6 pm yesterday, before another past action)',
        visual: {
          kind: 'table',
          rows: [
            ['Шақ (Tense)', 'Формуласы және негізгі маркері'],
            ['Present Simple', 'V1 / V-s (do/does) — usually, every day, facts'],
            ['Present Continuous', 'am/is/are + V-ing — now, at the moment, still'],
            ['Present Perfect', 'have/has + V3 — already, yet, just, since, for'],
            ['Present Perfect Cont.', 'have/has been + V-ing — for 2 hours, since morning'],
            ['Past Simple / Cont.', 'V2 (did) / was, were + V-ing — yesterday, while'],
            ['Past Perfect', 'had + V3 — before past action, by yesterday'],
            ['Future Simple / Perfect', 'will + V1 / will have + V3 — tomorrow / by 2030'],
          ],
        },
        example: {
          problem: 'Choose the correct tense: By the time we arrived at the cinema, the film ___ already ___.',
          solution: 'Өткен шақтағы бір оқиғадан (arrived) бұрын аяқталған әрекет Past Perfect арқылы беріледі: had already started.',
        },
        remember: [
          'Present Perfect-те нақты өткен уақыт (yesterday, in 2015, last week) ҚОЛДАНЫЛМАЙДЫ — ол жерде Past Simple керек.',
          'Future-in-the-Past (would + V1) басыңқы сөйлем өткен шақта болғанда қолданылады: He said he would come.',
        ],
      },
      {
        heading: 'Модальды етістіктер (Modal Verbs)',
        text: 'Модальды етістіктер іс-әрекеттің өзін емес, оған деген көзқарасты (қабілет, рұқсат, міндет, кеңес, болжам) білдіреді. Олардан кейін to-сыз таза инфинитив (bare infinitive) келеді (ought to және have to-дан басқасы).\n\n- Қабілет (Ability): can (осы), could (өткендегі жалпы қабілет), be able to (барлық шақта және өткендегі нақты жетістік)\n- Міндет (Obligation): must (ішкі парыз, ереже), have to (сыртқы міндеттеме), mustn\'t (қатаң тыйым), don\'t have to / needn\'t (қажеті жоқ)\n- Кеңес (Advice): should / ought to / had better\n- Рұқсат пен өтініш: may / could / can (May I come in?)\n- Болжам (Deduction): must be (сенімді болжам: болуы керек), might/may/could be (мүмкін), can\'t be (болуы мүмкін емес)',
        formulas: [
          'Modal + V1 (қазіргі/болашақ): She must be at home.',
          'Modal + have + V3 (өткенге болжам/өкініш): You should have called me.',
          'mustn\'t = тыйым  ≠  don\'t have to = міндетті емес',
        ],
        remember: [
          'Must етістігінің өткен және келер шағы жоқ — олардың орнына had to және will have to қолданылады.',
          'Must have + V3 — өткенге сенімді болжам (жасаған болуы керек), can\'t have + V3 — болуы мүмкін емес еді, should have + V3 — жасауың керек еді (өкініш).',
        ],
      },
    ],
    sources: [
      'Action for Kazakhstan, Grade 10–11, Virginia Evans, Jenny Dooley, Express Publishing, 2019–2020.',
      'English Grammar in Use, Raymond Murphy, Cambridge University Press (5th ed., 2019).',
    ],
  },
  {
    topicId: 'english@2026/topic/04',
    examTips: [
      'Сөз тәртібінде SVOMPT (Subject–Verb–Object–Manner–Place–Time) ережесін сақтаңыз: орын уақыттан бұрын тұрады.',
      'Passive Voice сұрағында негізгі формула — BE (керекті шақта) + V3; Continuous-та being, Perfect-те been ұмытпаңыз.',
      'Reported Speech-те сұраулы сөйлем ТІКЕЛЕЙ сөз тәртібіне көшеді (He asked where I lived, where did I live — ҚАТЕ!).',
      'Мезгіл және шарт бағыныңқы сөйлемдерде (when, if, as soon as, until, before) болашақ мағына үшін will емес, Present Simple қойылады.',
    ],
    sections: [
      {
        heading: 'Сөйлем түрлері, сөз тәртібі және сұрақтар (Word Order & Questions)',
        text: 'Ағылшын хабарлы сөйлемінде қатаң сөз тәртібі сақталады: Бастауыш (Subject) → Баяндауыш (Verb) → Толықтауыш (Object) → Қимыл-сын (Manner) → Орын (Place) → Уақыт (Time).\n\nЖиілік үстеулері (always, never, often, usually, rarely) негізгі етістіктің АЛДЫНДА (She always reads), бірақ be және модальды етістіктерден КЕЙІН (She is always late) тұрады.\n\n- Жалпы сұрақ (General / Yes-No): Do you speak English? Have you finished?\n- Арнайы сұрақ (Wh-question): Where did you go yesterday?\n- Бастауышқа қойылатын сұрақ (Subject question): Who broke the window? (көмекші do/did қолданылмайды!)\n- Бөлшекті сұрақ (Tag question): болымды сөйлем → болымсыз құйрық, болымсыз → болымды (You are ready, aren\'t you?)',
        formulas: [
          'S + V + O + Manner + Place + Time',
          'Subject question: Who / What + V (тура рет, do/does/did жоқ)',
          'Tag exceptions: I am → aren\'t I? | Let\'s → shall we? | Imperative → will you?',
        ],
        remember: [
          'Never, hardly, seldom, rarely, nobody, nothing бар сөйлемдер болымсыз саналады, сондықтан tag question БОЛЫМДЫ болады: He never lies, does he?',
          'Everyone / somebody / nobody сөздері tag question-да they есімдігімен алмастырылады: Nobody called, did they?',
        ],
      },
      {
        heading: 'Ырықсыз етіс (Passive Voice)',
        text: 'Ырықсыз етіс (Passive Voice) іс-әрекетті кім істегені емес, әрекеттің өзі не оның нәтижесі маңызды болғанда қолданылады. Негізгі формуласы: to be (керекті шақта) + V3 (Past Participle).\n\nОрындаушыны көрсету үшін by (by Abay, by the team), ал құрал не материалды көрсету үшін with (with a knife, with a pen) қолданылады.\n\nТек сабақты етістіктер (толықтауыш қабылдайтын) ғана Passive-ке айналады. Happen, occur, arrive, sleep, die сияқты салт етістіктер Passive-те қолданылмайды.',
        visual: {
          kind: 'table',
          rows: [
            ['Шақ (Active → Passive)', 'Мысал (Passive Voice)'],
            ['Present Simple: am/is/are + V3', 'English is spoken all over the world.'],
            ['Past Simple: was/were + V3', 'The bridge was built in 1998.'],
            ['Future Simple: will be + V3', 'The results will be announced tomorrow.'],
            ['Present/Past Cont.: is/was being + V3', 'A new school is being built now.'],
            ['Present/Past Perf.: has/had been + V3', 'The letter has already been sent.'],
            ['Modals: modal + be + V3', 'This rule must be remembered.'],
          ],
        },
        example: {
          problem: 'Turn into Passive Voice: They are repairing the road at the moment.',
          solution: 'Active Present Continuous (are repairing) → Passive Present Continuous (is being repaired): The road is being repaired at the moment.',
        },
        remember: [
          'Екі толықтауышы бар етістіктер (give, send, show, offer, tell) екі түрлі Passive жасайды, бірақ адамды бастауыш ету табиғиырақ: She was given a prize.',
          'Етістіктен кейінгі предлог Passive-те сақталады: The doctor was sent FOR. He is often laughed AT.',
        ],
      },
      {
        heading: 'Төлеу сөз және Шақтардың қиысуы (Reported Speech)',
        text: 'Төл сөзді (Direct Speech) төлеу сөзге (Reported Speech) айналдырғанда басыңқы сөйлем өткен шақта болса (said, told, asked), шақ бір қадам артқа шегінеді (Backshift).\n\n- Present Simple → Past Simple; Present Continuous → Past Continuous\n- Past Simple / Present Perfect → Past Perfect; will → would; can → could; may → might; must → had to\n- Уақыт пен орын өзгерісі: now → then, today → that day, yesterday → the day before, tomorrow → the next/following day, ago → before, here → there, this → that\n- Төлеу сұрақ: жалпы сұрақ if / whether арқылы, арнайы сұрақ сұрау есімдігімен байланысады, сөз тәртібі хабарлы болады\n- Бұйрық пен өтініш: told / asked + object + (not) to + V1 (She asked me not to be late)',
        formulas: [
          'Statement: He said (that) + S + V(backshift)',
          'Yes/No Question: He asked if/whether + S + V(backshift)',
          'Wh-Question: He asked + wh-word + S + V(backshift)',
          'Command: He told/asked + me + (not) to + V1',
        ],
        remember: [
          'Ғылыми шындық пен өзгермейтін фактілерде шақ ауыспауы мүмкін: The teacher said that water boils at 100°C.',
          'Басыңқы сөйлем осы немесе келер шақта болса (He says / He has said), шақ артқа шегінбейді.',
        ],
      },
      {
        heading: 'Құрмалас сөйлем және бағыныңқы сөйлемдер (Clauses)',
        text: 'Анықтауыш бағыныңқы сөйлемдер (Relative Clauses) зат есімді нақтылайды: who (адам), which (зат/жануар), that (адам/зат), whose (кімнің), where (орын), when (уақыт).\n\nОлар шектеуші (Defining — үтірсіз, that қолдануға болады) және қосымша ақпарат беруші (Non-defining — үтірмен бөлінеді, THAT қолданылмайды!) болып екіге бөлінеді.\n\nМезгіл бағыныңқы сөйлемдерінде (when, while, as soon as, before, after, until, by the time) болашақ әрекет Present Simple немесе Present Perfect арқылы беріледі: I will call you as soon as I arrive.',
        terms: [
          ['Defining relative clause', 'мағына үшін міндетті, үтірсіз: The girl who won the prize is my sister.'],
          ['Non-defining relative clause', 'қосымша ақпарат, үтірмен бөлінеді: Almaty, which is in the south, is huge.'],
        ],
        remember: [
          'Үтірден кейін ешқашан THAT қолданылмайды — тек who немесе which қойылады!',
          'Бүкіл алдыңғы сөйлемге сілтеме жасағанда тек which қолданылады: He passed the exam, which surprised everyone.',
        ],
      },
    ],
    sources: [
      'Action for Kazakhstan, Grade 10–11, Virginia Evans, Jenny Dooley, Express Publishing, 2019–2020.',
      'Aspect for Kazakhstan, Grade 10–11, Jenny Dooley, Bob Obee, Express Publishing, 2019–2020.',
    ],
  },
  {
    topicId: 'english@2026/topic/05',
    examTips: [
      'Шартты сөйлемнің 4 түрін (0, 1, 2, 3) және аралас түрін (Mixed) формула бойынша жатқа біліңіз — әр ҰБТ нұсқасында кемі 1–2 сұрақ келеді.',
      'I wish / If only құрылымында қазіргі өкініш Past Simple (were), өткен өкініш Past Perfect (had + V3) арқылы беріледі.',
      'Герундий (V-ing) мен инфинитивтің (to V1) мағына айырмасы бар етістіктерін (stop, remember, forget, try, regret) мұқият ажыратыңыз.',
      'Used to + V1 (бұрын істейтінмін) мен be/get used to + V-ing/Noun (үйренгенмін) құрылымдарын шатастырмаңыз!',
    ],
    sections: [
      {
        heading: 'Шартты сөйлемдер (Conditionals 0, 1, 2, 3 & Mixed)',
        text: 'Шартты сөйлемдер екі бөліктен тұрады: шарт бөлігі (if-clause) және нәтиже бөлігі (main clause). Егер if-clause басында тұрса, одан кейін үтір қойылады.\n\nZero Conditional жалпы ғылыми заңдылықтар мен тұрақты фактілерге қолданылады. First Conditional болашақтағы нақты, іске асуы мүмкін жағдайды білдіреді.\n\nSecond Conditional қазіргі не болашақтағы қиялдағы, іске асуы екіталай жағдайды көрсетеді (be барлық жақта were бола алады: If I were you). Third Conditional өткенде орындалмай қалған шарт пен өкінішті білдіреді.\n\nMixed Conditional (3+2) өткендегі шарттың қазіргі нәтижесін көрсетеді: If I had studied harder, I would have a better job now.',
        visual: {
          kind: 'table',
          rows: [
            ['Түрі (Type)', 'Формуласы және мысалы'],
            ['Zero (факт)', 'If + Present Simple, Present Simple (If you heat ice, it melts.)'],
            ['First (нақты болашақ)', 'If + Present Simple, will + V1 (If it rains, we will stay home.)'],
            ['Second (қиял/қазір)', 'If + Past Simple, would + V1 (If I were you, I would accept.)'],
            ['Third (өткен өкініш)', 'If + Past Perfect, would have + V3 (If he had left earlier, he wouldn\'t have missed the bus.)'],
            ['Mixed (өткен → қазір)', 'If + Past Perfect, would + V1 (now)'],
          ],
        },
        remember: [
          'Unless = if ... not. Unless-тен кейін болымсыз етістік қойылмайды: Unless you hurry (unless you don\'t hurry — қате!).',
          'If-clause ішінде will және would (сыпайы өтініштен басқа жағдайда) ҚОЛДАНЫЛМАЙДЫ.',
        ],
      },
      {
        heading: 'Тілек пен өкініш құрылымдары (Wish / If only / Would rather)',
        text: 'I wish және If only («шіркін...») құрылымдары шындыққа сәйкес келмейтін тілек пен өкінішті білдіреді және шақты бір саты артқа жылжытады.\n\n- Қазіргі жағдайға өкініш: I wish + Past Simple (I wish I knew the answer. I wish I were taller.)\n- Өткен іске өкініш: I wish + Past Perfect (I wish I had studied more for the test.)\n- Басқа біреудің әдетіне наразылық: I wish + would + V1 (I wish it would stop raining.)\n- Would rather (артық көру): бір бастауыш болса — I\'d rather stay home; екі түрлі бастауыш болса — I\'d rather you stayed home (Past Simple!)\n- It\'s (high/about) time + Past Simple: It\'s high time we left (кететін уақыт болды).',
        formulas: [
          'I wish / If only + Past Simple (қазіргі өкініш)',
          'I wish / If only + Past Perfect (өткен өкініш)',
          'I wish + S + would + V1 (өзгеріс қалау, I wish I would — ҚАТЕ)',
        ],
        example: {
          problem: 'Choose the correct option: I failed the quiz yesterday. I wish I ___ more carefully.',
          solution: 'Өткен уақытқа (yesterday) өкініш білдіріліп тұр, сондықтан Past Perfect қолданылады: had prepared.',
        },
      },
      {
        heading: 'Инфинитив және Герундий (Infinitive vs Gerund)',
        text: 'Ағылшын тілінде бір етістіктен кейін екінші етістік to-инфинитив (to do), таза инфинитив (do) немесе герундий (doing) түрінде келеді.\n\n- To + V1: decide, hope, plan, promise, refuse, afford, agree, expect, manage, offer, want, would like; сын есімнен кейін (happy to see), мақсат білдіргенде (came to help)\n- V-ing (Gerund): enjoy, avoid, finish, mind, suggest, admit, deny, keep, risk, give up, look forward to, can\'t stand, it\'s worth, be busy; БАРЛЫҚ предлогтардан кейін (good at swimming, before leaving)\n- Bare infinitive (V1): модальды етістіктерден кейін, let / make + object + V1, had better / would rather\n\nМағынасы өзгеретін етістіктер:\n- stop + V-ing (әдетті доғару: stop smoking) vs stop + to V1 (басқа іс үшін тоқтау: stop to rest)\n- remember / forget + V-ing (өткенді еске алу) vs + to V1 (міндетті ұмытпау)\n- try + V-ing (тәжірибе жасап көру) vs try + to V1 (күш салып тырысу)',
        terms: [
          ['Gerund (V-ing)', 'зат есімдік қасиеті бар етістік формасы (Swimming is healthy)'],
          ['Full infinitive (to + V1)', 'to бөлшегі бар тұйық етістік (She wants to travel)'],
          ['Bare infinitive (V1)', 'to-сыз инфинитив (Let me go. He made me laugh)'],
        ],
        remember: [
          'Passive Voice-та make етістігінен кейін TO қайта оралады: They made him wait → He was made TO wait.',
          'Предлогтан кейін (in, on, at, of, for, without, by, before, after) әрқашан V-ing келеді!',
        ],
      },
      {
        heading: 'Complex Object, Complex Subject, Causative және Used to',
        text: 'Күрделі толықтауыш (Complex Object) — зат есім/есімдік + инфинитив немесе причастие тіркесі: I want you to help me. Сезім мүшелері етістіктерінен кейін (see, hear, watch, feel, notice) аяқталған әрекетке V1 (I saw him cross), ал үдеріске V-ing (I saw him crossing) қойылады.\n\nКүрделі бастауыш (Complex Subject) — ырықсыз етіс (is said, is known, is believed) немесе seem/appear/likely + инфинитив: He is known to be a talented scientist. She seems to have lost her key.\n\nКаузатив (Causative Form) — істі өзі емес, біреуге жасату: have / get + object + V3 (I had my hair cut yesterday — шашымды қидырттым).\n\n- used to + V1: өткендегі әдет (I used to live in a village — қазір тұрмаймын)\n- be used to + V-ing / Noun: үйренген болу (I am used to waking up early)\n- get used to + V-ing / Noun: үйрене бастау (You will soon get used to the climate)',
        formulas: [
          'Causative: Subject + have/get + something + V3',
          'Complex Object: want/expect/ask + object + to V1 | make/let + object + V1',
          'Complex Subject: S + is said/believed/known + to V1 / to have V3',
        ],
        remember: [
          'There is / There are сөйлемдерінде етістік ӨЗІНЕН КЕЙІН тұрған алғашқы зат есіммен қиысады: There is a pen and two books on the desk.',
          'Used to сұраулы және болымсыз түрінде d түсіп қалады: Did you use to play? I didn\'t use to like coffee.',
        ],
      },
    ],
    sources: [
      'Action for Kazakhstan, Grade 10–11, Virginia Evans, Jenny Dooley, Express Publishing, 2019–2020.',
      'Solutions Kazakhstan Edition, Upper-Intermediate, Oxford University Press, 2019.',
    ],
  },
  {
    topicId: 'english@2026/topic/06',
    examTips: [
      'Бастауыш пен баяндауыштың қиысуында (Subject-Verb Agreement) «a number of + көпше етістік» пен «the number of + жекеше етістік» айырмасы өте жиі түседі.',
      'Ағылшын тілінде бір сөйлемде ЕКІ болымсыз сөз болмайды: I don\'t know nothing — ҚАТЕ; дұрысы — I don\'t know anything немесе I know nothing.',
      'So + adj/adv, ал such + (a/an) + adj + noun формуласын есте сақтаңыз (so interesting / such an interesting book).',
      'Ресми және бейресми стильде (Formal vs Informal) және диалогтық этикетте (Functional language) сыпайы жауаптарды ажырата біліңіз.',
    ],
    sections: [
      {
        heading: 'Бастауыш пен баяндауыштың қиысуы (Subject-Verb Agreement)',
        text: 'Сөйлеу нормасының басты талабы — бастауыш пен етістіктің жекеше/көпше түрде дәл үйлесуі. ҰБТ-да осы ережеге байланысты арнайы күрделі бастауыштар беріледі.\n\n- Everyone, everybody, someone, nobody, each, every, neither of + ЖЕКЕШЕ етістік: Everyone knows the rule. Each of the students has a laptop.\n- A number of (көптеген) → КӨПШЕ (A number of students are absent); The number of (саны) → ЖЕКЕШЕ (The number of cars is growing).\n- Either ... or / Neither ... nor: етістік өзіне ЕҢ ЖАҚЫН бастауышпен қиысады (Neither the teacher nor the students WERE ready).\n- As well as / together with / along with: етістік БІРІНШІ бастауышпен қиысады (The director, along with his assistants, IS coming).\n- Ақша, уақыт, қашықтық біртұтас шама ретінде ЖЕКЕШЕ: Ten kilometres is a long walk. Five hundred dollars is too much.',
        visual: {
          kind: 'table',
          rows: [
            ['Бастауыш үлгісі', 'Етістік түрі (Singular / Plural)'],
            ['Everyone / Each / Nobody / News / Physics', 'Singular (is / has / works)'],
            ['Police / People / Cattle / Scissors / Clothes', 'Plural (are / have / work)'],
            ['A number of + plural noun', 'Plural (A number of books were lost.)'],
            ['The number of + plural noun', 'Singular (The number of errors was low.)'],
            ['Neither A nor B / Either A or B', 'B-ға (жақын бастауышқа) сәйкес'],
          ],
        },
        remember: [
          'Герундий бастауыш болса, етістік әрқашан ЖЕКЕШЕ: Reading books improves your vocabulary.',
          'The + adjective (the rich, the poor, the elderly, the unemployed) адамдар тобын білдіріп, КӨПШЕ етістік алады: The elderly need care.',
        ],
      },
      {
        heading: 'Жиі кездесетін грамматикалық және стилистикалық қателер',
        text: 'ҰБТ-ның «Сөйлеу нормалары» бөлімінде дұрыс құрылымды таңдау немесе қате сөйлемді табу тапсырмалары кездеседі.\n\n- Қос болымсыздыққа тыйым: бір жай сөйлемде тек бір болымсыз элемент болады (She hardly ever goes out — She doesn\'t hardly ever go — қате).\n- So vs Such: so + adj/adv (so fast, so many people); such + (a/an) + adj + noun (such a good idea, such nice weather).\n- Too vs Enough: too + adj (too cold to swim); adj + enough (old enough to drive), бірақ enough + noun (enough money).\n- Another vs Other vs The other: another + жекеше саналатын (another cup); other + көпше/саналмайтын (other people); others — зат есімсіз.\n- Like vs As: like + зат есім (сияқты: sings like a bird); as + мамандық/рөл/сөйлем (ретінде: works as a doctor, do as I say).',
        formulas: [
          'so + adj/adv + that   |   such + (a/an) + adj + noun + that',
          'too + adj + to V1     |   adj + enough + to V1  |  enough + noun',
          'another + singular    |   other + plural/uncountable',
        ],
        example: {
          problem: 'Find the grammatically correct sentence: A) It was so nice weather. B) It was such a nice weather. C) It was such nice weather. D) It was so a nice weather.',
          solution: 'Weather — саналмайтын зат есім, сондықтан a артиклі қойылмайды; зат есім тіркесімен such қолданылады. Дұрыс жауап: C (It was such nice weather).',
        },
      },
      {
        heading: 'Ресми және бейресми сөйлеу, функционалдық тіл (Register & Etiquette)',
        text: 'Сөйлеу жағдаятына қарай ресми (formal) және бейресми (informal) стиль ажыратылады. Ресми хат пен академиялық мәтінде қысқартулар (don\'t, can\'t), сленг және фразалық етістіктердің орнына толық формалар мен латын түбірлі сөздер қолданылады.\n\n- Ресми хат бастамасы мен аяқталуы: Dear Sir/Madam → Yours faithfully; Dear Mr Smith → Yours sincerely; бейресми: Hi/Dear Ali → Best wishes / Love.\n- Сыпайы өтініш: Could you possibly...?, Would you mind + V-ing? (Would you mind closing the window? — «No, not at all» = иә, жабамын!).\n- Келісу мен келіспеу: I couldn\'t agree more (толық келісемін!), That\'s a fair point, I see what you mean, but...\n- Кешірім сұрау мен жауап: I apologise for + V-ing / Never mind / Don\'t mention it / That\'s alright.',
        terms: [
          ['Register', 'қарым-қатынас жағдаятына сай ресмилік деңгейі (formal / neutral / informal)'],
          ['Would you mind + V-ing?', '«қарсы емессіз бе?» — келісім «No, not at all / Of course not» деп беріледі'],
        ],
        remember: [
          'I couldn\'t agree more тіркесі «келіспеймін» емес, керісінше «толықтай келісемін» дегенді білдіреді!',
          'Бейресми «find out / put off / get in touch» орнына ресми стильде «discover / postpone / contact» қолданылады.',
        ],
      },
      {
        heading: 'Мәтін байланыстылығы және дискурс маркерлері (Cohesion & Linkers)',
        text: 'Ойды жүйелі жеткізу үшін байланыстырушы сөздер (linking words / discourse markers) дұрыс мағынада және дұрыс тыныс белгісімен қолданылады.\n\n- Қосу (Addition): moreover, furthermore, in addition, besides, as well as\n- Қарама-қарсылық (Contrast): however, nevertheless, on the other hand, whereas, although, despite\n- Себеп пен салдар (Cause & Effect): therefore, consequently, as a result, thus, due to, owing to\n- Мысал келтіру және қорытынды: for instance, for example, such as; in conclusion, to sum up, overall\n\nТыныс белгісі: However, Therefore, Moreover сөйлем басында келсе, олардан кейін ҮТІР қойылады (However, the plan failed.).',
        remember: [
          'Due to және owing to зат есім тіркесімен келеді (due to bad weather), ал therefore мен consequently жаңа ойдың салдарын бастайды.',
          'On the contrary («керісінше», алдыңғы пікірді жоққа шығару) мен On the other hand («екінші жағынан», басқа қырын көрсету) айырмасын біліңіз.',
        ],
      },
    ],
    sources: [
      'Aspect for Kazakhstan, Grade 10–11, Jenny Dooley, Bob Obee, Express Publishing, 2019–2020.',
      'Action for Kazakhstan, Grade 11, Virginia Evans, Jenny Dooley, Express Publishing, 2020.',
    ],
  },
  {
    topicId: 'english@2026/topic/07',
    examTips: [
      'ҰБТ-да мәтінді басынан аяғына сөзбе-сөз аударуға уақыт жоғалтпаңыз: алдымен сұрақтарды оқып, тірек сөздерді (keywords) белгілеңіз.',
      'Дұрыс жауап көбіне мәтіндегі сөздің тура көшірмесі емес, СИНОНИМ немесе ПАРАФРАЗ (paraphrase) түрінде беріледі.',
      'False пен Not Given айырмасы: мәтінге қарама-қайшы болса — False; мәтінде мүлде айтылмаса — Not Given (өз біліміңізді қоспаңыз!).',
      '«According to the text» сұрақтарында always, never, all, only сияқты шекті сөздер (extreme words) көбіне жалған нұсқада кездеседі.',
    ],
    sections: [
      {
        heading: 'Оқу стратегиялары (Skimming, Scanning & Intensive Reading)',
        text: 'ҰБТ-дағы оқылым (Reading / Text work) тапсырмаларын жылдам әрі дәл орындау үшін үш негізгі оқу стратегиясын меңгеру қажет.\n\nSkimming (көз жүгіртіп оқу) — мәтіннің жалпы мазмұнын, тақырыбын және құрылымын 30–40 секундта түсіну. Бұл кезде тақырыпша, бірінші абзац, әр абзацтың алғашқы сөйлемі (topic sentence) және қорытынды оқылады.\n\nScanning (іздеп оқу) — нақты датаны, санды, есімді немесе кілт сөзді табу. Мәтінді тұтас оқымай, көзбен тек қажетті деректі сүзіп шығасыз.\n\nIntensive reading (тереңдеп оқу) — табылған үзіндіні мұқият оқып, детальдарды, себеп-салдарды және жасырын мағынаны талдау.',
        terms: [
          ['Skimming', 'мәтіннің негізгі ойын жылдам түсіну үшін шолып оқу'],
          ['Scanning', 'нақты ақпаратты (жыл, есім, сан, термин) тез табу тәсілі'],
          ['Topic sentence', 'абзацтың басты идеясын білдіретін тірек сөйлем (көбіне 1-сөйлем)'],
          ['Paraphrase', 'бір ойды басқа сөздермен, синонимдермен қайта өрнектеу'],
        ],
        visual: {
          kind: 'steps',
          caption: 'ҰБТ мәтінін шешудің 4 қадамдық алгоритмі',
          frames: [
            '1. Тақырып пен сұрақтарды оқып, кілт сөздерді (атау, жыл, термин) белгілеңіз.',
            '2. Skimming арқылы мәтіннің жалпы тақырыбы мен әр абзацтың негізгі ойын анықтаңыз.',
            '3. Scanning арқылы әр сұраққа қатысты сөйлемді тауып, синонимдер мен парафразды салыстырыңыз.',
            '4. Қате нұсқаларды (қақпандарды) алып тастап, жауапты мәтін дерегімен нақты дәлелдеңіз.',
          ],
        },
      },
      {
        heading: 'Негізгі ой, тақырып және автор мақсаты (Main Idea & Purpose)',
        text: 'Негізгі ой (Main Idea) бүкіл мәтінді қамтиды — ол тым тар (тек бір абзацтың деталі) да, тым кең (мәтінде жоқ жалпылама ой) да болмауы тиіс.\n\nТақырып қою (Best title) сұрағында барлық абзацтарды біріктіретін ортақ идеяны таңдаңыз.\n\nАвтордың мақсаты (Author\'s Purpose) мен үні (Tone) етістіктер мен бағалаушы сөздерден көрінеді:\n- to inform / to explain — бейтарап деректер, статистика (informative, objective)\n- to persuade / to argue — пікір дәлелдеу, шақыру (persuasive, critical)\n- to entertain — әңгіме, әзіл, оқиға (humorous, narrative)\n- to warn / to advise — ескерту, кеңес беру (cautious, advisory)',
        remember: [
          'Бір ғана абзацта кездесетін мысал ешқашан бүкіл мәтіннің негізгі ойы (Main Idea) болмайды.',
          'Автордың көзқарасын (attitude) анықтау үшін сын есімдерге (remarkable, disastrous, promising, doubtful) назар аударыңыз.',
        ],
      },
      {
        heading: 'Сілтеме сөздер, контекстен сөз табу және астарлы ой (Reference & Inference)',
        text: 'Сілтеме сөздер (Reference questions: What does "it / they / this / which" refer to?) алдыңғы сөйлемдегі немесе сол сөйлем басындағы зат есімді алмастырады. Тексеру үшін таңдаған сөзді есімдіктің орнына қойып оқып көріңіз.\n\nТаныс емес сөздің мағынасын контекстен табу тәсілдері:\n- Анықтама немесе түсіндірме (or, that is, means, сызықша не үтір арасындағы түсіндірме)\n- Мысал арқылы (such as, for example, including)\n- Қарама-қарсылық арқылы (but, however, unlike, whereas — антонимдік кілт)\n- Сөз құрамы (префикс, түбір, суффикс)\n\nАстарлы ой (Inference) — мәтінде тікелей жазылмаса да, берілген деректерден логикалық түрде шығатын қорытынды. Ол тек мәтін фактілеріне сүйенуі керек.',
        example: {
          problem: 'Context clue: "Unlike his gregarious sister who loved parties, Arman preferred spending evenings alone with a book." What does "gregarious" mean?',
          solution: 'Unlike қарама-қарсылық кілті Арманның жалғыздықты сүйетінін, ал әпкесінің кештерді ұнататынын көрсетеді. Демек, gregarious = sociable, outgoing (көпшіл).',
        },
        remember: [
          'Есімдіктің жекеше/көпше түріне қараңыз: they/them/their тек көпше зат есімге, it тек жекеше жансыз затқа сілтейді.',
          'Inference сұрағында «мүмкін болар» деген болжам емес, мәтіннен 100% логикалық шығатын тұжырым таңдалады.',
        ],
      },
      {
        heading: 'ҰБТ оқылым қақпандары және True / False / Not Given',
        text: 'ҰБТ оқылым тестінде дұрыс емес нұсқалар (distractors) белгілі бір заңдылықпен жасалады. Бұл қақпандарды білу ұпай жоғалтпауға көмектеседі.\n\n- Сөздік қақпан: мәтіндегі сөздер дәл қайталанады, бірақ мағынасы бұрмаланған (себеп пен салдар ауысқан не not қосылған).\n- Шекті сөздер қақпаны: мәтінде «some / often / many» десе, жалған нұсқада «all / always / never / only» деп беріледі.\n- Ақпарат жоқ (Not Given): тұжырым шындыққа ұқсас көрінуі мүмкін, бірақ мәтінде ол туралы еш дерек жоқ.\n- Жалпы сөйлемдер сәйкестігі: True нұсқасы көбіне мәтін ойын синонимдермен (paraphrase) дәл береді.',
        visual: {
          kind: 'table',
          rows: [
            ['Мәтіндегі сөз', 'Тесттегі парафраз үлгісі'],
            ['annual event', 'takes place once a year'],
            ['free of charge', 'costs nothing / no fee required'],
            ['shortage of water', 'lack of water / insufficient water'],
            ['was established in 1995', 'was founded in 1995'],
            ['decline in population', 'decrease in the number of residents'],
          ],
        },
        remember: [
          'Мәтін сұрақтарына жауап бергенде тек МӘТІНДЕГІ ақпаратқа сүйеніңіз — сыртқы біліміңіз кейде мәтін дерегінен өзгеше болуы мүмкін.',
          'Күдікті сұрақта қалған үш нұсқаның неге ҚАТЕ екенін дәлелдеу (elimination method) дұрыс жауапқа дәл апарады.',
        ],
      },
    ],
    sources: [
      'Action for Kazakhstan, Grade 10–11, Virginia Evans, Jenny Dooley, Express Publishing, 2019–2020.',
      'Aspect for Kazakhstan, Grade 10–11, Jenny Dooley, Bob Obee, Express Publishing, 2019–2020.',
      'Solutions Kazakhstan Edition, Tim Falla, Paul A Davies, Oxford University Press, 2019.',
    ],
  },
];
