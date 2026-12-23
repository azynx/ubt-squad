import React,{useState} from 'react';
import type {Copy} from './reading';
import type {World} from './journeys';

type Check = [string | Copy, string[], number, string | Copy];
const reading:Check[]=[
  ['“The fare was waived.” Which meaning fits?', ['No payment was required','The ticket was cancelled'],0,['Waive a fee означает отказаться от взимания платы.','Waive a fee — төлем алудан бас тарту.']],
  ['“Only staff may enter.” Are all staff required to enter?', ['Yes','No'],1,['May даёт разрешение. Обязанность выражает must.','May рұқсат береді. Міндеттілікті must білдіреді.']],
  ['“The café closes at six.” Statement: It opens at nine.', ['False','Not Given'],1,['Время закрытия не указывает время открытия.','Жабылу уақыты ашылу уақытын көрсетпейді.']],
  ['“Prices rose by 20% from £50.” What is the new price?', ['£60','£70'],0,['20% от 50 составляет 10.','50-дің 20%-ы 10.']],
  ['“A factory became a theatre. The old machines now form the stage.” Choose a title.', ['The cost of machinery','Industry meets art'],1,['Обе фразы говорят о превращении фабрики в театр.','Екі сөйлем де фабриканың театрға айналуы туралы.']],
  ['“Kai missed the train. This delayed the meeting.” What does “this” mean?', ['Missing the train','The meeting'],0,['This заменяет событие из первой фразы.','This бірінші сөйлемдегі оқиғаны алмастырады.']]
];

export function Boost({world,index,advanced,ru}:{world:World;index:number;advanced:boolean;ru:boolean}){
 const [selected,choose]=useState(-1);
 const translate=(s:string|Copy)=>typeof s==='string'?s:s[ru?0:1];
 const sat:Check[]=[
   advanced?['C = 6 + 4x. If C ≤ 31, what is the largest whole x?',['6','7'],0,'x ≤ (31 − 6) / 4 = 6.25']:
     ['C = 6 + 4x. Find C when x = 2.',['12','14'],1,'6 + 4 × 2 = 14'],
   advanced?['A line passes through (−2, 8) and (2, 0). Find its slope.',['−4','−2'],1,'(0 − 8) / (2 − (−2)) = −2']:
     ['y = −3x + 7. Which number is the slope?',['−3','7'],0,'y = mx + b → m = −3'],
   advanced?['Where do y = 3x − 4 and y = x + 6 meet?',['(5, 11)','(5, 9)'],0,'2x = 10 → x = 5 → y = 11']:
     ['When is 2x + 4 = 3x?',['x = 2','x = 4'],1,'4 = 3x − 2x = x']
 ];
 const basics:Check[]=[
  ['Free of charge = …',['no fee','extra fee'],0,'Free = £0.'],
  ['Most = …',['all','more than half'],1,'Most = the majority.'],
  ['“No bikes allowed.” Bikes are permitted.',['False','Not Given'],0,'Not allowed = prohibited.'],
  ['“Fell to 25.” What was the final value?',['25','50'],0,'To 25 → 25.'],
  ['“Old bottles become new windows.” Main idea?',['Sports','Recycling'],1,'Bottles → windows.'],
  ['“The films were short. They lasted an hour.” They = …',['films','hours'],0,'The films lasted an hour.']
 ];
 const [question,options,answer,why]=(world==='sat'?sat:advanced?reading:basics)[index];
 return <section className="sa-bonus">
  <strong>{advanced?translate(['Дополнительный вызов','Қосымша сынақ']):translate(['Закрепи правило','Ережені бекіт'])}</strong>
  <p>{translate(question)}</p>
  <div className="sa-actions">{options.map((text,i)=><button key={i} type="button" aria-pressed={selected===i} onClick={()=>choose(i)}>{text}</button>)}</div>
  <p aria-live="polite">{selected>=0 && <>{selected===answer?translate(['Верно!','Дұрыс!']):translate(['Попробуй ещё.','Қайта байқап көр.'])} {translate(why)}</>}</p>
 </section>
}
