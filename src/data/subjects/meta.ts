export interface SubjectMeta {
  id: string;
  kk: string;
  ru: string;
  emoji: string;
  /** Card colour; one of the trainer palette names. */
  color: 'lime' | 'yellow' | 'pink' | 'purple' | 'teal' | 'orange' | 'blue' | 'coral' | 'mint';
  mandatory?: boolean;
}

/** Every ҰБТ subject except German and French. IDs match src/curriculum/registry.ts. */
export const SUBJECTS: SubjectMeta[] = [
  { id: 'history', kk: 'Қазақстан тарихы', ru: 'История Казахстана', emoji: '🏛️', color: 'yellow', mandatory: true },
  { id: 'math_literacy', kk: 'Математикалық сауаттылық', ru: 'Математическая грамотность', emoji: '📊', color: 'lime', mandatory: true },
  { id: 'reading_literacy', kk: 'Оқу сауаттылығы', ru: 'Грамотность чтения', emoji: '📖', color: 'pink', mandatory: true },
  { id: 'math', kk: 'Математика', ru: 'Математика', emoji: '📐', color: 'purple' },
  { id: 'physics', kk: 'Физика', ru: 'Физика', emoji: '⚛️', color: 'blue' },
  { id: 'chemistry', kk: 'Химия', ru: 'Химия', emoji: '🧪', color: 'teal' },
  { id: 'biology', kk: 'Биология', ru: 'Биология', emoji: '🧬', color: 'mint' },
  { id: 'geography', kk: 'География', ru: 'География', emoji: '🌍', color: 'orange' },
  { id: 'world_history', kk: 'Дүниежүзі тарихы', ru: 'Всемирная история', emoji: '🗿', color: 'coral' },
  { id: 'law', kk: 'Құқық негіздері', ru: 'Основы права', emoji: '⚖️', color: 'yellow' },
  { id: 'cs', kk: 'Информатика', ru: 'Информатика', emoji: '💻', color: 'lime' },
  { id: 'english', kk: 'Ағылшын тілі', ru: 'Английский язык', emoji: '🗣️', color: 'pink' },
  { id: 'kazakh_lang', kk: 'Қазақ тілі', ru: 'Казахский язык', emoji: '✍️', color: 'teal' },
  { id: 'kazakh_literature', kk: 'Қазақ әдебиеті', ru: 'Казахская литература', emoji: '📜', color: 'purple' },
  { id: 'russian_lang', kk: 'Орыс тілі', ru: 'Русский язык', emoji: '🔤', color: 'blue' },
  { id: 'russian_literature', kk: 'Орыс әдебиеті', ru: 'Русская литература', emoji: '🪶', color: 'orange' },
];

export const subjectMeta = (id: string) => SUBJECTS.find((s) => s.id === id);
