import type { VideoLesson } from '../types';

// Free YouTube lessons, Kazakh first, then Russian. Every id was checked with
// youtube.com/oembed on 2026-11-08: title and channel are recorded exactly as returned.
const d = '2026-11-08';

export const videos: Record<string, VideoLesson[]> = {
  'world_history@2026/topic/01': [
    { youtubeId: "ksPl-KWICN8", title: "ЕЖЕЛГІ ЕГИПЕТ ӨРКЕНИЕТІ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "7b2nJw8ZrTA", title: "История Древнего Египта: Нил и жизнь египтян — урок всемирной истории для 5 класса", channel: "История на простом языке ", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/02': [
    { youtubeId: "ajSEFphB_TY", title: "Ежелгі Қытай мен Ежелгі Үндістан 10-сынып", channel: "Бибинур Сейдыбаева", lang: 'kk', checkedOn: d },
    { youtubeId: "NEBxfGEvC6Q", title: "Древний Китай. Урок 16. Часть 2. История 5 класс", channel: "Онлайн-Школа с 1 по 11 класс", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/03': [
    { youtubeId: "ZG-FW-TJEYc", title: "ЕЖЕЛГІ ГРЕКИЯ ӨРКЕНИЕТІ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "4ATFjK-JnoI", title: "История 5 класс. Древняя Греция: обзорный урок", channel: "InternetUrok.ru", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/04': [
    { youtubeId: "YfNZRm6TzBo", title: "ҒҰНДАРДЫҢ ЖАУЛАП АЛУ ЖОРЫҚТАРЫ ЖӘНЕ \"ХАЛЫҚТАРДЫҢ ҰЛЫ ҚОНЫС АУДАРУЫ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "kspjV9Xt3pQ", title: "История Средних веков. #2. Великое переселение народов", channel: "Алексей Гончаров и КУЛЬТ-УРАЛ", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/05': [
    { youtubeId: "vQUbRofVwHU", title: "ВИЗАНТИЯ ИМПЕРИЯСЫ (VI-XI ҒАСЫРЛАР)", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "QK5H6-D1Jro", title: "История Средних веков. #9. Византийская империя", channel: "Алексей Гончаров и КУЛЬТ-УРАЛ", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/06': [
    { youtubeId: "cl2d6Ru1xuk", title: "«Қара індет» шаруалар көтерілістері мен феодалдық соғыстардың  басты себебі болды ма? (презентация)", channel: "Қазақстан тарихы", lang: 'kk', checkedOn: d },
    { youtubeId: "z38QyjF214E", title: "116 лет войны между Англией и Францией - Столетняя война", channel: "Гео-История", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/07': [
    { youtubeId: "i1PXQSdiX8Y", title: "Араб халифаты – ислам империясы", channel: "Alibi Kazken", lang: 'kk', checkedOn: d },
    { youtubeId: "zOq8Iz-pwYY", title: "История крестовых походов - на карте", channel: "Гео-История", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/08': [
    { youtubeId: "etJlViYuMdo", title: "Моңғол империясының құрылуы", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: d },
    { youtubeId: "P2sHQcx1WMc", title: "Монголия: Как покорить мир и исчезнуть", channel: "Геродот", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/09': [
    { youtubeId: "8O7eF5o_UKs", title: "АНГЛИЯ, ФРАНЦИЯ ЖӘНЕ РЕСЕЙДЕГІ АБСОЛЮТИЗМ ЕРЕКШЕЛІКТЕРІ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "jmSAnOkzeZU", title: "История Нового времени. #06. Абсолютизм в Европе", channel: "Алексей Гончаров и КУЛЬТ-УРАЛ", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/10': [
    { youtubeId: "29EIDJQNzNg", title: "ОСМАН ИМПЕРИЯСЫ 10 МИНУТТА | ДҮНИЕЖҮЗІ ТАРИХЫ | ЕРЛАН АҒАЙ", channel: " ЕРЛАН КӨБЕЙ | ДЖТ АКАДЕМИЯСЫ", lang: 'kk', checkedOn: d },
    { youtubeId: "jpw3hpbHfWE", title: "История появления Османской империи", channel: "Зарисовский", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/11': [
    { youtubeId: "mzHaT_trm3w", title: "Мартин Лютердің наразылығы Еуропаны қалай өзгертті? (Реформация)", channel: "tarih turaly", lang: 'kk', checkedOn: d },
    { youtubeId: "3XoahI5RE2U", title: "Европейская реформация и контрреформация", channel: "Видеоуроки", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/12': [
    { youtubeId: "lslf6i2SZ6E", title: "ҰЛЫ ГЕОГРАФИЯЛЫҚ АШЫЛУЛАР", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "oARLis9mELk", title: "Великие географические открытия. 6 класс. Всемирная история", channel: "История это наша жизнь ", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/13': [
    { youtubeId: "0KAHe7ZV3RM", title: "26 сабақ  Ағылшын буржуазиялық революциясы", channel: "Erkin_history", lang: 'kk', checkedOn: d },
    { youtubeId: "pNT8UiNvv6E", title: "История Нового времени. #19. Английская буржуазная революция", channel: "Алексей Гончаров и КУЛЬТ-УРАЛ", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/14': [
    { youtubeId: "i5wPbOZNV2Q", title: "Үндістандағы сипайлар көтерілісі", channel: "Oigyrbai Bakhytkhan", lang: 'kk', checkedOn: d },
    { youtubeId: "KzG4DzDIMoQ", title: "Восстание сипаев в Индии 1857—1859гг.", channel: "Тотальный полуисторический", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/15': [
    { youtubeId: "4q8SOaK-xiE", title: "АҚШ тәуелсіздік үшін соғысы", channel: "Erkin_history", lang: 'kk', checkedOn: d },
    { youtubeId: "zISSoeztBi8", title: "Американская революция / Война за независимость США / Уроки истории @MINAEVLIVE", channel: "МИНАЕВ LIVE", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/16': [
    { youtubeId: "QzUa5SsRUQM", title: "ҰБТ-ДА КЕЛЕТІН ФРАНЦУЗ РЕВОЛЮЦИЯСЫ 13 МИНУТТА!", channel: " ЕРЛАН КӨБЕЙ | ДЖТ АКАДЕМИЯСЫ", lang: 'kk', checkedOn: d },
    { youtubeId: "TE_s4XEW4O8", title: "Великая французская революция / Причины, события и итоги революции / Уроки истории / МИНАЕВ", channel: "МИНАЕВ LIVE", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/17': [
    { youtubeId: "aw02SCrqa34", title: "ҚЫРЫМ СОҒЫСЫ 9 МИНУТТА | ДҮНИЕЖҮЗІ ТАРИХЫ | ЕРЛАН АҒАЙ", channel: " ЕРЛАН КӨБЕЙ | ДЖТ АКАДЕМИЯСЫ", lang: 'kk', checkedOn: d },
    { youtubeId: "zse-oMBuw5w", title: "Почему Началась Крымская Война?", channel: "ИстоЧел", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/18': [
    { youtubeId: "phRMsHU3rHo", title: "34 сабақ  Осман империсындағы дағдарыстың күшейюі және Танзимат реформасы", channel: "Erkin_history", lang: 'kk', checkedOn: d },
    { youtubeId: "FHLdxZPxqic", title: "Реформы танзимата в Османской империи XIX века (рус.) Новая история", channel: "Уроки истории Питона Каа", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/19': [
    { youtubeId: "fO0K0spvm5A", title: "35 сабақ  ЦИН ӘУЛЕТІНІҢ ОҚШАУЛАНУ САЯСАТЫ  АПИЫН СОҒЫСТАРЫ", channel: "Erkin_history", lang: 'kk', checkedOn: d },
    { youtubeId: "cxAtPcnZTek", title: "Опиумные Войны в Китае", channel: "ИстоЧел", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/20': [
    { youtubeId: "17CCqBJhaBo", title: "38 сабақ  Франция Пруссия соғысы  Германиямен Италияның бірігуі", channel: "Erkin_history", lang: 'kk', checkedOn: d },
    { youtubeId: "t-tnVUz_3Ko", title: "Объединение Германии - МУДРЕНЫЧ (Отто фон Бисмарк, Франко-прусская война, история на пальцах)", channel: "Мудреныч", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/21': [
    { youtubeId: "apUshBVuhdo", title: "Отмена крепостного права в России: причины и последствия / Уроки истории / @MINAEVLIVE", channel: "МИНАЕВ LIVE", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/22': [
    { youtubeId: "HFeBAn26VE8", title: "Бірінші дүниежүзілік соғыс— 1 бөлім", channel: "Qyzyqty tarih", lang: 'kk', checkedOn: d },
    { youtubeId: "seAFpT7Jz9c", title: "Первая мировая война  за 10 минут", channel: "Правое полушарие Интроверта", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/23': [
    { youtubeId: "GMTRKZ8N1u4", title: "1917 жылғы РЕСЕЙ РЕВОЛЮЦИЯЛАРЫ, АЗАМАТ СОҒЫСЫ ЖӘНЕ ШЕТЕЛДІК ӘСКЕРИ ИНТЕРВЕНЦИЯ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "EXc5RMI6_W4", title: "Революции 1917 года за 10 минут", channel: "Правое полушарие Интроверта", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/24': [
    { youtubeId: "a-RsnBRazb8", title: "СИНЬХАЙ РЕВОЛЮЦИЯСЫ.СУНЬ ЯТСЕН - ҚЫТАЙДЫҢ УАҚЫТША ПРЕЗИДЕНТІ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "-CY4TxEp42o", title: "Синьхайская Революция (1912) ВКРАТЦЕ", channel: "Studio Mar", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/25': [
    { youtubeId: "ERUjrojprqU", title: "Великая депрессия за 10 минут", channel: "Правое полушарие Интроверта", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/26': [
    { youtubeId: "NnN3PoYFZuo", title: "64 сабақ  Сталин КСРО Тоталитаризм", channel: "Erkin_history", lang: 'kk', checkedOn: d },
    { youtubeId: "TXMoG5bgUD4", title: "Коллективизация и индустриализация в СССР за 22 минуты", channel: "Лекторий Dостоевский", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/27': [
    { youtubeId: "j9eZ-USEibY", title: "Веймарская Республика на пальцах. Германия 1919-1933.", channel: "Easy History", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/28': [
    { youtubeId: "fiuePAwkH8M", title: "ЕКІНШІ ДҮНИЕЖҮЗІЛІК СОҒЫСТЫҢ СЕБЕПТЕРІ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "UFC4CToz6LE", title: "Вторая Мировая за 15 минут: краткая история самой масштабной войны XX века | Хи-Хистори", channel: "Хи-Хистори", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/29': [
    { youtubeId: "tGnPZFMoi9w", title: "ЕКІНШІ ДҮНИЕЖҮЗІЛІК СОҒЫС: Оңай және қызықты! (1-бөлім)", channel: "Alniy_Tarih", lang: 'kk', checkedOn: d },
    { youtubeId: "UAkgbT8bcxw", title: "Вторая мировая война: 1939 / Уроки истории /  @MINAEVLIVE", channel: "МИНАЕВ LIVE", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/30': [
    { youtubeId: "MGc_kXNIyak", title: "«ҚЫРҒИҚАБАҚ СОҒЫСТЫҢ» САЛДАРЫ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "DK2VbniYe14", title: "Холодная война за 22 минуты", channel: "Лекторий Dостоевский", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/31': [
    { youtubeId: "ISf2IrkmaDo", title: "БҰҰ-ның құрылуы мен қызыметі / Дүниежүзі тарихы пәнінен ҰБТ - ға дайындық / ЕНТ", channel: "QAZBILIM TV", lang: 'kk', checkedOn: d },
    { youtubeId: "JIXeJSH3TYA", title: "§ 39  Распад колониальной системы", channel: "Школа за 5 минут", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/32': [
    { youtubeId: "PqK_FCSanjg", title: "ЕУРОПАЛЫҚ ИНТЕГРАЦИЯ. ЕУРОПАДАҒЫ ҚАУІПСІЗДІК ЖӘНЕ ЫНТЫМАҚТАСТЫҚ ҰЙЫМЫ (ЕҚЫҰ)", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "gC8zSb1WNH0", title: "Европейский союз - краткая история на карте", channel: "Гео-История", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/33': [
    { youtubeId: "ZKnxfyGPSW0", title: "#Тарихағай: КСРО-ның ыдырауы", channel: "Қазақстан Тарихы", lang: 'kk', checkedOn: d },
    { youtubeId: "Pb9D09vXLJs", title: "Распад СССР за 22 минуты", channel: "Лекторий Dостоевский", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/34': [
    { youtubeId: "zq-XSNlMh5E", title: "Мао Цзэдун мен Дэн Сяопин Қытайды қалай өзгертті?", channel: "Tarih", lang: 'kk', checkedOn: d },
    { youtubeId: "qolHEb7XG50", title: "Дэн Сяопин. Архитектор современного Китая.", channel: "Другая История", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/35': [
    { youtubeId: "ayVFagOs8pI", title: "ЕЖЕЛГІ ҚОСӨЗЕН ӨРКЕНИЕТІ", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "2mEc7LR0ons", title: "Культура Древнего Рима", channel: "Видеоуроки", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/36': [
    { youtubeId: "8zdXzQaxIqk", title: "Эпоха Возрождения за 10 минут", channel: "Простая История", lang: 'ru', checkedOn: d },
    { youtubeId: "i0PVfgj1z9w", title: "29. Культура раннего Возрождения в Италии. История 6 класс - Агибалова Е.В.", channel: "Краткий док", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/37': [
    { youtubeId: "DugD_ygtPUQ", title: "Ағартушылық дәуірі", channel: "Бибинур Сейдыбаева", lang: 'kk', checkedOn: d },
    { youtubeId: "86n_WZAqpKY", title: "Эпоха просвещения за 11 минут", channel: "Дядя Фёдор", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/38': [
    { youtubeId: "aioTGFVzmAs", title: "ИНДУСТРИАЛДЫ ҚОҒАМНАН АҚПАРАТТЫҚ ҚОҒАМҒА. ҒЫЛЫМИ-ТЕХНИКАЛЫҚ ПРОГРЕСС", channel: "ТАРИХ ҰБТ дайындық || Данияр ағай", lang: 'kk', checkedOn: d },
    { youtubeId: "zkrMunmnhQY", title: "Развитие науки и техники в ХХ веке и начале ХХI века", channel: "Бибинур Сейдыбаева", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/39': [
    { youtubeId: "BQ2pdoCwVEc", title: "100 ДАТА ДҮНИЕ ЖҮЗІ ТАРИХЫ | ТЫҢДА ДА, ЖАТТА!", channel: "JUZ40 ONLINE", lang: 'kk', checkedOn: d },
    { youtubeId: "BQNeV9FE1ss", title: "Всемирная история за 100 дат: слушай, чтобы запомнить!", channel: "AIPLUS ЕНТ | ҰБТ", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/40': [
    { youtubeId: "u02gBrAEl6I", title: "Разбор вопросов из ЯНВАРСКОГО ЕНТ ПО ВСЕМИРНОЙ ИСТОРИИ | Умскул", channel: "Подготовка к ЕНТ | Умскул", lang: 'ru', checkedOn: d },
  ],
  'world_history@2026/topic/41': [
    { youtubeId: "uwOydfYDyoI", title: "РАЗБОР РЕАЛЬНЫХ ВОПРОСОВ ГРАНТОВСКОГО ЕНТ 2025 | Всемирная история | Умскул", channel: "Подготовка к ЕНТ | Умскул", lang: 'ru', checkedOn: d },
  ],
};
