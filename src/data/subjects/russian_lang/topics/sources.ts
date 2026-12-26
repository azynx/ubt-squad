// Every lesson follows the official specification topic and the school textbooks from the
// official НЦТ list «Русский язык и литература (с казахским языком обучения)», 5–11 классы.
export const SPEC_URL = 'https://testcenter.kz/wp-content/uploads/2025/10/05_%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-%D1%8F%D0%B7%D1%8B%D0%BA.pdf';
export const BOOKS = 'Русский язык и литература, 5–11 кл. (Жанпейс У. и др., Атамұра; Салханова Ж. и др., Мектеп) — перечень учебников НЦТ';
export const SRC = (n: string): string[] => [`Спецификация ЕНТ 2026, Русский язык: тема ${n} — ${SPEC_URL}`, BOOKS];
