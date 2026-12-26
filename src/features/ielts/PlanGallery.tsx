import React from 'react'
import {BookOpen,AudioLines,Orbit,ArrowUpRight} from 'lucide-react'
import {useIeltsLang} from './i18n'
import {formatPrice,IELTS_PRICE_KZT} from './config'
import './plans.css'

export function PlanGallery({active,english,exam}:{active:boolean;english:()=>void;exam:()=>void}){
 const {lang}=useIeltsLang()
 const l=(ru:string,kk:string)=>lang==='ru'?ru:kk
 const soon=l('В разработке','Әзірленуде')
 const items=[
  {name:'English Pro',Icon:BookOpen,status:soon,lead:l('Английский для жизни','Күнделікті ағылшын тілі'),body:l('Планируем больше диалогов, разговорных заданий и разборов письма. Базовый маршрут доступен уже сейчас.','Көбірек диалог, сөйлеу жаттығулары мен жазба талдауын жоспарлап отырмыз. Негізгі курс қазір ашық.'),action:english,label:l('Начать бесплатно','Тегін бастау')},
  {name:'IELTS Pro',Icon:AudioLines,status:active?l('Открыт','Ашық'):formatPrice(IELTS_PRICE_KZT)+l(' · разово',' · бір рет'),lead:l('Подготовка к экзамену','Емтиханға дайындық'),body:l('Пробные тесты по четырём навыкам, повторение за диктором и обратная связь по эссе и устным ответам.','Төрт дағды бойынша сынақтар, дикторға ілесіп айту, эссе мен ауызша жауапқа пікір.'),action:exam,label:active?l('К практике','Жаттығулар'):l('Условия доступа','Қолжетімділік шарттары')},
  {name:'English + IELTS Pro',Icon:Orbit,status:soon,lead:l('Оба курса вместе','Екі курс бірге'),body:l('Планируем единый доступ к English Pro и IELTS Pro. Сейчас покупка IELTS открывает только экзаменационный курс.','Екі Pro курсына ортақ пакет жоспарланған. Қазір IELTS төлемі тек емтихан курсын ашады.')}
 ]
 return <section className="sg-plans"><h2>{l('Какой курс тебе подходит?','Саған қай курс сай келеді?')}</h2>
 <div>{items.map(({name,Icon,status,lead,body,action,label})=><article key={name}>
 <header><Icon aria-hidden size={32}/><strong>{status}</strong></header>
 <h3>{name}</h3><b>{lead}</b><p>{body}</p>
 {action?<button onClick={action}>{label}<ArrowUpRight aria-hidden size={19}/></button>:<small>{l('Продажи ещё не открыты','Сатылым әлі басталған жоқ')}</small>}
 </article>)}</div></section>
}
