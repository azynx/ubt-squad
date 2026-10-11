import {useState,type ReactNode} from "react";
import type {HubLanguage} from "../subjectHub/types";
import {tr} from "../subjectHub/copy";
type Kind="livestock"|"grain"|"craft"|"saddle"|"tent"|"vessel"|"document"|"voice"|"music";
type Card={kind:Kind;label:string;detail:string};
const card=(kind:Kind,label:string,detail:string):Card=>({kind,label,detail});
/** Original functional illustrations. No item is labelled a dated museum object. */
const models:Record<string,{cards:Card[];question:string;pages:string}>={
 medieval_nomadic_settled_economy:{cards:[card("livestock","Мал өнімдері","Далалық шаруашылықтағы өнімдер айырбасқа қатысады."),card("grain","Астық","Егіншілік өнімдері малшылардың қажеттерін толықтыра алады."),card("craft","Қолөнер бұйымы","Қалалық шебердің өнімі басқа өнімдермен айырбасталады.")],question:"Үш орта бір-бірінен оқшау болса, өнім айырбасы қалай жүзеге асар еді?",pages:"103–108, 125"},
 late_medieval_economy:{cards:[card("livestock","Мал шаруашылығы","Мал өсіру — өнім алу арнасы."),card("grain","Егіншілік","Астық өндіру басқа шаруашылық салаларымен байланысады."),card("craft","Қолөнер және сауда","Бұйым өндіру мен оны айырбастау — бірдей әрекет емес.")],question:"Соғыс тек бір өндірушіге әсер етсе, оның серіктестеріне қандай қысым түсуі мүмкін?",pages:"103–108, 125–132"},
 turkic_material_culture:{cards:[card("craft","Еңбек құралы","Материал мен тозу ізін қызметімен салыстыр."),card("saddle","Ат әбзелі","Қозғалыс пен әскери тұрмысқа қатысты заттай мәдениет."),card("vessel","Тұрмыстық ыдыс","Қолданылу қызметі иесінің есімін өздігінен ашпайды.")],question:"Заттың қызметін анықтау мен оның нақты иесін атаудың дәлелдері бірдей ме?",pages:"152–157, 179–186"},
 turkic_spiritual_culture:{cards:[card("voice","Сенім","Дүниетанымға қатысты мәдени арна."),card("document","Жазу","Ойды бекітуге мүмкіндік береді; нақты мәтін үшін аударма мен дерек керек."),card("voice","Дәстүр","Тәжірибені ұрпақ арасында жеткізу жолы.")],question:"Бір ескерткіш бүкіл халықтың бір ғана сенімін дәлелдей ала ма?",pages:"152–162, 187–192"},
 medieval_city_culture:{cards:[card("craft","Шеберхана","Бұйым жасайтын орта."),card("grain","Базар","Өнімді айырбастау мен өткізу ортасы."),card("vessel","Тұрғын орын","Күнделікті өмірдің іздері сақталуы мүмкін.")],question:"Шеберхана мен базар қалдықтары шаруашылықтың әртүрлі қандай әрекеттерін көрсетеді?",pages:"103–108, 125, 152–157"},
 turkic_thinkers:{cards:[card("music","Әл-Фараби","Философия, ғылым және музыка жөніндегі мұра."),card("document","Баласағұни","«Құтты білік»: басқару мен адамгершілік."),card("document","Қашғари","Түркі тілдерін зерттеуге арналған жазба мұра.")],question:"Басқару туралы еңбекті тілдер сөздігімен алмастыру неліктен автор мен мазмұнды шатастырады?",pages:"158–162"},
 kazakh_social_stratification:{cards:[card("document","Сұлтан","Әулеттік орын мен тектік құқық."),card("voice","Би","Құқықтық білім мен қоғамдық бедел."),card("saddle","Батыр","Әскери ерлікпен байланысты қоғамдық бедел.")],question:"Беделдің үш негізін бір ғана мұрагерлік ережеге сыйғызуға бола ма?",pages:"146–150"},
 pastoral_economy:{cards:[card("tent","Қыстау","Қысқы қоныс; төмендегі пішін нақты құрылыс үлгісі емес."),card("grain","Көктеу","Көктемгі жайылым кезеңі."),card("livestock","Жайлау","Жазғы жайылым мен қоныс.")],question:"Маусымға бейімделген көшті ретсіз қозғалыстан қандай белгі ажыратады?",pages:"92–103"},
 kazakh_material_culture_16_17:{cards:[card("tent","Киіз үй","Көшпелі тұрмысқа бейімделген баспана қызметі."),card("saddle","Ат әбзелі","Қозғалысқа арналған бұйымдар."),card("vessel","Ыдыс","Күнделікті тұрмысқа арналған заттар.")],question:"Ұқсас кейінгі затты XVI–XVII ғасырларға жатқызу үшін қызметінен басқа не қажет?",pages:"179–186"},
 kazakh_spiritual_culture_16_17:{cards:[card("voice","Ауыз әдебиеті","Сөз арқылы сақталған мұра."),card("voice","Сенім","Дүниетанымның бір арнасы."),card("document","Кейінгі тіркеу","Ауызша мұраның жазбаға түсуі оның басталған мезгілімен бірдей емес.")],question:"Айтылған дәуір мен жазылып алынған мерзімді неге бөлек тіркейміз?",pages:"163–178, 187–192"},
 literature_16_17:{cards:[card("voice","Жыр және толғау","Ауызша жеткізілетін әдеби дәстүр."),card("document","Дулати","«Тарих-и Рашиди»: тарихи мәлімет."),card("document","Жалайыри","«Жамиғат-тауарих»: тарихи жазба мұра.")],question:"Шығарманың жазылған жылын онда баяндалған барлық оқиғаға қолдануға бола ма?",pages:"163–170"},
 akyn_zhyrau_tradition:{cards:[card("voice","Жырау","Толғау арқылы қоғамдық ой айтатын тұлға."),card("document","Толғау","Елдік, ерлік, адамгершілік туралы көркем ой."),card("voice","Тыңдаушы орта","Мұраның ауызша таралуына қатысады.")],question:"Көркем толғаудың міндеті оқиғаның сөзбе-сөз хаттамасынан несімен ерекшеленеді?",pages:"163–170"},
 traditional_musical_arts:{cards:[card("voice","Ән","Дауыс арқылы орындалатын музыкалық мұра."),card("music","Күй","Аспаптық музыкалық шығарма."),card("music","Домбыра","Шертпелі аспап; бейне тек қызметті түсіндіреді.")],question:"Орындау түрі мен аспап атауын неге бір ұғым ретінде қолданбаймыз?",pages:"179–182"},
 akyn_zhyrau_18:{cards:[card("voice","Бұқар жырау","XVIII ғасырдағы жыраулық дәстүрдің белгілі өкілі."),card("document","Ел бірлігі","Қоғамдық тақырып; көркем пікір толық санақ емес."),card("voice","Ауызша жеткізу","Кейін жазылған нұсқаның мерзімін бөлек тексер.")],question:"Кейінгі жазба нұсқа мен XVIII ғасырдағы қоғамдық ойды қандай екі мерзіммен сипаттар едің?",pages:"163–170, 179–182"},
 kazakh_applied_arts:{cards:[card("craft","Материал","Киіз, ағаш, металл, тері: өңдеудің негізі."),card("vessel","Қызмет","Бұйымның тұрмыстық қажеті."),card("craft","Безендіру","Ою-өрнек пен көркем талғам; жалғыз өрнек авторды дәлелдемейді.")],question:"Қызметі бірдей екі бұйымның материалы мен безендірілуін қалай бөлек салыстырасың?",pages:"182–186"},
};
function Illustration({kind}:{kind:Kind}){
 const shapes:Record<Kind,ReactNode>={
  livestock:<><path d="M20 59 Q28 34 66 47 L81 32 L92 34 L87 52 L72 57 M26 55 L25 76 M42 57 L43 77 M67 56 L69 76 M23 45 L13 36"/><circle cx="86" cy="39" r="1"/></>,
  grain:<><path d="M60 78 V18 M60 31 Q37 31 37 19 Q57 17 60 31 M60 45 Q82 45 82 32 Q64 31 60 45 M60 59 Q37 59 37 46 Q56 45 60 59"/></>,
  craft:<><path d="M28 26 H88 V73 H28 Z M36 34 H80 M36 44 H80 M36 54 H80 M36 64 H80 M44 26 V73 M58 26 V73 M72 26 V73"/></>,
  saddle:<><path d="M24 62 Q35 27 41 52 Q59 68 82 48 Q89 32 97 64 M25 63 Q61 80 96 64 M39 57 V78 M80 55 V78"/></>,
  tent:<><path d="M23 72 V48 Q58 19 95 48 V72 Z M23 48 H95 M50 72 V52 H68 V72 M49 31 H69"/></>,
  vessel:<><path d="M45 23 H75 L70 36 Q97 58 78 78 H42 Q23 59 50 36 Z M38 58 H82"/></>,
  document:<><path d="M29 17 H81 L93 29 V82 H29 Z M81 17 V30 H93 M40 42 H80 M40 54 H75 M40 66 H79"/></>,
  voice:<><path d="M29 39 Q41 26 48 39 V63 Q41 77 29 63 Z M55 40 Q69 51 55 63 M69 31 Q94 51 69 74"/></>,
  music:<><path d="M55 16 H67 V50 Q89 59 76 77 Q62 88 47 77 Q33 60 55 50 Z M59 16 V71 M63 16 V71 M53 61 H69"/></>,
 };
 return <svg viewBox="0 0 120 96" role="img" aria-label="Қызметті түсіндіретін авторлық шартты бейне; тарихи экспонат емес"><g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">{shapes[kind]}</g></svg>;
}
export function HistoryCulturePanel({id,language}:{id:string;language:HubLanguage}){
 const [selected,setSelected]=useState<number|null>(null),model=models[id];if(!model)return null;
 return <section className="ha-culture" data-history-culture={id}><h3>{tr(language,"Мәдениет: нысан, тәжірибе, қызмет","Культура: объект, практика, функция")}</h3><p>{model.question}</p><div className="ha-culture-grid">{model.cards.map((c,i)=><button type="button" key={i} onClick={()=>setSelected(i)} aria-pressed={selected===i}><Illustration kind={c.kind}/><strong>{c.label}</strong></button>)}</div>{selected!==null&&<p role="status">{model.cards[selected].label} · {model.cards[selected].detail}</p>}<details><summary>ⓘ {tr(language,"Бейнелердің түрі және дерегі","Тип изображений и источник")}</summary><p>{tr(language,"Авторлық шартты бейнелер — қызметтерді салыстыруға арналған. Нақты дәуірдегі пішінді, музей затын, түпнұсқа құжатты немесе тұлғаның келбетін көрсетпейді.","Оригинальные условные изображения для сравнения функций. Не изображают точную форму предмета эпохи, музейный экспонат, оригинальный документ или внешность личности.")}</p><p>{model.pages} {tr(language,"бет","страницы")}</p></details></section>;
}
export const historyCultureSkills=Object.keys(models);
