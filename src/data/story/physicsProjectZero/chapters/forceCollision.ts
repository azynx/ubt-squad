import type { StoryChapter, StoryScene } from '../../../../types/story';
import { FORCE_BEATS, type ForceBeat } from '../../../../utils/forceCollision';
export const FORCE_DIALOGUE: Record<ForceBeat,[string,'aria'|'kai',string,string,string]> = {
  warning:['IMPACT WARNING','kai','panicked','ОЛАРДЫҢ АЛДЫНДА АДАМДАР БАР!','ARIA · Тежегіш жүйесі жауап бермейді. Қозғалысты тоқтату үшін күштердің балансын өзгерту керек.'],
  lines:['FORCE LINES','aria','focused','Бір күш емес. Барлық күштердің нәтижесі маңызды.','Оңға 1200 Н. Сол магнитті 600 Н-ға жеткіз. Қорытқы күш пен қозғалысты бақыла.'],
  balance:['BALANCE','kai','surprised','Неге тоқтамады?! Күштер тең ғой!','ARIA · Күштер теңессе, қозғалыс бірден жоғалмайды. Екінші магнитпен сол жақ күшті 1200 Н-ға жеткіз.'],
  mass:['TOO HEAVY','aria','analyzing','Бірдей күш. Әртүрлі масса.','Бір контрол — екі модуль. 600–1200 Н импульсті сына. Жеңіл: 200 кг; ауыр: 1200 кг.'],
  split:['SPLIT THE FORCE','kai','shouting','ҮШЕУІ БІРДЕЙ?!','Қуат қоры 2000 Н. Массалар: 800 / 700 / 500 кг. v=4 м/с. Әр жолда 8 м ғана бар. Үшеуін 4 с ішінде тоқтат.'],
  friction:['FRICTION RUN','kai','surprised','Біз оған тиіскен жоқпыз ғой.','ARIA · Бет оны тежеп жатыр. v=8 м/с, қауіпсіз алаң 12 м. Тегіс rail немесе кедір-бұдыр maintenance surface таңда.'],
  reaction:['REACTION','kai','worried','ARIA, дронды неге кері лақтырды?!','ARIA · Ол денеге күш түсірді. Дене де оған күш түсірді. 600 Н күш — екі бөлек денеге.'],
  ghost:['GHOST TAKES CONTROL','aria','alarmed','KAI! Ол күш векторларын ауыстырып жатыр!','KAI · ОНДА БАСҚАРУДЫ ҚАЙТАРЫП АЛ! Журналдағы бағыттар: A → 600 Н; B ← 300 Н; C ← 300 Н. Өзгерген екеуін қайтар.'],
  collision:['COLLISION COURSE','kai','shouting','СОЛ ЖАҚ! ОЛАР СОҚТЫҒЫСАДЫ!','Бірінші: 1200 кг, v=6 м/с →. Екінші: 1000 кг, v=6 м/с ←. 3 с ішінде бірінші модульді ≥2 м бүйірге шығар, екіншісін үйкеліспен теже.'],
  world:['USE THE WORLD','aria','focused','Күшті ғана емес. Ортаны пайдалан.','A — шероховатая алаң; B — бүйірлік жол; C — тең күштер. C әлі қозғалады: соңында авариялық тежегішті қос.'],
  silence:['THE SILENCE','kai','tired','Бітті ме?..','ARIA · Жоқ. Журналды аш. GHOST секторды ғана емес, біздің күшке жауабымызды тексерген.'],
  bridge:['THE BRIDGE','aria','serious','Келесі нысана табылды.','NEXUS BRIDGE · STRUCTURAL LOAD ANOMALY. Координатаны сақтап, тіректі бақыла.'],
};
const scenes:StoryScene[]=FORCE_BEATS.map((forceCollision,i)=>({id:`fc_${forceCollision}`,forceCollision,title:FORCE_DIALOGUE[forceCollision][0],characterId:FORCE_DIALOGUE[forceCollision][1],speakerText:FORCE_DIALOGUE[forceCollision][3],narration:[FORCE_DIALOGUE[forceCollision][4]],world:'tower',type:i===11?'chapter_result':'interactive_simulation',missionId:`4.${Math.floor(i/2)+1}`,isCheckpoint:[2,4,7,9,11].includes(i),nextSceneId:FORCE_BEATS[i+1]?`fc_${FORCE_BEATS[i+1]}`:undefined}));
export const FORCE_COLLISION_CHAPTER:StoryChapter={id:'ch_04_newton',chapterNumber:4,code:'CH-04',title:'Күштер қақтығысы',subtitle:'FORCE COLLISION',locationName:'NEXUS · CARGO SECTOR',iconName:'ShieldAlert',topicId:'newton_laws',learningTarget:'Күш · қорытқы күш · инерция · масса · үдеу · үйкеліс · әрекет және қарсы әрекет',estimatedMinutes:14,xpReward:80,isPlayable:true,scenes,missions:[
  ['Қауіп сигналы',['net_force','force_vectors']],['Инерция және масса',['inertia','newton_first','newton_second','mass','force_acceleration']],['Қуат және үйкеліс',['power_balance','sliding_friction','friction_direction']],['Қарсы әсер',['newton_third','force_body','force_vectors']],['Секторды құтқару',['net_force','equilibrium','sliding_friction']],['LAW BREAKER',['force_response','motion_prediction']],
].map(([title,skills],i)=>({id:`4.${i+1}`,title:title as string,skillIds:skills as string[],estimatedMinutes:2,sceneIds:scenes.slice(i*2,i*2+2).map(s=>s.id),checkpoint:scenes.slice(i*2,i*2+2).some(s=>s.isCheckpoint)}))};
