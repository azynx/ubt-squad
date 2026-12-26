export interface SubjectMeta {
  id: string;
  kk: string;
  ru: string;
  emoji: string;
  /** Card colour; one of the trainer palette names. */
  color: 'lime' | 'yellow' | 'pink' | 'purple' | 'teal' | 'orange' | 'blue' | 'coral' | 'mint';
  mandatory?: boolean;
  /** School grade range covered by the textbook syllabus, e.g. "5–11 сынып". */
  gradeSpan?: string;
  /** Total Grade 5–11 textbook § paragraphs authored for this subject. */
  textbookLessonCount?: number;
}

/** Every ҰБТ subject except German and French. IDs match src/curriculum/registry.ts. */
export const SUBJECTS: SubjectMeta[] = [
  { id: 'history', kk: 'Қазақстан тарихы', ru: 'История Казахстана', emoji: '🏛️', color: 'yellow', mandatory: true, gradeSpan: '5–11 сынып', textbookLessonCount: 160 },
  { id: 'math_literacy', kk: 'Математикалық сауаттылық', ru: 'Математическая грамотность', emoji: '📊', color: 'lime', mandatory: true, gradeSpan: '5–6 сынып', textbookLessonCount: 68 },
  { id: 'reading_literacy', kk: 'Оқу сауаттылығы', ru: 'Грамотность чтения', emoji: '📖', color: 'pink', mandatory: true, gradeSpan: '5–11 сынып', textbookLessonCount: 28 },
  { id: 'math', kk: 'Математика', ru: 'Математика', emoji: '📐', color: 'purple', gradeSpan: '5–11 сынып', textbookLessonCount: 143 },
  { id: 'physics', kk: 'Физика', ru: 'Физика', emoji: '⚛️', color: 'blue', gradeSpan: '7–11 сынып', textbookLessonCount: 170 },
  { id: 'chemistry', kk: 'Химия', ru: 'Химия', emoji: '🧪', color: 'teal', gradeSpan: '7–11 сынып', textbookLessonCount: 162 },
  { id: 'biology', kk: 'Биология', ru: 'Биология', emoji: '🧬', color: 'mint', gradeSpan: '6–11 сынып', textbookLessonCount: 170 },
  { id: 'geography', kk: 'География', ru: 'География', emoji: '🌍', color: 'orange', gradeSpan: '7–11 сынып', textbookLessonCount: 150 },
  { id: 'world_history', kk: 'Дүниежүзі тарихы', ru: 'Всемирная история', emoji: '🗿', color: 'coral', gradeSpan: '5–11 сынып', textbookLessonCount: 206 },
  { id: 'law', kk: 'Құқық негіздері', ru: 'Основы права', emoji: '⚖️', color: 'yellow', gradeSpan: '9–11 сынып', textbookLessonCount: 92 },
  { id: 'cs', kk: 'Информатика', ru: 'Информатика', emoji: '💻', color: 'lime', gradeSpan: '5–11 сынып', textbookLessonCount: 201 },
  { id: 'english', kk: 'Ағылшын тілі', ru: 'Английский язык', emoji: '🗣️', color: 'pink', gradeSpan: '7–11 сынып', textbookLessonCount: 156 },
  { id: 'kazakh_lang', kk: 'Қазақ тілі', ru: 'Казахский язык', emoji: '✍️', color: 'teal', gradeSpan: '5–11 сынып', textbookLessonCount: 237 },
  { id: 'kazakh_literature', kk: 'Қазақ әдебиеті', ru: 'Казахская литература', emoji: '📜', color: 'purple', gradeSpan: '5–11 сынып', textbookLessonCount: 204 },
  { id: 'russian_lang', kk: 'Орыс тілі', ru: 'Русский язык', emoji: '🔤', color: 'blue', gradeSpan: '5–11 сынып', textbookLessonCount: 219 },
  { id: 'russian_literature', kk: 'Орыс әдебиеті', ru: 'Русская литература', emoji: '🪶', color: 'orange', gradeSpan: '5–11 сынып', textbookLessonCount: 190 },
];

export const subjectMeta = (id: string) => SUBJECTS.find((s) => s.id === id);
// ai-studio-resync: 2026-12-14
