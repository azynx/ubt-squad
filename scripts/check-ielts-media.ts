// Verifies all 37 IELTS Cinema/Cartoon/K-Drama/Anime packs, all 50 SQUAD Songs,
// and asserts 100% bilingual (RU + KZ + Example) word lookup coverage across every single token.
import { CINEMA_ITEMS } from '../src/features/ielts/data/cinema/index';
import { SONGS, plainLine, songArtistName } from '../src/features/ielts/data/songs';
import { lookupWord } from '../src/features/ielts/data/wordLexicon';

const errors: string[] = [];

// 1) Cinema counts & invariants
const catCounts: Record<string, number> = { cartoon: 0, movie: 0, kdrama: 0, anime: 0 };
const cinemaIds = new Set<string>();

for (const item of CINEMA_ITEMS) {
  if (cinemaIds.has(item.id)) errors.push(`Duplicate cinema id: ${item.id}`);
  cinemaIds.add(item.id);
  catCounts[item.category] = (catCounts[item.category] || 0) + 1;

  if (!item.posterUrl || !item.posterUrl.startsWith('https://')) {
    errors.push(`Cinema ${item.id} missing https posterUrl`);
  }
  if (!item.localTitle || !item.localTitle[0]?.trim() || !item.localTitle[1]?.trim()) {
    errors.push(`Cinema ${item.id} missing bilingual localTitle`);
  }
  if (item.lines.length < 8) errors.push(`Cinema ${item.id} has < 8 lines (${item.lines.length})`);
  if (item.glossary.length < 8) errors.push(`Cinema ${item.id} has < 8 glossary items (${item.glossary.length})`);
  if (item.quiz.length !== 3) errors.push(`Cinema ${item.id} must have 3 quiz questions`);
  for (const [qi, q] of item.quiz.entries()) {
    if (q.options.length !== 4) errors.push(`Cinema ${item.id} Q${qi + 1} needs 4 options`);
    if (new Set(q.options).size !== 4) errors.push(`Cinema ${item.id} Q${qi + 1} has duplicate options`);
    if (q.answer < 0 || q.answer > 3) errors.push(`Cinema ${item.id} Q${qi + 1} invalid answer`);
  }
}

if (catCounts.cartoon !== 10) errors.push(`Expected 10 cartoons, got ${catCounts.cartoon}`);
if (catCounts.movie !== 20) errors.push(`Expected 20 movies, got ${catCounts.movie}`);
if (catCounts.kdrama !== 5) errors.push(`Expected 5 kdramas, got ${catCounts.kdrama}`);
if (catCounts.anime !== 2) errors.push(`Expected 2 anime, got ${catCounts.anime}`);

// 2) Songs counts & required artists
const requiredArtists = [
  'ҰБТ SQUAD',
  'Lana Del Rey',
  'Steve Lacy',
  'Arctic Monkeys',
  'Sia',
  'Michael Jackson',
  'Akon',
  'The Weeknd',
  'The Neighbourhood',
];
const artistCounts: Record<string, number> = {};
const songIds = new Set<string>();
for (const song of SONGS) {
  if (songIds.has(song.id)) errors.push(`Duplicate song id: ${song.id}`);
  songIds.add(song.id);
  const artist = songArtistName(song);
  artistCounts[artist] = (artistCounts[artist] || 0) + 1;
  if (song.lines.length < 8) errors.push(`Song ${song.id} has < 8 lines`);
  if (artist !== 'ҰБТ SQUAD' && (!song.artworkUrl || !song.artworkUrl.startsWith('https://'))) {
    errors.push(`Song ${song.id} (${artist}) missing https artworkUrl`);
  }
}
if (SONGS.length < 50) errors.push(`Expected >= 50 songs, got ${SONGS.length}`);
for (const a of requiredArtists) {
  if ((artistCounts[a] || 0) < 5) errors.push(`Artist ${a} has < 5 songs (${artistCounts[a] || 0})`);
}

// 3) 100% word-by-word bilingual lookup coverage across every subtitle & song lyric token
const missing = new Map<string, string>();
let totalTokens = 0;

function checkText(text: string, glossary?: any[]) {
  const cleanLine = plainLine(text);
  const chunks = cleanLine.split(/\s+/).filter(Boolean);
  for (const chunk of chunks) {
    const m = chunk.match(/^([^A-Za-z0-9']*)([A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z])([^A-Za-z0-9']*)$/);
    if (!m) continue;
    const word = m[2];
    totalTokens++;
    const hit = lookupWord(word, cleanLine, glossary);
    if (!hit || !hit.ru.trim() || !hit.kk.trim() || !hit.example.trim()) {
      const key = word.toLowerCase().replace(/[’`]/g, "'");
      if (!missing.has(key)) missing.set(key, cleanLine);
    }
  }
}

for (const item of CINEMA_ITEMS) {
  for (const line of item.lines) checkText(line.en, item.glossary);
}
for (const song of SONGS) {
  for (const line of song.lines) checkText(line.text, song.glossary);
}

console.log(`Cinema items: ${CINEMA_ITEMS.length} (cartoons=${catCounts.cartoon}, movies=${catCounts.movie}, kdrama=${catCounts.kdrama}, anime=${catCounts.anime})`);
console.log(`SQUAD Songs: ${SONGS.length} — ${Object.entries(artistCounts).map(([a, c]) => `${a}: ${c}`).join(', ')}`);
console.log(`Checked word tokens: ${totalTokens}, missing lexicon entries: ${missing.size}`);

if (missing.size > 0) {
  const sorted = [...missing.keys()].sort();
  console.log('MISSING_WORDS_JSON=' + JSON.stringify(sorted));
  errors.push(`${missing.size} words missing from bilingual lexicon`);
}

if (errors.length > 0) {
  for (const e of errors) console.error('ERROR:', e);
  process.exit(1);
}

console.log('ALL IELTS MEDIA CHECKS PASSED: 0 missing words, 100% RU/KZ coverage!');
