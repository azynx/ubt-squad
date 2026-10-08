/** Presentation translation of exact engine reasons; never recomputes state. */
const reasons:Record<string,[string,string]>={
  'Unsupported topic: fewer than five distinct published question texts with canonical subject, topic and difficulty metadata.':[
    'Тақырыпқа метадерек жеткіліксіз: пәні, тақырыбы мен күрделілігі белгілі кемінде бес түрлі жарияланған сұрақ қажет.',
    'Недостаточно метаданных темы: нужны минимум пять разных опубликованных вопросов с известными предметом, темой и сложностью.'],
  'No valid answer evidence for this topic at the evaluation time.':[
    'Бұл тақырып бойынша расталған жауап дәлелдері әлі жоқ.', 'На момент оценки по этой теме ещё нет допустимых свидетельств ответов.'],
  'The latest five answers span at least three questions and contain multiple errors or recurring mistakes.':[
    'Соңғы бес жауап кемінде үш түрлі сұрақты қамтиды; бірнеше немесе қайталанған қате бар.',
    'Последние пять ответов охватывают минимум три разных вопроса и содержат несколько или повторные ошибки.'],
  'All four proofs exist, but required supporting evidence is at least 7 days old; a fresh easy repeat alone cannot renew it.':[
    'Төрт дәлел бар, бірақ қажетті жауаптардың кейбірі кемінде 7 күн бұрын берілген. Бір жеңіл сұрақты қайта шешу барлық дәлелді жаңартпайды.',
    'Все четыре доказательства есть, но части необходимых ответов уже минимум 7 дней. Один свежий повтор лёгкого вопроса не обновляет все доказательства.'],
  'Enough diverse answer evidence supports all four operational proofs; this is not an inferred mastery score.':[
    'Әртүрлі сұрақтарға жауаптар төрт дәлелді де растайды. Бұл білім деңгейінің болжамды балы емес.',
    'Разнообразные ответы подтверждают все четыре доказательства. Это не предполагаемый балл освоения.'],
  'Requires latest unhinted correct answers on five distinct canonical question texts.':[
    'Бес түрлі каноникалық сұраққа соңғы жауаптар дұрыс әрі көмексіз болуы қажет.',
    'Последние ответы на пять разных канонических вопросов должны быть правильными и без подсказок.'],
  'Requires latest unhinted success on two distinct medium/hard questions; a question-bank transfer proxy.':[
    'Екі түрлі орташа немесе күрделі сұраққа соңғы жауап дұрыс әрі көмексіз болуы қажет. Бұл сұрақ банкі шегіндегі transfer дәлелі.',
    'Нужны последние правильные ответы без подсказок на два разных средних/сложных вопроса. Это свидетельство transfer в пределах банка вопросов.'],
  'Requires unhinted success after at least 24 hours without a recorded answer on this topic, following five distinct correct questions.':[
    'Бес түрлі дұрыс жауаптан кейін осы тақырыпқа кемінде 24 сағат тіркелген жауап берілмей, кейінгі жауап дұрыс әрі көмексіз болуы қажет.',
    'После пяти разных правильных ответов нужен поздний правильный ответ без подсказки, после минимум 24 часов без зарегистрированных ответов по теме.'],
  'Incomplete history cannot establish a quiet recall gap.':[
    'Толық емес жауап тарихы recall үшін үзілісті растай алмайды.', 'Неполная история не позволяет подтвердить перерыв для recall.'],
  'Requires latest unhinted success on a canonical hard question.':[
    'Каноникалық күрделі сұраққа соңғы жауап дұрыс әрі көмексіз болуы қажет.',
    'Последний ответ на канонический сложный вопрос должен быть правильным и без подсказки.'],
};
export function twinReason(reason:string,language:'kk'|'ru'):string {
  const index=language==='kk'?0:1;
  if(reasons[reason])return reasons[reason][index];
  const count=/^Requires at least 5 recorded answers and 5 distinct questions; observed (\d+) answers on (\d+) questions\.$/.exec(reason);
  if(count)return language==='kk'?`Кемінде 5 жауап және 5 түрлі сұрақ қажет. Қазір ${count[1]} жауап, ${count[2]} түрлі сұрақ бар.`:`Нужны минимум 5 ответов и 5 разных вопросов. Сейчас ${count[1]} ответов на ${count[2]} разных вопросов.`;
  const missing=/^Enough diverse answers to observe learning; missing proofs: (.+)\.$/.exec(reason);
  if(missing)return language==='kk'?`Оқуды байқауға әртүрлі жауаптар жеткілікті. Әлі жетіспейтін дәлелдер: ${missing[1]}.`:`Разнообразных ответов достаточно, чтобы наблюдать обучение. Ещё не хватает доказательств: ${missing[1]}.`;
  return reason;
}
