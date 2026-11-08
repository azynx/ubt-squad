import type { SubjectContent } from '../types';
import { withVideos } from '../world_history/lib/steps';
import { physical } from './lessons/physical';
import { socio } from './lessons/socio';
import { videos } from './videos';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/geography.json.
// Textbooks: the Kazakh-language part of the official ҰБТ list (testcenter.kz, «География» оқулықтар тізімі).
export const content: SubjectContent = {
  subjectId: 'geography',
  textbooks: [
    { title: 'География. Оқулық', grade: '7', authors: 'А. Егорина, С. Нүркенова, Е. Шимина', publisher: 'Атамұра', year: '2017' },
    { title: 'География. Оқулық (1, 2 бөлім)', grade: '7', authors: 'Р. Қаратабанов, Ж. Байметова', publisher: 'Алматыкітап', year: '2017' },
    { title: 'География. Оқулық', grade: '8', authors: 'С. Әбілмәжінова, К. Каймулдинова', publisher: 'Мектеп', year: '2018' },
    { title: 'География. Оқулық (1, 2 бөлім)', grade: '8', authors: 'Р. Қаратабанов, Г. Қуанышева, Ж. Байметова, К. Джаналеева', publisher: 'Алматыкітап', year: '2018' },
    { title: 'Қазақстан географиясы. Оқулық (1, 2 бөлім)', grade: '9', authors: 'Ш. Толыбекова, Г. Головина, С. Козина, Е. Ахметов', publisher: 'Мектеп', year: '2019' },
    { title: 'Қазақстан географиясы. Оқулық (1, 2 бөлім)', grade: '9', authors: 'В. Усиков, А. Егорина, А. Усикова, Г. Зәбенова', publisher: 'Атамұра', year: '2019' },
    { title: 'Қазақстан географиясы. Оқулық (1, 2 бөлім)', grade: '9', authors: 'Р. Қаратабанов, А. Саипов, Б. Балғабаева, Қ. Сапаров', publisher: 'Алматыкітап', year: '2019' },
    { title: 'География. Оқулық', grade: '10', authors: 'К. Каймулдинова, С. Әбілмәжінова, А. Саипов', publisher: 'Мектеп', year: '2019' },
    { title: 'География. Оқулық', grade: '10', authors: 'К. Каймулдинова, С. Әбілмәжінова', publisher: 'Мектеп', year: '2019' },
    { title: 'География. Оқулық (1, 2 бөлім)', grade: '10', authors: 'С. Төлепбекова, А. Аманжолов, А. Жылқайдарова', publisher: 'Алматыкітап', year: '2019' },
    { title: 'География. Оқулық', grade: '11', authors: 'К. Каймулдинова, Б. Абдиманапов, С. Әбілмәжінова, А. Саипов', publisher: 'Мектеп', year: '2020' },
    { title: 'География. Оқулық', grade: '11', authors: 'К. Каймулдинова, Б. Абдиманапов, С. Әбілмәжінова', publisher: 'Мектеп', year: '2020' },
  ],
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/География-1.pdf',
  topics: withVideos({ ...physical, ...socio }, videos),
};
