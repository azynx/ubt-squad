import { StoryChapter, StoryControl, StoryMetric, StoryProof, StoryScene, StorySimulation, StoryWorld } from '../../../types/story';

const control = (key: string, label: string, unit: string, min: number, max: number, step = 1): StoryControl => ({ key, label, unit, min, max, step });
const speed = control('v', 'Жылдамдық', 'м/с', 0, 30);
const time = control('t', 'Уақыт', 'с', 1, 12);
const mass = control('m', 'Масса', 'кг', 1, 10);
const force = control('f', 'Оңға / жоғары күш', 'Н', 0, 100, 5);
const height = control('h', 'Биіктік', 'м', 0, 20);
const sim = (world: StoryWorld, model: StorySimulation['model'], metric: StoryMetric, metricLabel: string, unit: string, formula: string, values: Record<string, number>, controls: StoryControl[], note = 'Өлшемдер SI жүйесінде. Сызба экранға бейімделген.'): StorySimulation => ({ world, model, metric, metricLabel, unit, formula, values, controls, note });
const numeric = (metric: StoryMetric, prompt: string, unit: string): StoryProof => ({ kind: 'numeric', metric, prompt, unit });
const select = (prompt: string, correct: string, distractors: string[]): StoryProof => ({ kind: 'select', prompt, options: [correct, ...distractors].map((text, i) => ({ id: String(i), text })), answer: '0' });
const calibrate = (metric: StoryMetric, prompt: string, target: number, tolerance = 0.1): StoryProof => ({ kind: 'calibrate', metric, prompt, target, tolerance });
interface MissionSpec { id: string; title: string; skills: string[]; context: string; simulation: StorySimulation; proof: StoryProof; explanation: string; kai?: string; }
const mission = (id: string, title: string, skills: string[], context: string, simulation: StorySimulation, proof: StoryProof, explanation: string, kai?: string): MissionSpec => ({ id, title, skills, context, simulation, proof, explanation, kai });

const CH01 = [
  mission('1.1', 'Дронды табу', ['material_point', 'position'], 'Академияның дроны рұқсатсыз іске қосылды. Камерадағы жарық нүктесін басып, картаға бекіт. Корпустың өлшемі осы бағыт есебіне керек пе?',
    sim('drone', 'frame', 'relativeSpeed', 'Камераға қатысты v', 'м/с', 'vсал = vдрон − vсанақ', { v: 8, v2: 3, frame: 0 }, [control('frame', 'Санақ: платформа / дрон / көлік', '', 0, 2)]),
    select('Дронды бұл картада материалдық нүкте деп қарастыруға бола ма?', 'Иә: бағыт пен орнын анықтағанда өлшемін елемеуге болады.', ['Әрқашан: қону қақпасының өлшемі де маңызды емес.', 'Жоқ: тек қозғалмайтын дене нүкте бола алады.']),
    'Материалдық нүкте — дененің өзі емес, есептің моделі. Ұшу бағытына өлшемі қажет емес; тар қақпадан өтуге қажет.'),
  mission('1.2', 'Үш камера', ['reference_body', 'reference_frame', 'relative_motion'], 'Платформа «дрон қозғалады» дейді. Дрон камерасы «тыныштық» дейді. Үш санақ денесін ауыстыр: бір оқиғаның үш көрінісін салыстыр.',
    sim('drone', 'frame', 'relativeSpeed', 'Салыстырмалы жылдамдық', 'м/с', 'vсал = vдрон − vсанақ', { v: 8, v2: 3, frame: 0 }, [control('frame', 'Санақ денесі', '', 0, 2)]),
    numeric('relativeSpeed', 'Таңдалған камерадағы дрон жылдамдығын енгіз.', 'м/с'), 'Санақ жүйесінде дене, координата және уақыт бар. Дрон өзіне қатысты тыныш; платформаға қатысты 8 м/с; көлікке қатысты 5 м/с.'),
  mission('1.3', 'Айналма із', ['trajectory', 'path', 'displacement'], 'ZERO сигналы дронды алдымен оңға, сосын кері бұрды. Ізді бақыла. Байланысқа жүрілген жол емес, соңғы орын керек.',
    sim('drone', 'path', 'path', 'Жүрілген жол', 'м', 's = |Δx₁| + |Δx₂|; Δx = Δx₁ + Δx₂', { s: 80, s2: -30 }, [control('s2', 'Қайту бөлігі', 'м', -60, 0, 10)]),
    numeric('displacement', 'Дронның қорытынды орын ауыстыруын енгіз: оң бағыт +.', 'м'), '80 м оңға, 30 м кері: жол 110 м, орын ауыстыру +50 м. Траектория — қозғалған нүктелердің ізі.'),
  mission('1.4', 'Шлюзге қайтару', ['scalar_vector', 'direction'], 'Дрон шлюзден оң жақта. Бағыт векторын солға сүйреп, қорытынды орнын нөлге келтір. Дронды жоғалтпай ZERO фрагментін ал.',
    sim('drone', 'path', 'displacement', 'Шлюзге қатысты орын', 'м', 'Δx = Δx₁ + Δx₂', { s: 40, s2: 0 }, [control('s2', 'Қайтару векторы', 'м', -60, 20, 5)]),
    calibrate('displacement', 'Шлюзде Δx = 0 м болсын. Кері векторды ретте.', 0), 'Жол — скаляр, орын ауыстыру — вектор. Теріс таңба сол бағытты көрсетеді; теріс жүрілген жол болмайды.')
];
const CH02 = [
  mission('2.1', 'Оянған пойыз', ['speed', 'distance', 'time', 'units'], 'Автономды пойыз жабық секторға бет алды. Қашықтық пен уақыт телеметриясын өлшеп, диспетчерге жылдамдығын бер.',
    sim('train', 'motion', 'speed', 'Жылдамдық', 'м/с', 'v = s/t', { s: 120, t: 6, v: 20 }, [time]), numeric('speed', 'Экрандағы жол мен уақыт бойынша орташа жылдамдық қандай?', 'м/с'), 'Метрді секундқа бөлсек м/с шығады. 120 м / 6 с = 20 м/с; км/сағ алу үшін 3,6-ға көбейтеміз.'),
  mission('2.2', 'Уақыт терезесі', ['arrival_time', 'uniform_motion'], 'Шлюз толық ашылуға 8 секунд сұрайды. Пойызға қанша уақыт қалды? Қате есепте қызыл сигнал жанады, жөндеуге болады.',
    sim('train', 'motion', 'arrival', 'Шлюзге дейін', 'с', 't = s/v; s = vt', { s: 180, v: 20 }, [speed]), numeric('arrival', 'Қазіргі тұрақты жылдамдықпен шлюзге жету уақытын енгіз.', 'с'), '180/20 = 9 с: шлюзге 1 с қор бар. Жылдамдық артса, терезе қысқарады; v=0 болса пойыз жетпейді.'),
  mission('2.3', 'Баяу учаске', ['average_speed', 'motion_table'], 'Пойыз бірінші бөлікте жылдам, екіншісінде баяу жүрді. Журнал екі жылдамдықтың жай ортасын ұсынады. Толық сапарды тексер.',
    sim('train', 'motion', 'averageSpeed', 'Сапардың орташа v', 'м/с', 'vорт = (s₁+s₂)/(t₁+t₂)', { s: 120, s2: 60, t: 6, t2: 6, v: 20, v2: 10 }, [control('t2', 'Екінші бөлік уақыты', 'с', 3, 12)]), numeric('averageSpeed', 'Кестедегі толық жол/толық уақыт бойынша жылдамдықты енгіз.', 'м/с'), 'Орташа жылдамдық әрқашан толық жол/толық уақыт. Екі жылдамдықтың арифметикалық ортасы тек уақыттары тең болғанда сәйкес келеді.'),
  mission('2.4', 'Жөндеу платформасы', ['relative_speed', 'closing_speed'], 'Алда бір бағытта жүретін жөндеу платформасы бар. Пойыз одан жылдам. Аралықтың қалай азаятынын көріп, түйісу жылдамдығын есепте.',
    sim('train', 'pursuit', 'closingSpeed', 'Жақындасу v', 'м/с', 'vжақ = vпойыз − vплатформа', { v: 20, v2: 12, s: 60, v0: 20, a: 0, t: 6 }, [speed, control('v2', 'Платформа v', 'м/с', 0, 25)]), numeric('closingSpeed', 'Екі дененің аралығы секунд сайын қаншаға азаяды? Теріс мән — алшақтау.', 'м/с'), 'Бір бағытта жылдамдықтарды азайтамыз. Қарама-қарсы қозғалыста бағыт белгілері арқылы олардың модульдері қосылады.'),
  mission('2.5', 'Жалған журнал', ['position_graph', 'velocity_graph', 'graph_area'], 'Навигация жазбасында ZERO белгісі бар. s(t) және v(t) графиктерін аш: бірқалыпты жүрісті сипаттайтын оқиғаларды ретте.',
    sim('train', 'motion', 'speed', 'Журналдағы v', 'м/с', 's(t) көлбеулігі = v; v(t) астындағы аудан = s', { s: 120, t: 6, v: 20 }, [time]),
    { kind: 'order', prompt: 'Бірқалыпты қозғалыс дәлелін құрастыр.', items: [{ id: 'area', text: 'v(t) астындағы ауданнан жолды тексер' }, { id: 'slope', text: 's(t) көлбеулігінен жылдамдықты тап' }, { id: 'measure', text: 'Уақыт пен орын өлшемдерін оқы' }], answer: ['measure', 'slope', 'area'] }, 's(t) түзу сызық, v(t) көлденең. Екеуі бір қозғалысты сипаттайды. Журналдағы қолтаңба дрондағы ZERO сигналына сәйкес.')
];
const CH03 = [
  mission('3.1', 'Ұрланған фрагмент', ['velocity_change', 'acceleration_sign'], 'Белгісіз машина фрагментті алып қашты. KAI: «Ол тек жылдам жүр». Графикте жылдамдық өсіп келеді — оның пікірін тексер.',
    sim('pursuit', 'pursuit', 'acceleration', 'Үдеу', 'м/с²', 'a = (v−v₀)/t', { v0: 10, v: 25, v2: 12, a: 3, t: 5, s: 60 }, [speed, time]), select('Үдеу барын қай белгі дәлелдейді?', 'Жылдамдық уақыт бойынша өзгереді.', ['Жылдамдықтың өзі үлкен.', 'Дене алда орналасқан.']), 'Үдеу — жылдамдықтың өзгеру қарқыны. Үлкен тұрақты жылдамдық үдеу барын дәлелдемейді.', 'Мен жылдамдыққа ғана қараппын. Өзгерісті байқамай қалдым.'),
  mission('3.2', 'Қуғын жетегі', ['acceleration_calculation'], 'Машина жылдамдығын өзгертіп жатыр. Жетекке дәл сол өзгерісті қайталайтын үдеу қажет. Бастапқы және соңғы мәнді салыстыр.',
    sim('pursuit', 'pursuit', 'acceleration', 'Үдеу', 'м/с²', 'a = Δv/Δt', { v0: 10, v: 25, v2: 12, a: 3, t: 5, s: 60 }, [speed, time]), numeric('acceleration', 'Телеметриядан үдеуді есепте. Баяулағанда таңбасы теріс.', 'м/с²'), '25−10 = 15 м/с өзгеріс 5 секундта: a=3 м/с². Жылдамдық пен үдеудің бағыты бірдей болса модуль өседі.'),
  mission('3.3', 'Қауіпсіз перехват', ['velocity_equation', 'uniform_acceleration'], 'Перехват қақпасының қауіпсіз жылдамдығы 20 м/с. Үдеуді өзгертіп, көрсетілген уақыт соңында осы шекке дәл кел.',
    sim('pursuit', 'pursuit', 'finalSpeed', 'Соңғы v', 'м/с', 'v = v₀+at', { v0: 10, v2: 12, a: 0, t: 5, s: 60 }, [control('a', 'Үдеу', 'м/с²', -2, 5, 0.5)]), calibrate('finalSpeed', '5 с кейін v = 20 м/с болсын.', 20), 'Тұрақты үдеуде әр секундта бірдей Δv қосылады. Бұл модель үдеу өзгерген жағдайда бүкіл аралыққа жарамайды.'),
  mission('3.4', 'Аралықты жабу', ['accelerated_displacement', 'catch_up'], 'Қақпа 75 метрде. Біздің бастапқы жылдамдық 10 м/с, үдеу 2 м/с². График ауданын пайдаланып, өткен жолды есепте.',
    sim('pursuit', 'pursuit', 'acceleratedPath', 'Біздің жол', 'м', 's = v₀t + at²/2', { v0: 10, v2: 12, a: 2, t: 5, s: 60 }, [time]), numeric('acceleratedPath', 'Таңдалған уақытта біздің машина қанша жол жүреді?', 'м'), '5 секундта 50+25=75 м. Нысана орны x₂=x₂₀+v₂t; біздікі x₁=x₁₀+v₀t+at²/2. Орындары тең болғанда ғана кездесу бар.'),
  mission('3.5', 'ZERO араласуы', ['accelerated_graphs', 'model_selection'], 'Телеметрияда үш белгі бірінен соң бірі пайда болды. Өлшемнен қорытындыға дейін дәлел жина: ZERO бірдей үдеуді әдейі орнатқан.',
    sim('pursuit', 'pursuit', 'finalSpeed', 'v(t)', 'м/с', 'v(t) көлбеулігі = a; аудан = Δx', { v0: 5, v2: 12, a: 2, t: 5, s: 60 }, [time]), { kind: 'order', prompt: 'Қозғалыс моделін тексерудің ретін таңда.', items: [{ id: 'model', text: 'Тұрақты үдеу моделін қолдан' }, { id: 'delta', text: 'Тең уақыттағы Δv бірдей екенін тексер' }, { id: 'read', text: 'v(t) өлшемдерін оқы' }], answer: ['read', 'delta', 'model'] }, 'v(t) көлбеулігі тұрақты болса a тұрақты. x(t) қисық; оның көлбеулігі жылдамдық. Үлкен жылдамдық пен үлкен үдеуді шатастырма.'),
  mission('3.6', 'Құлаған фрагмент', ['free_fall', 'gravity_acceleration', 'horizontal_projectile'], 'Ұры фрагментті төмен тастады. Көлденең ұшатын қабылдағыш оны ұстасын: биіктікті өзгертіп, түсу уақыты мен көлденең жолды байқа.',
    sim('pursuit', 'fall', 'projectileRange', 'Көлденең ұшу жолы', 'м', 't=√(2h/g); x=vt; g=10 м/с²', { h: 20, v: 10 }, [control('h', 'Тастау биіктігі', 'м', 5, 20, 5), speed]), numeric('projectileRange', 'Көлденең бағытта қабылдағыш қанша метр жүруі керек?', 'м'), 'Тік қозғалыс — еркін түсу, көлденең — бірқалыпты. 20 м биіктікте t=2 с; 10 м/с болса x=20 м. Ауа кедергісін елемейміз. Фрагментте басқару параметрлерін өзгерткен жазба бар.')
];
const CH04 = [
  mission('4.1', 'Тяга өшкенде', ['inertia', 'newton_first'], 'Ньютон мұнарасының кабинасы тайғанап барады. KAI: «Қозғалу үшін алға күш үнемі керек». Тяганы нөлге түсіріп, бақыла.',
    sim('tower', 'force', 'forceAcceleration', 'Үдеу', 'м/с²', 'ΣF=0 → a=0 → v=const', { m: 5, f: 20, opposing: 0, v: 8 }, [force]), select('Үйкеліссіз кабинаға қорытқы күш нөл болса не болады?', 'Жылдамдығы тұрақты қалады; міндетті түрде тоқтамайды.', ['Дереу тоқтайды.', 'Үдеуі тұрақты оң болады.']), 'Инерция қозғалысты сақтайды. Күш жылдамдықты сақтау үшін емес, өзгерту үшін қажет. Бастапқы жылдамдық нөл болса тыныштық сақталады.', 'Жарайды. Кабинаны тоқтатуға бөлек тежегіш күш керек екен.'),
  mission('4.2', 'Сервис блогы', ['newton_second', 'mass', 'force_acceleration'], 'Бір жетек жеңіл блокты тез, ауыр блокты баяу қозғайды. Масса мен күшті өзгертіп, мұнараға үдеудің дұрыс мәнін жібер.',
    sim('tower', 'force', 'forceAcceleration', 'Үдеу', 'м/с²', 'a = ΣF/m', { m: 5, f: 20, opposing: 5, v: 0 }, [force, mass]), numeric('forceAcceleration', 'Күштер теңәсерлісінен үдеуді есепте.', 'м/с²'), 'Оңға 20 Н, солға 5 Н: ΣF=15 Н. 5 кг блоктың a=3 м/с². Масса екі есе өссе, сол күште үдеу екі есе азаяды.'),
  mission('4.3', 'Екі жетек', ['net_force', 'equilibrium', 'force_vectors'], 'Қарама-қарсы жетектер кабельді үзгелі тұр. Оң жақ күш векторын сүйреп, екі жетекті теңестір.',
    sim('tower', 'force', 'netForce', 'Қорытқы күш', 'Н', 'ΣF = Fоң − Fсол', { f: 10, opposing: 40, m: 5, v: 0 }, [force]), calibrate('netForce', 'Қорытқы күш 0 Н болсын.', 0), 'Тең әсерлі күш — векторлық қосынды. Теңгерілген күштер бір денеге әсер етеді; үдеу нөл, бірақ дене қозғала беруі мүмкін.'),
  mission('4.4', 'Әсер және қарсы әсер', ['newton_third', 'force_body'], 'Екі қызмет блогы бір-бірін итереді. Күш көрсеткіштері бірдей, массалары әртүрлі. Күштер қай денелерге әсер етеді?',
    sim('tower', 'collision', 'collisionSpeed', 'Жүйе ортақ v', 'м/с', 'F₁₂ = −F₂₁; a₁=F/m₁; a₂=F/m₂', { m: 2, m2: 4, v: 6, v2: -3, f: 12, reaction: 1 }, [mass]), select('III заң күштері неге бір блоктың үдеуін жоймайды?', 'Олар әртүрлі денелерге әсер етеді.', ['Күштер әрқашан әртүрлі модульді.', 'Ауыр денеге қарсы күш әсер етпейді.']), 'Әсер/қарсы әсер күштері бірдей модульді, қарама-қарсы бағытты, әртүрлі денелерге түседі. Үдеулер массаға байланысты.'),
  mission('4.5', 'Орбиталық маяк', ['circular_motion', 'centripetal_acceleration', 'centripetal_force', 'gravitation'], 'Мұнараның айналма маягы қисық жолдан шығып кетеді. Радиус пен жылдамдықты өзгертіп, центрге қажет үдеуді есепте; тартылыс датчигін салыстыр.',
    sim('tower', 'circular', 'centripetal', 'Центрге үдеу', 'м/с²', 'aц=v²/r; Fц=maц; Fg=GMm/r²', { v: 10, r: 20, m: 2 }, [speed, control('r', 'Радиус', 'м', 5, 40, 5)]), numeric('centripetal', 'Қазіргі радиуста центрге бағытталған үдеу қандай?', 'м/с²'), 'Жылдамдық модулі тұрақты болса да бағыты өзгереді. Центрге күш — бөлек күш түрі емес, радиал қорытқы күш. Гравитациялық тартылыс r екі есе артқанда төрт есе азаяды. ZERO мұнараның модель параметрлерін қайта жазған.')
];
const CH05 = [
  mission('5.1', 'Пропасть үстіндегі кабина', ['gravity_force', 'weight', 'normal', 'weightlessness'], 'Көпір кабинасы төмен сырғиды. Ауырлық пен тірек реакциясын бөлек қосып көрсет. Бірі денеге, бірі денеден тірекке әсер етеді.',
    sim('bridge', 'bridge', 'support', 'Тірек реакциясы N', 'Н', 'mg; N=m(g+a); a жоғары бағытта оң', { m: 5, a: 0, f: 0, mu: 0.4 }, [mass, control('a', 'Кабина үдеуі', 'м/с²', -10, 5)]), numeric('support', 'Тік бағытта тірек реакциясын есепте.', 'Н'), 'Тыныштықта N=mg. Еркін түсу кезінде a=−g, N=0: салмақсыздық, бірақ ауырлық жоғалмайды. Салмақ — дененің тірекке/аспаға әсері.'),
  mission('5.2', 'Құтқару тросы', ['tension', 'force_diagram'], 'Адамдар қалған секцияға трос түсір. Үдеу нөл болғанда трос күшін таңдап, жүкті қауіпсіз ұстап тұр.',
    sim('bridge', 'bridge', 'tension', 'Трос керілуі', 'Н', 'T−mg=ma; тыныштықта T=mg', { m: 5, a: 0, f: 50, mu: 0.4 }, [mass]), numeric('tension', 'Массасы экранда берілген тыныш жүктің трос керілуі қандай?', 'Н'), 'Диаграммада төмен mg, жоғары T. Трос тек тартады. Жүк тыныш болса қорытқы күш нөл; жедел көтерілсе T>mg.'),
  mission('5.3', 'Серпімді тірек', ['elastic_force', 'hooke'], 'Ескі амортизаторды алмастыр. Созылуды реттеп, 40 Н ұстайтын опора жаса. Серпімділік шегінен асырмаймыз.',
    sim('bridge', 'spring', 'elastic', 'Серпімділік күші', 'Н', 'F=kx; x метрмен', { k: 200, x: 0.05 }, [control('x', 'Созылу', 'м', 0, 0.3, 0.01)]), calibrate('elastic', 'Опора 40 Н күш берсін.', 40, 0.2), 'k=200 Н/м болса x=0,20 м. Серпімді күш деформацияға қарсы бағытталған. Гук заңы серпімді аймақта ғана орындалады.'),
  mission('5.4', 'Тайғанақ настил', ['static_friction', 'sliding_friction', 'friction_direction'], 'Құтқару жүгі сырғып кетуі мүмкін. Бет коэффициентін өзгертіп, ең аз 20 Н үйкеліс қоры бар настил таңда.',
    sim('bridge', 'bridge', 'friction', 'Үйкеліс шегі', 'Н', 'Fтыныш ≤ μsN; Fсырғу=μkN', { m: 5, mu: 0.1, f: 20, a: 0 }, [control('mu', 'Үйкеліс коэффициенті', '', 0, 1, 0.1)]), calibrate('friction', 'Осы жүк үшін үйкеліс шегі 20 Н болсын.', 20), 'μ=0,4, N=50 Н → шек 20 Н. Тыныштық үйкелісі әрқашан μN емес: қажет күшке дейін өседі. Үйкеліс салыстырмалы сырғуға қарсы.'),
  mission('5.5', 'Күшейту нүктесі', ['torque', 'lever', 'rotational_equilibrium'], 'Көпірдің бір жағы төмендейді. Тірек иінін өзгертіп, қарама-қарсы моменттерді теңестір. Бұл жерде күштерді ғана теңестіру жеткіліксіз.',
    sim('bridge', 'lever', 'torque', 'Қорытқы момент', 'Н·м', 'M=Fℓ; ΣM=0 және ΣF=0', { f: 40, length: 1, opposing: 20, length2: 3 }, [control('length', 'Күш иіні', 'м', 0.5, 3, 0.5)]), calibrate('torque', 'Көпірді айналдырмайтын иінді тап: ΣM=0.', 0), '40·1,5=20·3=60 Н·м. Иін — осьтен күштің әсер сызығына перпендикуляр қашықтық. Қозғалмас тірек күштердің тік балансын қамтамасыз етеді.'),
  mission('5.6', 'Шеттегі жүк', ['center_of_mass', 'stability'], 'Құтқарылған адамдар мен жүк бір шетке жиналды. Ауыр жүкті жылжытып, массалар центрін екі тіректің ортасына әкел.',
    sim('bridge', 'lever', 'centerMass', 'Масса центрінің x', 'м', 'xц=(m₁x₁+m₂x₂)/(m₁+m₂)', { m: 4, m2: 4, x: 0, length: 4, f: 40, opposing: 40, length2: 2 }, [control('x', 'Бірінші жүк орны', 'м', 0, 4, 0.5)]), numeric('centerMass', 'Экрандағы екі жүктің масса центрі қай координатада?', 'м'), 'Тұрақтылық үшін ауырлық центрінің проекциясы тірек ауданында болуы керек. Екі бірдей масса үшін ортасы; ауыр жүк центрді өзіне тартады.'),
  mission('5.7', 'Затопленный сектор', ['pressure', 'hydrostatic_pressure', 'pascal', 'archimedes'], 'Көпір астындағы секция суға батты. Қалқыма блок көлемін өзгертіп, көтеруші күшті тап. Гидравликалық тірекке қысым барлық бағытта таралады.',
    sim('bridge', 'fluid', 'buoyancy', 'Архимед күші', 'Н', 'FA=ρgV; p=ρgh; p=F/S', { rho: 1000, volume: 0.01, h: 2, m: 5 }, [control('volume', 'Ығыстырылған көлем', 'м³', 0.005, 0.03, 0.005), control('h', 'Тереңдік', 'м', 1, 5)]), numeric('buoyancy', 'Суға толық батқан блоктың көтеруші күшін енгіз.', 'Н'), 'Күш ығыстырылған сұйық көлеміне байланысты. 0,01 м³ → 100 Н. Қысым тереңдікпен өседі: 2 м → 20 000 Па. Паскаль заңы жабық сұйыққа түсірілген қосымша қысымды таратады. Тіректен жасырылған ZERO құрылғысы табылды.')
];
const CH06 = [
  mission('6.1', 'Қолмен көтеру', ['mechanical_work', 'work_angle', 'work_sign'], 'Ядро жетегі өшті. Күштің бағытын өзгертіп, қозғалысқа қанша энергия беретінін байқа. Перпендикуляр күш жұмыс істей ме?',
    sim('core', 'energy', 'work', 'Жұмыс', 'Дж', 'A=Fs cosα', { f: 40, s: 5, angle: 0, m: 5, h: 5, v: 0 }, [control('angle', 'Күш пен қозғалыс бұрышы', '°', 0, 180, 30)]), numeric('work', 'Осы күштің жұмысы қандай? Теріс таңба энергия азаюын білдіреді.', 'Дж'), 'Бұрыш 0° болса +200 Дж, 90° болса 0, 180° болса −200 Дж. Жұмыс күштің қозғалыс бойындағы құраушысына байланысты.'),
  mission('6.2', 'Өшіруге дейін', ['power'], 'Резерв көзі аз уақытқа қосылды. Бірдей жұмысты тез жасауға қанша қуат қажет екенін есепте.',
    sim('core', 'energy', 'power', 'Орташа қуат', 'Вт', 'P=A/t', { f: 40, s: 5, t: 5, m: 5, h: 5, v: 0 }, [time]), numeric('power', '200 Дж жұмысты көрсетілген уақытта орындайтын қуатты енгіз.', 'Вт'), 'Қуат — бір секундтағы жұмыс. 200 Дж/5 с=40 Вт. Қуат пен энергия бір өлшем емес.'),
  mission('6.3', 'Биіктік резерві', ['potential_energy'], 'Противовес — ядроның механикалық батареясы. Оны көтергенде энергия жолағы толады. Массаны да салыстыр.',
    sim('core', 'energy', 'potential', 'Потенциалдық энергия', 'Дж', 'Ep=mgh; g=10 м/с²', { m: 5, h: 5, v: 0 }, [height, mass]), numeric('potential', 'Таңдалған нөлдік деңгейден потенциалдық энергияны тап.', 'Дж'), 'Биіктік екі есе болса Ep екі есе. Нөлдік деңгей таңдалады; қозғалыс үшін энергия айырмасы маңызды.'),
  mission('6.4', 'Қозғалыс заряды', ['kinetic_energy'], 'Биіктік жетпейді. Жылжымалы блокпен энергия жеткіз: жылдамдықты арттырғанда жолақтың қалай өсетінін көр.',
    sim('core', 'energy', 'kinetic', 'Кинетикалық энергия', 'Дж', 'Ek=mv²/2', { m: 5, h: 0, v: 4 }, [speed, mass]), numeric('kinetic', 'Блоктың қозғалыс энергиясын есепте.', 'Дж'), 'v екі есе артса Ek төрт есе өседі. Сондықтан үлкен жылдамдықтағы апаттың салдары қаттырақ.'),
  mission('6.5', 'Энергия жоғалды ма?', ['energy_conservation', 'energy_transfer', 'dissipation'], 'Противовес төмен түсті. KAI: «Биіктік азайды, энергия жоғалды». Жүйені босатып, Ep-нің Ek-ға ауысуын көр.',
    sim('core', 'energy', 'energy', 'Механикалық энергия', 'Дж', 'Ep+Ek=const (үйкеліссіз); жоғалту → жылу', { m: 5, h: 10, v: 0, conserve: 1, initialHeight: 10 }, [control('h', 'Қалған биіктік', 'м', 0, 10)]), select('Үйкеліссіз түскен блокта азайған Ep қайда кетті?', 'Кинетикалық энергияға айналды.', ['Жүйеден толық жоғалды.', 'Массаны арттырды.']), 'Үйкеліссіз механикалық энергия сақталады. Үйкеліс болса бір бөлігі ішкі энергияға айналады: толық энергия сақталады, механикалық бөлігі міндетті емес.', 'Жолақты көрдім. Мен тек биіктік бөлігін есептеппін.'),
  mission('6.6', 'Тиімді жетек', ['efficiency', 'simple_machines'], 'Кай блок пен тікелей жетекті салыстырады. Аз күш керек механизм тегін энергия бермейді. Қуат бюджетіне пайдалы энергияны енгіз.',
    sim('core', 'energy', 'efficiency', 'КПД', '%', 'η=Aпайдалы/Aтолық ·100%; идеалда F·s сақталады', { input: 500, useful: 300, m: 5, h: 6, v: 0 }, [control('useful', 'Пайдалы энергия', 'Дж', 100, 500, 50)]), numeric('efficiency', 'Қазіргі жетектің КПД-сін есепте.', '%'), '300/500=60%. Блок күшті азайтса, тартылатын жолды ұзартады. Нақты шығындар үйкеліс пен жылуға кетеді.'),
  mission('6.7', 'Салқындату ағыны', ['flow_continuity', 'bernoulli'], 'Ядро жанып кетпесін: тар құбырдағы жылдамдықты есепте. Ағынды өзгертіп, қысымның төмендеуін бақыла.',
    sim('core', 'flow', 'flowSpeed', 'Тар бөліктегі v', 'м/с', 'A₁v₁=A₂v₂; p+ρv²/2+ρgh=const', { area: 0.04, area2: 0.02, v: 2, rho: 1000, h: 0 }, [control('area2', 'Екінші қима', 'м²', 0.01, 0.04, 0.01), control('v', 'Кіріс v', 'м/с', 1, 4)]), numeric('flowSpeed', 'Тар қимадағы жылдамдықты есепте.', 'м/с'), 'Қима екі есе азайса v екі есе өседі. Көлденең идеал ағынның жылдам бөлігінде статикалық қысым төмен. Модель: сығылмайтын, орныққан, тұтқырлығы еленбейтін ағын. Ядро іске қосылды: журналда CORE 0 және белгісіз entity бар.')
];
const CH07 = [
  mission('7.1', 'Қарама-қарсы бағыт', ['momentum', 'momentum_vector'], 'Екі автономды транспорт бетпе-бет келеді. Массалар мен бағыттарды ауыстыр. Импульсті модульдермен ғана қоса алмаймыз.',
    sim('collision', 'collision', 'momentum', 'Жүйе импульсі', 'кг·м/с', 'p=mv; pжүйе=m₁v₁+m₂v₂', { m: 2, m2: 4, v: 6, v2: -2 }, [mass, control('v', 'Бірінші v', 'м/с', -8, 8), control('v2', 'Екінші v', 'м/с', -8, 8)]), numeric('momentum', 'Оң бағыт +. Жүйенің толық импульсін енгіз.', 'кг·м/с'), 'Оңға 12, солға −8: қорытынды +4 кг·м/с. Импульс — вектор; энергия — скаляр.'),
  mission('7.2', 'Жұмсақ тоқтату', ['force_impulse', 'momentum_change'], 'Қысқа қатты соққы жолаушыларға қауіпті. Тоқтау уақытын ұлғайт: орташа күш қалай өзгереді?',
    sim('collision', 'collision', 'impulseForce', 'Орташа күш', 'Н', 'Fорт Δt=Δp; Fорт=m(v−v₀)/t', { m: 5, m2: 2, v0: 6, v: 0, v2: 0, t: 1, braking: 1 }, [control('t', 'Тоқтау уақыты', 'с', 0.5, 5, 0.5)]), numeric('impulseForce', 'Тоқтатушы орташа күшті бағыт белгісімен енгіз.', 'Н'), '5 кг денені 6 м/с-тан 0-ге 1 с-та тоқтату: −30 Н. 3 с болса −10 Н. Импульс өзгерісі бірдей; күш азаяды.'),
  mission('7.3', 'Сцепка', ['momentum_conservation', 'inelastic_collision'], 'Транспорттарды әдейі сцепить етсек CORE 0 қақпасының сенсоры ашылады. Алдымен модельде массалар мен жылдамдықты тексер.',
    sim('collision', 'collision', 'collisionSpeed', 'Сцепкадан кейінгі v', 'м/с', 'u=(m₁v₁+m₂v₂)/(m₁+m₂)', { m: 2, m2: 4, v: 6, v2: 0 }, [mass, control('v', 'Бірінші v', 'м/с', -8, 8), control('v2', 'Екінші v', 'м/с', -8, 8)]), numeric('collisionSpeed', 'Біріккен транспорттардың жылдамдығын енгіз.', 'м/с'), 'Сыртқы импульс еленбесе p сақталады. Сцепкада Ek-ның бір бөлігі деформация мен жылуға кетеді. Қақпаға +2 м/с жеткілікті.'),
  mission('7.4', 'Қауіпсіз отскок', ['elastic_collision', 'collision_energy'], 'Сцепкадан бұрын эластикалық қорғанысты сына. Бірдей массалар бір өлшемде соқтығысқанда жылдамдықтармен алмасады.',
    sim('collision', 'collision', 'momentum', 'Толық импульс', 'кг·м/с', 'Серпімді: Σp сақталады және ΣEk сақталады', { m: 2, m2: 2, v: 6, v2: 0, elastic: 1 }, [control('v', 'Бірінші v', 'м/с', 1, 8)]), select('Бірдей массалар: бірінші v>0, екінші тыныш. Идеал серпімді соққыдан кейін?', 'Біріншісі тоқтайды, екіншісі бастапқы v-мен жүреді.', ['Екеуі сцепка болып v/2-мен жүреді.', 'Екеуі де тоқтап, импульс жоғалады.']), 'Жылдамдықпен алмасу — тек бір өлшемді, бірдей массалы идеал серпімді жағдай. Жалпы жағдайда екі сақталу теңдеуі керек.'),
  mission('7.5', 'CORE 0 жолы', ['recoil', 'reactive_motion', 'closed_system'], 'Транспортты соңғы метрге қарсы салмақ жіберіп қозға. Қозғалысқа жол ашқанда ARIA: «ZERO кездейсоқ апатқа ұқсамайды».',
    sim('collision', 'collision', 'recoilSpeed', 'Негізгі блок v', 'м/с', 'Бастапқы p=0: mv+m₂v₂=0', { m: 4, m2: 2, v: 0, v2: -4, recoil: 1 }, [mass, control('v2', 'Бөлінген блок v', 'м/с', -8, 0)]), numeric('recoilSpeed', 'Бөлінген блок солға кеткенде негізгі блоктың v-ін есепте.', 'м/с'), 'Импульс тұйық жүйеде сақталады: қарсы салмақ солға, негізгі блок оңға. Ракета газды шығару арқылы осылай импульс алмасады; нақты үздіксіз ағын моделі бөлек.')
];

const consequences: Record<StoryWorld, string> = {
  academy: 'Байланыс әлсірейді.', drone: 'Дрон шлюзден ауытқыды. Навигация ізін қайта қара.', train: 'Пойыз жабық шлюзге жақындайды. Қызыл сигнал: есеп сәйкес емес.', pursuit: 'Нысана аралықты ұлғайтты. Перехват моделін қайта құрастыр.', tower: 'Кабина теңгерімнен шықты. Күш бағытын қайта тексер.', bridge: 'Настил қисайды; қауіпсіздік тросы жүкті ұстады. Қайта есепте.', core: 'Ядро энергияны қабылдамады. Баланс пен өлшемді тексер.', collision: 'Қорғаныс соқтығысты тоқтатты. Бағыт таңбасын және жүйе шекарасын тексер.', ghost: 'Симуляция тоқтатылды.'
};
const definitions = [
  { id: 'ch_01_motion', title: 'Қозғалыстың басталуы', world: 'drone', icon: 'Compass', topic: 'kinematics_basics', xp: 50, missions: CH01, ending: 'Дрон сақталды. Оның жадында ZERO EVENT сигналының фрагменті бар.' },
  { id: 'ch_02_velocity', title: 'Бақылаудан шыққан пойыз', world: 'train', icon: 'Train', topic: 'velocity', xp: 60, missions: CH02, ending: 'Пойыз қауіпсіз тоқтады. Журналдағы ZERO қолтаңбасы дрондағы белгімен бірдей.' },
  { id: 'ch_03_acceleration', title: 'Қуғын', world: 'pursuit', icon: 'Activity', topic: 'acceleration', xp: 70, missions: CH03, ending: 'Фрагмент қайтарылды. Біреу NEXUS қозғалыс модельдерін әдейі өзгертіп жатыр.' },
  { id: 'ch_04_newton', title: 'Күштер қақтығысы', world: 'tower', icon: 'ShieldAlert', topic: 'newton_laws', xp: 80, missions: CH04, ending: 'Мұнара тұрақтанды. ZERO физика заңдарын емес, басқару параметрлерін қайта жазған.' },
  { id: 'ch_05_forces', title: 'Құлайтын көпір', world: 'bridge', icon: 'Layers', topic: 'forces', xp: 80, missions: CH05, ending: 'Адамдар мен дрондар құтқарылды. Тіректегі жасырын ZERO құрылғысы ядроға бағыт көрсетеді.' },
  { id: 'ch_06_energy', title: 'Энергия ядросы', world: 'core', icon: 'Flame', topic: 'work_energy', xp: 90, missions: CH06, ending: 'Ядро оянды. Бір сәтке CORE 0 көрінді. Журналда белгісіз entity қалды.' },
  { id: 'ch_07_momentum', title: 'Соқтығыс', world: 'collision', icon: 'Cpu', topic: 'momentum', xp: 90, missions: CH07, ending: 'Басқарылған соқтығыс CORE 0 жолын ашты. ARIA: ZERO EVENT апат болмаған шығар.' }
] as const;

function additionalProofs(id: string): StoryScene[] {
  const extra = (suffix: string, title: string, simulation: StorySimulation, proof: StoryProof, explanation: string): StoryScene => ({ id: `m_${id}_${suffix}`, missionId: id, type: 'calculation', world: simulation.world, title, simulation, proof, explanation, successText: 'Өлшемдер сәйкес. Келесі жүйеге өтеміз.', failureText: consequences[simulation.world] });
  if (id === '4.5') return [extra('gravity', 'Маяктың тартылысы', sim('tower', 'gravity', 'gravityRatio', 'F/F₀', '', 'F/F₀ = 1/(r/r₀)²', { r: 2, m: 2, v: 0 }, [control('r', 'Арақашықтық r/r₀', '', 1, 4)], 'Бұл есепте r — бастапқы арақашықтыққа қатынас, метр емес.'), numeric('gravityRatio', 'Маякты r/r₀ есеге алыстатсақ, бастапқы күштің қандай бөлігі қалады?', ''), 'Екі есе алыстағанда 1/4, үш есе алыстағанда 1/9 қалады. Массалар мен G өзгермейді.')];
  if (id === '5.7') return [
    extra('pressure', 'Секция тереңдігі', sim('bridge', 'fluid', 'pressure', 'Сұйық қысымы', 'Па', 'p=ρgh (атмосферадан артық қысым)', { rho: 1000, h: 2, volume: .01, m: 5 }, [control('h', 'Тереңдік', 'м', 1, 5)]), numeric('pressure', 'Секция қабырғасындағы судың артық қысымын есепте.', 'Па'), 'Қысым тереңдікке, тығыздыққа және g-ге байланысты; ыдыс пішініне емес. Толық қысым үшін сыртқы атмосфера қысымын қосамыз.'),
    extra('pascal', 'Гидравликалық көтергіш', sim('bridge', 'fluid', 'hydraulicForce', 'Үлкен поршень күші', 'Н', 'p=F₁/A₁=F₂/A₂; F₂=F₁A₂/A₁', { f: 20, area: .01, area2: .04, hydraulic: 1, h: 0 }, [control('f', 'Кіші поршень күші', 'Н', 10, 50, 5)]), numeric('hydraulicForce', 'Үлкен поршень секцияны қандай күшпен көтереді?', 'Н'), 'Қысым екі поршеньде бірдей. Аудан төрт есе үлкен → күш төрт есе үлкен. Жұмыс тегін емес: кіші поршеньнің жүрген жолы ұзағырақ.')
  ];
  if (id === '6.7') return [extra('pressure_drop', 'Құбыр қысымы', sim('core', 'flow', 'pressureDrop', 'p₁−p₂', 'Па', 'p₁−p₂=ρ(v₂²−v₁²)/2', { area: .04, area2: .02, v: 2, rho: 1000 }, [control('area2', 'Екінші қима', 'м²', .01, .04, .01)]), numeric('pressureDrop', 'Құбыр көлденең. Тар бөліктегі қысым қаншаға төмендеді?', 'Па'), 'v₁=2, v₂=4 м/с: Δp=1000(16−4)/2=6000 Па. Нақты тұтқыр ағынның қосымша шығындары бұл идеал модельге кірмейді.')];
  return [];
}

function choicesForChapter(number: number): StoryScene[] {
  if (number === 1) return [{ id: 'ch_01_choice', type: 'choice', world: 'drone', characterId: 'kai', speakerText: 'Дронда белгі бар. Оны сақтаймыз ба, әлде тек сигналын аламыз ба?', choices: [
    { id: 'save', label: 'Дронды да сақтайық', memory: { savedDrone: 'yes' }, consequenceText: 'KAI: Жарайды. Кейін осы дрон бізге жолды көрсетсін.' }, { id: 'signal', label: 'Әуелі сигналдың көшірмесін ал', memory: { savedDrone: 'signal' }, consequenceText: 'ARIA: Алдымен резерв көшірме. Енді дронды шлюзге қайтар.' }
  ] }];
  if (number === 3) return [{ id: 'ch_03_choice', type: 'choice', world: 'pursuit', characterId: 'kai', speakerText: 'Оны тура қусақ тез жетеміз. Бірақ алда жабық өткел. Сен қалай ойлайсың?', choices: [
    { id: 'safe', label: 'Қауіпсіз перехват', memory: { riskPreference: 'safe' }, consequenceText: 'KAI: Мен сол жақ айналма жолды ұстаймын. Қақпада кездесеміз.' }, { id: 'direct', label: 'Тура қуғын', memory: { riskPreference: 'direct' }, consequenceText: 'KAI: Тура жол. Жақындағанда жылдамдық шегін міндетті түрде тексереміз.' }
  ] }];
  if (number === 5) return [{ id: 'ch_05_choice', type: 'choice', world: 'bridge', characterId: 'kai', speakerText: 'Төменде адамдар бар. Қорқып тұрмын, бірақ есепті асықпай тексерейік.', callback: { key: 'savedDrone', equals: 'yes', text: 'Бұрын сақтаған дроның тіректерді сканерледі. Енді адамдарды да шығарамыз.' }, choices: [
    { id: 'support', label: 'Әуелі тіректі күшейту', memory: { bridgeApproach: 'support' }, consequenceText: 'ARIA: Тірекке түсетін күштерді көрсетемін.' }, { id: 'rescue', label: 'Әуелі троспен құтқару', memory: { bridgeApproach: 'rescue' }, consequenceText: 'KAI: Тросты түсірдім. Тіректерді қатар есептейміз.' }
  ] }];
  if (number === 4) return [{ id: 'ch_04_callback', type: 'dialogue', world: 'tower', characterId: 'kai', speakerText: 'Мұнараның жетектері қарсы жұмыс істеп тұр. Бұл жолы өлшемді бірге тексерейік.', callback: { key: 'trustedKai', equals: 'yes', text: 'Академияда маған сенгенің есімде. Қазір қателессем, тоқтат. Бұл жетектерді бір өзім түсінбей тұрмын.' } }];
  if (number === 6) return [{ id: 'ch_06_choice', type: 'choice', world: 'core', characterId: 'kai', speakerText: 'Биіктік резервін қолданамыз ба, әлде жетекті қосамыз ба?', callback: { key: 'bridgeApproach', equals: 'rescue', text: 'Көпірде алдымен адамдарды шығардың. Мұнда да уақытты үнемдеу маңызды.' }, choices: [
    { id: 'height', label: 'Противовес резерві', memory: { energyStrategy: 'height' }, consequenceText: 'ARIA: Биіктік энергиясын резерв жолына қосамын.' }, { id: 'drive', label: 'Жетек арқылы беру', memory: { energyStrategy: 'drive' }, consequenceText: 'ARIA: Жетектің пайдалы энергиясы мен шығынын бірге өлшейміз.' }
  ] }];
  return [];
}

export const MECHANICS_PLAYABLE_CHAPTERS: StoryChapter[] = definitions.map((definition, i) => {
  const number = i + 1;
  // CH02 enters its Golden intro directly; legacy sc_02_1 bookmarks fall back to index 0.
  const scenes: StoryScene[] = number === 2 ? [] : [{ id: `sc_0${number}_1`, type: 'cinematic', world: definition.world, title: definition.title, narration: [definition.missions[0].context], backgroundMood: number === 5 ? 'crisis' : 'transit' }, ...choicesForChapter(number)];
  const missions = definition.missions.map((m, index) => {
    const checkpoint = index >= definition.missions.length - 3;
    const ids = [`m_${m.id}_observe`, `m_${m.id}_proof`, `m_${m.id}_consequence`];
    const extraScenes = additionalProofs(m.id);
    scenes.push(
      { id: ids[0], type: 'observation', title: m.title, missionId: m.id, world: definition.world, speakerText: m.context, characterId: 'aria', simulation: m.simulation },
      { id: ids[1], type: m.proof.kind === 'numeric' ? 'calculation' : m.proof.kind === 'order' ? 'timeline' : m.proof.kind === 'calibrate' ? 'drag_interaction' : m.kai ? 'character_error' : 'interactive_simulation', title: m.title, missionId: m.id, world: definition.world, simulation: m.simulation, proof: m.proof, explanation: m.explanation, successText: 'Модель расталды. Сектор шешімді қабылдады.', failureText: consequences[definition.world], isCheckpoint: checkpoint },
      ...extraScenes.map(scene => ({ ...scene, isCheckpoint: checkpoint })),
      { id: ids[2], type: 'dialogue', title: m.title, missionId: m.id, world: definition.world, characterId: m.kai ? 'kai' : 'aria', speakerText: m.kai || (index === definition.missions.length - 1 ? definition.ending : 'Шешім қабылданды. Келесі жүйені тексереміз.') }
    );
    if (m.id === '2.1') {
      for (const [position, mode] of (['intro', 'learn', 'consequence'] as const).entries()) {
        const scene = scenes.find(s => s.id === ids[position])!;
        scene.goldenTrain = mode;
        if (mode === 'learn') scene.isCheckpoint = true;
      }
    }
    return { id: m.id, title: m.title, skillIds: m.skills, estimatedMinutes: extraScenes.length ? 6 : m.proof.kind === 'select' ? 3 : 4, sceneIds: [ids[0], ids[1], ...extraScenes.map(s => s.id), ids[2]], checkpoint };
  });
  if (number === 7) scenes.push({ id: 'ch_07_signal', type: 'cinematic', world: 'ghost', characterId: 'lawBreaker', narration: ['Сен заңдарды қалпына келтіріп жатырмын деп ойлайсың.'] }, { id: 'ch_07_signal_reply', type: 'cinematic', world: 'ghost', characterId: 'lawBreaker', narration: ['Ал егер олар әдейі бұзылған болса ше?'] }, { id: 'ch_08_teaser', type: 'teaser', world: 'ghost', title: 'GHOST TRIAL / ӨТКЕНДЕГІ ӨЗІҢ', narration: ['USER MODEL FOUND', 'PAST ERRORS FOUND'], characterId: 'kai', speakerText: 'Бұл не...?' });
  scenes.push({ id: `ch_0${number}_result`, type: 'chapter_result', world: definition.world, title: 'MISSION COMPLETE', speakerText: definition.ending, isCheckpoint: true });
  return { id: definition.id, chapterNumber: number, code: `CH-0${number}`, title: definition.title, subtitle: `${missions.length} миссия · бір оқиға`, locationName: `NEXUS / ${definition.title}`, iconName: definition.icon, topicId: definition.topic, learningTarget: definition.missions.map(m => m.title).join(' · '), estimatedMinutes: missions.reduce((sum, m) => sum + m.estimatedMinutes, 0), xpReward: definition.xp, isPlayable: true, missions, scenes };
});
