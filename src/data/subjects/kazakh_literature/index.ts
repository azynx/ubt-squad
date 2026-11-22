import type { SubjectContent } from '../types';
import { topicsPart01 } from './lessons/part01';
import { topicsPart02 } from './lessons/part02';
import { topicsPart03 } from './lessons/part03';

// Topics are keyed by the official topic id from src/curriculum/specifications/2026/kazakh_literature.json.
export const content: SubjectContent = {
  subjectId: 'kazakh_literature',
  textbooks: [
    { title: 'Қазақ әдебиеті', grade: '5', authors: 'А.С. Ақтанова, А.Қ. Жүндібаева', publisher: '«Атамұра»', year: '2017' },
    { title: 'Қазақ әдебиеті', grade: '6', authors: 'А.С. Ақтанова, А.Қ. Жүндібаева, Л.К. Жұмекенова', publisher: '«Атамұра»', year: '2018' },
    { title: 'Қазақ әдебиеті', grade: '7', authors: 'А.С. Ақтанова, А.Қ. Жүндібаева', publisher: '«Атамұра»', year: '2017' },
    { title: 'Қазақ әдебиеті', grade: '8', authors: 'А.С. Ақтанова, А.Қ. Жүндібаева, Л.К. Жұмекенова', publisher: '«Атамұра»', year: '2018' },
    { title: 'Қазақ әдебиеті', grade: '9', authors: 'А.С. Ақтанова, А.Қ. Жүндібаева, Л.К. Жұмекенова', publisher: '«Атамұра»', year: '2019' },
    { title: 'Қазақ әдебиеті (ҚГБ)', grade: '10', authors: 'А.С. Ақтанова, А.Қ. Жүндібаева, Л.К. Жұмекенова', publisher: '«Атамұра»', year: '2019' },
    { title: 'Қазақ әдебиеті (ҚГБ)', grade: '11', authors: 'А.С. Ақтанова, А.Қ. Жүндібаева, Л.К. Жұмекенова', publisher: '«Атамұра»', year: '2020' },
  ],
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Қазақ-тілі-мен-әдебиеті.pdf',
  topics: { ...topicsPart01, ...topicsPart02, ...topicsPart03 },
};
