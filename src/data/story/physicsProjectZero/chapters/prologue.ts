import type { StoryChapter, StoryScene } from '../../../../types/story';
import type { EpisodeZeroBeat } from '../../../../utils/episodeZero';
const beats: { beat: EpisodeZeroBeat; title: string; speaker: string; line: string; type: StoryScene['type'] }[] = [
  { beat: 'blackout', title: 'Қайта қосылу', speaker: 'aria', line: 'Қайта қосылу… Зерттеу модулі 03 жауап беріп жатыр.', type: 'cinematic' },
  { beat: 'look', title: 'Айналаңа қара', speaker: 'kai', line: 'Естіп тұрсың ба? Жақсы. Бөлмені қарап шық — бір нәрсе істен шыққан.', type: 'observation' },
  { beat: 'power', title: 'Жарықты қайтар', speaker: 'aria', line: 'Үш модульді ұяларына ретімен жалға. Содан кейін қуатты қос.', type: 'drag_interaction' },
  { beat: 'activate', title: 'Кішкентай серік', speaker: 'kai', line: 'Міне, жарық бар. Енді платформаны түртіп, дронды оятайық.', type: 'interactive_simulation' },
  { beat: 'observe', title: 'Не өзгерді?', speaker: 'aria', line: 'Дронның бастапқы және соңғы орнын бақыла. Не өзгергенін байқадың ба?', type: 'observation' },
  { beat: 'paths', title: 'Бір мекен. Екі маршрут.', speaker: 'aria', line: 'Дронды екі түрлі маршрутпен бір белгіге жеткіз. Іздерін салыстыр.', type: 'interactive_simulation' },
  { beat: 'drag', title: 'Бағытты сез', speaker: 'kai', line: 'Енді басқару сенде. Дронды жарық белгіге апар.', type: 'drag_interaction' },
  { beat: 'challenge', title: 'Қозғалыстың дәлелі', speaker: 'aria', line: 'Не байқадың? Бастапқы орын, соңғы орын және қорытындыны ретімен жина.', type: 'evidence' },
  { beat: 'anomaly', title: 'Бірдеңе өзгерді', speaker: 'kai', line: 'Сынақты тағы бір рет қосшы. Дрон… сәл оғаш көрінді.', type: 'cinematic' },
  { beat: 'zero', title: 'ZERO EVENT', speaker: 'aria', line: 'Бұл жай ғана ақау емес. NEXUS-тың басқа секторлары да жауап бермей жатыр.', type: 'chapter_result' },
];
export const PROLOGUE_CHAPTER: StoryChapter = {
  id: 'ch_00_prologue', chapterNumber: 0, code: 'EPISODE 00', title: 'Ояну', subtitle: 'ZERO EVENT',
  locationName: 'NEXUS · Зерттеу модулі 03', iconName: 'Sparkles', topicId: 'physics_intro',
  learningTarget: 'Қозғалысты бақылау, орын мен бағытты ажырату, әртүрлі жолдың бір соңғы орынға апаратынын байқау',
  estimatedMinutes: 7, xpReward: 30, isPlayable: true,
  missions: [{ id: '0.1', title: 'ZERO EVENT', skillIds: ['observation', 'position', 'trajectory', 'direction', 'evidence'], estimatedMinutes: 7, sceneIds: beats.map(({ beat }) => `ep00_${beat}`), checkpoint: true }],
  scenes: beats.map(({ beat, title, speaker, line, type }, index) => ({
    id: `ep00_${beat}`, type, episodeZero: beat, title, characterId: speaker, speakerText: line,
    world: 'academy', missionId: '0.1', isCheckpoint: ['power', 'paths', 'challenge', 'anomaly'].includes(beat),
    ...(index < beats.length - 1 ? { nextSceneId: `ep00_${beats[index + 1].beat}` } : {}),
  })),
};
