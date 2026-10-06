import type { StoryChapter, StoryScene } from '../../../../types/story';
import type { RunawayBeat } from '../../../../utils/runawayTrain';

const beats: [RunawayBeat, string, string, string, string][] = [
  ['route', 'ROUTE 02', 'aria', 'ROUTE 02 желісінде белгісіз ауытқу анықталды.', 'KAI · Бұл жолаушылар пойызы емес пе?'],
  ['observe', 'HOW FAST?', 'aria', 'Оның орнын бақыла.', 'Екі уақыт сәтіндегі пойыз орнын белгіле.'],
  ['compare', 'TWO TRAINS', 'aria', 'Қайсысы жылдамырақ?', 'Екі пойыз бір уақытта қозғалады. Алдымен бақыла, содан кейін таңда.'],
  ['formula', 'BUILD THE IDEA', 'aria', 'Бір секундта қанша жол жүргенін қалай табамыз?', 'ЖОЛ және УАҚЫТ модульдерін тиісті ұяға орналастыр.'],
  ['speed', 'EMERGENCY SPEED CHECK', 'kai', 'Жабық сектор жақындап келеді.', 'Соңғы өлшем: 10 секундта 300 метр. Диагностикалық жылдамдықты бапта.'],
  ['arrival', 'WILL IT REACH THE STATION?', 'aria', 'Егер жылдамдығы өзгермесе, пойыз қанша уақытта станцияға жетеді?', 'Станцияға 900 м. Қазіргі жылдамдық — 30 м/с. Перехват таймерін орнат.'],
  ['changing', 'SPEED IS NOT CONSTANT', 'kai', 'Бір секунд... ол бұрынғыдан тезірек кетіп барады.', 'ARIA · Жылдамдық өзгеріп жатыр. Бұрынғы болжам енді дәл емес.'],
  ['average', 'AVERAGE SPEED', 'aria', 'Телеметрияның бір бөлігі жоғалды. Толық сапарды қалпына келтір.', 'A → B: 200 м, 10 с. B → C: 400 м, 10 с. Барлық жол мен барлық уақытты біріктір.'],
  ['control', 'CONTROL ROOM', 'kai', 'Бұл ақау емес.', 'Үш модульді тексер: контактіні жалға, көрсеткіштерді салыстыр, бағыт арнасын қалпына келтір.'],
  ['junction', 'STOP THE TRAIN', 'aria', 'Жылдамдық 30 м/с деңгейінде тұрақтанды. Авариялық жолды дәл уақытында қос.', 'Бұрылысқа 300 м. Арна 7–9 секунд аралығында ашық. Пойыз бұрылысқа 10 секундта жетеді.'],
  ['safe', 'THE PASSENGERS ARE SAFE', 'aria', 'Пойыз тоқтады.', 'KAI · Жолаушылар қауіпсіз. Бірақ басқару журналында белгісіз файл бар.'],
  ['chase', 'CHASE SIGNAL', 'kai', 'Ол қашып барады!', 'ARIA · Бағытын анықтадым. ZERO SIGNAL FRAGMENT 02 табылды.'],
];
const scenes: StoryScene[] = beats.map(([runawayTrain, title, characterId, speakerText, line], i) => ({
  id: `rt_${runawayTrain}`, runawayTrain, title, characterId, speakerText, narration: [line], world: 'train',
  type: runawayTrain === 'chase' ? 'chapter_result' : 'interactive_simulation',
  nextSceneId: beats[i + 1] ? `rt_${beats[i + 1][0]}` : undefined,
  missionId: i < 4 ? '2.1' : i < 6 ? '2.2' : i < 8 ? '2.3' : i === 8 ? '2.4' : '2.5',
  isCheckpoint: ['arrival', 'control', 'safe'].includes(runawayTrain),
}));
export const RUNAWAY_TRAIN_CHAPTER: StoryChapter = {
  id: 'ch_02_velocity', chapterNumber: 2, code: 'CH-02', title: 'Бақылаудан шыққан пойыз',
  subtitle: 'RUNAWAY TRAIN · ROUTE 02', locationName: 'NEXUS · ROUTE 02', iconName: 'Train', topicId: 'velocity',
  learningTarget: 'Уақыт · жол · жылдамдық · орташа жылдамдық · қозғалысты болжау', estimatedMinutes: 10,
  xpReward: 60, isPlayable: true, scenes,
  missions: [
    { id: '2.1', title: 'Қозғалысты өлшеу', skillIds: ['speed', 'distance', 'time', 'units'], estimatedMinutes: 3, checkpoint: false, sceneIds: scenes.slice(0, 4).map(s => s.id) },
    { id: '2.2', title: 'Перехват уақыты', skillIds: ['arrival_time', 'uniform_motion'], estimatedMinutes: 2, checkpoint: true, sceneIds: scenes.slice(4, 6).map(s => s.id) },
    { id: '2.3', title: 'Толық сапар', skillIds: ['average_speed', 'motion_table'], estimatedMinutes: 2, checkpoint: false, sceneIds: scenes.slice(6, 8).map(s => s.id) },
    { id: '2.4', title: 'Бөгде команда', skillIds: ['diagnostic_comparison'], estimatedMinutes: 1, checkpoint: true, sceneIds: [scenes[8].id] },
    { id: '2.5', title: 'Авариялық жол', skillIds: ['motion_prediction'], estimatedMinutes: 2, checkpoint: true, sceneIds: scenes.slice(9).map(s => s.id) },
  ],
};
