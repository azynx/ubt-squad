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
