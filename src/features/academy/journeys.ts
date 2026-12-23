import {route, type Lesson, type Copy, type Task} from './reading';

export type World = 'ielts' | 'sat';
const q=(prompt:string|Copy, options:string[], answer:number, why:Copy):Task=>
  ({kind:'choice',prompt,options,key:[answer],why});

const campus:Lesson[]=[
  {
    station:'Boston', skill:['Линейные модели','Сызықтық модельдер'],
    tip:['Найди стартовую плату и стоимость одной единицы. В формуле y = mx + b они отвечают за b и m.','Бастапқы төлем мен бірліктің бағасын тап. y = mx + b формуласында бұлар b және m.'],
    example:['$4 + $2 per hour','y = 2x + 4'],
    walkthrough:['Подставь 0 часов. Получится 4 доллара. Каждый следующий час добавляет ещё 2 доллара.','0 сағатты қойсаң, 4 доллар шығады. Әр келесі сағат тағы 2 доллар қосады.'],
    passage:'A campus print shop charges a $5 setup fee per order plus $3 for each poster. Let x be the number of posters in one order.',
    tasks:[
      q('Which equation gives the total cost C in dollars?', ['C = 5x + 3','C = 3x + 5','C = 8x'],1,['Каждый плакат добавляет 3 доллара, а 5 платишь один раз.','Әр плакатқа 3 доллар, ал тапсырысқа бір рет 5 доллар төленеді.']),
      q('How many posters can you order for exactly $26?', ['7','8','9'],0,['Вычти начальную плату. Остаток 21 делим на 3.','Бастапқы төлемді шегер. Қалған 21-ді 3-ке бөл.']),
      q('The setup fee doubles. How much will 4 posters cost?', ['$17','$34','$22'],2,['Удваивается только стартовая плата. 10 + 3 × 4 = 22.','Тек бастапқы ақы екі есе өседі. 10 + 3 × 4 = 22.'])
    ]
  },{
    station:'New Haven', skill:['Наклон прямой','Түзудің көлбеулігі'],
    tip:['Узнай, как меняется y при увеличении x на единицу. Для этого раздели изменение y на изменение x.','x бір бірлікке өскенде y қалай өзгеретінін тап. y өзгерісін x өзгерісіне бөл.'],
    example:['(1, 16) → (3, 12)','m = (12 − 16) / (3 − 1) = −2'],
    walkthrough:['Если график убывает, наклон отрицательный. Сохраняй один порядок точек в обеих разностях.','График кемісе, көлбеулік теріс болады. Екі айырмада да нүктелердің ретін сақта.'],
    passage:'A drone flies at a constant speed toward a landing pad. At 2 minutes it is 34 metres from the pad. At 6 minutes it is 18 metres away.',
    tasks:[
      q('What is the slope of distance versus time in metres per minute?', ['−4','4','−16'],0,['(18 − 34) / (6 − 2) = −4. Расстояние сокращается.','(18 − 34) / (6 − 2) = −4. Қашықтық азаяды.']),
      q('What was the distance at time zero?', ['26 m','38 m','42 m'],2,['Верни две минуты пути. 34 + 2 × 4 = 42.','Екі минут бұрынғы мәнге қайт. 34 + 2 × 4 = 42.']),
      q('At what time does the drone reach the pad?', ['9 min','10.5 min','12 min'],1,['Когда расстояние равно нулю, 42 − 4t = 0.','Қашықтық нөлге тең болғанда 42 − 4t = 0.'])
    ]
  },{
    station:'Princeton', skill:['Две прямые','Екі түзу'],
    tip:['В точке пересечения две формулы дают один результат при одном и том же x. Приравняй их правые части.','Қиылысу нүктесінде екі формула бірдей x үшін бірдей нәтиже береді. Оң жақтарын теңестір.'],
    example:['2x + 6 = 4x','x = 3, y = 12'],
    walkthrough:['Вычти 2x с обеих сторон. Получишь 6 = 2x. Затем подставь 3 в обе формулы для проверки.','Екі жақтан да 2x-ты шегер. 6 = 2x шығады. Тексеру үшін екі формулаға да 3-ті қой.'],
    passage:'Two campus bike plans charge by the hour. Plan A costs $12 plus $2 per hour. Plan B costs $5 per hour with no initial fee.',
    tasks:[
      q('After how many hours do the plans cost the same?', ['2','4','6'],1,['12 + 2h = 5h. Разница ставок в 3 доллара покрывает 12 за 4 часа.','12 + 2h = 5h. Сағатына 3 доллар айырма 4 сағатта 12 долларды жабады.']),
      q('What is the cost of either plan at that point?', ['$20','$12','$8'],0,['При h = 4 оба плана стоят 20 долларов.','h = 4 болса, екі жоспар да 20 доллар тұрады.']),
      q('How much does Plan A save over Plan B for 7 hours?', ['$3','$6','$9'],2,['35 − (12 + 14) = 9.','35 − (12 + 14) = 9.'])
    ]
  },{
    station:'New York', skill:['Итоговый тест','Қорытынды сынақ'],
    tip:['Составь две модели и сравни их. Разбор появится после четырёх ответов.','Екі модель құрып, салыстыр. Талдау төрт жауаптан кейін шығады.'],
    example:['4 questions','Linear equations'],
    walkthrough:['Сначала подпиши единицы измерения. Сравнивая цены, считай обе для одинакового количества занятий.','Алдымен өлшем бірліктерін белгіле. Екі бағаны бірдей сабақ саны үшін салыстыр.'],
    passage:'For a series of workshops, a student can pay $8 per session or buy a $30 membership and pay $3 per session. The student has $60.',
    tasks:[
      q('Which expression gives the total member cost for n sessions?', ['30n + 3','3n + 30','8n − 30'],1,['За членство платят один раз, за занятия — 3n.','Мүшелік бір рет төленеді, сабақтар құны — 3n.']),
      q('For how many sessions are the two total costs equal?', ['6','5','8'],0,['8n = 30 + 3n. Тогда 5n = 30.','8n = 30 + 3n. Сонда 5n = 30.']),
      q('How many full sessions can a non-member afford?', ['6','7','8'],1,['60 / 8 = 7,5. Восемь полных занятий стоят 64.','60 / 8 = 7,5. Сегіз толық сабақ 64 тұрады.']),
      q('How many more sessions can the student afford with the membership?', ['1','2','3'],2,['С абонементом хватит на (60 − 30) / 3 = 10. Без него на 7.','Мүшелікпен (60 − 30) / 3 = 10 сабақ. Онсыз 7 сабақ.'])
    ]
  }
];

export const courses = (world:World) => world==='sat'?campus:route;
