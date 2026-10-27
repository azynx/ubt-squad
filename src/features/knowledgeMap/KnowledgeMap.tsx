import { useEffect, useRef, useState } from 'react';
import type { KnowledgeState, TwinSubjectState, TwinTopicState } from '../squadTwin';
import { KNOWLEDGE_MAPS, type SubjectMap } from './mapDefinition';
import { twinReason } from './reasons';
import './knowledgeMap.css';

export const STATE_LABELS: Record<KnowledgeState, [string,string,string]> = {
  unseen:['○','Әлі қаралмаған','Ещё не изучено'], insufficient:['◌','Дерек жеткіліксіз','Недостаточно данных'],
  learning:['◉','Үйрену үстінде','В процессе изучения'], unstable:['△','Тұрақсыз','Нестабильно'],
  proven:['✓','Дәлелденген','Подтверждено'], review_due:['↻','Қайталау уақыты','Пора повторить'],
};
const proofs = ['understand','transfer','recall','challenge'] as const;
const proofCount = (topic:TwinTopicState) => proofs.filter(p=>topic.proofs[p].state==='supported').length;
export function KnowledgeMap({subjects,language,onLanguage,onPractice,onBack,definitions=KNOWLEDGE_MAPS}: {
  subjects:TwinSubjectState[]; language:'kk'|'ru'; onLanguage:(language:'kk'|'ru')=>void;
  onPractice:(topic:TwinTopicState)=>void; onBack:()=>void; definitions?:SubjectMap[];
}) {
  const [subject,setSubject] = useState('history'), [selected,setSelected] = useState<string|null>(null), [zoom,setZoom] = useState(.75);
  const viewport=useRef<HTMLDivElement>(null), dialog=useRef<HTMLDialogElement>(null), heading=useRef<HTMLHeadingElement>(null);
  const drag=useRef<{x:number;y:number;left:number;top:number}|null>(null);
  const t=(kk:string,ru:string)=>language==='kk'?kk:ru;
  const label=(state:KnowledgeState)=>STATE_LABELS[state][language==='kk'?1:2];
  const definition=definitions.find(s=>s.subjectId===subject)!;
  const data=subjects.find(s=>s.subjectId===subject);
  const topic=data?.topics.find(s=>s.topicId===selected);
  const name=(id:string)=>definition.nodes.find(n=>n.id===id)?.name || id;
  useEffect(()=>{if(topic) {dialog.current?.showModal();heading.current?.focus();} else dialog.current?.close();},[selected,subject,!!topic]);
  const fit=()=> {if(viewport.current) {setZoom(Math.min(1,Math.max(.35,viewport.current.clientWidth/definition.width)));viewport.current.scrollTo({top:0,left:0});}};
  useEffect(()=>{setSelected(null);setZoom(.85);viewport.current?.scrollTo({top:0,left:0});},[subject]);
  const select=(id:string)=>{setSelected(id);};
  const node=(state:TwinTopicState)=> <button key={state.topicId} className={'km-node km-'+state.knowledgeState}
    data-topic={state.topicId} data-state={state.knowledgeState} data-selected={selected===state.topicId} title={name(state.topicId)} aria-haspopup="dialog" aria-expanded={selected===state.topicId} aria-label={`${name(state.topicId)} · ${label(state.knowledgeState)} · Proof ${proofCount(state)}/4`}
    onClick={()=>select(state.topicId)}>
    <span className="km-node-symbol" aria-hidden="true">{STATE_LABELS[state.knowledgeState][0]}</span>
    <span className="km-node-name">{name(state.topicId)}</span>
    <span className="km-node-state">{label(state.knowledgeState)}</span>
    <span className="km-proof-count">Proof {proofCount(state)}/4</span>
  </button>;
  return <main className="km-page" lang={language}>
    <header className="km-header"><div><span className="km-eyebrow">UBT SQUAD / TWIN</span><h1>{t('Сенің білім картаң','Твоя карта знаний')}</h1><p>{t('Әр нүкте — нақты жауаптармен дәлелденетін тақырып.','Каждая точка — тема, подтверждаемая реальными ответами.')}</p></div>
      <div className="km-header-actions"><button onClick={onBack}>{t('← Басты бет','← Главная')}</button><button aria-pressed={language==='kk'} onClick={()=>onLanguage('kk')}>KAZ</button><button aria-pressed={language==='ru'} onClick={()=>onLanguage('ru')}>RU</button></div></header>
    <div className="km-subjects" aria-label={t('Пән','Предмет')}>
      {(['history','math_literacy'] as const).map(id=><button key={id} aria-pressed={subject===id} onClick={()=>setSubject(id)}>{id==='history'?t('Қазақстан тарихы','История Казахстана'):t('Математикалық сауаттылық','Математическая грамотность')}</button>)}
    </div>
    {data && <div className="km-summary" aria-label={t('Карта қорытындысы','Итоги карты')}>
      {(['proven','learning','review_due'] as const).map(state=><div key={state} className={'km-'+state} data-count={state}><strong>{data.topics.filter(topic=>definition.nodes.some(n=>n.id===topic.topicId)&&topic.knowledgeState===state).length}</strong><span>{label(state)}</span></div>)}
      <p>{t('Пайыз — білім деңгейі емес. Карта тек жауап дәлелдерін көрсетеді.','Карта показывает доказательства ответов, а не процент освоения.')}</p>
    </div>}
    <section className="km-network" aria-label={t('Тақырыптар желісі','Сеть тем')}>
      <div className="km-toolbar"><span>{t('БАЙЛАНЫСТАР / БІР БӨЛІМ','СВЯЗИ / ОДИН РАЗДЕЛ')}</span><div><button aria-label={t('Кішірейту','Уменьшить')} onClick={()=>setZoom(z=>Math.max(.35,z-.15))}>−</button><button aria-label={t('Үлкейту','Увеличить')} onClick={()=>setZoom(z=>Math.min(1.5,z+.15))}>+</button><button onClick={fit}>{t('Картаны сыйғызу','Вместить карту')}</button></div></div>
      <div className="km-viewport" ref={viewport} tabIndex={0} aria-label={t('Картаны айналдыру аймағы','Прокручиваемая карта')}
        onPointerDown={e=>{if(e.pointerType!=='mouse'||(e.target as HTMLElement).closest('button'))return;drag.current={x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};e.currentTarget.setPointerCapture(e.pointerId);}}
        onPointerMove={e=>{if(!drag.current)return;e.currentTarget.scrollLeft=drag.current.left+drag.current.x-e.clientX;e.currentTarget.scrollTop=drag.current.top+drag.current.y-e.clientY;}}
        onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
        <div style={{width:definition.width*zoom,height:definition.height*zoom}}><div className="km-canvas" style={{width:definition.width,height:definition.height,transform:`scale(${zoom})`}}>
          <svg width={definition.width} height={definition.height} aria-hidden="true">{definition.links.map(([a,b])=>{const from=definition.nodes.find(n=>n.id===a)!,to=definition.nodes.find(n=>n.id===b)!;return <line key={a+b} x1={from.x} y1={from.y} x2={to.x} y2={to.y}/>;})}</svg>
          {[...new Set(definition.nodes.map(n=>n.sectionId))].map(section=>{const group=definition.nodes.filter(n=>n.sectionId===section);return <span key={section} className="km-cluster-label" style={{left:group.reduce((s,n)=>s+n.x,0)/group.length,top:group.reduce((s,n)=>s+n.y,0)/group.length}}>{group[0].sectionName}</span>;})}
          {definition.nodes.map(n=>{const state=data?.topics.find(t=>t.topicId===n.id);return state?<div key={n.id} className="km-position" style={{left:n.x,top:n.y}}>{node(state)}</div>:null;})}
        </div></div>
      </div>
      <div className="km-mobile-groups">{[...new Set(definition.nodes.map(n=>n.sectionId))].map(section=><section key={section}><h2>{definition.nodes.find(n=>n.sectionId===section)?.sectionName}</h2><div>{definition.nodes.filter(n=>n.sectionId===section).map(n=>{const state=data?.topics.find(t=>t.topicId===n.id);return state?node(state):null;})}</div></section>)}</div>
    </section>
    <div className="km-legend">{(Object.keys(STATE_LABELS) as KnowledgeState[]).map(state=><span className={'km-'+state} key={state}><b aria-hidden="true">{STATE_LABELS[state][0]}</b> {label(state)}</span>)}</div>
    <p className="km-footnote">{t('Сызықтар бір бөлімдегі тақырыптарды байланыстырады. Бұл міндетті оқу реті емес.','Линии связывают темы одного раздела. Это не обязательный порядок изучения.')}</p>
    <dialog className="km-panel" ref={dialog} onCancel={()=>setSelected(null)} onClose={()=>setSelected(null)} aria-labelledby="km-topic-title">
      {topic && <><div className="km-panel-top"><span className="km-eyebrow">TOPIC / EVIDENCE</span><button aria-label={t('Жабу','Закрыть')} onClick={()=>setSelected(null)}>×</button></div>
        <h2 id="km-topic-title" ref={heading} tabIndex={-1}>{name(topic.topicId)}</h2><p className={'km-state-label km-'+topic.knowledgeState}>{STATE_LABELS[topic.knowledgeState][0]} {label(topic.knowledgeState)}</p><h3>Proof {proofCount(topic)}/4</h3>
        <dl className="km-metrics">{[[t('Жауаптар','Ответы'),topic.attempts],[t('Бірегей сұрақтар','Уникальные вопросы'),topic.uniqueQuestions],[t('Дәлдік','Точность'),topic.accuracy===null?'—':topic.accuracy+'%'],[t('Қайталанған қателер','Повторные ошибки'),topic.recurringMistakes],[t('Соңғы жауап','Последний ответ'),topic.lastAttemptAt?new Date(topic.lastAttemptAt).toLocaleString(language==='kk'?'kk-KZ':'ru-RU',{timeZone:'Asia/Almaty'}):'—'],[t('Дәлел көлемі','Объём свидетельств'),({no_data:t('Дерек жоқ','Нет данных'),insufficient:t('Жеткіліксіз','Недостаточно'),preliminary:t('Алдын ала','Предварительно'),stronger:t('Көбірек дерек','Больше данных')})[topic.evidenceStrength]]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div className="km-proofs">{proofs.map(kind=><details key={kind}><summary data-proof={kind} data-proof-state={topic.proofs[kind].state}><b>{topic.proofs[kind].state==='supported'?'✓':'○'}</b> {kind[0].toUpperCase()+kind.slice(1)} <span>{topic.proofs[kind].state==='supported'?t('Бар','Есть'):topic.proofs[kind].state==='unsupported'?t('Метадерек жоқ','Нет метаданных'):t('Әлі жеткіліксіз','Пока недостаточно')}</span></summary><p>{twinReason(topic.proofs[kind].reason,language)}</p></details>)}</div>
        <h3>{t('Неге бұл күйде?','Почему такое состояние?')}</h3><p className="km-reason" data-testid="twin-reason" data-engine-reason={topic.reason}>{twinReason(topic.reason,language)}</p>
        {topic.knowledgeState==='insufficient'&&<p>{t('Дерек жеткіліксіз. Кемінде 5 түрлі сұрақтың жауаптары қажет; recall үшін кейінгі жауап, challenge үшін күрделі сұрақтың дұрыс жауабы қажет.','Недостаточно данных. Нужны ответы минимум на 5 разных вопросов; recall требует более позднего ответа, challenge — правильного ответа на сложный вопрос.')}</p>}
        <button className="km-primary" onClick={()=>{setSelected(null);onPractice(topic);}}>{t('Дәлелдеуді жалғастыру','Продолжить доказательство')} →</button>
      </>}
    </dialog>
  </main>;
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
