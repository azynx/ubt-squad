import type { SubjectContent, TopicContent } from '../types';
import { videos } from './lessons/videos';
import { topics } from './lessons/topics';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/cs.json.
// Terms in lessons follow the official «Информатика пәнінен терминдер» list:
// https://testcenter.kz/wp-content/uploads/2025/06/Информатика-пәнінен-терминдер.pdf
const withVideos = (topics: Record<string, TopicContent>) =>
  Object.fromEntries(Object.entries(topics).map(([id, t]) => [id, videos[id] ? { ...t, videos: videos[id] } : t]));

export const content: SubjectContent = {
  subjectId: 'cs',
  textbooks: [
    { title: 'Информатика. Оқулық + CD', grade: '7', authors: 'Р. Қадырқұлов, А. Рысқұлбекова, Г. Нұрмұханбетова', publisher: 'Алматыкітап баспасы', year: '2021' },
    { title: 'Информатика. Оқулық + CD', grade: '7', authors: 'Г. Салғараева, А. Маханова, Л. Рсалина', publisher: 'Арман-ПВ', year: '2021' },
    { title: 'Информатика. Оқулық', grade: '7', authors: 'С. Мухамбетжанова, А. Тен, Л. Демидова', publisher: 'Атамұра', year: '2021' },
    { title: 'Informatics 7. Оқулық', grade: '7', authors: 'A. Zhunussov, Y. Shaniyev, I. Gesen', publisher: 'Astanakitap', year: '2021' },
    { title: 'Информатика. Оқулық + CD', grade: '8', authors: 'Р. Қадырқұлов, А. Рысқұлбекова, Г. Нұрмұханбетова', publisher: 'Алматыкітап баспасы', year: '2021' },
    { title: 'Информатика. Оқулық + CD', grade: '8', authors: 'Г. Салғараева, А. Бекежанова, Ж. Базаева', publisher: 'Арман-ПВ', year: '2021' },
    { title: 'Информатика. Оқулық', grade: '8', authors: 'С. Мухамбетжанова, А. Тен, Л. Демидова', publisher: 'Атамұра', year: '2021' },
    { title: 'Informatics 8. Оқулық', grade: '8', authors: 'Y. Shaniyev, I. Gesen, N. Aidarbayev', publisher: 'Astanakitap', year: '2021' },
    { title: 'Информатика. Оқулық + CD', grade: '9', authors: 'Р. Қадырқұлов, Г. Нұрмұханбетова', publisher: 'Алматыкітап баспасы', year: '2019' },
    { title: 'Информатика. Оқулық', grade: '9', authors: 'С. Мұхамбетжанова, А. Тен, Н. Голикова', publisher: 'Атамұра', year: '2019' },
    { title: 'Информатика. Оқулық + CD', grade: '9', authors: 'Г. Салғараева, Г. Калымова, Ж. Орынтаева', publisher: 'Арман-ПВ', year: '2019' },
    { title: 'Informatics. Оқулық', grade: '9', authors: 'E. Yerzhanov, N. Aidarbayev, N. Akhmetov, Y. Shaniyev, I. Gesen', publisher: 'Astanakitap', year: '2019' },
    { title: 'Информатика. Оқулық (ЖМБ)', grade: '10', authors: 'Р. Қадырқұлов, Г. Нұрмұханбетова', publisher: 'Алматыкітап баспасы', year: '2019' },
    { title: 'Информатика. Оқулық (ЖМБ)', grade: '10', authors: 'Д. Исабаева, Л. Рахымжанова, Е. Киселева, Н. Құрманғалиева, М. Әубекова', publisher: 'Атамұра', year: '2019' },
    { title: 'Информатика. Оқулық + CD (ЖМБ)', grade: '10', authors: 'Г. Салғараева, Ж. Базаева, А. Маханова', publisher: 'Арман-ПВ', year: '2019' },
    { title: 'Informatics. Оқулық', grade: '10', authors: 'A. Zhunussov, E. Yerzhanov, G. Alibekova, N. Aidarbayev, Y. Shaniyev, I. Gesen', publisher: 'Astanakitap', year: '2019' },
    { title: 'Информатика. Оқулық (ЖМБ)', grade: '11', authors: 'Д. Исабаева, Г. Абдулкаримова, Л. Рахимжанова, М. Әубекова', publisher: 'Атамұра', year: '2020' },
    { title: 'Информатика. Оқулық + CD (ЖМБ)', grade: '11', authors: 'Г. Салғараева, Ж. Базаева, А. Маханова', publisher: 'Арман-ПВ', year: '2020' },
    { title: 'Информатика. Оқулық + CD (ЖМБ)', grade: '11', authors: 'В. Архипова, Р. Амдамова, Н. Беристемова, К. Кадыракунов', publisher: 'Алматыкітап баспасы', year: '2020' },
    { title: 'Informatics. Оқулық', grade: '11', authors: 'A. Zhunussov, T. Akhmetov, M. Myrzatov, Y. Shaniyev, A. Karabatyrov, D. Alimzhanov', publisher: 'Astanakitap', year: '2019' },
  ],
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2026/04/Информатика_каз.pdf',
  topics: withVideos(topics),
};
