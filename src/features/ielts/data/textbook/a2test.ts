// Final A2 check: new items across the whole book; pass mark 80 %.
import { ch, gap, ord } from '../build';
import type { TextbookLevel } from './types';

const W = (ru: string, kk: string) => [ru, kk] as const;

export const A2_FINAL_TEST: NonNullable<TextbookLevel['finalTest']> = {
  passPct: 80,
  items: [
    { unit: 'a2-1', exercise: ch(W('Выбери вопрос', 'Сұрақты таңда'), ['What did you buy?', 'What you bought?', 'What did you bought?'], 0, W('Did + глагол без -ed.', 'Did + -ed-сіз етістік.')) },
    { unit: 'a2-2', exercise: ch(W('Выбери времена', 'Шақтарды таңда'), ['I was reading when he called.', 'I read when he was calling.'], 0, W('Процесс — Continuous, событие — Simple.', 'Процесс — Continuous, оқиға — Simple.')) },
    { unit: 'a2-2', exercise: gap(W('Was или were?', 'Was әлде were?'), 'What ___ you doing at 9 last night?', ['were'], W('You → were.', 'You → were.')) },
    { unit: 'a2-3', exercise: ch(W('Опыт без времени', 'Уақытсыз тәжірибе'), ['I have seen this film.', 'I saw this film. (no time)', 'I have saw this film.'], 0, W('Опыт → Present Perfect + V3.', 'Тәжірибе → Present Perfect + V3.')) },
    { unit: 'a2-3', exercise: ch(W('Present Perfect или Past Simple?', 'Present Perfect әлде Past Simple?'), ['have visited', 'visited'], 1, W('In 2023 — точное время → Past Simple.', 'In 2023 — нақты уақыт → Past Simple.'), 'We ___ London in 2023.') },
    { unit: 'a2-4', exercise: ch(W('Выбери слово', 'Сөзді таңда'), ['already', 'yet', 'just'], 1, W('Отрицание в конце → yet.', 'Соңындағы болымсыз → yet.'), "I haven't finished my essay ___.") },
    { unit: 'a2-5', exercise: ch(W('For или since?', 'For әлде since?'), ['for', 'since'], 1, W('Monday — момент → since.', 'Monday — сәт → since.'), "I've been ill ___ Monday.") },
    { unit: 'a2-6', exercise: gap(W('Сравнительная степень', 'Салыстырмалы шырай'), 'My new phone is ___ (good) than my old one.', ['better'], W('Good → better.', 'Good → better.')) },
    { unit: 'a2-6', exercise: ch(W('Превосходная степень', 'Күшейтпелі шырай'), ['the most expensive', 'the expensivest', 'the more expensive'], 0, W('Длинное → the most.', 'Ұзын → the most.'), 'This is ___ hotel in the city.') },
    { unit: 'a2-7', exercise: ch(W('Наречие', 'Үстеу'), ['quick', 'quickly'], 1, W('Действие → наречие.', 'Әрекет → үстеу.'), 'Please speak ___, we are late.') },
    { unit: 'a2-7', exercise: ch(W('Порядок слов', 'Сөз тәртібі'), ["She isn't old enough to drive.", "She isn't enough old to drive."], 0, W('Прилагательное + enough.', 'Сын есім + enough.')) },
    { unit: 'a2-8', exercise: ch(W('Решение сейчас', 'Қазіргі шешім'), ["I'll answer it!", "I'm answering it tomorrow."], 0, W('Телефон звонит → I\'ll.', 'Телефон шылдырлап тұр → I\'ll.'), 'The phone is ringing. — ___') },
    { unit: 'a2-8', exercise: ch(W('Вероятность', 'Ықтималдық'), ['It might rain later.', 'It might rains later.', 'It might to rain later.'], 0, W('Might + глагол.', 'Might + етістік.')) },
    { unit: 'a2-9', exercise: ch(W('Договорённость с врачом', 'Дәрігермен келісім'), ['I will see the dentist at 3 tomorrow.', "I'm seeing the dentist at 3 tomorrow."], 1, W('Время назначено → Present Continuous.', 'Уақыт белгіленген → Present Continuous.')) },
    { unit: 'a2-10', exercise: ch(W('Запрет или «не обязательно»?', 'Тыйым ба, «міндетті емес» пе?'), ["mustn't", "don't have to"], 1, W('Завтра выходной — можно не вставать рано.', 'Ертең демалыс — ерте тұрмауға болады.'), "Tomorrow is Sunday, so I ___ get up early.") },
    { unit: 'a2-10', exercise: gap(W('Have to для he', 'He үшін have to'), 'My brother ___ to work on Saturdays.', ['has'], W('He → has to.', 'He → has to.')) },
    { unit: 'a2-11', exercise: ch(W('Совет', 'Кеңес'), ['You should see a doctor.', 'You should to see a doctor.'], 0, W('Should + глагол без to.', 'Should + to-сыз етістік.')) },
    { unit: 'a2-11', exercise: ch(W('Как сказать «у меня болит горло»?', '«Тамағым ауырады» қалай айтылады?'), ["I've got a sore throat.", 'My throat is pain.', 'I have throat sore.'], 0, W('Sore throat.', 'Sore throat.')) },
    { unit: 'a2-12', exercise: ch(W('Much или many?', 'Much әлде many?'), ['much', 'many'], 1, W('Apples — исчисляемые.', 'Apples — саналатын.'), 'How ___ apples do you need?') },
    { unit: 'a2-12', exercise: ch(W('A few или a little?', 'A few әлде a little?'), ['a few', 'a little'], 1, W('Time — неисчисляемое.', 'Time — саналмайтын.'), 'I have ___ time before the lesson.') },
    { unit: 'a2-13', exercise: ch(W('Выбери слово', 'Сөзді таңда'), ['nothing', 'anything'], 1, W('Don\'t + any-.', 'Don\'t + any-.'), "I don't know ___ about it.") },
    { unit: 'a2-14', exercise: ch(W('-ing или to?', '-ing әлде to?'), ['reading', 'to read'], 0, W('Enjoy + -ing.', 'Enjoy + -ing.'), 'I enjoy ___ detective stories.') },
    { unit: 'a2-14', exercise: ch(W('-ing или to?', '-ing әлде to?'), ['going', 'to go'], 1, W('Decide + to.', 'Decide + to.'), 'We decided ___ to the mountains.') },
    { unit: 'a2-15', exercise: ch(W('Выбери форму после if', 'If-тен кейінгі түрді таңда'), ['will rain', 'rains'], 1, W('После if — Present Simple.', 'If-тен кейін — Present Simple.'), "If it ___ tomorrow, we'll stay at home.") },
    { unit: 'a2-16', exercise: ch(W('Порядок слов', 'Сөз тәртібі'), ['Please turn it off.', 'Please turn off it.'], 0, W('Местоимение в середине.', 'Есімдік ортада.')) },
    { unit: 'a2-16', exercise: ch(W('Что значит «give up»?', '«Give up» нені білдіреді?'), ['Сдаться, бросить', 'Подняться', 'Отдать'], 0, W('Give up = бросить попытки.', 'Give up = бас тарту.')) },
    { unit: 'a2-17', exercise: ch(W('Попроси примерить', 'Киіп көруді сұра'), ['Can I try it on?', 'Can I try on it?'], 0, W('Try it on.', 'Try it on.')) },
    { unit: 'a2-18', exercise: ch(W('Who или which?', 'Who әлде which?'), ['who', 'which'], 1, W('Книга — вещь → which.', 'Кітап — зат → which.'), "It's a book ___ changed my life.") },
    { unit: 'a2-18', exercise: ch(W('-ed или -ing?', '-ed әлде -ing?'), ['bored', 'boring'], 0, W('Моё чувство → bored.', 'Менің сезімім → bored.'), 'The lesson was long and I felt ___.') },
    { unit: 'a2-19', exercise: ch(W('Привычка в прошлом', 'Өткендегі әдет'), ['I used to play chess, but now I don\'t.', 'I use to play chess, but now I don\'t.'], 0, W('Used to — прошлое.', 'Used to — өткен шақ.')) },
    { unit: 'a2-20', exercise: ch(W('Вежливый косвенный вопрос', 'Сыпайы жанама сұрақ'), ['Could you tell me where the gate is?', 'Could you tell me where is the gate?'], 0, W('Прямой порядок после where.', 'Where-ден кейін тура тәртіп.')) },
    { unit: 'a2-21', exercise: ch(W('Связка', 'Байланыстырғыш'), ['although', 'because of'], 0, W('Контраст → although.', 'Қарсылық → although.'), 'I was nervous ___ everyone was kind.') },
    { unit: 'a2-21', exercise: ord(W('Собери приглашение', 'Шақыруды құрастыр'), ['Are', 'you', 'free', 'next', 'Saturday?'], W('Вопрос о свободном времени.', 'Бос уақыт туралы сұрақ.')) },
  ],
};
