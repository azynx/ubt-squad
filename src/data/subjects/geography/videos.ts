import type { VideoLesson } from '../types';

// Free YouTube lessons, Kazakh first, then Russian. Every id was checked with
// youtube.com/oembed on 2026-11-08: title and channel are recorded exactly as returned.
const d = '2026-11-08';

export const videos: Record<string, VideoLesson[]> = {
  'geography@2026/topic/01': [
    { youtubeId: "hB0rGX-GsSY", title: "Географиялық зерттеу әдістерінің түрлері. 8 сынып.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "QyFr7ILws-4", title: "Методы географических исследований / ШКОЛА ГЕОГРАФИИ", channel: "ШКОЛА ГЕОГРАФИИ", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/02': [
    { youtubeId: "QAi_8Ud3ugc", title: "Географиялық карталар. МАСШТАБ. КООРДИНАТА. | 7-сынып | 1-тоқсан | ГЕОГРАФИЯ", channel: "GeoGlobus", lang: 'kk', checkedOn: d },
    { youtubeId: "OaXz64Pa6fQ", title: "Масштаб. Урок 17. География 5 класс", channel: "Онлайн-Школа с 1 по 11 класс", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/03': [
    { youtubeId: "7Ln1oNpkIE4", title: "Жерді қашықтықтан зерттеу. ГАЖ (GIS) | 10-сынып NIS | 9-сынып ОМ | 1-тоқсан | ГЕОГРАФИЯ", channel: "GeoGlobus", lang: 'kk', checkedOn: d },
    { youtubeId: "fc3HNXdL820", title: "ГИС и визуализация географических данных / ШКОЛА ГЕОГРАФИИ", channel: "ШКОЛА ГЕОГРАФИИ", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/04': [
    { youtubeId: "3j5OO9A7uZw", title: "2.1-сабақ. Литосфера. Жердің ішкі құрылысы", channel: "GEOID_EDU | ҰБТ-2027", lang: 'kk', checkedOn: d },
    { youtubeId: "mHVxhZ4k8Jc", title: "Внутреннее строение земли. Литосфера. Видеоурок 22. География 5 класс", channel: "Онлайн-Школа с 1 по 11 класс", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/05': [
    { youtubeId: "mqf7hraCyQQ", title: "Атмосфера және оның құрамдас бөліктері. 7 сынып.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "wT4JX9j2xfo", title: "Атмосфера. Состав и строение", channel: "Видеоуроки", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/06': [
    { youtubeId: "0LiJD00TGtY", title: "Гидросфера және оның құрамдас бөліктері. 7 сынып.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "k5gnjuxVY8s", title: "Гидросфера и мировой океан / ШКОЛА ГЕОГРАФИИ", channel: "ШКОЛА ГЕОГРАФИИ", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/07': [
    { youtubeId: "cxACdrHDFTA", title: "Биосфера және оның құрамдас бөліктері. 7 сынып.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "Rjv8arYV-rM", title: "Биосфера — земная оболочка", channel: "Видеоуроки", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/08': [
    { youtubeId: "u2tfnUv9weE", title: "Табиғи аумақтық кешендер. 7 сынып.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "JU_TgIiGCBU", title: "Природные комплексы", channel: "Видеоуроки", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/09': [
    { youtubeId: "NR_-wkyskSw", title: "§ 11. Табиғатты пайдалану түрлері.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "K4MetjjZiAM", title: "Природопользование и геоэология / ШКОЛА ГЕОГРАФИИ", channel: "ШКОЛА ГЕОГРАФИИ", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/10': [
    { youtubeId: "pKTF-ewvtEg", title: "§2. Географиялық мониторинг әдістері.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "0a2Daglg8Uc", title: "Экологический мониторинг", channel: "Видеоуроки", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/11': [
    { youtubeId: "Xdh30-H_l-k", title: "Дүниежүзінің халқы. Демография. Демографиялық жарылыс. Халықтың ұдайы өсуі. Халық санағы. Халық.", channel: "Qyzyqty География", lang: 'kk', checkedOn: d },
    { youtubeId: "qECJflVpljI", title: "§ 11. Размещение населения мира", channel: "Школа за 5 минут", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/12': [
    { youtubeId: "Ej4NUstwuc4", title: "Қазақстанның табиғи-ресурстық әлеуеті | 10 сынып NIS | 4-тоқсан | ГЕОГРАФИЯ", channel: "GeoGlobus", lang: 'kk', checkedOn: d },
    { youtubeId: "PM9jqklFDhA", title: "Природные ресурсы и их виды. География 10 класс. Видеоурок 5", channel: "Онлайн-Школа с 1 по 11 класс", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/13': [
    { youtubeId: "j2mxlmpnrLg", title: "Еңбек ресурстары. ГЕОДЕМОГРАФИЯ | 9-сынып NIS | 3-тоқсан | ГЕОГРАФИЯ", channel: "GeoGlobus", lang: 'kk', checkedOn: d },
    { youtubeId: "I7BIQ9D20x4", title: "332  Мировые трудовые ресурсы", channel: "Мемория География", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/14': [
    { youtubeId: "bVZN5F_qpSA", title: "Дүниежүзілік шаруашылықтың салалық құрамы. Өндіруші өнеркәсіп. 8 сынып.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "ZmvgTTthK7Q", title: "География 10 класс. Отраслевая и территориальная структура мирового хозяйства", channel: "InternetUrok.ru", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/15': [
    { youtubeId: "riBoPTQ8S7Q", title: "§ 59. Дүниежүзілік шаруашылық дамуының негізгі көрсеткіштері.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "7VVtXqYmsus", title: "Основные показатели развития мирового хозяйства / Геоэкономика / ШКОЛА ГЕОГРАФИИ", channel: "ШКОЛА ГЕОГРАФИИ", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/16': [
    { youtubeId: "lsu1wcFeUzQ", title: "Экономикалық қатынастар. Интеграция | 12-сынып NIS | 1-тоқсан | ГЕОГРАФИЯ", channel: "GeoGlobus", lang: 'kk', checkedOn: d },
    { youtubeId: "paRX864kqNA", title: "Международная экономическая интеграция. Объединения стран | География ЕГЭ TutorOnline", channel: "TutorOnline - ОГЭ и ЕГЭ, уроки для школьников", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/17': [
    { youtubeId: "T7QBZ5TUTuY", title: "Дүниежүзінің саяси картасы. 8 сынып.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "ETdBH6ycMSc", title: "География 10 класс. Политическая карта мира", channel: "InternetUrok.ru", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/18': [
    { youtubeId: "JMQp3rVSU4A", title: "Дүниежүзін тарихи географиялық аудандастыру", channel: "Kana Ertaev", lang: 'kk', checkedOn: d },
    { youtubeId: "YRaRIDBmebk", title: "Урок 12. Историко-культурные регионы мира.", channel: "MEKTEП OnLine ГЕОГРАФИЯ", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/19': [
    { youtubeId: "DJi9hXHUoGY", title: "§3. Географиядағы салыстыру әдістері.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "XMPQe7teUSo", title: "География Типы стран современного мира (Инфоурок)", channel: "Ильмира Никульшина", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/20': [
    { youtubeId: "azNCZay03LU", title: "§ 48. Геосаясаттың мақсаты мен міндеттері. Зерттеу пәні, негізгі категориялары. 10 сынып.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "WFKkPyavwew", title: "§ 04. Направления политической географии и основы геополитики", channel: "Школа за 5 минут", lang: 'ru', checkedOn: d },
  ],
  'geography@2026/topic/21': [
    { youtubeId: "TZs6TwnUotY", title: "§ 21. Ғаламдық экология мәселелері.", channel: "МЕКТЕП OnLine ГЕОГРАФИЯ", lang: 'kk', checkedOn: d },
    { youtubeId: "B9cIMfpbBlw", title: "Современный мир и глобальные проблемы человечества", channel: "Видеоуроки", lang: 'ru', checkedOn: d },
  ],
};
