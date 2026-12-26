// Lessons follow the official specification topic, the official list of works
// «Орыс әдебиеті шығармалар тізімі» and the textbooks/хрестоматии from the official НЦТ list.
export const SPEC_URL = 'https://testcenter.kz/wp-content/uploads/2025/10/04_%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B0%D1%8F-%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0_%D1%80%D1%83%D1%81.pdf';
export const WORKS_URL = 'https://testcenter.kz/wp-content/uploads/2025/12/Орыс-әдебиеті-шығармалар-тізімі1.pdf';
export const BOOKS = 'Русский язык и литература. Учебники и хрестоматии 5–11 кл. (Жанпейс У. и др., Атамұра; Салханова Ж. и др., Мектеп; Аульбекова Г. и др., Көкжиек-Горизонт) — перечень НЦТ';
export const SRC = (n: string): string[] => [`Спецификация ЕНТ 2026, Русская литература: тема ${n} — ${SPEC_URL}`, `Список произведений НЦТ — ${WORKS_URL}`, BOOKS];
