import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { auth } from '../../lib/firebase';
import { ALL_QUESTION_BANK_TOPICS } from '../../data/questionBank/topicStructure';
import { canonicalToQuizQuestion } from '../../types/canonicalQuestion';
import { QuizModal } from '../../components/QuizModal';
import { deriveSquadTwin, type TwinTopicState } from '../squadTwin';
import { KnowledgeMap } from './KnowledgeMap';
import { mapEvents, canPractice } from './data';
import { watchKnowledgeMap, type MapEvidence } from './service';

export function KnowledgeMapMain() {
  const app=useApp(), uid=app.firebaseUser?.uid;
  const [revision,setRevision]=useState(0), [asOf,setAsOf]=useState(()=>new Date().toISOString());
  const [language,setLanguage]=useState<'kk'|'ru'>(()=>{try{return app.studyProfile?.language || (localStorage.getItem('ubt_landing_language')==='ru'?'ru':'kk');}catch{return 'kk';}});
  const [state,setState]=useState<{uid?:string;data:MapEvidence|null;error:string|null}>({data:null,error:null});
  const [practice,setPractice]=useState<TwinTopicState|null>(null), [practiceNote,setPracticeNote]=useState('');
  const authorised=!!uid && app.isAuthenticated && auth.currentUser?.uid===uid && app.currentUser.id===uid;
  useEffect(()=>{
    setPractice(null);setPracticeNote('');setState({uid,data:null,error:null});
    if(!authorised)return;
    return watchKnowledgeMap(uid,data=>setState({uid,data,error:null}),error=>setState({uid,data:null,error:error.message}));
  },[uid,authorised,revision]);
  useEffect(()=>{const timer=setInterval(()=>setAsOf(new Date().toISOString()),30000);return()=>clearInterval(timer);},[]);
  const data=authorised && state.uid===uid ? state.data : null;
  const subjects=useMemo(()=>data&&uid?deriveSquadTwin({userId:uid,asOf,events:mapEvents(data.events,data.questions),questions:data.questions,
    topics:ALL_QUESTION_BANK_TOPICS.map(t=>({subjectId:t.subjectId,topicId:t.id})),partial:data.partial}):null,[data,uid,asOf]);
  const t=(kk:string,ru:string)=>language==='kk'?kk:ru;
  const back=()=>app.setActiveTab('dashboard');
  const questions=practice&&data?data.questions.filter(q=>q.subjectId===practice.subjectId&&q.topicId===practice.topicId&&canPractice(q)).slice(0,10).map(canonicalToQuizQuestion):[];
  if(!authorised || !subjects) return <main className="km-page"><span className="km-eyebrow">UBT SQUAD / TWIN</span><h1>{t('Сенің білім картаң','Твоя карта знаний')}</h1><div className="km-status" role={state.error?'alert':'status'}>
    {!authorised?t('Жеке карта үшін аккаунтыңа кір.','Войди, чтобы открыть личную карту.'):state.error?<>{t('Карта деректері қолжетімсіз.','Данные карты недоступны.')} {state.error}</>:t('Жауаптар мен сұрақ метадеректері жүктелуде…','Загружаем ответы и метаданные вопросов…')}
    {authorised && state.error && <button onClick={()=>setRevision(r=>r+1)}>{t('Қайта көру','Повторить')}</button>}<button onClick={back}>{t('← Басты бет','← Главная')}</button></div></main>;
  return <><KnowledgeMap key={uid} subjects={subjects} language={language} onLanguage={setLanguage} onBack={back} onPractice={topic=>{
    const available=data!.questions.some(q=>q.subjectId===topic.subjectId&&q.topicId===topic.topicId&&canPractice(q));
    if(available){setPracticeNote('');setPractice(topic);}else setPracticeNote(t('Бұл тақырыпқа жарияланған сұрақтар әзірше жоқ.','Опубликованных вопросов этой темы пока нет.'));
  }}/>{data?.partial&&<p className="km-page km-footnote" role="status">{t('Жауап тарихы толық емес. Recall дәлелі расталмайды.','История ответов неполная. Доказательство recall не подтверждается.')}</p>}
    {practiceNote&&<p role="status" className="km-page">{practiceNote}</p>}
    {practice&&questions.length>0&&<QuizModal key={uid+practice.topicId} questions={questions} title={data?.questions.find(q=>q.topicId===practice.topicId)?.topicName||practice.topicId} onClose={()=>setPractice(null)}/>}
  </>;
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
