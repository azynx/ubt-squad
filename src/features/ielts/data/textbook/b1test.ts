// Final B1 check («законченный B1»): new items across the whole book; pass mark 80 %.
import { ch, gap, ord } from '../build';
import type { TextbookLevel } from './types';

const W = (ru: string, kk: string) => [ru, kk] as const;

export const B1_FINAL_TEST: NonNullable<TextbookLevel['finalTest']> = {
  passPct: 80,
  items: [
    { unit: 'b1-1', exercise: ch(W('Выбери форму', 'Түрін таңда'), ["I've been waiting", "I'm waiting", 'I wait'], 0, W('Длится до сих пор + for → Present Perfect Continuous.', 'Әлі жалғасып жатыр + for → Present Perfect Continuous.'), '___ for the bus for forty minutes!') },
    { unit: 'b1-1', exercise: ch(W('Результат или процесс?', 'Нәтиже ме, процесс пе?'), ["I've written", "I've been writing"], 0, W('Количество (два эссе) → Present Perfect.', 'Сан (екі эссе) → Present Perfect.'), '___ two essays today.') },
    { unit: 'b1-2', exercise: gap(W('Past Perfect', 'Past Perfect'), 'When I got to the station, the train ___ (already / leave).', ['had already left', "'d already left"], W('Раньше моего прихода → had already left.', 'Мен келгенге дейін → had already left.')) },
    { unit: 'b1-3', exercise: ch(W('Выбери время', 'Шақты таңда'), ['was snowing', 'snowed', 'had snowed'], 0, W('Фон в момент события → Past Continuous.', 'Оқиға сәтіндегі фон → Past Continuous.'), 'It ___ heavily when our plane landed.') },
    { unit: 'b1-4', exercise: ch(W('Выбери форму', 'Түрін таңда'), ['to drive', 'driving', 'drive'], 1, W('Be used to + -ing.', 'Be used to + -ing.'), "She isn't used to ___ on the left.") },
    { unit: 'b1-4', exercise: ch(W('Где можно would?', 'Қай жерде would болады?'), ['We would go fishing every summer.', 'We would live in Taraz.'], 0, W('Would — повторяющиеся действия, не состояния.', 'Would — қайталанатын әрекет, күй емес.')) },
    { unit: 'b1-5', exercise: gap(W('Second Conditional', 'Second Conditional'), 'If I ___ (be) you, I would talk to the teacher.', ['were', 'was'], W('If I were you — совет.', 'If I were you — кеңес.')) },
    { unit: 'b1-5', exercise: ch(W('Выбери вторую часть', 'Екінші бөлігін таңда'), ['I would learn Japanese', 'I will learn Japanese', 'I learned Japanese'], 0, W('If + Past Simple → would + глагол.', 'If + Past Simple → would + етістік.'), 'If I had more free time, ___.') },
    { unit: 'b1-6', exercise: ch(W('Third Conditional', 'Third Conditional'), ['would have caught', 'would catch', 'will catch'], 0, W('If + had V3 → would have + V3.', 'If + had V3 → would have + V3.'), 'If we had left earlier, we ___ the bus.') },
    { unit: 'b1-6', exercise: ch(W('Сожаление о прошлом', 'Өткенге өкініш'), ['I wish I had studied harder.', 'I wish I studied harder last year.'], 0, W('О прошлом → wish + had V3.', 'Өткен туралы → wish + had V3.')) },
    { unit: 'b1-7', exercise: gap(W('Пассив (Past)', 'Ырықсыз (Past)'), 'This bridge ___ (build) in 1975.', ['was built'], W('Was + V3: build → built.', 'Was + V3: build → built.')) },
    { unit: 'b1-7', exercise: ch(W('Выбери форму', 'Түрін таңда'), ['is made', 'makes', 'is making'], 0, W('Пассив Present: is + V3.', 'Ырықсыз Present: is + V3.'), 'Paper ___ from wood.') },
    { unit: 'b1-8', exercise: ch(W('Future passive', 'Future passive'), ['will be announced', 'will announce', 'is announcing'], 0, W('Результаты объявят → will be + V3.', 'Нәтижелер жарияланады → will be + V3.'), 'The results ___ next Friday.') },
    { unit: 'b1-8', exercise: ch(W('Кто стриг волосы?', 'Шашты кім қиды?'), ['I cut my hair myself.', 'A hairdresser cut it.'], 1, W('Have something done — сделал кто-то другой.', 'Have something done — басқа біреу жасады.'), 'I had my hair cut yesterday.') },
    { unit: 'b1-9', exercise: gap(W('Косвенная речь', 'Төлеу сөз'), '"I can\'t come." → She said that she ___ come.', ["couldn't", 'could not'], W("Can't → couldn't.", "Can't → couldn't.")) },
    { unit: 'b1-9', exercise: ch(W('Say или tell?', 'Say әлде tell?'), ['said', 'told'], 0, W('Без человека → said.', 'Адамсыз → said.'), 'He ___ that he was tired.') },
    { unit: 'b1-10', exercise: ch(W('Косвенный вопрос', 'Жанама сұрақ'), ['He asked me where I was going.', 'He asked me where was I going.'], 0, W('Прямой порядок слов.', 'Тура сөз тәртібі.')) },
    { unit: 'b1-10', exercise: ch(W('Перескажи просьбу', 'Өтінішті жеткіз'), ['She asked me to close the window.', 'She asked me close the window.', 'She said me to close the window.'], 0, W('Ask + sb + to + глагол.', 'Ask + sb + to + етістік.')) },
    { unit: 'b1-11', exercise: ch(W('Вероятность', 'Ықтималдық'), ['must', "can't", 'might'], 1, W('Почти уверен, что нет → can\'t.', 'Жоқ деп сенімдімін → can\'t.'), "He ___ be at home — I've just seen him at the gym.") },
    { unit: 'b1-11', exercise: gap(W('Вывод о прошлом', 'Өткен туралы қорытынды'), 'The ground is wet. It must ___ rained last night.', ['have'], W('Must + have + V3.', 'Must + have + V3.')) },
    { unit: 'b1-12', exercise: ch(W('Критика', 'Сын'), ['You should have told me.', 'You should told me.', 'You must told me.'], 0, W('Should have + V3.', 'Should have + V3.')) },
    { unit: 'b1-12', exercise: ch(W('Обязанность в прошлом', 'Өткендегі міндет'), ['had to', 'must', 'should'], 0, W('Пришлось → had to.', 'Тура келді → had to.'), 'The lift was broken, so we ___ use the stairs.') },
    { unit: 'b1-13', exercise: ch(W('Остановился, чтобы', '… үшін тоқтады'), ['to buy', 'buying'], 0, W('Stop + to = остановиться ради цели.', 'Stop + to = мақсат үшін тоқтау.'), 'On the way home, I stopped ___ some bread.') },
    { unit: 'b1-13', exercise: ch(W('Помнить прошлое', 'Өткенді есте сақтау'), ['meeting', 'to meet'], 0, W('Remember + -ing = помнить, что было.', 'Remember + -ing = болғанды есте сақтау.'), 'I remember ___ her at a summer camp years ago.') },
    { unit: 'b1-14', exercise: ch(W('Выбери слово', 'Сөзді таңда'), ['who', 'whose', 'which'], 1, W('Чей → whose.', 'Кімнің → whose.'), "That's the girl ___ brother won the olympiad.") },
    { unit: 'b1-14', exercise: ch(W('Где ошибка?', 'Қате қайда?'), ['Astana, which is the capital, is very modern.', 'Astana, that is the capital, is very modern.'], 1, W('После запятой that нельзя.', 'Үтірден кейін that болмайды.')) },
    { unit: 'b1-15', exercise: ch(W('Выбери связку', 'Байланыстырғышты таңда'), ['Despite', 'Although'], 1, W('Дальше предложение → although.', 'Әрі қарай сөйлем → although.'), '___ the film was long, nobody left the cinema.') },
    { unit: 'b1-15', exercise: ch(W('Выбери связку', 'Байланыстырғышты таңда'), ['In spite of', 'Although'], 0, W('Дальше существительное → in spite of.', 'Әрі қарай зат есім → in spite of.'), '___ the bad weather, the festival was a success.') },
    { unit: 'b1-16', exercise: ch(W('Выбери связку', 'Байланыстырғышты таңда'), ['Moreover', 'However', 'Therefore'], 0, W('Добавить аргумент → Moreover.', 'Дәлел қосу → Moreover.'), 'Online learning is cheap. ___, you can study at any time.') },
    { unit: 'b1-17', exercise: ch(W('Выбери слово', 'Сөзді таңда'), ['Neither', 'Either', 'Both'], 2, W('Оба → both … and.', 'Екеуі де → both … and.'), '___ Dana and Arman passed the exam.') },
    { unit: 'b1-17', exercise: ch(W('Few или little?', 'Few әлде little?'), ['few', 'little'], 0, W('People — исчисляемое → few.', 'People — саналатын → few.'), 'Very ___ people came to the meeting, so it was cancelled.') },
    { unit: 'b1-18', exercise: ch(W('Порядок слов', 'Сөз тәртібі'), ["Don't put it off.", "Don't put off it."], 0, W('Местоимение посередине.', 'Есімдік ортада.')) },
    { unit: 'b1-18', exercise: ch(W('Что значит «come up with»?', '«Come up with» нені білдіреді?'), ['Придумать', 'Подняться', 'Догнать'], 0, W('Come up with an idea = придумать идею.', 'Come up with an idea = идея ойлап табу.')) },
    { unit: 'b1-19', exercise: gap(W('Question tag', 'Question tag'), "It's a beautiful day, ___ it?", ["isn't"], W('Утверждение → отрицательный хвост.', 'Болымды → болымсыз «құйрық».')) },
    { unit: 'b1-19', exercise: ch(W('Вежливый вопрос', 'Сыпайы сұрақ'), ['Could you tell me when the museum opens?', 'Could you tell me when does the museum open?'], 0, W('Прямой порядок после вступления.', 'Кіріспеден кейін тура тәртіп.')) },
    { unit: 'b1-20', exercise: ord(W('Составь этап процесса', 'Процесс кезеңін құрастыр'), ['Next,', 'the', 'bottles', 'are', 'washed', 'and', 'dried.'], W('Связка + пассив.', 'Байланыстырғыш + ырықсыз.')) },
    { unit: 'b1-21', exercise: ch(W('Официальное окончание', 'Ресми аяқталу'), ['I look forward to hearing from you.', 'Write back soon!'], 0, W('Официальное письмо → I look forward to hearing from you.', 'Ресми хат → I look forward to hearing from you.')) },
  ],
};
