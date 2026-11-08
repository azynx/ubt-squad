import type { VideoLesson } from '../types';

// Free Kazakh-language YouTube lessons per official topic code. Every id was checked with
// https://www.youtube.com/oembed (HTTP 200); title and channel are what oembed returned on checkedOn.
export const HISTORY_VIDEOS: Record<string, VideoLesson[]> = {
  '01': [
    { youtubeId: "wHOcT6is1us", title: "1 ҚЫСҚА ДА НҰСҚА ТАРИХ. ТАС ДӘУІРІ", channel: "AKZHOL KNYAZOV", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "3bUpp73Tv1g", title: "Қазақстан тарихы қола дәуірі", channel: "Tanym", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '02': [
    { youtubeId: "XcUTF9tmgGE", title: "САҚ / ҒҰН / ҮЙСІН / ҚАҢЛЫ.", channel: "Елубекұлы Мұхит", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "TDFIJ5I6ifc", title: "Қазақстан тарихы:\"Үйсіндердің тұрмысы және шаруашылығы\"", channel: "Bilim kz", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '03': [
    { youtubeId: "A1VSF5fby-U", title: "Түрік қағанаты. Түрік қағанаты қалай пайда болды? Тарих. Қазақстан тарихы. История Казахстана", channel: "qaztarih", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "KF1bLYMvvrE", title: "Батыс түрік қағанаты", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '04': [
    { youtubeId: "f6DCrZnbsPA", title: "ТҮРГЕШ ҚАҒАНАТЫ, ҚАРЛҰҚ ҚАҒАНАТЫ. 2 САБАҚ. ҚАЗАҚСТАН ТАРИХЫ", channel: "Қазақстан тарихы 0-ден бастап", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "65JGGe-ZSCg", title: "Түргеш қағанаты", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '05': [
    { youtubeId: "1nmNfDZWRk8", title: "ОҒЫЗ МЕМЛЕКЕТІ, ҚИМАҚ ҚАҒАНАТЫ. 3 САБАҚ. ҚАЗАҚСТАН ТАРИХ", channel: "Қазақстан тарихы 0-ден бастап", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "oXRi-utL7HM", title: "Оғыз мемлекеті және Қимақ қағанаты / Қазақстан тарихы ҰБТ - ға дайындық", channel: "QAZBILIM TV", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '06': [
    { youtubeId: "LvMlqKrJS98", title: "ҚАЗАҚСТАН ТАРИХЫ: ҚАРАХАН МЕМЛЕКЕТІ", channel: "Dilnaz Makimova", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "QGW_f6HAM2s", title: "ҚАРАХАН МЕМЛЕКЕТІ | 6 САБАҚ", channel: "Serikzhan History ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '07': [
    { youtubeId: "Zo1OZXZuz1k", title: "Наймандар, керейіттер және жалайырлар", channel: "History Time", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "cMpUTxh69CY", title: "Наймандар. Керейіттер. Жалайырлар мемлекеттері", channel: "Нұрдаулет Әмірхан", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '08': [
    { youtubeId: "DEm6SHm_NqY", title: "Қазақстан тарихы  / Моңғол империясының құрамындағы Қазақстан. Алтын Орда, Ақ Орда тарихы", channel: "QAZBILIM TV", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "etJlViYuMdo", title: "Моңғол империясының құрылуы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '09': [
    { youtubeId: "kRf0qWpjsS8", title: "ӘБІЛХАЙЫР ХАНДЫҒЫ, НОҒАЙ ОРДАСЫ, СІБІР ХАНДЫҒЫ. 11 САБАҚ. ҚАЗАҚСТАН ТАРИХЫ", channel: "Қазақстан тарихы 0-ден бастап", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "YFuNcnmY0e0", title: "Әмір Темір, Ноғай ордасы, Сібір хандығы, Әбілқайыр | ТАРИХТАН ҰБТ 2026 КЕЛЕТІН ТАҚЫРЫП | 15-сабақ", channel: "Sabaq Online", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '10': [
    { youtubeId: "H251J1-a9lk", title: "Қазақ халқының қалыптасу процесінің аяқталуы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "UW-fZ-DPc_8", title: "Қазақ халқының қалыптасуы", channel: "Нұрдаулет Әмірхан", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '11': [
    { youtubeId: "QUr6MhpLd84", title: "Қазақ Хандығы қалай құрылды? | Қазақстан тарихы", channel: "JUZ40 ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "jOjb26JHfAk", title: "Қазақ хандығының құрылуы.  Керей мен Жәнібек хандар", channel: "Mansikboss", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '12': [
    { youtubeId: "AsKY4UxLgdo", title: "Қасым хан тұсындағы Қазақ хандығының күшеюі . Қазақстан тарихы 6-класс", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "Y8NB4lPrzls", title: "Қазақ хандары. Қасым хан жайлы не білеміз? / Қазақстан тарихы пәнінен ҰБТ-ға дайындық!", channel: "QAZBILIM TV", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '13': [
    { youtubeId: "-YzjRQpESpY", title: "ҰБТ 2026/ХАҚНАЗАР ХАН/ҚАЗАҚСТАН ТАРИХЫ/ ДАРЫН АҒАЙ", channel: "EASY TARIH", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "tb4KwQzRasw", title: "ХАҚНАЗАР ХАН - Қасым хан мұрасы. І БӨЛІМ.  Хақназар хан. Хакназар хан кино. Қазақ хандығы фильм", channel: "qaztarih", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '14': [
    { youtubeId: "HlX2mYwgnFU", title: "ҰБТ/ТӘУЕКЕЛ ХАН/ДАРЫН АҒАЙМЕН", channel: "EASY TARIH", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "_XRpvwE9sJE", title: "Тәуекел хан тұсындағы Қазақ хандығының оңтүстік шекараларының нығаюы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '15': [
    { youtubeId: "oyNNrknAM8U", title: "ТӘУЕКЕЛ ХАН. ЕСІМ ХАН. 15 САБАҚ. ҚАЗАҚСТАН ТАРИХЫ", channel: "Қазақстан тарихы 0-ден бастап", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "g4xKzFZB_lQ", title: "Тәуекел хан, Есім хан, Тұрсын хан", channel: "Нұрдаулет Әмірхан", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '16': [
    { youtubeId: "EXMfvlhl3Cs", title: "Жәңгір хан тұсындағы қазақ жоңғар қарсылығы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "xHqzH-GCvIE", title: "Жәңгір хан - ҰЛЫ ДАЛА ҚОЛБАСШЫСЫ! Тарихи АНИМАЦИЯ. Жәңгір хан. Жангир хан. Орбұлақ шайқасы кино.", channel: "qaztarih", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '17': [
    { youtubeId: "ey9vmRBzMps", title: "Тәуке хан", channel: "Алия Касымжанова", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "VY3ZxaRv-R0", title: "“Жеті жарғы” заңдар жинағы", channel: "Карагандинский музей", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '18': [
    { youtubeId: "cTqc_HbQOBY", title: "Қазақ хандығының әлеуметтік құрылымы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "M8mTPD627rA", title: "6-сынып. Қазақстан тарихы. \"Қазақ хандығының мемлекеттік   әкімшілік құрылымы\"", channel: "Erlan Bukenov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '19': [
    { youtubeId: "ewrsuSmGFxY", title: "Қазақ Жоңғар соғысы  #4  Ақтабан шұбырынды, Алқакөл сұлама", channel: "HISTORY OF NOMADS", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "cOb1OdaM_6w", title: "Қазақ-Жоңғар соғысы. Аңырақай шайқасы.", channel: "HISTORY OF NOMADS", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '20': [
    { youtubeId: "w55ceRgwPGQ", title: "Кіші жүздің ресейге қосылуы", channel: "Erkin_history", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "cG6b-u7I3ck", title: "Қазақ хандығының Ресей империясына қосылуының басталуы", channel: "ОШГ 17 имени Ивана Трубицына. Учителя истории", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '21': [
    { youtubeId: "k5EhtU9gFMc", title: "Абылай ханның ішкі және сыртқы саясаты", channel: "ОШГ 17 имени Ивана Трубицына. Учителя истории", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "2gRSyOzhwac", title: "АБЫЛАЙ ХАННЫҢ ІШКІ ЖӘНЕ СЫРТҚЫ САЯСАТЫ", channel: "EASY TARIH", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '22': [
    { youtubeId: "E2MgbHoMeLs", title: "XVIII ғасырдағы Қазақстандағы казак-әскери отаршылдығы. Қазақстан тарихы 7 класс ІІ-тоқсан", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "jMN77Fxnlmc", title: "ҚАЗАҚСТАНДАҒЫ ОТАРШЫЛДЫҚ ҚОНЫС АУДАРТУ САЯСАТЫ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '23': [
    { youtubeId: "eLDOJpoeRec", title: "Сырым Датұлы бастаған ұлт-азаттық қозғалыс. Қазақстан тарихы 7 класс ІІ-тоқсан", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "wORh2EGV-V4", title: "Сырым Датұлы бастаған ұлт-азаттық көтеріліс (1783 -1797)", channel: "M.Nurdauletovna_history", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '24': [
    { youtubeId: "m38plvbTzAU", title: "1822 1824 жылдардағы патша реформалары", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "Pl7OqvUntoY", title: "1822-1824 жылдардағы патша реформалары/Орта жүз бен Кіші жүзде Хандық билікті жою.Тарих8(7)с", channel: "Тарих-таным", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '25': [
    { youtubeId: "OB7TioJ3o7o", title: "Саржан Қасымұлы бастаған ұлт-азаттық көтерілісі", channel: "Куаныш Бектурганов", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "2Je_n-3q_Tw", title: "Жоламан Тіленшіұлы бастаған ұлт-азаттық көтерілісі", channel: "Куаныш Бектурганов", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '26': [
    { youtubeId: "VikfGQkpmEU", title: "1836-1838 жж. Исатай Тайманұлы мен Махамбет Өтемісұлы бастаған көтеріліс", channel: "Тлеужан Ташимов", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "7o4YLOA7NvQ", title: "1836 1838 жылдардағы Бөкей Ордасындағы қазақтардың көтерілісі 2", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '27': [
    { youtubeId: "M2qZbIJtCos", title: "Кенесары Қасымұлы бастаған ұлт азаттық қозғалыс", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "o8qycU9_VS4", title: "КЕНЕСАРЫ ҚАСЫМҰЛЫ БАСТАҒАН ҰЛТ-АЗАТТЫҚ ҚОЗҒАЛЫС (1837–1847)", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '28': [
    { youtubeId: "3D-2mQWy7h4", title: "Жанқожа Нұрмұхамедұлы бастаған ұлт-азаттық көтерілісі", channel: "Куаныш Бектурганов", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "kZpJMa7ryhI", title: "Жанқожа мен Есет. \"Жанқожа Нұрмұхамедов, Есет Көтібаров бастаған көтеріліс\"", channel: "Erlan Bukenov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '29': [
    { youtubeId: "dWWZJBmbt6A", title: "1867—1868 ЖЫЛДАРДАҒЫ РЕФОРМАЛАР", channel: "Тлеужан Ташимов", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "ozlYZ1kraj0", title: "1867-1868 жж. ӘКІМШІЛІК АУМАҚТЫҚ РЕФОРМА | ҚАЗАҚСТАН ТАРИХЫ | НҰРЖАН АҒАЙ", channel: "ТАРИХ ТАҒЫЛЫМЫ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '30': [
    { youtubeId: "je-ksIqfld4", title: "Қазақтардың 1860-1870 жылдардағы азаттық күресі.Қазақстан тарихы.8(7) с./ #Адайлар көтерілісі", channel: "Тарих-таным", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "DPevAmwTkJA", title: "Қазақтардың 1860–1870 жылдардағы азаттық күресі", channel: "ОШГ 17 имени Ивана Трубицына. Учителя истории", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '31': [
    { youtubeId: "C0qI8bNZznU", title: "XIX ғасырдың екінші жартысындағы қазақ қоғамы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "sBtd39YM8hM", title: "Қазақстанда капиталистік қатынастардың дамуы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '32': [
    { youtubeId: "IDfHk96nqY8", title: "Дәстүрлі қазақ қоғамының әлеуметтік жіктелуінің ерекшеліктері 10-сынып", channel: "Кажымухан Джалгасбаев", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "LxfGfXhIVZU", title: "Дәстүрлі қазақ қоғамының әлеуметтік жіктелуінің ерекшеліктері", channel: "Тарих, қоғамтану пәнінен видео сабақтар", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '33': [
    { youtubeId: "JROJBPX89cE", title: "Қазақстанның ХХ ғасыр басындағы әлеуметтік экономикалық жағдайы1", channel: "ОШГ 17 имени Ивана Трубицына. Учителя истории", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "VMawHOtu2P4", title: "ҰБТ 2026-2027 | ТАРИХ | ХХ ҒАСЫР БАСЫНДАҒЫ ҚАЗАҚСТАН | EASYTARIH | ДАРЫН АҒАЙ", channel: "EASY TARIH", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '34': [
    { youtubeId: "1VuoyQpBLeY", title: "1916 жылғы ұлт-азаттық көтеріліс", channel: "Жадыра Көшербаева", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "uVyntruOa1o", title: "Қазақстандағы 1916 ж. ұлт-азаттық қозғалыс Ұлт-азаттық көтеріліс неліктен бүкілхалықтық сипат алды?", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '35': [
    { youtubeId: "D7WMEMt6bZg", title: "Алаш қозғалысы және қазақ ұлттық идеясы", channel: "ОШГ 17 имени Ивана Трубицына. Учителя истории", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "8VoqgIjK-qw", title: "АЛАШ туралы 5 минут: олар не үшін күресті?", channel: "QalamBalam — нағыз негештерге арналған ғалам", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '36': [
    { youtubeId: "5hBeMjeWG5c", title: "Қазақстан азаматтық қарсыластық жылдарында 1917–1920 жылдар", channel: "ОШГ 17 имени Ивана Трубицына. Учителя истории", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '37': [
    { youtubeId: "-PpgPuGLlcM", title: "Қазақстандағы ұлттық автономиялар.Алаш Орда үкіметі мен Түркістан (Қоқан) автономиялары. 8 класс", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "NA4xwZSYUvM", title: "Қоқан және Алаш автономияларының құрылуы", channel: "Алтынай Ибраева", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '38': [
    { youtubeId: "hXEPtsKKbmU", title: "Қазақ АКСР-інің құрылуы", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "SdIDd6UtSI0", title: "Қырғыз АКСР-нің құрылуы.Қазақ Автономиялық кеңестік Республикасы құрылуының тарихи маңызы неде?", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '39': [
    { youtubeId: "ut1YL6lm1z8", title: "\"Әскери коммунизм\" саясаты. Қазақстан үшін ЖЭС-тің артықшылықтары қандай болды? Қазақстан тарихы", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "kGzGlro6aHY", title: "\"Жаңа экономикалық саясат\". ЖЭС. Қазақстан үшін ЖЭС-тің артықшылықтары қандай болды?", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '40': [
    { youtubeId: "EP-w9aNrkN8", title: "ҚАЗАҚСТАНДАҒЫ ҰЖЫМДАСТЫРУ (1920-1930 ЖЫЛДАР)", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "MO2Z_NNOuIg", title: "Қазақстандағы ұжымдастыру 1931–1933 жылдардағы аштық – ХХ ғасырдағы қазақстандық қасірет", channel: "ОШГ 17 имени Ивана Трубицына. Учителя истории", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '41': [
    { youtubeId: "LcQHWE55Hkk", title: "1920–1930 жылдардағы саяси репрессиялар  Қазақстан аумағындағы кеңестік «еңбекпен түзеу» концентраци", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "HFXcKS2Zt_0", title: "Чтобы помнили. Сталинские и политические репрессии в Казахстане. Лагеря. История Казахстана.", channel: "Телерадиокомплекс Президента РК. Казахстан сегодня", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '42': [
    { youtubeId: "U_m3AiohJNI", title: "Қазақстандықтардың Ұлы Отан соғысы шайқастарына қатысуы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "ODJ6d_EeRRQ", title: "Қазақстан Ұлы Отан соғысы жылдарында (1941-1945)", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '43': [
    { youtubeId: "2bZ2nJur5aA", title: "Қазақ КСР-інің соғыстан кейінгі әлеуметтік-экономикалық дамуы (1946-1953 жж.)", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "f9SqQVKWFsQ", title: "Қазақстан соғыстан кейінгі жылдарда. Соғыстан кейін қазақстандықтардың өмірі қалай өзгерді? 9-класс", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '44': [
    { youtubeId: "JBOjmJ-HKLU", title: "Тың игеру жылдарындағы Қазақстан.Тың және тыңайған жерлер игеру саясаты Қазақстанға қалай әсер етті?", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "nDqDBsHXdS8", title: "«Жылымық» кезінде Қазақстанның қоғамдық-саяси дамуы.«Жылымық кезеңі» қоғамға қандай өзгеріс әкелді?", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '45': [
    { youtubeId: "cqrCIzCniZE", title: "1965-1985 жылдардағы Қазақстанның әлеуметтік-экономикалық дамуы (\"Тоқырау кезеңі\")", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "hdwHSatGFIc", title: "Қазақстан тоқырау кезеңінде (1965-1985 жылдар)", channel: "Online Тарих", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '46': [
    { youtubeId: "iWiPCDx6r7I", title: "Қазақстандағы 1986 жылғы Желтоқсан оқиғалары", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "t6WaZl_p_KA", title: "ЖЕЛТОҚСАН ОҚИҒАСЫНЫҢ ТОЛЫҚ ХРОНОЛОГИЯСЫ", channel: "tañda", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '47': [
    { youtubeId: "co4vahQyup0", title: "Қазақстан Республикасы тәуелсіздігінің жариялануы. Қазақстан тарихы 9-класс", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "I2f8KEPF0uc", title: "Тәуелсіз Қазақстан", channel: "Тлеужан Ташимов", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '48': [
    { youtubeId: "bS03IhKubLg", title: "Алтын адам  Бөлім: Ежелгі көшпелілер мәдениеті", channel: "Қазақ тілі қоғамы", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "L2CInTjC4xo", title: "\"Алтын адам\" құпиясы", channel: "Білім және Мәдениет арнасы", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '49': [
    { youtubeId: "BgI5zVIXs_0", title: "Ұлы Жібек жолы(bilimland алынған)", channel: "Алия Касымжанова", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "55IipbZ4HNs", title: "Ұлы Жібек жолы", channel: "EASY TARIH", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '50': [
    { youtubeId: "kj9f6SEZE50", title: "XVIII ғасырда ақын-жыраулар шығармаларында тарихи оқиғалар қалай көрініс тапты? Қазақстан тарихы", channel: "Кaisar “QHistory” Nurtanov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "6JHseB-ugUk", title: "XVIII ғасырдағы қазақтардың материалдық мәдениеті", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '51': [
    { youtubeId: "dwDlxei7IE4", title: "XIX ғасырдағы мәдениеттің дамуы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "br1YErqNx2w", title: "ШОҚАН УӘЛИХАНОВ / ЫБЫРАЙ АЛТЫНСАРИН/ АБАЙ ҚҰНАНБАЕВ", channel: "QAZ.HISTORY.COM_BYQ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '52': [
    { youtubeId: "dquzuEbPPeg", title: "Кеңестік Қазақстан мәдениеті(1946-1985 жылдар)", channel: "Online Тарих", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "4yKhAtwVVVQ", title: "9 сынып. Кеңестік Қазақстанның мәдениеті", channel: "ҚР ҰЛТТЫҚ МУЗЕЙІ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '53': [
    { youtubeId: "_ewjQUPbh9U", title: "Санжар Асфендияров - Қазақстан тарихынан контекст тапсырма | ҰБТ", channel: "Тарих ҰБТ | Асель Абдрахманова", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "dAE8ttdpspk", title: "6-сынып. Қазақстан тарихы. \"Түркілер туралы тарихи деректер\".", channel: "Ерасыл Амантай", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '54': [
    { youtubeId: "cNwSrldlcRg", title: "ҚАЗАҚСТАН ТАРИХЫ | ТАРИХИ ТҰЛҒАЛАР", channel: "HISTORICA ", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "BmrNhvRNmVc", title: "ТҰЛҒАЛАР ТАРИХЫ/ ҚАЗАҚ КСР БАСШЫЛАРЫ ҚЫЗМЕТІ/ Д.А.ҚОНАЕВ/ ҰБТ 2027/ҚАЗАҚСТАН ТАРИХЫ", channel: "EASY TARIH", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '55': [
    { youtubeId: "4T5f3zpLX3g", title: "Қазақстан тарихынан ҰБТ-да келетін картамен жұмыс техникалары", channel: "Тарих ҰБТ | Асель Абдрахманова", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "MNM_090ryH0", title: "Картамен жұмыс Қазақстан тарихы ҰБТ", channel: "Улугбек Ермекбаев", lang: 'kk', checkedOn: '2026-11-08' },
  ],
};
