import type { StoryChapter, StoryScene } from '../../../../types/story';
import { CHASE_BEATS, type ChaseBeat } from '../../../../utils/theChase';
const lines: Record<ChaseBeat, [string,string,string,string,string]> = {
  launch: ['ОН УХОДИТ','aria','focused','Сыртқы басқару сигналы әлі белсенді.','KAI · Онда ол әлі осында! Қуып жету керек!'],
  contact: ['FIRST CONTACT','kai','surprised','Үшеу?!','ARIA · Біреуі — негізгі сигнал. Қалғандары — жалған. Тең уақыттағы іздерді салыстыр.'],
  mistake: ['БІЗ ЖЫЛДАМЫРАҚ ЕДІК','kai','surprised','Қалай?! Біз жылдамырақ едік қой!','ARIA · Сен жылдамдықты салыстырдың. Бірақ оның қалай өзгеріп жатқанын емес.'],
  push: ['PUSH','aria','analyzing','Жетектің үш арнасын теңгер.','DRIVE жылдамдықтың өсуін арттырады. STABILITY ≥ 20, COOLING ≥ 15. Барлық қуат — 100.'],
  trace: ['TIME TRACE','aria','focused','Әр секунд сайын не өзгеріп жатыр?','18 → 22 → 26 → 30 м/с. Ізді жалғастыр.'],
  shortcut: ['THE SHORTCUT','aria','urgent','Жоқ. Оны артынан қуып жетпейміз.','Сервис жолы — 96 м. Бастапқы v — 18 м/с. 4 с ішінде жет; шығуда v ≤ 30 м/с. Режимді таңда.'],
  drop: ['THE DROP','kai','worried','ARIA… бұл маршрут жабық емес пе?!','ARIA · Үш секундтан кейін ашылады. Қақпаға 90 м, v = 24 м/с. Ашық аралық: 3.0–3.2 с. Тяганы ретте.'],
  brake: ['NEGATIVE ACCELERATION','aria','calm','Үдеу жылдамдықты тек арттырмайды.','Бұрылыста 3 с кейін v = 19 м/с болсын. Бастапқы v = 34 м/с. v →, a ←.'],
  decoy: ['DECOY','kai','shouting','Қайсысы?!','ARIA · Нағыз GHOST әр секундта +4 м/с қосады. 4 секунд ішінде оның ізін таны.'],
  signal: ['NO SIGNAL','aria','focused','Сигнал жоқ. Бірақ оның қозғалысын білеміз.','Соңғы v = 20 м/с, әр секундта +2 м/с; 4 с өтті. Бағыт →. Тоннельде пайда болатын орнын белгіле.'],
  intercept: ['INTERCEPT','kai','excited','Таптық!','Біздің жол — 80 м, v₀ = 16 м/с. GHOST: 120 м, тұрақты 30 м/с. Үдеуді және кездесу уақытын таңда. Шығуда v ≤ 25 м/с.'],
  empty: ['EMPTY','kai','focused','Бітті. Бірақ ішінде ешкім жоқ.','Тек таратқыш. Оны ашып, өшіріліп жатқан фрагментті сақта.'],
};
export const CHASE_DIALOGUE = lines;
const scenes: StoryScene[] = CHASE_BEATS.map((theChase,i) => ({
  id:`tc_${theChase}`, theChase, title:lines[theChase][0], characterId:lines[theChase][1], speakerText:lines[theChase][3], narration:[lines[theChase][4]],
  world:'pursuit', type:theChase==='empty'?'chapter_result':'interactive_simulation', missionId:`3.${Math.min(6,Math.floor(i/2)+1)}`,
  isCheckpoint:['push','shortcut','brake','signal','empty'].includes(theChase), nextSceneId:CHASE_BEATS[i+1]?`tc_${CHASE_BEATS[i+1]}`:undefined,
}));
export const THE_CHASE_CHAPTER: StoryChapter = {
  id:'ch_03_acceleration',chapterNumber:3,code:'CH-03',title:'Қуғын',subtitle:'THE CHASE / GHOSTLINE',locationName:'NEXUS · GHOSTLINE',iconName:'Activity',topicId:'acceleration',
  learningTarget:'Жылдамдықтың өзгеруі · үдеу · бірқалыпты үдеу · баяулау · қозғалысты болжау',estimatedMinutes:12,xpReward:70,isPlayable:true,scenes,
  missions:[['Сигнал ізі',['velocity_change']],['Қуғын жетегі',['acceleration_sign','power_balance']],['Уақыт ізі',['uniform_acceleration','velocity_equation','acceleration_calculation']],['Сервис желісі',['motion_prediction','deceleration']],['Жалған белгі',['acceleration_pattern','accelerated_displacement']],['Перехват',['interception','motion_prediction']]].map(([title,skills],i)=>({id:`3.${i+1}`,title:title as string,skillIds:skills as string[],estimatedMinutes:2,checkpoint:scenes.slice(i*2,i*2+2).some(s=>s.isCheckpoint),sceneIds:scenes.slice(i*2,i*2+2).map(s=>s.id)})),
};
