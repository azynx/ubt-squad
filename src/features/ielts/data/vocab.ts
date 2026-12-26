// Vocabulary decks from A1 to C2 with Russian and Kazakh translations.
import type { VocabCard, VocabDeck } from '../types';
import { TOPIC_DECKS } from './vocabTopics';

const deck = (prefix: string, rows: Array<[en: string, ru: string, kk: string, example: string]>): VocabCard[] =>
  rows.map(([en, ru, kk, example], index) => ({ id: `${prefix}-${index + 1}`, en, ru, kk, example }));

export const VOCAB_DECKS: VocabDeck[] = [
  {
    id: 'v-a1', cefr: 'A1', free: true, tone: 'green',
    title: ['Первые глаголы', 'Алғашқы етістіктер'],
    cards: deck('v-a1', [
      ['have', 'иметь', 'бар болу, ие болу', 'I have two brothers.'],
      ['go', 'идти, ехать', 'бару', 'We go to school by bus.'],
      ['come', 'приходить', 'келу', 'Come to my house at six.'],
      ['make', 'делать, создавать', 'жасау', 'She makes breakfast every morning.'],
      ['take', 'брать', 'алу', 'Take an umbrella with you.'],
      ['give', 'давать', 'беру', 'Give me your notebook, please.'],
      ['know', 'знать', 'білу', 'I know the answer.'],
      ['think', 'думать', 'ойлау', 'I think it is a good idea.'],
      ['want', 'хотеть', 'қалау', 'They want to learn English.'],
      ['need', 'нуждаться', 'қажет ету', 'You need a pen for the test.'],
      ['find', 'находить', 'табу', "I can't find my keys."],
      ['tell', 'рассказывать, говорить', 'айту', 'Tell me about your family.'],
    ]),
  },
  {
    id: 'v-a2', cefr: 'A2', tone: 'green',
    title: ['Повседневные слова', 'Күнделікті сөздер'],
    cards: deck('v-a2', [
      ['weather', 'погода', 'ауа райы', 'The weather is cold today.'],
      ['journey', 'поездка', 'сапар', 'The journey takes three hours.'],
      ['expensive', 'дорогой', 'қымбат', 'This phone is too expensive.'],
      ['cheap', 'дешёвый', 'арзан', 'Tickets are cheap in winter.'],
      ['healthy', 'здоровый, полезный', 'сау, пайдалы', 'Vegetables are healthy food.'],
      ['dangerous', 'опасный', 'қауіпті', 'It is dangerous to swim here.'],
      ['quiet', 'тихий', 'тыныш', 'The library is very quiet.'],
      ['crowded', 'переполненный людьми', 'адамға толы', 'The bus was crowded this morning.'],
      ['borrow', 'брать взаймы', 'қарызға алу', 'Can I borrow your pen?'],
      ['arrive', 'прибывать', 'жету, келу', 'The train arrives at nine.'],
      ['improve', 'улучшать', 'жақсарту', 'I want to improve my English.'],
      ['prefer', 'предпочитать', 'артық көру', 'I prefer tea to coffee.'],
    ]),
  },
  {
    id: 'v-b1', cefr: 'B1', tone: 'blue',
    title: ['Образование', 'Білім'],
    cards: deck('v-b1', [
      ['curriculum', 'учебная программа', 'оқу бағдарламасы', 'Coding is now part of the school curriculum.'],
      ['tuition fees', 'плата за обучение', 'оқу ақысы', 'Tuition fees are rising every year.'],
      ['assignment', 'задание', 'тапсырма', 'I have to hand in my assignment on Friday.'],
      ['deadline', 'крайний срок', 'соңғы мерзім', 'The deadline for applications is 1 May.'],
      ['graduate', 'окончить вуз; выпускник', 'оқу орнын бітіру; түлек', 'She graduated from university last year.'],
      ['scholarship', 'стипендия, грант', 'шәкіртақы, грант', 'He won a scholarship to study abroad.'],
      ['lecture', 'лекция', 'лекция', 'The lecture starts at ten.'],
      ['revise', 'повторять материал', 'қайталау', 'I need to revise for my exams.'],
      ['attend', 'посещать', 'қатысу', 'All students must attend the seminar.'],
      ['degree', 'учёная степень, диплом', 'ғылыми дәреже, диплом', 'She has a degree in economics.'],
    ]),
  },
  {
    id: 'v-b2-env', cefr: 'B2', tone: 'yellow',
    title: ['Окружающая среда', 'Қоршаған орта'],
    cards: deck('v-b2-env', [
      ['pollution', 'загрязнение', 'ластану', 'Air pollution is a serious problem in big cities.'],
      ['emissions', 'выбросы', 'шығарындылар', 'Cars produce harmful emissions.'],
      ['renewable energy', 'возобновляемая энергия', 'жаңартылатын энергия', 'Wind is a source of renewable energy.'],
      ['sustainable', 'устойчивый, экологичный', 'тұрақты, экологиялық', 'We need more sustainable transport.'],
      ['climate change', 'изменение климата', 'климаттың өзгеруі', 'Climate change affects every country.'],
      ['deforestation', 'вырубка лесов', 'орманның жойылуы', 'Deforestation destroys animal habitats.'],
      ['waste', 'отходы', 'қалдықтар', 'Households produce a great deal of waste.'],
      ['recycle', 'перерабатывать', 'қайта өңдеу', 'Most plastic bottles can be recycled.'],
      ['endangered species', 'исчезающие виды', 'жойылып бара жатқан түрлер', 'The snow leopard is an endangered species.'],
      ['fossil fuels', 'ископаемое топливо', 'қазба отын', 'Coal and oil are fossil fuels.'],
    ]),
  },
  {
    id: 'v-b2-work', cefr: 'B2', tone: 'pink',
    title: ['Работа и технологии', 'Жұмыс және технология'],
    cards: deck('v-b2-work', [
      ['commute', 'ездить на работу; дорога на работу', 'жұмысқа қатынау', 'My commute takes forty minutes.'],
      ['remote work', 'удалённая работа', 'қашықтан жұмыс істеу', 'Remote work saves travel time.'],
      ['productivity', 'продуктивность', 'өнімділік', 'Short breaks can increase productivity.'],
      ['employee', 'сотрудник', 'қызметкер', 'The company has two hundred employees.'],
      ['salary', 'зарплата', 'жалақы', 'Doctors deserve a higher salary.'],
      ['innovation', 'инновация', 'инновация', 'Innovation drives economic growth.'],
      ['artificial intelligence', 'искусственный интеллект', 'жасанды интеллект', 'Artificial intelligence is changing many jobs.'],
      ['device', 'устройство', 'құрылғы', 'Children use digital devices from an early age.'],
      ['privacy', 'конфиденциальность', 'құпиялылық', 'Social networks raise concerns about privacy.'],
      ['automation', 'автоматизация', 'автоматтандыру', 'Automation may replace routine jobs.'],
    ]),
  },
  {
    id: 'v-b2-health', cefr: 'B2', tone: 'orange',
    title: ['Здоровье и общество', 'Денсаулық және қоғам'],
    cards: deck('v-b2-health', [
      ['obesity', 'ожирение', 'семіздік', 'Childhood obesity is increasing.'],
      ['balanced diet', 'сбалансированное питание', 'теңгерімді тамақтану', 'A balanced diet includes fruit and vegetables.'],
      ['sedentary lifestyle', 'сидячий образ жизни', 'аз қозғалатын өмір салты', 'Office workers often have a sedentary lifestyle.'],
      ['mental health', 'психическое здоровье', 'психикалық денсаулық', 'Exercise is good for mental health.'],
      ['life expectancy', 'продолжительность жизни', 'өмір сүру ұзақтығы', 'Life expectancy has risen in most countries.'],
      ['inequality', 'неравенство', 'теңсіздік', 'Income inequality is growing.'],
      ['urbanisation', 'урбанизация', 'урбандалу', 'Rapid urbanisation puts pressure on housing.'],
      ['crime rate', 'уровень преступности', 'қылмыс деңгейі', 'The crime rate fell last year.'],
      ['generation gap', 'разрыв между поколениями', 'ұрпақтар арасындағы алшақтық', 'Technology has widened the generation gap.'],
      ['welfare', 'благосостояние; социальная помощь', 'әл-ауқат; әлеуметтік көмек', 'The state is responsible for the welfare of children.'],
    ]),
  },
  {
    id: 'v-c1', cefr: 'C1', tone: 'blue',
    title: ['Академические сочетания', 'Академиялық тіркестер'],
    cards: deck('v-c1', [
      ['play a key role', 'играть ключевую роль', 'шешуші рөл атқару', 'Teachers play a key role in motivation.'],
      ['raise awareness', 'повышать осведомлённость', 'хабардарлықты арттыру', 'The campaign raised awareness of recycling.'],
      ['pose a threat', 'представлять угрозу', 'қауіп төндіру', 'Plastic waste poses a threat to marine life.'],
      ['have an impact on', 'оказывать влияние на', 'әсер ету', 'Sleep has an impact on concentration.'],
      ['address an issue', 'решать проблему', 'мәселені шешу', 'Governments must address the issue of housing.'],
      ['mitigate', 'смягчать', 'жеңілдету, азайту', 'Trees mitigate the effects of heat in cities.'],
      ['exacerbate', 'усугублять', 'ушықтыру', 'Cheap flights exacerbate the problem of emissions.'],
      ['undermine', 'подрывать', 'әлсірету, шайқалту', 'False news undermines trust in the media.'],
      ['foster', 'способствовать развитию', 'дамуына ықпал ету', 'Group projects foster cooperation.'],
      ['facilitate', 'облегчать, содействовать', 'жеңілдету, септігін тигізу', 'Technology facilitates communication.'],
      ['detrimental', 'вредный', 'зиянды', 'Smoking is detrimental to health.'],
      ['substantial', 'значительный', 'едәуір', 'There was a substantial rise in prices.'],
    ]),
  },
  {
    id: 'v-c2', cefr: 'C2', tone: 'pink',
    title: ['Точные слова для band 8+', 'Band 8+ үшін дәл сөздер'],
    cards: deck('v-c2', [
      ['ubiquitous', 'вездесущий', 'барлық жерде кездесетін', 'Smartphones have become ubiquitous.'],
      ['ambiguous', 'двусмысленный', 'екіұшты', 'The wording of the law is ambiguous.'],
      ['unprecedented', 'беспрецедентный', 'бұрын-соңды болмаған', 'The city grew at an unprecedented rate.'],
      ['inevitable', 'неизбежный', 'болмай қоймайтын', 'Some job losses are inevitable.'],
      ['plausible', 'правдоподобный', 'шындыққа жанасатын', 'It is a plausible explanation.'],
      ['alleviate', 'облегчать', 'жеңілдету', 'New roads alone will not alleviate congestion.'],
      ['curb', 'сдерживать', 'тежеу', 'Taxes may curb the consumption of sugar.'],
      ['nuanced', 'учитывающий оттенки', 'реңктерін ескеретін', 'The report offers a nuanced view of the problem.'],
      ['compelling', 'убедительный', 'сенімді, нанымды', 'There is compelling evidence for this claim.'],
      ['counterproductive', 'приводящий к обратному результату', 'кері нәтиже беретін', 'Banning phones completely may be counterproductive.'],
    ]),
  },
  ...TOPIC_DECKS,
];

export const VOCAB_BY_ID = new Map(VOCAB_DECKS.flatMap((d) => d.cards.map((c) => [c.id, c] as const)));

/** Leitner intervals in days for boxes 1–5. */
export const VOCAB_INTERVALS = [0, 1, 2, 4, 8, 16];
