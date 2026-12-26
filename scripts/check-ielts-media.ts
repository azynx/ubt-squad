// Verifies all 53 IELTS Cinema items (including 16 full-length direct-CDN HD films & cartoons),
// all 50 SQUAD Songs with full millisecond-synced .LRC lyrics, and core offline lexicon coverage.
import { CINEMA_ITEMS, FULL_FEATURE_FILMS } from '../src/features/ielts/data/cinema/index';
import { SONGS, plainLine, songArtistName } from '../src/features/ielts/data/songs';
import { lookupWord } from '../src/features/ielts/data/wordLexicon';

const errors: string[] = [];

// 1) Full-Length Direct-CDN HD Cinema invariants
let fullWithSubs = 0;
for (const film of FULL_FEATURE_FILMS) {
  if (!film.isFullFeature) errors.push(`Full film ${film.id} missing isFullFeature=true`);
  if (!film.videoUrl || !film.videoUrl.startsWith('https://')) {
    errors.push(`Full film ${film.id} missing https videoUrl`);
  }
  if (!film.runtimeLabel?.trim()) {
    errors.push(`Full film ${film.id} missing runtimeLabel`);
  }
  if (film.subtitleUrl && film.subtitleUrl.startsWith('https://')) {
    fullWithSubs++;
  }
}
if (FULL_FEATURE_FILMS.length < 16) {
  errors.push(`Expected >= 16 full-length HD films, got ${FULL_FEATURE_FILMS.length}`);
}
if (fullWithSubs < 11) {
  errors.push(`Expected >= 11 full-length HD films with real WebVTT subtitles, got ${fullWithSubs}`);
}

// 2) All 53 Cinema catalog items & category counts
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
  if (!item.isFullFeature) {
    if (item.lines.length < 8) errors.push(`Cinema ${item.id} has < 8 lines (${item.lines.length})`);
    if (item.glossary.length < 8) errors.push(`Cinema ${item.id} has < 8 glossary items (${item.glossary.length})`);
    if (item.quiz.length !== 3) errors.push(`Cinema ${item.id} must have 3 quiz questions`);
  } else {
    if (item.lines.length < 1) errors.push(`Full cinema ${item.id} has < 1 intro line`);
    if (item.glossary.length < 2) errors.push(`Full cinema ${item.id} has < 2 glossary items`);
    if (item.quiz.length < 2) errors.push(`Full cinema ${item.id} must have >= 2 quiz questions`);
  }
  for (const [qi, q] of item.quiz.entries()) {
    if (q.options.length !== 4) errors.push(`Cinema ${item.id} Q${qi + 1} needs 4 options`);
    if (new Set(q.options).size !== 4) errors.push(`Cinema ${item.id} Q${qi + 1} has duplicate options`);
    if (q.answer < 0 || q.answer > 3) errors.push(`Cinema ${item.id} Q${qi + 1} invalid answer`);
  }
}

if (CINEMA_ITEMS.length !== 53) errors.push(`Expected 53 total cinema items, got ${CINEMA_ITEMS.length}`);
if (catCounts.cartoon !== 16) errors.push(`Expected 16 cartoons (6 full + 10 curated), got ${catCounts.cartoon}`);
if (catCounts.movie !== 30) errors.push(`Expected 30 movies (10 full + 20 curated), got ${catCounts.movie}`);
if (catCounts.kdrama !== 5) errors.push(`Expected 5 kdramas, got ${catCounts.kdrama}`);
if (catCounts.anime !== 2) errors.push(`Expected 2 anime, got ${catCounts.anime}`);

// 3) Songs counts, required artists, artwork & 100% synced LRC timestamp alignment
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
let totalSongLines = 0;
let syncedHitCount = 0;

for (const song of SONGS) {
  if (songIds.has(song.id)) errors.push(`Duplicate song id: ${song.id}`);
  songIds.add(song.id);
  const artist = songArtistName(song);
  artistCounts[artist] = (artistCounts[artist] || 0) + 1;
  totalSongLines += song.lines.length;

  if (artist !== 'ҰБТ SQUAD') {
    if (!song.artworkUrl || !song.artworkUrl.startsWith('https://')) {
      errors.push(`Song ${song.id} (${artist}) missing https artworkUrl`);
    }
    if (!song.youtubeId?.trim()) {
      errors.push(`Song ${song.id} (${artist}) missing youtubeId for full-length playback`);
    }
    if (song.lines.length < 16) {
      errors.push(`Hit song ${song.id} (${artist}) has < 16 full LRC lines (${song.lines.length})`);
    }
    if (!song.times || song.times.length !== song.lines.length) {
      errors.push(`Hit song ${song.id} (${artist}) times.length (${song.times?.length ?? 0}) !== lines.length (${song.lines.length})`);
    } else {
      syncedHitCount++;
    }
  } else {
    if (song.lines.length < 8) errors.push(`Original song ${song.id} has < 8 lines`);
  }
}

if (SONGS.length < 50) errors.push(`Expected >= 50 songs, got ${SONGS.length}`);
if (syncedHitCount < 44) errors.push(`Expected 44/44 synced LRC hit songs, got ${syncedHitCount}`);
for (const a of requiredArtists) {
  if ((artistCounts[a] || 0) < 5) errors.push(`Artist ${a} has < 5 songs (${artistCounts[a] || 0})`);
}

// 4) Offline lexicon check for curated fallback scenes (live Google Translate covers all full movies & full LRC lyrics on click)
const missingCurated = new Map<string, string>();
let totalTokens = 0;

for (const item of CINEMA_ITEMS) {
  if (item.isFullFeature) continue;
  for (const line of item.lines) {
    const cleanLine = plainLine(line.en);
    for (const chunk of cleanLine.split(/\s+/).filter(Boolean)) {
      const m = chunk.match(/^([^A-Za-z0-9']*)([A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z])([^A-Za-z0-9']*)$/);
      if (!m) continue;
      const word = m[2];
      totalTokens++;
      const hit = lookupWord(word, cleanLine, item.glossary);
      if (!hit || !hit.ru.trim() || !hit.kk.trim() || !hit.example.trim()) {
        const key = word.toLowerCase().replace(/[’`]/g, "'");
        if (!missingCurated.has(key)) missingCurated.set(key, cleanLine);
      }
    }
  }
}

console.log(`Full HD Films: ${FULL_FEATURE_FILMS.length} (${fullWithSubs} with direct WebVTT subtitles)`);
console.log(`Cinema total: ${CINEMA_ITEMS.length} (movies=${catCounts.movie}, cartoons=${catCounts.cartoon}, kdrama=${catCounts.kdrama}, anime=${catCounts.anime})`);
console.log(`SQUAD Songs: ${SONGS.length} (${syncedHitCount}/44 full LRC hits, ${totalSongLines} total lyric lines) — ${Object.entries(artistCounts).map(([a, c]) => `${a}: ${c}`).join(', ')}`);
console.log(`Curated scene offline tokens checked: ${totalTokens}, missing: ${missingCurated.size}`);

if (missingCurated.size > 0) {
  errors.push(`${missingCurated.size} curated scene words missing from offline bilingual lexicon`);
}

if (errors.length > 0) {
  for (const e of errors) console.error('ERROR:', e);
  process.exit(1);
}

console.log('ALL IELTS FULL CINEMA + VINYL LRC SONGS CHECKS PASSED!');
