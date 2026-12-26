import React, {useState} from 'react';
import type {Copy} from './reading';

type Variant = [string, string, Copy];
type Example = {source:string; before:string; after:string; variants:Variant[]};
const examples:Example[]=[
  {source:'This year, undergraduates pay no admission fee. All other visitors must buy a ticket.',
   before:'Admission is free for ',after:'.',variants:[
    ['undergraduates','True',['Pay no admission fee и admission is free означают одно и то же. Группа посетителей совпадает.','Pay no admission fee мен admission is free мағыналас. Келушілер тобы бірдей.']],
    ['all visitors','False',['All расширяет льготу на всех. Вторая фраза прямо требует от остальных купить билет.','All жеңілдікті бәріне таратады. Екінші сөйлемде қалғандары билет алуға міндетті.']],
    ['undergraduates next year','Not Given',['Про правила следующего года ничего не сказано. Текущие правила не доказывают будущие.','Келесі жылдың ережесі айтылмаған. Қазіргі ереже болашақта қандай болатынын дәлелдемейді.']]
   ]},
  {source:'Nine of the twelve students cycled to class. The other three walked.',
   before:'',after:' the students cycled to class.',variants:[
    ['Most of','True',['9 из 12 больше половины. Этого достаточно для most.','12-нің 9-ы жартысынан көп. Бұл most сөзіне сай.']],
    ['All of','False',['Трое шли пешком. Достаточно одного исключения, чтобы опровергнуть all.','Үшеуі жаяу барды. All дегенді жоққа шығаруға бір ерекшеліктің өзі жеткілікті.']],
    ['Exactly half of','False',['Ровно половина — шесть. В тексте указано девять.','Дәл жартысы — алты. Мәтінде тоғыз деп тұр.']]
   ]},
  {source:'All museum tours start at 10 am. Each tour lasts one hour.',
   before:'The morning tours ',after:'.',variants:[
    ['end at 11 am','True',['10:00 плюс один час даёт 11:00. Оба факта есть в тексте.','10:00-ге бір сағат қоссаң, 11:00. Екі дерек те мәтінде бар.']],
    ['start at noon','False',['Noon — это 12:00. В тексте для всех экскурсий указано 10:00.','Noon — 12:00. Мәтінде барлық экскурсия 10:00-де басталады.']],
    ['require a booking','Not Given',['Чтобы опровергнуть это, нужна фраза вроде «No booking is needed». Информации о бронировании нет.','Мұны жоққа шығару үшін «No booking is needed» сияқты дәлел қажет. Брондау туралы ақпарат жоқ.']]
   ]},
  {source:'The original ticket price was £50.',before:'The price fell ',after:' £10.',variants:[
    ['by','£40',['By задаёт размер снижения. Из исходных £50 вычитаем £10.','By қаншаға азайғанын көрсетеді. Бастапқы £50-ден £10 шегереміз.']],
    ['to','£10',['To задаёт конечную цену. В этом случае снижение составило £40.','To соңғы бағаны көрсетеді. Мұнда баға £40-қа төмендеді.']]
   ]},
  {source:'A closed school now houses a neighbourhood library. Its classrooms have become reading rooms.',before:'',after:'',variants:[
    ['A new role for a school building','✓',['Объясняет обе части текста. Изменились и назначение здания, и использование классов.','Мәтіннің екі бөлігін де қамтиды. Ғимарат пен сыныптардың қызметі өзгерді.']],
    ['Why the school closed','✕',['Слово closed присутствует, но причины закрытия автор не называет. Совпадение слов отвлекает.','Closed сөзі бар, бірақ жабылу себебі айтылмаған. Бірдей сөз жаңылыстырады.']]
   ]},
  {source:'The library extended its hours. This attracted more visitors.',before:'',after:' attracted more visitors.',variants:[
    ['Staying open longer','✓',['This заменяет изменение расписания целиком. Подстановка сохраняет смысл.','This кестенің өзгеруін білдіреді. Орнына қойғанда мағына сақталады.']],
    ['The visitors','✕',['Тогда посетители привлекли бы других посетителей. Текст связывает рост посещаемости с расписанием.','Онда келушілер басқа келушілерді тартқан болар еді. Мәтінде себеп — кестенің өзгеруі.']]
   ]},
];

export function MeaningLab({index,ru}:{index:number;ru:boolean}){
 const [i,select]=useState(0);
 const {source,before,after,variants}=examples[index];
 const [word,result,reason]=variants[i];
 return <div className="sa-meaning">
   <strong>{index===4 ? (ru?'Какой заголовок точнее?':'Қай тақырыпша дәлірек?'):
     (ru?'Замени выделенную часть и сравни смысл':'Белгіленген бөлікті ауыстырып, мағынасын салыстыр')}</strong>
   <p lang="en">{source}</p>
   <div className="sa-variants">{variants.map(([v],k)=>
     <button type="button" lang="en" key={v} aria-pressed={k===i} onClick={()=>select(k)}>{v}</button>
   )}</div>
   <div aria-live="polite">
     <p lang="en">{before}<mark>{word}</mark>{after}</p>
     <b>{result==='✓'?(ru?'Смысл сохранён':'Мағына сақталды'):result==='✕'?(ru?'Смысл изменился':'Мағына өзгерді'):result}</b>
     <div>{reason[ru?0:1]}</div>
   </div>
 </div>
}
