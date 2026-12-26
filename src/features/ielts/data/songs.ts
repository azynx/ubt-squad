// «SQUAD Songs»: 6 original course grammar tracks + 44 iconic world hits across 8 favorite artists (50 songs total).
// Key words are marked with {curly braces}: they become the gaps in the game.
// Original audio: /ielts/songs/<id>.mp3; hit songs stream official 30s Apple iTunes previews + YouTube full-track embed.
import { SONGS_HITS_A } from './songsHitsA';
import { SONGS_HITS_B } from './songsHitsB';
import { SONGS_SYNCED_LRC } from './songsSyncedLrc';
import type { Song, SongLine } from './songTypes';

export type { Song, SongLine };

const W = (ru: string, kk: string) => [ru, kk] as const;
const L = (text: string, section?: string): SongLine => ({ text, section });

export const ORIGINAL_SONGS: Song[] = [
  {
    id: 'every-morning', cefr: 'A1', title: 'Every Morning',
    grammar: W('Present Simple: I wake up / she doesn\'t / Do you…?', 'Present Simple: I wake up / she doesn\'t / Do you…?'),
    about: W('Весёлая песня про утро: распорядок дня и Present Simple.', 'Таң туралы көңілді ән: күн тәртібі және Present Simple.'),
    style: 'Upbeat acoustic pop, 100 BPM, bright ukulele and claps, friendly female vocal',
    audio: true,
    times: [8.84, 13.46, 19.08, 23.02, 28.02, 32.76, 37.7, 42.42, 48, 51.66, 56.52, 61.74, 67.48, 71.06, 76.08, 80.76, 95.94, 99.84],
    lines: [
      L('I {wake} up at seven, I {open} my eyes', 'Verse 1'),
      L('The sun {comes} in, it\'s a bright blue sky'),
      L('My mother {makes} tea, my father {reads}'),
      L('My little brother never {listens} to me'),
      L('Every morning, every day', 'Chorus'),
      L('I {get} up and I\'m on my way'),
      L('Every morning, rain or shine'),
      L('I {go} to school and I\'m feeling fine'),
      L('She {doesn\'t} like Mondays, he {doesn\'t} like rain', 'Verse 2'),
      L('We {take} the bus, we {don\'t} take the train'),
      L('{Do} you like music? Yes, I {do}'),
      L('I {sing} in the morning, how about you?'),
      L('Every morning, every day', 'Chorus'),
      L('I {get} up and I\'m on my way'),
      L('Every morning, rain or shine'),
      L('I {go} to school and I\'m feeling fine'),
      L('Every morning, rain or shine', 'Outro'),
      L('I {go} to school and I\'m feeling fine'),
    ],
  },
  {
    id: 'have-you-ever', cefr: 'A2', title: 'Have You Ever',
    grammar: W('Present Perfect: ever / never / just / already / yet / for / since', 'Present Perfect: ever / never / just / already / yet / for / since'),
    about: W('Песня про опыт: что ты уже видел и где никогда не был.', 'Тәжірибе туралы ән: не көрдің, қайда ешқашан болмадың.'),
    style: 'Warm indie pop, 92 BPM, acoustic guitar and soft drums, gentle male vocal',
    audio: true,
    times: [9.84, 13.26, 15.84, 20.9, 23.82, 28.98, 33.82, 38.96, 45.46, 49.66, 54.88, 60.18, 65.04, 68.8, 73.48, 78.94],
    lines: [
      L('{Have} you ever {seen} the snow on the mountains?', 'Verse 1'),
      L('{Have} you ever {swum} in a cold blue lake?'),
      L('I\'ve {never} {been} to London, I\'ve {never} {flown} so high'),
      L('But I\'ve {seen} the stars above the steppe at night'),
      L('Have you {ever}, have you {ever}', 'Chorus'),
      L('Felt the world was in your hand?'),
      L('I {have}, I {have}, and I\'m not the same'),
      L('Since I {started} learning, since I {made} a plan'),
      L('I\'ve {just} {finished} my homework, I\'ve {already} read the book', 'Verse 2'),
      L('But I {haven\'t} {found} the answer {yet}, so give it one more look'),
      L('We\'ve {known} each other {for} three years, {since} the very first day'),
      L('Have you ever had a friend who never goes away?'),
      L('Have you {ever}, have you {ever}', 'Chorus'),
      L('Felt the world was in your hand?'),
      L('I {have}, I {have}, and I\'m not the same'),
      L('Since I {started} learning, since I {made} a plan'),
    ],
  },
  {
    id: 'this-time-tomorrow', cefr: 'A2', title: 'This Time Tomorrow',
    grammar: W('Будущее: going to / will / might / Present Continuous для планов', 'Келер шақ: going to / will / might / жоспарға Present Continuous'),
    about: W('Песня о планах на завтра: три способа сказать о будущем.', 'Ертеңгі жоспар туралы ән: болашақ туралы айтудың үш тәсілі.'),
    style: 'Energetic pop rock, 120 BPM, electric guitar and driving drums, confident female vocal',
    audio: true,
    times: [8.14, 12.86, 16.24, 20.56, 23.92, 28.52, 32.02, 35.94, 62.68, 66.98, 70.82, 74.82, 78.9, 83.34, 86.84, 90.88],
    lines: [
      L('I\'m {going} {to} study, I\'m {going} {to} try', 'Verse 1'),
      L('I\'m not giving up, I\'m not saying goodbye'),
      L('The phone is ringing, I\'ll {get} it, I\'ll {see}'),
      L('Maybe it\'s the news that is waiting for me'),
      L('This time tomorrow, where {will} I be?', 'Chorus'),
      L('I\'m {meeting} my friends at a quarter past three'),
      L('It {might} rain, it {might} shine, I don\'t know the way'),
      L('But I {will} be ready for a brand new day'),
      L('Look at the clouds, it\'s {going} to snow', 'Verse 2'),
      L('Pack your bag or we\'ll {be} late, let\'s go'),
      L('The train {leaves} at nine, the ticket\'s in my hand'),
      L('Tomorrow I\'m {flying} to a different land'),
      L('This time tomorrow, where {will} I be?', 'Chorus'),
      L('I\'m {meeting} my friends at a quarter past three'),
      L('It {might} rain, it {might} shine, I don\'t know the way'),
      L('But I {will} be ready for a brand new day'),
    ],
  },
  {
    id: 'if-i-could-fly', cefr: 'B1', title: 'If I Could Fly',
    grammar: W('Second Conditional: If I had…, I would… / If I were you', 'Second Conditional: If I had…, I would… / If I were you'),
    about: W('Мечтательная песня про «если бы»: воображаемые ситуации.', '«Егер» туралы арманшыл ән: ойдан шығарылған жағдайлар.'),
    style: 'Dreamy synth pop, 96 BPM, soft pads and piano, airy female vocal',
    audio: true,
    times: [10.96, 14.82, 18.98, 21.56, 24.84, 27.96, 34.56, 40.78, 49.98, 53.28, 56.68, 63.2, 66.68, 69.8, 74.82, 78.86, 85.58, 91.82],
    lines: [
      L('If I {had} a little more time', 'Verse 1'),
      L('I {would} read every book, every line'),
      L('If I {were} you, I {wouldn\'t} wait'),
      L('The door is open, don\'t be late'),
      L('If I {could} fly, I {would} go', 'Chorus'),
      L('Over the steppe and the mountains of snow'),
      L('If I {knew} the words, I {would} say'),
      L('Everything I feel today'),
      L('If the city {had} more trees', 'Verse 2'),
      L('We {would} breathe a cooler breeze'),
      L('What {would} you do if you {won} the game?'),
      L('Would you change, or stay the same?'),
      L('It\'s only a dream, but dreams are a start', 'Bridge'),
      L('If I {didn\'t} dream, I\'d lose my heart'),
      L('If I {could} fly, I {would} go', 'Chorus'),
      L('Over the steppe and the mountains of snow'),
      L('If I {knew} the words, I {would} say'),
      L('Everything I feel today'),
    ],
  },
  {
    id: 'i-wish-id-known', cefr: 'B1', title: 'I Wish I\'d Known',
    grammar: W('I wish / Third Conditional / should have / used to', 'I wish / Third Conditional / should have / used to'),
    about: W('Спокойная песня о сожалениях и о том, как двигаться дальше.', 'Өкініш және алға жүру туралы сабырлы ән.'),
    style: 'Slow piano ballad, 76 BPM, piano and light strings, emotional male vocal',
    audio: true,
    times: [12.32, 17, 22.34, 31.24, 37.72, 43.1, 49.02, 56.62, 63, 69.4, 76.06, 82.64, 114.64, 120.06, 125.98, 133.54],
    lines: [
      L('I {wish} I {had} {known} what I know today', 'Verse 1'),
      L('I {would} {have} {said} the words I was afraid to say'),
      L('If I {had} {listened}, if I {had} {tried}'),
      L('I {wouldn\'t} {have} {stood} alone outside'),
      L('But I can\'t go back, so I\'m moving on', 'Chorus'),
      L('I {should} {have} {called}, but the moment\'s gone'),
      L('I {wish} I {could} turn the clock around'),
      L('Now I\'m standing on new ground'),
      L('We {used} to talk till the morning light', 'Verse 2'),
      L('I {wasn\'t} {used} to saying goodnight'),
      L('Now I\'m {getting} used to a quiet room'),
      L('Every ending is a door to something new'),
      L('But I can\'t go back, so I\'m moving on', 'Chorus'),
      L('I {should} {have} {called}, but the moment\'s gone'),
      L('I {wish} I {could} turn the clock around'),
      L('Now I\'m standing on new ground'),
    ],
  },
  {
    id: 'band-seven', cefr: 'B2', title: 'Band Seven',
    grammar: W('Связки: although, despite, however, therefore, whereas, as a result', 'Байланыстырғыштар: although, despite, however, therefore, whereas, as a result'),
    about: W('Гимн подготовки к IELTS: связки из Writing и Speaking в припеве.', 'IELTS-ке дайындық гимні: Writing пен Speaking байланыстырғыштары қайырмада.'),
    style: 'Motivational hip-hop pop, 95 BPM, punchy beat and piano, rhythmic male rap verses and a sung female chorus',
    audio: true,
    times: [10.04, 12.14, 14.82, 17.12, 19.14, 23.5, 34.8, 39.72, 44.9, 50.56, 55.14, 59.3, 62.26, 67.6, 76.86, 81.45, 86.04, 91.36],
    lines: [
      L('{Although} it\'s late and my eyes are tired', 'Verse 1'),
      L('I write one more essay, I\'m still inspired'),
      L('{Despite} the stress, {despite} the rain'),
      L('I take a breath and I start again'),
      L('On the one hand it\'s hard, on the other it\'s mine', 'Pre-chorus'),
      L('{Therefore} I keep going, one line at a time'),
      L('Band seven, I\'m coming for you', 'Chorus'),
      L('{However} long it takes, I\'ll make it through'),
      L('{Not} {only} reading, {but} {also} the rest'),
      L('Listening, writing, speaking, I give my best'),
      L('{Whereas} last year I was scared to speak', 'Verse 2'),
      L('Now I talk for two minutes and my voice isn\'t weak'),
      L('The examiner smiles {in} {spite} {of} my fear'),
      L('{As} {a} {result}, my answer is clear'),
      L('Band seven, I\'m coming for you', 'Chorus'),
      L('{However} long it takes, I\'ll make it through'),
      L('{Not} {only} reading, {but} {also} the rest'),
      L('Listening, writing, speaking, I give my best'),
    ],
  },
];

function hydrateWithFullLrc(song: Song): Song {
  const synced = SONGS_SYNCED_LRC[song.id];
  if (!synced || synced.lines.length < 10) return song;
  return {
    ...song,
    durationSec: synced.durationSec,
    times: synced.times,
    lines: synced.lines.map((text, idx) => ({
      section: idx === 0 ? 'Full Synced Lyrics' : undefined,
      text,
    })),
  };
}

export const SONGS: Song[] = [
  ...ORIGINAL_SONGS,
  ...SONGS_HITS_A.map(hydrateWithFullLrc),
  ...SONGS_HITS_B.map(hydrateWithFullLrc),
];

export interface SongArtistMeta {
  id: string;
  name: string;
  emoji: string;
  tag: [string, string];
}

export const SONG_ARTISTS: SongArtistMeta[] = [
  { id: 'all', name: 'Все', emoji: '✨', tag: ['Все 50 песен', 'Барлық 50 ән'] },
  { id: 'ҰБТ SQUAD', name: 'ҰБТ SQUAD', emoji: '🎓', tag: ['Оригиналы курса', 'Курс түпнұсқалары'] },
  { id: 'Lana Del Rey', name: 'Lana Del Rey', emoji: '🌹', tag: ['Dream Pop', 'Dream Pop'] },
  { id: 'Steve Lacy', name: 'Steve Lacy', emoji: '🎸', tag: ['Indie R&B', 'Indie R&B'] },
  { id: 'Arctic Monkeys', name: 'Arctic Monkeys', emoji: '🇬🇧', tag: ['British Indie Rock', 'Британ рогы'] },
  { id: 'Sia', name: 'Sia', emoji: '💎', tag: ['Power Pop', 'Power Pop'] },
  { id: 'Michael Jackson', name: 'Michael Jackson', emoji: '👑', tag: ['King of Pop', 'Поп патшасы'] },
  { id: 'Akon', name: 'Akon', emoji: '🔥', tag: ['Classic R&B', 'Классик R&B'] },
  { id: 'The Weeknd', name: 'The Weeknd', emoji: '🌙', tag: ['Synth R&B', 'Synth R&B'] },
  { id: 'The Neighbourhood', name: 'The Neighbourhood', emoji: '🖤', tag: ['Alt Indie', 'Альт-инди'] },
];

export const songArtistName = (song: Song) => song.artist || 'ҰБТ SQUAD';

/** Plain text of a line without the gap markers. */
export const plainLine = (text: string) => text.replace(/[{}]/g, '');
