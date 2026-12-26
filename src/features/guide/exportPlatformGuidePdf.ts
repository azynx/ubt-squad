// Generates an editorial-grade, print-ready A4 PDF Platform Guide ("Гид по платформе ҰБТ SQUAD")
// with zero broken Cyrillic/Kazakh fonts — opens a styled A4 document and triggers Save as PDF / Print.

export function exportPlatformGuidePdf(lang: 'kk' | 'ru' = 'ru'): void {
  const isRu = lang === 'ru';
  const title = isRu
    ? 'Официальный Гид по платформе ҰБТ SQUAD 2026'
    : 'ҰБТ SQUAD 2026 платформасы бойынша ресми нұсқаулық';

  const sections = isRu
    ? [
        {
          no: '01',
          tag: 'ГЛАВНЫЙ ПОМОЩНИК · НЕ ПОТЕРЯЕШЬСЯ',
          heading: 'ИИ-Навигатор SQUAD OMNI ✦ — просто напиши, и он сам откроет нужный раздел!',
          where: 'Где нажать: Кнопка «SQUAD OMNI · ИИ-Поиск ✦» вверху левого меню ИЛИ плавающая кнопка OMNI внизу справа на любом экране.',
          what: 'Что получаешь: Решает задачи по фото и скриншоту, рисует интерактивные графики, помнит твои ошибки и работает как автопилот платформы. Напиши «Открой СТ по истории», «Покажи фильмы IELTS» или «Включи пробный ЕНТ» — OMNI сам откроет нужную страницу!',
        },
        {
          no: '02',
          tag: 'ВСЕ ШКОЛЬНЫЕ ПРЕДМЕТЫ 5–11 КЛАСС',
          heading: 'Курсы и 16 Предметов (Пәндер · 566 параграфов · 6 883 факта)',
          where: 'Где нажать: Левое меню → блок «Предметы и СТ» → «Курсы и 16 предметов» или «Пәндер · Учебники 5–11».',
          what: 'Что получаешь: Полные конспекты по учебникам 5–11 классов (История Казахстана, Математика, Физика, Биология, Химия, География, Информатика, Всемирная история, Право, языки и литература), таблицы фактов ЕНТ, мини-тесты и скачивание PDF-глав.',
        },
        {
          no: '03',
          tag: 'ФЛАГМАНСКАЯ VIP-ФУНКЦИЯ · КУРАТОР АЛИ',
          heading: '🔥 СТ Куратор (Сабақ Тапсыру) — живая сдача темы с прожаркой и мемами!',
          where: 'Где нажать: Левое меню → «🔥 СТ Куратор · Али» ИЛИ кнопка «🔥 Сдать СТ» прямо на карточке любого из 16 предметов!',
          what: 'Что получаешь: Выбирай любой из 16 предметов, загружай свою базу/конспект из ДРУГОГО курса (.txt/.csv/.json/текст) или пиши любую тему. Наш живой куратор Али задаёт чёткие вопросы на казахском и реагирует на живом КАЗ+РУС миксе с юмором и мемами. Free: 3 мин тест-драйв · VIP (Pro): 5 минут каждые 5 часов!',
        },
        {
          no: '04',
          tag: 'ЭКЗАМЕН ЕНТ 140 БАЛЛОВ',
          heading: 'Пробный ЕНТ, Блиц-тренажёр и Банк ошибок',
          where: 'Где нажать: Левое меню → блок «ЕНТ и Тренажёры» → «Пробный ЕНТ» / «Блиц-тренажёр» / «Банк ошибок».',
          what: 'Что получаешь: Настоящий экзамен на 120 вопросов и 140 баллов с таймером, сложные варианты №101–№110, мгновенный разбор всех промахов в Банке ошибок и тренажёр объяснения своими словами «Метод Фейнмана».',
        },
        {
          no: '05',
          tag: 'ЯЗЫКИ, IT И АВТОРСКИЕ КУРСЫ',
          heading: 'IELTS IMAX & Vinyl, Digital SAT, Python 0→ИИ, Курсы Али и Алинура',
          where: 'Где нажать: Левое меню → блок «Языки, IT и Авторские».',
          what: 'Что получаешь: В IELTS — 16 полных HD-фильмов и 3D-мультфильмов с субтитрами, живой Google Переводчик (KZ/RU) по клику на слово, 50 полных песен на 3D-виниле с .LRC и 10 Cambridge Mock. В Python — 8 миров и 20 уроков с нуля. Плюс SAT Prep и авторские курсы по истории.',
        },
        {
          no: '06',
          tag: 'АТМОСФЕРА, МЕДИА И СКВАД',
          heading: 'AI Радио 3D, Паки Легенд 🃏, Новогодняя 3D тема и Кланы',
          where: 'Где нажать: Блок «VIP · Медиа и Коллекции» (AI Радио, Легенды, VIP Подписка), блок «SQUAD» (Кланы, Школа 2D, Звонки) и иконка ❄️ / Профиль → «Оформление» для включения 3D Новогодней или Золотой темы.',
          what: 'Что получаешь: 3D-подкаст с возможностью ворваться в эфир голосом, коллекция голографических карт Легенд (включая лимитную OVR 100 ко Дню Рождения!), командные созвоны и рейтинг кланов.',
        },
      ]
    : [
        {
          no: '01',
          tag: 'БАСТЫ КӨМЕКШІ · ЕШҚАШАН АДАСПАЙСЫҢ',
          heading: 'ЖИ-Навигатор SQUAD OMNI ✦ — жазсаң болды, керек бөлімді өзі ашады!',
          where: 'Қайда басу керек: Сол жақ мәзірдің ең үстіндегі «SQUAD OMNI · ЖИ-Іздеу ✦» немесе экранның оң төменгі бұрышындағы OMNI батырмасы.',
          what: 'Не аласың: Есепті фотодан шешеді, график сызады, қателеріңді есте сақтайды және платформаны автопилотпен ашады. «Тарихтан СТ аш» немесе «IELTS фильмдерін көрсет» десең болды — өзі апарады!',
        },
        {
          no: '02',
          tag: '5–11 СЫНЫПТЫҢ БАРЛЫҚ 16 ПӘНІ',
          heading: 'Курстар және 16 Пән (566 параграф · 6 883 ҰБТ фактісі)',
          where: 'Қайда басу керек: Сол жақ мәзір → «Пәндер мен СТ» блогы → «Курстар және 16 пән» немесе «Пәндер · Оқулықтар 5–11».',
          what: 'Не аласың: Қазақстан тарихы, Математика, Физика, Биология, Химия, География, Информатика, ДЖТ, Құқық және тілдер бойынша 5–11 сынып толық конспектілері, ҰБТ факт-кестелері және PDF жүктеу.',
        },
        {
          no: '03',
          tag: 'БАСТЫ VIP ФУНКЦИЯ · КУРАТОР АЛИ',
          heading: '🔥 СТ Куратор (Сабақ Тапсыру) — тірі КАЗ+РУС прожарка және мемдер!',
          where: 'Қайда басу керек: Сол жақ мәзір → «🔥 СТ Куратор · Али» НЕМЕСЕ кез келген пән карточкасындағы «🔥 СТ Тапсыру» батырмасы!',
          what: 'Не аласың: 16 пәннің кез келгенін таңда, БАСҚА курстың базасын жүкте немесе еркін тақырып жаз. Тірі куратор Али сұрақты қазақша қояды, ал жауабыңа күлкілі КАЗ+РУС әзіл мен мем шығарады! Тегін: 3 мин тест-драйв · VIP (Pro): әр 5 сағат сайын 5 минут!',
        },
        {
          no: '04',
          tag: 'ҰБТ 140 БАЛЛ ЕМТИХАНЫ',
          heading: 'Пробный ҰБТ, Блиц-тренажер және Қателер банкі',
          where: 'Қайда басу керек: Сол жақ мәзір → «ҰБТ және Тренажер» блогы.',
          what: 'Не аласың: 120 сұрақтық ресми ҰБТ симуляторы, күрделі №101–№110 нұсқалар, Қателер банкімен автоматты жұмыс және Фейнман зертханасы.',
        },
        {
          no: '05',
          tag: 'ТІЛДЕР, IT ЖӘНЕ АВТОРЛЫҚ КУРСТАР',
          heading: 'IELTS IMAX & Vinyl, Digital SAT, Python 0→ЖИ, Әли және Алинұр курстары',
          where: 'Қайда басу керек: Сол жақ мәзір → «Тілдер, IT және Авторлық» блогы.',
          what: 'Не аласың: IELTS-та 16 толық HD-фильм, Google Аудармашы (KZ/RU), 50 толық винил ән (.LRC). Python-да 8 әлем және 20 сабақ. SAT және авторлық тарих курстары.',
        },
        {
          no: '06',
          tag: 'АТМОСФЕРА, МЕДИА ЖӘНЕ СКВАД',
          heading: 'AI Радио 3D, Аңыздар Пагы 🃏, Жаңа жыл 3D тақырыбы және Кландар',
          where: 'Қайда басу керек: «VIP · Медиа және Жинақ» блогы, «SQUAD» блогы және жоғарғы панельдегі ❄️ / Профиль → «Безендіру».',
          what: 'Не аласың: Эфирге дауыспен шығатын 3D AI-Радио, 23 голографиялық Легенда картасы (соның ішінде OVR 100 Алтын Негізін Қалаушы!), тірі қарлы Жаңа жыл 3D тақырыбы және кландар лигасы.',
        },
      ];

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  @page { size: A4; margin: 14mm 14mm 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Manrope, Arial, sans-serif; color: #161410; background: #ffffff; line-height: 1.48; }
  .cover { background: linear-gradient(135deg, #14110c, #1f1910); color: #fbf6ec; border-radius: 18px; padding: 26px 28px; margin-bottom: 18px; border: 2px solid #e5b84b; }
  .kicker { font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #f3c969; margin-bottom: 8px; }
  .cover h1 { margin: 0 0 8px; font-size: 25px; line-height: 1.15; font-weight: 900; }
  .cover p { margin: 0; font-size: 13px; color: #ded4c1; max-width: 620px; }
  .grid { display: grid; gap: 12px; }
  .card { border: 1.5px solid #e4dccb; border-radius: 14px; padding: 14px 16px; background: #fcfaf5; page-break-inside: avoid; }
  .card-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 6px; }
  .num { display: inline-block; background: #16120a; color: #f3c969; font-weight: 900; font-size: 12px; padding: 3px 8px; border-radius: 8px; }
  .tag { font-size: 10px; font-weight: 800; letter-spacing: 0.08em; color: #8c6311; text-transform: uppercase; }
  .card h2 { margin: 2px 0 6px; font-size: 15px; font-weight: 800; color: #161410; }
  .where { background: #fff4d2; border-left: 3px solid #d99b1e; padding: 6px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; margin-bottom: 6px; }
  .what { font-size: 12.2px; color: #36322b; margin: 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 12px; page-break-inside: avoid; }
  th, td { border: 1px solid #ddd3bf; padding: 8px 10px; text-align: left; }
  th { background: #16120a; color: #f3c969; font-weight: 800; }
  tr:nth-child(even) td { background: #faf6ed; }
  .foot { margin-top: 16px; padding-top: 10px; border-top: 1px solid #e4dccb; font-size: 11px; color: #665f52; display: flex; justify-content: space-between; }
  .print-bar { position: sticky; top: 0; background: #16120a; color: #fff; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-radius: 10px; }
  .print-bar button { background: #f3c969; color: #16120a; border: 0; padding: 8px 16px; border-radius: 8px; font-weight: 800; cursor: pointer; }
  @media print { .print-bar { display: none; } }
</style>
</head>
<body>
  <div class="print-bar">
    <span><strong>ҰБТ SQUAD · PDF Гид</strong> — ${isRu ? 'Нажми «Сохранить как PDF» в окне печати' : 'Басып шығару терезесінде «PDF ретінде сақтау» таңда'}</span>
    <button onclick="window.print()">📥 ${isRu ? 'Сохранить в PDF' : 'PDF сақтау'}</button>
  </div>
  <div class="cover">
    <div class="kicker">ҰБТ SQUAD · OFFICIAL PLATFORM GUIDE 2026</div>
    <h1>${title}</h1>
    <p>${isRu ? 'Понятная карта всех кнопок и суперсил платформы: как найти нужный предмет, сдать СТ Куратору Али, вызвать ИИ-Навигатор SQUAD OMNI и получить максимум от VIP.' : 'Платформаның барлық батырмалары мен мүмкіндіктерінің түсінікті картасы: 16 пән, СТ Куратор Али, SQUAD OMNI ЖИ-навигаторы және VIP артықшылықтары.'}</p>
  </div>
  <div class="grid">
    ${sections
      .map(
        (s) => `<div class="card">
          <div class="card-head"><span class="num">${s.no}</span><span class="tag">${s.tag}</span></div>
          <h2>${s.heading}</h2>
          <div class="where">👉 ${s.where}</div>
          <p class="what">${s.what}</p>
        </div>`,
      )
      .join('')}
  </div>
  <table>
    <thead>
      <tr>
        <th>${isRu ? 'Функция платформы' : 'Платформа мүмкіндігі'}</th>
        <th>${isRu ? 'Бесплатно (Free)' : 'Тегін (Free)'}</th>
        <th>${isRu ? 'VIP / Pro Подписка 👑' : 'VIP / Pro Жазылым 👑'}</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>🔥 СТ Куратор (Али)</strong></td><td>${isRu ? '3 минуты тест-драйв (пробный)' : '3 минут тест-драйв (сынақ)'}</td><td><strong>${isRu ? '5 минут каждые 5 часов + любые базы!' : 'Әр 5 сағат сайын 5 минут + кез келген база!'}</strong></td></tr>
      <tr><td><strong>📚 16 Предметов 5–11 класс</strong></td><td>${isRu ? 'Конспекты и факты открыты' : 'Конспектілер мен фактілер ашық'}</td><td><strong>${isRu ? 'Безлимит тестов и PDF-книг' : 'Шексіз тесттер мен PDF-кітаптар'}</strong></td></tr>
      <tr><td><strong>✦ SQUAD OMNI (ИИ-Навигатор)</strong></td><td>${isRu ? '3 ИИ-разбора/день + Автопилот' : 'Күніне 3 ЖИ-талдау + Автопилот'}</td><td><strong>${isRu ? 'Приоритет Deep ✦ + фото-разборы' : 'Deep ✦ басымдығы + фото-талдау'}</strong></td></tr>
      <tr><td><strong>🎙️ AI Радио 3D & Легенды 🃏</strong></td><td>${isRu ? '1 эфир + стартовые паки' : '1 эфир + бастапқы пактар'}</td><td><strong>${isRu ? '3 эфира/день + Мифик паки 3%' : 'Күніне 3 эфир + Мифтік пактар 3%'}</strong></td></tr>
    </tbody>
  </table>
  <div class="foot">
    <span>ҰБТ SQUAD · Пойми сам. Расти вместе.</span>
    <span>${new Date().toISOString().slice(0, 10)}</span>
  </div>
  <script>setTimeout(() => { try { window.print(); } catch(e) {} }, 250);</script>
</body>
</html>`;

  const w = window.open('', '_blank', 'noopener,noreferrer,width=920,height=780');
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  } else {
    // Popup blocker fallback: download directly as clean printable HTML guide
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `UBT-SQUAD-Guide-${lang}.html`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
}
