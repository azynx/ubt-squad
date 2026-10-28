/**
 * The SQUAD library: textbooks written by the UBT SQUAD authors.
 * Contents here are our own plan of each book. Topic pages are still being
 * written, so every entry is marked `writing` until its page is published.
 */

/** Shown on every cover, title page and comic page. */
export const LIBRARY_AUTHOR = 'Али Далелхан';
export const LIBRARY_EDITION = '1-басылым, 2026';

export type BookId = 'history' | 'math_literacy' | 'reading_literacy';

export interface BookEntry {
  kind: 'topic' | 'comic';
  /** Paragraph number for topics, counted through the whole book. */
  number?: number;
  /** For a recap comic: the part (1-based) it closes. */
  part?: number;
  title: string;
  page: number;
  status: 'writing' | 'ready';
}

export interface BookPart {
  id: string;
  roman: string;
  title: string;
  entries: BookEntry[];
}

export interface LibraryBook {
  id: BookId;
  title: string;
  /** One sentence for the shelf: what the book teaches. */
  blurb: string;
  parts: BookPart[];
  topicCount: number;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
// Title page, foreword and contents come first; a topic takes four pages and a
// recap comic six, so the contents read like a real printed book.
const FIRST_PAGE = 7;
const TOPIC_PAGES = 4;
const COMIC_PAGES = 6;

function book(id: BookId, title: string, blurb: string, parts: [string, string[], string][]): LibraryBook {
  let page = FIRST_PAGE;
  let number = 0;
  const built = parts.map(([partTitle, topics, comic], i) => {
    const entries: BookEntry[] = topics.map(topic => {
      const entry: BookEntry = { kind: 'topic', number: ++number, title: topic, page, status: 'writing' };
      page += TOPIC_PAGES;
      return entry;
    });
    entries.push({ kind: 'comic', part: i + 1, title: comic, page, status: 'writing' });
    page += COMIC_PAGES;
    return { id: `${id}-part-${i + 1}`, roman: ROMAN[i], title: partTitle, entries };
  });
  return { id, title, blurb, parts: built, topicCount: number };
}

export const LIBRARY_BOOKS: LibraryBook[] = [
  book('history', 'Қазақстан тарихы', 'Сақтардан тәуелсіз Қазақстанға дейін: карта, тұлғалар, себеп пен салдар.', [
    ['Ежелгі Қазақстан', ['Тас дәуірі', 'Қола дәуірі және Андронов мәдениеті', 'Сақтар', 'Ғұндар', 'Үйсіндер мен қаңлылар'], 'Алтын адамның құпиясы'],
    ['Ортағасырлық мемлекеттер', ['Түрік қағанаты', 'Түргеш қағанаты', 'Қарлұқ мемлекеті', 'Оғыз мемлекеті', 'Қарахан мемлекеті', 'Қимақ қағанаты', 'Қыпшақ хандығы', 'Ұлы Жібек жолы'], 'Керуен жолындағы хат'],
    ['Моңғол дәуірі және ұлыстар', ['Моңғол шапқыншылығы', 'Алтын Орда', 'Ақ Орда', 'Моғолстан', 'Әбілқайыр хандығы', 'Ноғай Ордасы'], 'Отырар қақпасы'],
    ['Қазақ хандығы', ['Керей мен Жәнібек', 'Қасым хан', 'Хақназар хан', 'Тәуекел мен Есім хан', 'Тәуке хан және «Жеті жарғы»', 'Жоңғар шапқыншылығы', 'Аңырақай шайқасы', 'Абылай хан'], 'Хан кеңесі'],
    ['XVIII–XIX ғасырлар', ['Кіші жүздің Ресейге қосылуы', 'Сырым Датұлы көтерілісі', 'Исатай мен Махамбет', 'Кенесары қозғалысы', '1867–1868 жылғы реформалар', 'Шоқан Уәлиханов', 'Ыбырай Алтынсарин', 'Абай Құнанбайұлы'], 'Абайдың бір күні'],
    ['ХХ ғасырдың басы', ['1916 жылғы ұлт-азаттық көтеріліс', 'Алаш қозғалысы', 'Алашорда үкіметі'], 'Алаш хаты'],
    ['Кеңестік Қазақстан', ['Ұжымдастыру және ашаршылық', 'Саяси қуғын-сүргін', 'Ұлы Отан соғысы', 'Тың игеру', '1986 жылғы Желтоқсан'], 'Желтоқсан таңы'],
    ['Тәуелсіз Қазақстан', ['Тәуелсіздік жариялануы', 'Конституция және мемлекет', 'Астана — жаңа елорда'], 'Біздің ғасыр'],
  ]),
  book('math_literacy', 'Математикалық сауаттылық', 'Пайыз, пропорция, диаграмма, логика: күнделікті өмірдегі математика.', [
    ['Сандар мен есептеулер', ['Натурал және бүтін сандар', 'Жай бөлшектер', 'Ондық бөлшектер', 'Пайыздар', 'Қатынас және пропорция'], 'Дүкендегі жеңілдік'],
    ['Өрнектер мен теңдеулер', ['Әріпті өрнектер', 'Сызықтық теңдеулер', 'Есепке теңдеу құру', 'Теңсіздіктер'], 'Жасырын сан'],
    ['Өмірдегі есептер', ['Қозғалысқа есептер', 'Жұмысқа есептер', 'Қоспа мен ерітінді', 'Баға, жеңілдік, үстеме', 'Өлшем бірліктері'], 'Жолға шығамыз'],
    ['Деректер мен ықтималдық', ['Кесте мен диаграмма оқу', 'Орта мән, медиана, мода', 'Комбинаторика негіздері', 'Ықтималдық'], 'Сауалнама'],
    ['Логика және геометрия', ['Логикалық есептер', 'Сандар тізбегі', 'Жазық фигуралардың ауданы', 'Кеңістіктік фигуралар'], 'Бөлмені жөндеу'],
  ]),
  book('reading_literacy', 'Оқу сауаттылығы', 'Мәтінді түсіну, деректі табу, автордың ойын бағалау.', [
    ['Мәтінмен танысу', ['Мәтін түрлері мен стильдері', 'Тақырып және негізгі ой', 'Мәтіннің құрылымы'], 'Жоғалған бет'],
    ['Ақпаратты табу', ['Нақты деректі табу', 'Кесте мен инфографика', 'Екі мәтінді салыстыру'], 'Детектив кестесі'],
    ['Түсіну және қорытынды', ['Жасырын мағына', 'Себеп пен салдар', 'Автордың көзқарасы'], 'Хаттың астарында'],
    ['Мәтінді бағалау', ['Дерек пен пікірді ажырату', 'Ақпараттың сенімділігі', 'Сыни оқу'], 'Фейк жаңалық'],
  ]),
];

export const bookById = (id: BookId) => LIBRARY_BOOKS.find(b => b.id === id)!;

/** Subjects whose books are planned next. Shown as spines on the lower shelf. */
export const UPCOMING_BOOKS = ['Физика', 'Химия', 'Биология', 'География', 'Дүниежүзі тарихы', 'Ағылшын тілі'];
