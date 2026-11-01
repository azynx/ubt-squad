/** One written topic page of a SQUAD book. */

export interface MapPoint {
  label: string;
  lon: number;
  lat: number;
  /** `site`: a known monument; `region`: an approximate area, never a border. */
  precision: 'site' | 'region';
}

export interface Photo {
  src: string;
  caption: string;
  /** Shown under the photo: author, source and licence. */
  credit: string;
  sourceUrl: string;
  /** When the picture is not of the period itself (modern photo, reconstruction). */
  note?: string;
}

export interface Task {
  question: string;
  options: string[];
  /** Index into `options`. */
  answer: number;
  explain: string;
}

export interface TopicContent {
  /** One sentence that makes the student want to read on. */
  hook: string;
  /** Plain words first: short paragraphs a 16-year-old reads without a dictionary. */
  plain: string[];
  /** Textbook words the exam uses, each with a plain meaning. */
  terms: { term: string; meaning: string }[];
  timeline: { when: string; what: string }[];
  map?: { title: string; points: MapPoint[] };
  photos?: Photo[];
  fact: string;
  /** Level A: recognise, B: apply, C: think it through. */
  tasks: { A: Task[]; B: Task[]; C: Task[] };
}

/* ---- Recap comics: every line in Kazakh and Russian. ---- */

export type ComicLang = 'kk' | 'ru';
export type Bilingual = Record<ComicLang, string>;

export type CastId =
  | 'dana' | 'arman' | 'tulpar'
  | 'botai' | 'smith' | 'tomiris' | 'cyrus' | 'shyrak' | 'persian' | 'golden' | 'mode' | 'attila' | 'gunmo' | 'kangly'
  | 'bumyn' | 'envoy' | 'scribe' | 'ushlik' | 'sulu' | 'arab' | 'karluk' | 'tang' | 'jabgu' | 'subashi'
  | 'kashgari' | 'balasaguni' | 'kimak' | 'idrisi' | 'kipchak' | 'beibars' | 'merchant' | 'richthofen'
  | 'genghis' | 'kair' | 'batu' | 'urus' | 'abulkhair'
  | 'kerey' | 'zhanibek' | 'kasym' | 'haqnazar' | 'esim' | 'zhangir' | 'tauke' | 'tole' | 'kazybek' | 'aiteke' | 'dzungar' | 'abilkair' | 'bogenbay' | 'abylai'
  | 'tevkelev' | 'syrym' | 'isatay' | 'makhambet' | 'kenesary' | 'officer' | 'shokan' | 'ybyrai' | 'abai'
  | 'amangeldy' | 'bokeikhan' | 'baitursyn' | 'dulatuly' | 'magzhan'
  | 'elder' | 'momyshuly' | 'aliya' | 'tselinnik' | 'student' | 'kurokawa'
  | 'uzbek' | 'toktamys' | 'timur' | 'togluk' | 'edige' | 'tauekel' | 'dostoevsky' | 'mikhaelis' | 'kolchakman' | 'panfilov' | 'manshuk' | 'koshkarbaev';

export type Mood = 'happy' | 'laugh' | 'shock' | 'angry' | 'sly' | 'sad' | 'calm';

export type SceneId =
  | 'library' | 'portal' | 'botai' | 'forge' | 'tamgaly' | 'begazy' | 'battle' | 'desert' | 'kurgan'
  | 'hunCamp' | 'wall' | 'europe' | 'issyk' | 'syr' | 'altai' | 'runes' | 'suyab' | 'bazaar'
  | 'yangikent' | 'palace' | 'irtysh' | 'desht' | 'egypt' | 'caravanserai'
  | 'otrar' | 'horde' | 'ordabasy' | 'kultobe' | 'turkistan' | 'winter' | 'fort' | 'school' | 'newsroom' | 'semey'
  | 'frontline' | 'factory' | 'wheat' | 'cosmodrome' | 'camp' | 'square' | 'astana';

export interface ComicBubble {
  who: CastId;
  say: Bilingual;
  /** `shout` is loud, `think` is in the head, `whisper` is to a friend. */
  kind?: 'say' | 'shout' | 'think' | 'whisper';
}

export interface ComicPanel {
  scene: SceneId;
  /** Who stands in the panel, left to right. */
  cast: CastId[];
  mood?: Partial<Record<CastId, Mood>>;
  /** Narrator box: where and when we are. */
  caption?: Bilingual;
  bubbles: ComicBubble[];
  /** A big sound word. */
  sfx?: Bilingual;
  /** «Есіңде сақта» note under the panel: the exam fact. */
  fact?: Bilingual;
  /** Takes the whole row on wide screens. */
  wide?: boolean;
}

export interface ComicPage {
  /** The § this page repeats, if any. */
  topic?: number;
  title: Bilingual;
  panels: ComicPanel[];
  /** Tap-to-reveal questions at the end of the comic. */
  quiz?: { q: Bilingual; a: Bilingual }[];
}

export interface Comic {
  title: Bilingual;
  blurb: Bilingual;
  /** Shown on the cover. */
  stars: CastId[];
  pages: ComicPage[];
}
