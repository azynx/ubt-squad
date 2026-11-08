import type { SubjectContent } from '../types';
import { withVideos } from './lib/steps';
import { ancientMedieval } from './lessons/ancient-medieval';
import { modern } from './lessons/modern';
import { recent } from './lessons/recent';
import { culture } from './lessons/culture';
import { videos } from './videos';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/world_history.json.
// Textbooks: the Kazakh-language part of the official ҰБТ list (testcenter.kz, «Дүниежүзі тарихы» оқулықтар тізімі).
export const content: SubjectContent = {
  subjectId: 'world_history',
  textbooks: [
    { title: 'Дүниежүзі тарихы', grade: '7(6)', authors: 'Р.Т. Айтбай, Ә.Қ. Қасымова', publisher: 'Атамұра', year: '2017' },
    { title: 'Дүниежүзі тарихы', grade: '6', authors: 'Р. Айтбай, Ә.Қ. Қасымова, А.О. Ешмұқамбетов', publisher: 'Атамұра', year: '2018' },
    { title: 'Дүниежүзі тарихы', grade: '7', authors: 'Г. Көкебаева, Р. Мырзабекова, Е. Картабаева', publisher: 'Мектеп', year: '2017' },
    { title: 'Дүниежүзі тарихы', grade: '6', authors: 'Г. Көкебаева, Р. Мырзабекова, Е. Картабаева', publisher: 'Мектеп', year: '2018' },
    { title: 'Дүниежүзі тарихы', grade: '8', authors: 'Н. Алдабек, К. Мақашева, Қ. Байзақова', publisher: 'Мектеп', year: '2018' },
    { title: 'Дүниежүзі тарихы (1, 2 бөлім)', grade: '8-9', authors: 'Н. Алдабек, К. Мақашева, Қ. Байзақова', publisher: 'Мектеп', year: '2019' },
    { title: 'Дүниежүзі тарихы (1, 2 бөлім), қоғамдық-гуманитарлық бағыт', grade: '10', authors: 'Р. Қайырбекова, С.В. Тимченко, З.А. Джандосова', publisher: 'Мектеп', year: '2019' },
    { title: 'Дүниежүзі тарихы (1, 2 бөлім), жаратылыстану-математикалық бағыт', grade: '10', authors: 'Р. Қайырбекова, С.В. Тимченко, З.А. Джандосова', publisher: 'Мектеп', year: '2019' },
    { title: 'Дүниежүзі тарихы (1, 2 бөлім), қоғамдық-гуманитарлық бағыт', grade: '11', authors: 'Р. Қайырбекова, А.С. Ибраева, Г.Н. Аязбаева', publisher: 'Мектеп', year: '2020' },
    { title: 'Дүниежүзі тарихы (1, 2 бөлім), жаратылыстану-математикалық бағыт', grade: '11', authors: 'Р. Қайырбекова, А.С. Ибраева, Г.Н. Аязбаева', publisher: 'Мектеп', year: '2020' },
  ],
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Дүниежүзі-тарихы-1.pdf',
  topics: withVideos({ ...ancientMedieval, ...modern, ...recent, ...culture }, videos),
};
