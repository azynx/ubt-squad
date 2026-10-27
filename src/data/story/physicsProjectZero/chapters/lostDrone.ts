import type { StoryChapter, StoryScene } from '../../../../types/story';
import type { LostDroneBeat } from '../../../../utils/lostDrone';

const beats: [LostDroneBeat, string, string, string, string?][] = [
  ['signal', 'SIGNAL LOST', 'KAI', 'Дрон жоғалып кетті.', 'ARIA · Соңғы сигнал — төменгі NEXUS секторында.'],
  ['search', 'FIND THE SIGNAL', 'ARIA', 'Әлсіз импульстерді тексер. Дрон осы секторда.', 'Картаны саусақпен жылжыт. Сигналдарды басып көр.'],
  ['coordinate', 'WHERE IS IT?', 'ARIA', 'Оның орнын нақты көрсет.', 'Көше бойындағы белгіге маркер қой.'],
  ['moved', 'HE MOVED', 'KAI', 'Ол басқа жерде!', 'Екі уақыттағы орнын салыстыр.'],
  ['trail', 'FOLLOW THE TRAIL', 'ARIA', 'Камера жазбаларынан дронның ізін жина.', 'Уақыт белгілері бар кадрларды ретімен таңда.'],
  ['routes', 'TWO ROUTES', 'KAI', 'Екеуі де бір жерге келді. Сонда айырмашылығы не?', 'A-дан D-ға екі маршрутты жүргіз: тік көше және жабық секторды айналып өту.'],
  ['displacement', 'DISPLACEMENT', 'ARIA', 'Енді тек бастапқы және соңғы орынды қос.', 'A-дан D-ға бағытталған жебе жүргіз.'],
  ['platform', 'MOVING PLATFORM', 'KAI', 'Күте тұр... ол қозғалып жатыр ма, жоқ па?', 'Екі камераны да қосып көр. Дрон мен платформа бірдей жылдамдықпен қозғалады.'],
  ['track', 'TRACK THE DRONE', 'ARIA', 'Бір көріністе толық маршрутты қалпына келтір.', 'Ғимарат камерасы → бастапқы орын → соңғы орын → айналма жол → жебе.'],
  ['repair', 'LOST SECTOR', 'KAI', 'Таптық. Бірақ ол зақымданған.', 'Панельді аш. Контактіні жалға. Жадын іске қос.'],
  ['recording', 'THE RECORDING', 'KAI', 'Бұл жолаушылар желісі.', 'ARIA · Ол жерде қазір пойыз бар.'],
  ['complete', 'MISSION COMPLETE', 'ARIA', 'ZERO SIGNAL FRAGMENT 01 RECOVERED', 'Белгі зертханадан келмеген. Оның көзі — TRANSIT NETWORK / ROUTE 02.'],
];
const scenes: StoryScene[] = beats.map(([lostDrone, title, characterId, speakerText, line], i) => ({
  id: `ld_${lostDrone}`, lostDrone, title, characterId: characterId.toLowerCase(), speakerText, narration: line ? [line] : [],
  type: lostDrone === 'complete' ? 'chapter_result' : 'interactive_simulation', world: 'drone',
  missionId: i < 4 ? '1.1' : i < 7 ? '1.2' : i === 7 ? '1.3' : '1.4',
  nextSceneId: beats[i + 1] ? `ld_${beats[i + 1][0]}` : undefined,
  isCheckpoint: ['trail', 'platform', 'repair'].includes(lostDrone),
}));
export const LOST_DRONE_CHAPTER: StoryChapter = {
  id: 'ch_01_motion', chapterNumber: 1, code: 'CH-01', title: 'Қозғалыстың басталуы',
  subtitle: 'LOST DRONE · ZERO EVENT ізін тап', locationName: 'NEXUS · Төменгі транзит секторы',
  iconName: 'Compass', topicId: 'kinematics_basics', learningTarget: 'Координата · траектория · жол · орын ауыстыру · санақ денесі',
  estimatedMinutes: 10, xpReward: 50, isPlayable: true, scenes,
  missions: [
    { id: '1.1', title: 'Сигналды табу', skillIds: ['position', 'material_point'], estimatedMinutes: 2, checkpoint: false, sceneIds: scenes.slice(0, 4).map(s => s.id) },
    { id: '1.2', title: 'Маршрут ізі', skillIds: ['trajectory', 'path', 'displacement', 'scalar_vector'], estimatedMinutes: 3, checkpoint: true, sceneIds: scenes.slice(4, 7).map(s => s.id) },
    { id: '1.3', title: 'Екі бақылаушы', skillIds: ['reference_body', 'reference_frame', 'relative_motion'], estimatedMinutes: 2, checkpoint: true, sceneIds: [scenes[7].id] },
    { id: '1.4', title: 'Дронды қайтару', skillIds: ['direction', 'displacement'], estimatedMinutes: 3, checkpoint: true, sceneIds: scenes.slice(8).map(s => s.id) },
  ],
};
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
