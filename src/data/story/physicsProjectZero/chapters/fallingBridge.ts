import type { StoryChapter, StoryScene } from '../../../../types/story';
import { BRIDGE_BEATS, type BridgeBeat } from '../../../../utils/fallingBridge';

export const BRIDGE_DIALOGUE: Record<BridgeBeat, {title:string; speaker:'kai'|'aria'; emotion:string; line:string; reply:string}> = {
  tilt: {title:'THE TILT',speaker:'kai',emotion:'worried',line:'Көпірдің үстінде адамдар бар! Неге ол жай құламайды?!',reply:'ARIA · Күш қай жерде әсер ететіні маңызды. Бірдей жүкті тірекке жақын және шетке қойып көр.'},
  load: {title:'MOVE THE LOAD',speaker:'aria',emotion:'focused',line:'Жүктің орны өзгерсе, оның әсері де өзгереді.',reply:'Модульді солға жылжыт. Оң жақтағы қауіпті әсерді азайт.'},
  lever: {title:'LEVER EFFECT',speaker:'aria',emotion:'analyzing',line:'Күштің әсері тірекке дейінгі қашықтыққа да байланысты.',reply:'Сервис итергішінің күші өзгермейді: 40 кН. Әсер нүктесін алыстат; оң жақтағы 240 кН·м әсерді теңгер.'},
  core: {title:'BALANCE POINT',speaker:'aria',emotion:'focused',line:'Жүктің жалпы тепе-теңдік нүктесі өзгерді.',reply:'BALANCE CORE — палуба мен барлық жүктің масса центрі. Жарық нүктені орталық қауіпсіз аймаққа әкел.'},
  cable: {title:'CABLE FAILURE',speaker:'kai',emotion:'shouting',line:'ARIA! ТРОС ҮЗІЛДІ!',reply:'ARIA · Қалған тік тростарды теңгер. Оң арнаның шегі — 120 кН. Жоғары күштер салмақты да, айналу әсерін де теңгеруі керек.'},
  ghost: {title:'GHOST INTERFERENCE',speaker:'kai',emotion:'shouting',line:'ОЛ КӨПІРДІ ҚҰЛАТҚЫСЫ КЕЛЕДІ!',reply:'ARIA · Жоқ… Ол біздің не істейтінімізді бақылап отыр. Қашықтан басқаруды оқшаула, резервтік тіректі қос.'},
  bus: {title:'THE BUS',speaker:'kai',emotion:'urgent',line:'Оларға жол аш!',reply:'ARIA · Артқа жол жабық. Қарсы жүкті солға жылжыт және қарсы тіректі қос. Уақытша тұрақтанса, автоматты жүйе модульге жол ашады.'},
  stakes: {title:'TOO LATE?',speaker:'aria',emotion:'worried',line:'Енді адамдар қауіпсіз. Бірақ көпір құласа, төмендегі энергия желісі үзіледі.',reply:'KAI · Онда кетейік! …Тоқта. NEXUS желісін де сақтаймыз.'},
  counterweight: {title:'COUNTERWEIGHT',speaker:'aria',emotion:'analyzing',line:'Сервис блогын қарсы салмақ ретінде қолдан.',reply:'Қандай блок? Қай жерге? Қай бекітпе? Оң жақтағы зақымдалған 4 т секцияны сол жақтағы жүкпен теңгер.'},
  balance: {title:'PERFECT BALANCE',speaker:'aria',emotion:'calm',line:'Екі тіректі синхронда. Күш пен момент қатар теңгерілсін.',reply:'Бекіткен қарсы салмағың орнында қалады. Палуба: 12 т; оң секция: 4 т, x=+6 м. Тіректер x=±4 м. Тепе-теңдікті 3 секунд ұста.'},
  log: {title:'WHAT GHOST WANTED',speaker:'kai',emotion:'surprised',line:'Ол мұның бәрін алдын ала есептеген бе?',reply:'ARIA · Иә. Бірақ бір нәрсе өзгерді. KAI · Не? ARIA · Біз.'},
  below: {title:'BELOW THE BRIDGE',speaker:'kai',emotion:'quiet',line:'Бұл оның қуат көзі ме?',reply:'ARIA · Немесе… одан да маңызды нәрсе. Көпір астындағы энергия аномалиясын аш.'},
};
const scenes: StoryScene[] = BRIDGE_BEATS.map((fallingBridge, i) => ({
  id:`fb_${fallingBridge}`, fallingBridge, title:BRIDGE_DIALOGUE[fallingBridge].title,
  characterId:BRIDGE_DIALOGUE[fallingBridge].speaker, speakerText:BRIDGE_DIALOGUE[fallingBridge].line,
  narration:[BRIDGE_DIALOGUE[fallingBridge].reply], world:'bridge',
  type:fallingBridge==='below'?'chapter_result':'interactive_simulation',
  missionId:`5.${Math.min(7,Math.floor(i*7/12)+1)}`,
  isCheckpoint:['cable','counterweight','balance'].includes(fallingBridge),
  nextSceneId:BRIDGE_BEATS[i+1]?`fb_${BRIDGE_BEATS[i+1]}`:undefined,
}));
const skills = [['torque','lever'],['center_of_mass','stability'],['tension','normal'],['support_force','force_equilibrium'],['counterweight','rotational_equilibrium'],['force_equilibrium','torque'],['physical_prediction','infrastructure']];
export const FALLING_BRIDGE_CHAPTER: StoryChapter = {
  id:'ch_05_forces',chapterNumber:5,code:'CH-05',title:'Құлайтын көпір',subtitle:'FALLING BRIDGE / BALANCE CORE',
  locationName:'NEXUS · Екі сектор арасындағы көпір',iconName:'Layers',topicId:'forces',
  learningTarget:'Күш моменті · күш иіні · масса центрі · тепе-теңдік · трос керілуі · тірек күші · қарсы салмақ',
  estimatedMinutes:12,xpReward:80,isPlayable:true,scenes,
  missions:skills.map((skillIds,i)=>({id:`5.${i+1}`,title:['Күштің орны','BALANCE CORE','Трос апаты','Жолаушылар','Қарсы салмақ','Тепе-теңдік','GHOST болжамы'][i],skillIds,estimatedMinutes:i===3?1:2,sceneIds:scenes.filter(s=>s.missionId===`5.${i+1}`).map(s=>s.id),checkpoint:scenes.some(s=>s.missionId===`5.${i+1}`&&s.isCheckpoint)})),
};
