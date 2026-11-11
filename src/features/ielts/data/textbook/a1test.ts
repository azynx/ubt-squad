// Final A1 check: 31 new items (not repeated from the units) covering grammar, words,
// numbers, reading of signs and messages, and everyday situations. Pass mark 80 %.
import { ch, gap, ord } from '../build';
import type { TextbookLevel } from './types';

const W = (ru: string, kk: string) => [ru, kk] as const;

export const A1_FINAL_TEST: NonNullable<TextbookLevel['finalTest']> = {
  passPct: 80,
  items: [
    // grammar
    { unit: 'a1-1', exercise: ch(W('Выбери форму', 'Түрін таңда'), ['am', 'is', 'are'], 2, W('My parents = they → are.', 'My parents = they → are.'), 'My parents ___ doctors.') },
    { unit: 'a1-8', exercise: ch(W('Выбери форму', 'Түрін таңда'), ['was', 'were'], 1, W('We → were.', 'We → were.'), 'We ___ at the cinema yesterday.') },
    { unit: 'a1-3', exercise: ch(W('Выбери верное', 'Дұрысын таңда'), ['I have breakfast at seven every day.', 'I am have breakfast at seven every day.', 'I having breakfast at seven every day.'], 0, W('Привычка → Present Simple без am.', 'Әдет → am-сыз Present Simple.')) },
    { unit: 'a1-2', exercise: ch(W('Have или has?', 'Have әлде has?'), ['have', 'has'], 1, W('My uncle = he → has.', 'My uncle = he → has.'), 'My uncle ___ three horses.') },
    { unit: 'a1-4', exercise: gap(W('Поставь глагол в форму', 'Етістікті дұрыс түрге қой'), 'She ___ (go) to the gym every Monday.', ['goes'], W('She → goes (-es после -o).', 'She → goes (-o-дан кейін -es).')) },
    { unit: 'a1-4', exercise: ch(W('Выбери вопрос', 'Сұрақты таңда'), ['Does he speak English?', 'Do he speak English?', 'Does he speaks English?'], 0, W('Does + he + глагол без -s.', 'Does + he + -s-сіз етістік.')) },
    { unit: 'a1-7', exercise: ch(W('Simple или Continuous?', 'Simple әлде Continuous?'), ['rains', 'is raining'], 1, W('Look! → сейчас → Continuous.', 'Look! → қазір → Continuous.'), 'Look! It ___ .') },
    { unit: 'a1-8', exercise: gap(W('Past Simple', 'Past Simple'), 'Yesterday I ___ (buy) a new bag.', ['bought'], W('Buy → bought.', 'Buy → bought.')) },
    { unit: 'a1-8', exercise: ch(W('Выбери отрицание', 'Болымсызды таңда'), ["I didn't saw him.", "I didn't see him.", "I not saw him."], 1, W('Didn\'t + глагол в начальной форме.', 'Didn\'t + бастапқы түрдегі етістік.')) },
    { unit: 'a1-19', exercise: gap(W('Вставь слово', 'Сөзді қой'), 'Tomorrow I am going ___ visit my grandmother.', ['to'], W('Be going to + глагол.', 'Be going to + етістік.')) },
    { unit: 'a1-9', exercise: ch(W('Выбери верное', 'Дұрысын таңда'), ['She can speaks Chinese.', 'She can speak Chinese.', 'She cans speak Chinese.'], 1, W('Can + глагол без -s.', 'Can + -s-сіз етістік.')) },
    { unit: 'a1-5', exercise: ch(W('There is или there are?', 'There is әлде there are?'), ['There is', 'There are'], 1, W('Chairs — множественное.', 'Chairs — көпше.'), '___ four chairs in the kitchen.') },
    { unit: 'a1-11', exercise: ch(W('Выбери местоимение', 'Есімдікті таңда'), ['she', 'her', 'hers'], 1, W('После глагола — объект: her.', 'Етістіктен кейін — объект: her.'), 'I see my sister every day. I love ___ .') },
    { unit: 'a1-10', exercise: gap(W('Множественное число', 'Көпше түр'), 'one woman → two ___', ['women'], W('Woman → women.', 'Woman → women.')) },
    { unit: 'a1-18', exercise: ch(W('Выбери артикль', 'Артикльді таңда'), ['a', 'an', 'the'], 0, W('Профессия + согласный звук → a.', 'Мамандық + дауыссыз дыбыс → a.'), 'My brother is ___ police officer.') },
    { unit: 'a1-13', exercise: ch(W('Выбери предлог', 'Демеулікті таңда'), ['in', 'on', 'at'], 1, W('День недели → on.', 'Апта күні → on.'), 'I have English ___ Friday.') },
    { unit: 'a1-11', exercise: ch(W('Выбери вопросительное слово', 'Сұрау сөзін таңда'), ['How many', 'How much', 'How old'], 1, W('Деньги/цена → how much.', 'Ақша/баға → how much.'), '___ is this jacket? — 15,000 tenge.') },
    { unit: 'a1-14', exercise: gap(W('Поставь глагол', 'Етістікті қой'), 'I hate ___ (get) up early.', ['getting'], W('Hate + -ing; t удваивается.', 'Hate + -ing; t екі еселенеді.')) },
    { unit: 'a1-13', exercise: ord(W('Поставь never на место', 'Never-ді орнына қой'), ['He', 'is', 'never', 'late.'], W('С be — после него.', 'Be-мен — одан кейін.')) },
    // words and numbers
    { unit: 'a1-16', exercise: ch(W('Как сказать 7:30?', '7:30 қалай айтылады?'), ['half past seven', 'half to seven', 'seven half'], 0, W('Половина после семи.', 'Жетіден жарты өткенде.')) },
    { unit: 'a1-16', exercise: ch(W('Как прочитать 350?', '350 қалай оқылады?'), ['three hundred fifty', 'three hundred and fifty', 'thirty-five hundred'], 1, W('В британском варианте — and.', 'Британ нұсқасында — and.')) },
    { unit: 'a1-13', exercise: ch(W('Какой месяц идёт после июля?', 'Шілдеден кейін қай ай?'), ['June', 'August', 'April'], 1, W('July → August.', 'July → August.')) },
    { unit: 'a1-6', exercise: ch(W('Лишнее слово', 'Артық сөз'), ['apple', 'banana', 'chair', 'potato'], 2, W('Chair — мебель, остальное — еда.', 'Chair — жиһаз, қалғаны — тамақ.')) },
    { unit: 'a1-19', exercise: ch(W('Какая погода? «Take an umbrella!»', 'Ауа райы қандай? «Take an umbrella!»'), ['It\'s sunny.', 'It\'s raining.', 'It\'s hot.'], 1, W('Зонт → дождь.', 'Қолшатыр → жаңбыр.')) },
    { unit: 'a1-18', exercise: ch(W('Кто работает в больнице и лечит людей?', 'Ауруханада жұмыс істеп, емдейтін кім?'), ['a driver', 'a doctor', 'a farmer'], 1, W('Doctor — врач.', 'Doctor — дәрігер.')) },
    // reading and situations
    { unit: 'a1-20', exercise: ch(W('Вывеска «Open Mon–Fri 10:00–19:00». Можно прийти в субботу?', '«Open Mon–Fri 10:00–19:00» белгісі. Сенбіде баруға бола ма?'), ['Yes', 'No'], 1, W('Mon–Fri — только будни.', 'Mon–Fri — тек жұмыс күндері.')) },
    { unit: 'a1-20', exercise: ch(W('Сообщение: «Running late, sorry! Be there in 10 min.» Что случилось?', 'Хабарлама: «Running late, sorry! Be there in 10 min.» Не болды?'), ['The friend is ill', 'The friend is late', 'The meeting is cancelled'], 1, W('Running late = опаздываю.', 'Running late = кешігіп жатырмын.')) },
    { unit: 'a1-17', exercise: ch(W('Ты в кафе. Как заказать?', 'Кафедесің. Қалай тапсырыс бересің?'), ['I want tea!', "I'd like a cup of tea, please.", 'Give me tea.'], 1, W('Вежливый заказ.', 'Сыпайы тапсырыс.')) },
    { unit: 'a1-12', exercise: ch(W('Как спросить дорогу?', 'Жолды қалай сұрау керек?'), ['Where is the nearest bank?', 'Where the bank is?', 'Bank where?'], 0, W('Where is + место?', 'Where is + орын?')) },
    { unit: 'a1-21', exercise: ch(W('Анкета: «Nationality»', 'Сауалнама: «Nationality»'), ['Kazakhstan', 'Kazakh', 'Astana'], 1, W('Национальность — Kazakh.', 'Ұлты — Kazakh.')) },
    { unit: 'a1-1', exercise: ord(W('Собери вопрос знакомства', 'Танысу сұрағын құрастыр'), ['Where', 'are', 'you', 'from?'], W('Where are you from? — откуда ты?', 'Where are you from? — қайдансың?')) },
  ],
};
