import React, { useState } from 'react';
import { ArrowRight, Check, RotateCcw, ScanText } from 'lucide-react';
import './examPreview.css';

import type { Exam } from './examRoutes';
type Locale = 'ru' | 'kk' | 'en';

export function ExamPreview({ locale, onContinue, readingOnly = false }: {
  locale: Locale;
  onContinue: (exam: Exam) => void;
  readingOnly?: boolean;
}) {
  const [exam, select] = useState<Exam>('IELTS');
  const [answers, setAnswers] = useState<Record<Exam, number[]>>({ IELTS: [], SAT: [], UNT: [] });
  const t = (ru: string, kk: string, en: string) => ({ru, kk, en})[locale];
  const labels = { IELTS: 'IELTS', SAT: 'SAT', UNT: t('ЕНТ', 'ҰБТ', 'UNT') };
  const reading = exam === 'IELTS';
  const sat = exam === 'SAT';
  const prompts = readingOnly ? [
    'Visitors must pay to enter the exhibition.',
    'Visitors need to book a workshop place in advance.',
    'Most workshop participants are students.',
  ] : reading ? [
    'Students can visit on Sundays in May.',
    'The library hired more staff for the trial.',
    'The extended hours apply every day.',
  ] : sat ? [
    'A bike rental costs $6 plus $4 per hour. Which equation gives the total cost C for h hours?',
    'A rider paid $26. How many hours did they rent the bike for?',
    'The hourly rate doubles. How much does a 3-hour rental cost now?',
  ] : [
    t('Рюкзак стоит 10 000 ₸. Сколько сэкономишь со скидкой 20%?', 'Сөмке 10 000 ₸ тұрады. 20% жеңілдікпен қанша үнемдейсің?', 'A bag costs 10,000 ₸. How much do you save with 20% off?'),
    t('Сколько заплатишь после скидки?', 'Жеңілдіктен кейін қанша төлейсің?', 'How much do you pay after the discount?'),
    t('Новую цену подняли на 20%. Сколько теперь стоит рюкзак?', 'Жаңа баға 20%-ға өсті. Сөмке енді қанша тұрады?', 'The discounted price rises by 20%. What is the new price?'),
  ];
  const attempts = answers[exam];
  const [steps, setSteps] = useState({ IELTS: 0, SAT: 0, UNT: 0 });
  const step = steps[exam];
  const go = (value: number) => setSteps({...steps, [exam]: value});
  const checked = attempts.length > step;
  const key = readingOnly ? [1, 0, 2] : reading ? [0, 2, 1] : sat ? [1, 0, 2] : [2, 1, 0];
  const choices = reading ? ['True', 'False', 'Not Given'] : sat ? [
    ['C = 6h + 4', 'C = 4h + 6', 'C = 10h'], ['5', '6.5', '8'], ['$24', '$36', '$30'],
  ][step] : [['800 ₸', '8 000 ₸', '2 000 ₸'], ['2 000 ₸', '8 000 ₸', '9 800 ₸'], ['9 600 ₸', '10 000 ₸', '8 400 ₸']][step];
  const why = readingOnly ? [
    t('Free of charge означает «бесплатно». Это прямо противоречит must pay.', 'Free of charge «тегін» дегенді білдіреді. Бұл must pay сөзіне қайшы.', 'Free of charge directly contradicts must pay.'),
    t('Reserve a place before arrival означает то же, что и book in advance.', 'Reserve a place before arrival және book in advance екеуі де алдын ала жазылуды білдіреді.', 'Reserve a place before arrival is a paraphrase of book in advance.'),
    t('Текст сообщает число мест, но ничего не говорит о студентах.', 'Мәтінде орын саны көрсетілген, ал студенттер туралы ақпарат жоқ.', 'The text gives the number of places, but says nothing about students.'),
  ] : reading ? [
    t('Май входит в период с апреля по июнь. По воскресеньям библиотека открыта.', 'Мамыр сәуір мен маусым аралығына кіреді. Жексенбіде кітапхана ашық.', 'May falls within April–June. The library is open on Sundays.'),
    t('О сотрудниках ничего не сказано. Для False нужно прямое противоречие.', 'Қызметкерлер туралы мәлімет жоқ. False үшін мәтін тұжырымға қайшы болуы керек.', 'Staffing is never mentioned. False requires a contradiction.'),
    t('Only on Sundays исключает остальные дни. Это противоречит every day.', 'Only on Sundays тек жексенбіні білдіреді. Бұл every day дегенге қайшы.', 'Only on Sundays rules out all other days. That contradicts every day.'),
  ] : sat ? [
    t('6 $ платишь один раз, а 4 $ за каждый час.', '6 $ бір рет, ал 4 $ әр сағат үшін төленеді.', 'The $6 fee is fixed. Only $4 is multiplied by the hours.'),
    '(26 − 6) ÷ 4 = 5',
    '6 + (4 × 2) × 3 = 30',
  ] : ['10 000 × 0,20 = 2 000 ₸', '10 000 − 2 000 = 8 000 ₸', t('Теперь 20% считаем от 8 000', 'Енді 20%-ды 8 000-нан есептейміз', 'Use 8,000 as the new base') + ' → 8 000 × 1.2 = 9 600 ₸'];
  const score = attempts.filter((a, j) => a === key[j]).length;
  const firstMiss = attempts.findIndex((answer,i) => answer !== key[i]);
  const tip = readingOnly && [
    t('Ищи противоположный смысл. Free of charge исключает must pay.', 'Қарама-қарсы мағынаны ізде. Free of charge және must pay бір-біріне қайшы.', 'Free of charge contradicts must pay.'),
    t('Ищи перефразирование. Book in advance означает reserve before arrival.', 'Мағынасы бірдей тіркестерді тап. Book in advance және reserve before arrival мағыналас.', 'Book in advance means reserve before arrival.'),
    t('Отличай отсутствие информации от отрицания. Число мест ничего не говорит о возрасте или статусе гостей.', 'Ақпараттың жоқтығы тұжырымды жоққа шығармайды. Орын саны келушілердің кім екенін көрсетпейді.', 'The number of places tells us nothing about who attends.')
  ][firstMiss];
  const last = checked && step === 2;
  const evidence = readingOnly ? [
    'Entry to the exhibition is free of charge', '. For workshops, visitors ',
    'must reserve a place before arrival', '. Each workshop has 12 places.',
  ] : ['From April to June', ', the city library will stay open until 9 pm ', 'only on Sundays', '. The trial will end on 30 June.'];
  const highlights = readingOnly ? [[0], [2], []] : [[0, 2], [], [2]];
  return <div className="exam-preview">
    {!readingOnly && <div className="ep-switch">
      {(Object.keys(labels) as Exam[]).map(id => <button type="button" key={id} aria-pressed={id === exam}
        onClick={() => select(id)}>{labels[id]}</button>)}
    </div>}
    <div className="ep-head"><ScanText size={19}/> {reading ? 'IELTS · Reading' : sat ? 'SAT · Math' : t('ЕНТ · Матграмотность', 'ҰБТ · Мат. сауаттылық', 'UNT · Math')} <span>0{step+1} / 03</span></div>
    {reading && <p className="ep-source" lang="en">{evidence.map((part,j) => checked && highlights[step].includes(j)
      ? <mark key={j}>{part}</mark> : part)}</p>}
    <p className="ep-question" lang={reading || sat ? 'en' : locale}>{prompts[step]}</p>
    <div className="ep-answers">{choices.map((choice,j) => <button type="button" key={j} disabled={checked}
      data-result={checked ? j === key[step] ? 'right' : attempts[step] === j ? 'miss' : undefined : undefined}
      onClick={() => setAnswers({...answers, [exam]: [...attempts, j]})}>
      <span>{'ABC'[j]}</span>{choice}{checked && j === key[step] && <Check size={18}/>}
    </button>)}</div>
    <div aria-live="polite">
      {checked && <p className="ep-why"><b>{attempts[step] === key[step] ? t('Верно.', 'Дұрыс.', 'Correct.') : t('Ответ', 'Жауап', 'Answer') + ' — ' + choices[key[step]] + '.'}</b> {why[step]}</p>}
    </div>
    {last && readingOnly && <p role="status" className="ep-why">
      <b>{t('Твой следующий шаг', 'Келесі қадамың', 'Next step')} · </b>
      {tip || t('Все три верно. Проверь другие навыки в диагностике.', 'Үшеуі де дұрыс. Диагностикада басқа дағдыларды тексер.', 'All correct. Check your other skills next.')}
    </p>}
    {last && <div className="ep-head">{t('Результат', 'Нәтиже', 'Result')} · {score}/3
      <button type="button" onClick={() => {setAnswers({...answers, [exam]: []}); go(0);}}><RotateCcw size={15}/>{t('Ещё раз', 'Қайталау', 'Retry')}</button></div>}
    {checked && <button type="button" className="ep-next" onClick={() => last ? onContinue(exam) : go(step+1)}>
      {last ? (readingOnly ? t('К диагностике', 'Диагностикаға өту', 'Start diagnostic') : t('Продолжить', 'Жалғастыру', 'Continue') + ' · ' + labels[exam]) : t('Дальше', 'Келесі', 'Next')} <ArrowRight size={18}/>
    </button>}
  </div>;
}
