import React,{useState,useEffect} from 'react'
import {Volume2,Square,ArrowUpRight,ChevronLeft,ChevronRight} from 'lucide-react'
import {speakText,stopAllSpeech} from './speech'
import './shelf.css'

const books=[
 {name:'The Blue Key',tag:['Тайна','Жұмбақ'],colors:['#182859','#539fe5','#ffdc70'],pages:[
 ['On Monday, Mina goes to her new school. There is a blue key on her desk. There is a small note, too. It says, “Find the blue door.”','key · ключ · кілт / note · записка · жазба'],
 ['Mina looks in the hall. All the doors are brown. She asks a boy, “Is there a blue door here?” He smiles. “Look outside!”','hall · коридор · дәліз / outside · снаружи · сыртта'],
 ['In the garden, Mina sees a little blue door in a tree. The key fits! Inside, there are six books and a red pencil.','tree · дерево · ағаш / fits · подходит · сәйкес келеді'],
 ['The boy is there, too. “Welcome to our little library!” he says. Mina takes a book. On Tuesday, she brings two books from home.','takes · берёт · алады / brings · приносит · әкеледі']
 ],q:'What is behind the blue door?',answers:['A classroom','A little library','A garden'],correct:1},
 {name:'Two for Tea',tag:['История дружбы','Достық хикаясы'],colors:['#6d2044','#f37863','#ffe7ae'],pages:[
 ['It is cold today. Sam is in a small café. He has a cup of tea and a big apple cake. The chair next to him is empty.','cup · чашка · кесе / empty · пустой · бос'],
 ['A girl comes in with a big bag. “Can I sit here?” she asks. “Of course,” says Sam. “Is that a guitar in your bag?”','sit · сидеть · отыру / of course · конечно · әрине'],
 ['“Yes! I play here on Fridays. My name is May.” Sam looks at his watch. “It is Thursday today!” They look at each other and laugh.','watch · наручные часы · қолсағат / laugh · смеяться · күлу'],
 ['“Do you want some cake?” asks Sam. May cuts the cake in two. She plays a song for Sam. On Friday, Sam comes back with his friends.','song · песня · ән / comes back · возвращается · қайтып келеді']
 ],q:'When does May usually play at the café?',answers:['On Mondays','On Thursdays','On Fridays'],correct:2},
 {name:'The Last Train',tag:['Путешествие','Саяхат'],colors:['#103c43','#49bcaa','#ffe09a'],pages:[
 ['It is eight in the evening. Ali and his sister are at the station. The last train home leaves at ten past eight. They have ten minutes.','station · станция · бекет / leaves · отправляется · жолға шығады'],
 ['“Where are the tickets?” asks Ali. His sister looks in her bag. There is a map, a pen and an orange. There are no tickets.','tickets · билеты · билеттер / map · карта · карта'],
 ['Ali runs to the ticket office. It is closed. His phone rings. “Ali! Look at the photo I sent you this morning!” says his sister.','closed · закрыто · жабық / sent · отправила · жіберді'],
 ['In the photo, Ali has two tickets in his hand. He is wearing his green coat. Ali puts his hand in his coat pocket. There they are! They get on the train at eight past eight.','coat · пальто · пальто / pocket · карман · қалта']
 ],q:'Where does Ali find the tickets?',answers:['In his coat','In a bag','At the ticket office'],correct:0}
]
const picks=[['The Railway Children','the-railway-children'],['A Christmas Carol','a-christmas-carol'],['The Extraordinary Life of Serena Williams','the-extraordinary-life-of-serena-williams']]
function Art({id}:{id:number}){
 return <svg viewBox="0 0 240 156" aria-hidden="true">
 <circle cx="122" cy="84" r="67" fill="var(--gold)"/>
 <path d="M0 122Q48 64 124 128T240 86V156H0" fill="var(--ink)" opacity=".36"/>
 <path d="M8 142 Q60 95 125 134T240 101V156H0" fill="var(--ink)"/>
 {id===0?<g transform="rotate(32 120 80)" fill="none" stroke="var(--ink)" strokeWidth="12"><circle cx="120" cy="50" r="24"/><path d="M120 74v62m0-11h24m-24-18h16"/></g>:id===1?<g stroke="var(--ink)" strokeWidth="6"><circle cx="169" cy="88" r="19" fill="none"/><path d="M70 70h94q0 62-47 62T70 70" fill="#fff5d9"/><path d="M99 60q-12-10 0-20t0-20m32 40q-12-10 0-20t0-20" fill="none"/></g>:<g fill="var(--ink)"><path d="m24 156 84-45h24l84 45h-26l-70-40-70 40"/><rect x="78" y="32" width="84" height="88" rx="18"/><rect x="87" y="47" width="66" height="36" rx="7" fill="var(--sky)"/><path d="M120 47v38" stroke="var(--ink)" strokeWidth="4"/>{[95,145].map(x=><circle key={x} cx={x} cy="101" r="7" fill="var(--gold)"/>)}</g>}
 <path fill="white" d="m31 29 3 10 10 3-10 3-3 10-3-10-10-3 10-3zm165 20 3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>
 </svg>
}
export function StoryShelf({user,ru}:{user:string;ru:boolean}){
 const l=(a:string,b:string)=>ru?a:b
 const key='sq-library-1:'+user
 const [pos,setPos]=useState<number[]>(()=>{try{const x=JSON.parse(localStorage.getItem(key)||'[]');return books.map((b,i)=>Number.isInteger(x[i])&&x[i]>=0&&x[i]<=b.pages.length+1?x[i]:0)}catch{return [0,0,0]}})
 const [id,select]=useState(-1),[page,setPage]=useState(0),[pick,answer]=useState(-1),[large,zoom]=useState(false)
 useEffect(()=>()=>stopAllSpeech(),[])
 function jump(i:number,n:number,done=false){
  stopAllSpeech();select(i);setPage(n);answer(-1)
  if(i<0)return
  const x=[...pos];x[i]=n+Number(done)
  setPos(x);try{localStorage.setItem(key,JSON.stringify(x))}catch{}
 }
 const b=books[id]
 const style=(i:number)=>({'--ink':books[i].colors[0],'--sky':books[i].colors[1],'--gold':books[i].colors[2]} as React.CSSProperties)
 if(!b)return <section className="shelf">
 <small>SQUAD READERS / A1</small><h2>{l('Вечер с книгой','Кітаппен бір кеш')}</h2>
 <div className="shelf-grid">{books.map((v,i)=><button key={v.name} style={style(i)} onClick={()=>jump(i,pos[i]>v.pages.length?0:pos[i])}>
 <small>0{i+1} / {v.tag[ru?0:1]}</small><strong>{v.name}</strong><Art id={i}/>
 <span>{pos[i]>v.pages.length?l('✓ Прочитано','✓ Оқылды'):pos[i]===v.pages.length?l('К вопросу','Сұраққа'):pos[i]?l('Продолжить','Жалғастыру')+' · '+(pos[i]+1)+'/4':l('Читать · 4 страницы','Оқу · 4 бет')} →</span></button>)}</div>
 <details><summary>Penguin Readers · A1 / {l('На сайте издателя','Баспа сайтында')}</summary>
 {picks.map(([title,slug])=><a key={slug} target="_blank" rel="noreferrer" href={'https://www.penguinreaders.co.uk/ladybird-books/'+slug+'/'}>{title}<ArrowUpRight size={18}/></a>)}</details></section>
 const last=page===b.pages.length
 return <section className="sq-reader" style={style(id)}>
 <div><button onClick={()=>jump(-1,0)}>← {l('К полке','Сөреге')}</button><button aria-pressed={large} onClick={()=>zoom(!large)}>Aa {large?'−':'+'}</button></div>
 <article key={page}><small>{b.name} / {last?'✓':(page+1)+' / 4'}</small>
 {last?<><h2>{b.q}</h2>{b.answers.map((a,i)=><button key={a} disabled={pick===b.correct} data-choice={i===pick?i===b.correct?'ok':'miss':''} onClick={()=>{if(i===b.correct)jump(id,page,true);answer(i)}}>{a}</button>)}<p role="status">{pick<0?'':pick===b.correct?l('Верно! Книга прочитана.','Дұрыс! Кітап оқылды.'):l('Попробуй ещё раз','Қайта көр')}</p></>:<>
 <p lang="en" style={{fontSize:large?'1.9rem':'1.35rem'}}>{b.pages[page][0]}</p>
 <details><summary>{l('Подсказки','Көмек')}</summary>{b.pages[page][1].split(' / ').map(w=><div key={w}>{w.split(' · ')[0]} — {w.split(' · ')[ru?1:2]}</div>)}</details>
 <button onClick={()=>speakText(b.pages[page][0],{rate:.85})}><Volume2 size={18}/> {l('Слушать','Тыңдау')}</button> <button aria-label={l('Стоп','Тоқтату')} onClick={stopAllSpeech}><Square size={16}/></button></>}</article>
 <div><button disabled={!page} onClick={()=>jump(id,page-1)} aria-label={l('Назад','Артқа')}><ChevronLeft/></button>
 {!last?<button className="xp" onClick={()=>jump(id,page+1)}>{l('Далее','Келесі')} <ChevronRight/></button>:<button onClick={()=>jump(-1,0)}>{l('К полке','Сөреге')}</button>}</div></section>
}
