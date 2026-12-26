import type { Classmate, UntSubject, UntSubjectId } from './types';

export const UNT_SUBJECTS: UntSubject[] = [
  { id: 'math_literacy', title: 'Математикалық сауаттылық', short: 'Мат сауат', kind: 'Міндетті', glyph: '%', colors: ['#0b8a6c', '#7be04a'] },
  { id: 'math', title: 'Математика', short: 'Математика', kind: 'Бейіндік', glyph: 'x²', colors: ['#1f5fe6', '#20d4ff'] },
  { id: 'history', title: 'Қазақстан тарихы', short: 'Тарих', kind: 'Міндетті', glyph: '§', colors: ['#b3261e', '#f6b73c'] },
];

/** Subjects shown on the picker without lessons yet, so the list is honest about what is ready. */
export const UPCOMING_SUBJECTS = ['Оқу сауаттылығы', 'Физика', 'География', 'Дүниежүзі тарихы', 'Ағылшын тілі', 'Информатика'];

export const subjectById = (id: UntSubjectId) => UNT_SUBJECTS.find(subject => subject.id === id)!;

/**
 * Made-up classmates. They are characters, marked as such on screen, never shown
 * as real students. Profile subjects lift their accuracy, others lower it, so even
 * a top student slips outside their profile. Математика is only for the four
 * classmates whose profile includes it.
 */
export const CLASSMATES: Classmate[] = [
  {
    id: 'ali', name: 'Али', grade: 5, profile: 'Инфомат', trait: 'Сабырлы, есепті ойша шығарады, қысқа түсіндіреді.', color: '#7cb7ff',
    accuracy: { math_literacy: 0.95, math: 0.93, history: 0.86 }, think: [5, 9],
    lines: {
      hello: ['Сәлем! Бастайық, мен дайынмын.'],
      right: ['Екі қадам ғана болды.', 'Санап шықтым, дұрыс.'],
      wrong: ['Хм, асығыстау болды. Келесіде түзетемін.'],
      win: ['Жақсы ойын! Тағы бір рет ойнаймыз ба?'],
      lose: ['Жарайсың, бұл жолы сен мықты болдың.'],
      studentRight: ['Дұрыс таптың, жақсы.'],
    },
  },
  {
    id: 'alinur', name: 'Алинұр', grade: 5, profile: 'ДЖТ + География', trait: 'Даталар мен картаны жақсы біледі.', color: '#5ee38f',
    accuracy: { math_literacy: 0.86, history: 0.95 }, think: [5, 10],
    lines: {
      hello: ['Дайынсың ба? Мен даталарды жақсы білемін.'],
      right: ['Бұл есімде, дәл осы жыл.', 'Картаға қарашы, бәрі анық.'],
      wrong: ['Картаны шатастырып алдым-ау.'],
      win: ['Тарихта мені жеңу оңай емес.'],
      lose: ['Мықтысың! Келесі жолы есемді қайтарамын.'],
      studentRight: ['Дұрыс, мен де солай ойладым.'],
    },
  },
  {
    id: 'sholpan', name: 'Шолпан', grade: 5, profile: 'Тіл-әдебиет', trait: 'Шартты бәрінен мұқият оқиды, сұрақтағы қақпанды бірден көреді.', color: '#ff7ac6',
    accuracy: { math_literacy: 0.84, history: 0.9 }, think: [7, 12],
    lines: {
      hello: ['Сәлем. Шартын мұқият оқисың ба? Қақпан көбіне сонда.'],
      right: ['Шартта бәрі жазулы тұр.'],
      wrong: ['Сандармен әлі достаспадым.'],
      win: ['Мұқият оқу жеңіске апарады.'],
      lose: ['Тамаша! Сен шартты менен де жақсы оқыдың.'],
      studentRight: ['Иә, дәл осы сөзге назар аудару керек еді.'],
    },
  },
  {
    id: 'medeya', name: 'Медея', grade: 4, profile: 'ДЖТ + Ағылшын', trait: 'Жылдам, бірақ кейде асығып қателеседі.', color: '#ff8a3d',
    accuracy: { math_literacy: 0.7, history: 0.8 }, think: [3, 6],
    lines: {
      hello: ['Тез бастайық! Мен жылдамдықты жақсы көремін.'],
      right: ['Тез әрі дұрыс!'],
      wrong: ['Ой, асығып кеттім!'],
      win: ['Жылдамдық шешті!'],
      lose: ['Сен жылдам екенсің, мойындаймын.'],
      studentRight: ['Жақсы! Мен одан да тез жауап беруім керек еді.'],
    },
  },
  {
    id: 'meyirim', name: 'Мейірім', grade: 4, profile: 'ДЖТ + Ағылшын', trait: 'Мейірімді, әрқашан қолдау көрсетеді.', color: '#b89cff',
    accuracy: { math_literacy: 0.72, history: 0.8 }, think: [6, 11],
    lines: {
      hello: ['Сәлем! Қатесіз болмайды, бірақ бірге күшейеміз.'],
      right: ['Ура, таптым!'],
      wrong: ['Ештеңе етпейді, келесіде шығады.'],
      win: ['Жақсы ойнадың, ренжіме.'],
      lose: ['Құттықтаймын! Шын жүректен.'],
      studentRight: ['Тамаша жауап!'],
    },
  },
  {
    id: 'aisha', name: 'Айша', grade: 4, profile: 'Геомат', trait: 'Ұқыпты, әуелі сызбасын салып алады.', color: '#ffe14d',
    accuracy: { math_literacy: 0.8, math: 0.76, history: 0.7 }, think: [7, 12],
    lines: {
      hello: ['Алдымен сызып алайық, сосын шешеміз.'],
      right: ['Сызба бәрін көрсетті.'],
      wrong: ['Сызбасыз шештім, сондықтан қателестім.'],
      win: ['Ретімен шешкен ұтады.'],
      lose: ['Жарайсың, өте ұқыпты шештің.'],
      studentRight: ['Дұрыс, сызбада да солай шығады.'],
    },
  },
  {
    id: 'nurai', name: 'Нұрай', grade: 4, profile: 'ДЖТ + География', trait: 'Әр нәрсенің себебін білгісі келеді.', color: '#39e0a0',
    accuracy: { math_literacy: 0.7, history: 0.8 }, think: [6, 11],
    lines: {
      hello: ['Сәлем! Әр сұрақтың «неге»-сі қызық.'],
      right: ['Неге екенін енді түсіндім!'],
      wrong: ['Ал неге дәл солай? Тексеріп көрейін.'],
      win: ['Қызық ойын болды!'],
      lose: ['Сенен үйренетін нәрсе көп екен.'],
      studentRight: ['Қалай таптың? Маған да айтшы.'],
    },
  },
  {
    id: 'aibar', name: 'Айбар', grade: 3, profile: 'Геомат', trait: 'Қабілетті, бірақ жалқау, жиі болжап жауап береді.', color: '#20d4ff',
    accuracy: { math_literacy: 0.55, math: 0.5, history: 0.42 }, think: [9, 16],
    lines: {
      hello: ['Е, жарайды, ойнайық. Бірақ ұзаққа емес.'],
      right: ['Көрдің бе, кейде дөп тиеді!'],
      wrong: ['Шамамен айттым ғой…'],
      win: ['Сәттілік менің жағымда болды.'],
      lose: ['Жарайды, келесіде шын дайындаламын. Мүмкін.'],
      studentRight: ['Ойбай, қалай тез таптың?'],
    },
  },
  {
    id: 'ernaz', name: 'Ерназ', grade: 3, profile: 'Инфомат', trait: 'Әзілқой. Информатикада мықты, тарихта әлсіз.', color: '#7be04a',
    accuracy: { math_literacy: 0.55, math: 0.5, history: 0.35 }, think: [8, 15],
    lines: {
      hello: ['Компьютер болса, бір секундта шығарар еді. Жарайды, өзім.'],
      right: ['Мен де бірдеңе білемін екен!'],
      wrong: ['Бұл сұрақта баг бар сияқты.'],
      win: ['Ерназ жеңді! Тарихқа жазыңдар.'],
      lose: ['Жарайды, сен жеңдің. Бірақ мемдерден мен мықтымын.'],
      studentRight: ['Мықты! Калькулятор сияқтысың.'],
    },
  },
  {
    id: 'agyrke', name: 'Ағырке', grade: 3, profile: 'Химия + Биология', trait: 'Арманшыл, сабақта басқа нәрсе ойлап кетеді.', color: '#ff5c6c',
    accuracy: { math_literacy: 0.48, history: 0.5 }, think: [10, 17],
    lines: {
      hello: ['Сәлем… Мен биология туралы ойлап отыр едім.'],
      right: ['О, дұрыс па? Керемет!'],
      wrong: ['Басқа нәрсе ойлап кеттім.'],
      win: ['Мен жеңдім бе? Шын ба?'],
      lose: ['Жақсы ойнадың! Мен әлі ұйқылымын.'],
      studentRight: ['Сен бүгін тым мықтысың.'],
    },
  },
  {
    id: 'dilyara', name: 'Диляра', grade: 3, profile: 'ДЖТ + Құқық', trait: 'Дауласқанды жақсы көреді, әр жауабын қорғайды.', color: '#f6b73c',
    accuracy: { math_literacy: 0.45, history: 0.58 }, think: [8, 14],
    lines: {
      hello: ['Сәлем! Әр жауабым үшін дауласуға дайынмын.'],
      right: ['Мен айттым ғой!'],
      wrong: ['Бұл әділетсіз сұрақ болды.'],
      win: ['Дау жоқ, мен жеңдім.'],
      lose: ['Жарайды, бұл жолы дауласпаймын. Сен жеңдің.'],
      studentRight: ['Хм, бұған қарсы дәлелім жоқ.'],
    },
  },
];

export const GRADE_LABEL: Record<Classmate['grade'], string> = { 5: 'Үздік', 4: 'Екпінді', 3: 'Үшке оқиды' };

export const classmatesFor = (subject: UntSubjectId) => CLASSMATES.filter(mate => mate.accuracy[subject] !== undefined);

export const pickLine = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];
