import type { SubjectContent, TopicContent } from '../types';
import { HISTORY_FACTS, historyKit } from './facts';
import { HISTORY_VIDEOS } from './videos';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/history.json.
// Lessons are built from the checked fact tables in ./facts (see ../history/factKit.ts).
const SPEC = 'ҰБТ спецификациясы 2026, Қазақстан тарихы (testcenter.kz, 22_Қазақстан-тарихы.pdf)';
const DATES = '«Қазақстан тарихы 100 дата», ҰТО (testcenter.kz, 2026/09)';
const BOOKS: Record<string, string[]> = {
  ancient: ['Қазақстан тарихы 6 және 7(6), Н.С. Бакина, Н.Т. Жанақова, «Атамұра», 2017–2018', 'Қазақстан тарихы 10, З.А. Джандосова, «Мектеп», 2019'],
  modern: ['Қазақстан тарихы 8(7), З.Е. Қабылдинов, Ж.Н. Қалиев, А.Т. Бейсенбаева, «Атамұра», 2018', 'Қазақстан тарихы 8, Т.О. Омарбеков т.б., «Мектеп», 2018', 'Қазақстан тарихы 8–9, Қ.С. Өскембаев т.б., «Мектеп», 2019'],
  recent: ['Қазақстан тарихы 9, Б.Ғ. Аяған, Қ.Б. Әдиет, А.Б. Сатанов, «Атамұра», 2019', 'Қазақстан тарихы 9(8), З.Е. Қабылдинов т.б., «Атамұра», 2019', 'Қазақстан тарихы 11, З.Е. Қабылдинов, А.Д. Сандыбаева, Ф.Р. Лебаев, «Атамұра», 2020'],
  culture: ['Қазақстан тарихы 10, З.А. Джандосова, «Мектеп», 2019', 'Қазақстан тарихы 11, З.Е. Қабылдинов, А.Д. Сандыбаева, Ф.Р. Лебаев, «Атамұра», 2020'],
};
const booksFor = (code: string) => {
  const n = Number(code);
  return n <= 16 ? BOOKS.ancient : n <= 32 ? BOOKS.modern : n <= 47 ? BOOKS.recent : BOOKS.culture;
};
const EXTRA: Record<string, string[]> = {
  '47': ['2026 жылғы 15 наурыздағы республикалық референдум: Орталық референдум комиссиясының қорытындысы (жаңа Конституция 2026 жылғы 1 шілдеден күшіне енді)'],
};

const topics: Record<string, TopicContent> = {};
for (const code of Object.keys(HISTORY_FACTS).sort()) {
  const id = `history@2026/topic/${code}`;
  topics[id] = {
    sources: [`${SPEC}: тақырып ${code}`, ...booksFor(code), DATES, ...(EXTRA[code] ?? [])],
    blocks: historyKit.blocks(code),
    videos: HISTORY_VIDEOS[code],
  };
}

export const content: SubjectContent = {
  subjectId: 'history',
  textbooks: [
    { title: 'Қазақстан тарихы', grade: '6', authors: 'Н.С. Бакина, Н.Т. Жанақова', publisher: 'Атамұра', year: '2018' },
    { title: 'Қазақстан тарихы', grade: '7(6)', authors: 'Н.С. Бакина, Н.Т. Жанақова', publisher: 'Атамұра', year: '2017' },
    { title: 'Қазақстан тарихы', grade: '8(7)', authors: 'З.Е. Қабылдинов, Ж.Н. Қалиев, А.Т. Бейсенбаева', publisher: 'Атамұра', year: '2018' },
    { title: 'Қазақстан тарихы', grade: '8', authors: 'Т.О. Омарбеков, Г.Б. Хабижанова, Т.Е. Картаева, М.С. Ноғайбаева', publisher: 'Мектеп', year: '2018' },
    { title: 'Қазақстан тарихы (1, 2 бөлім)', grade: '8–9', authors: 'Қ.С. Өскембаев, З.Ғ. Сақтағанова, Л.И. Зуева, Ғ. Мұхтарұлы', publisher: 'Мектеп', year: '2019' },
    { title: 'Қазақстан тарихы', grade: '9', authors: 'Б.Ғ. Аяған, Қ.Б. Әдиет, А.Б. Сатанов', publisher: 'Атамұра', year: '2019' },
    { title: 'Қазақстан тарихы', grade: '9(8)', authors: 'З.Е. Қабылдинов, М.Д. Шаймерденова, Е.М. Куркеев', publisher: 'Атамұра', year: '2019' },
    { title: 'Қазақстан тарихы', grade: '10', authors: 'З.А. Джандосова', publisher: 'Мектеп', year: '2019' },
    { title: 'Қазақстан тарихы (1, 2 бөлім)', grade: '11', authors: 'З.Е. Қабылдинов, А.Д. Сандыбаева, Ф.Р. Лебаев', publisher: 'Атамұра', year: '2020' },
  ],
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Қазақстан-тарихы-2.pdf',
  topics,
};
