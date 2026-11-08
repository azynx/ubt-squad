import type { VideoLesson } from '../types';

// Free Kazakh-language YouTube lessons per official topic code. Every id was checked with
// https://www.youtube.com/oembed (HTTP 200); title and channel are what oembed returned on checkedOn.
export const LAW_VIDEOS: Record<string, VideoLesson[]> = {
  '01': [
    { youtubeId: "FjFH0aW-Dtk", title: "Мемлекет және құқық туралы түсінік", channel: "Гулнур Турлыбаева", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "-gK8r1bfVww", title: "№3 Мемлекет туралы негізгі ұғымдар | #ҰБТ | #ҚҰҚЫҚ | #ТЕГІН САБАҚ | #EDUSER ONLINE", channel: "EDUSER ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '02': [
    { youtubeId: "9leKmtbGi48", title: "№5 Азаматтық қоғам | #ҰБТ | #ҚҰҚЫҚ | #ТЕГІН САБАҚ | #EDUSER ONLINE | Диляра Дидарқызы", channel: "EDUSER ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "_94MvFq9cJ4", title: "Адам қоғам құқық. Құқықтық мемлекет және Азаматтық қоғам", channel: "QAZBILIM TV", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '03': [
    { youtubeId: "AOZ_oNjywh8", title: "№8 «Адам құқығы мен бостандығы» түсінігі | #ҰБТ | #ҚҰҚЫҚ | #ТЕГІН САБАҚ | #EDUSER ONLINE", channel: "EDUSER ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "AqxP3ie_Us0", title: "АДАМ ҚҰҚЫҒЫ ДЕГЕНІМІЗ НЕ?", channel: "Уполномоченный по правам человека в РК", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '04': [
    { youtubeId: "0FSLt421e6Q", title: "Видеосабақ:  \"ҚР сот жүйесі құқық қорғау органдары\"   Дюсенгалиев М. К.", channel: "ЖАҺАНША КОЛЛЕДЖІ", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "WGLaISUuntY", title: "Қазақстан Республикасының құқық қорғау органдары #қазақстан #құқық #заңментәртіп ", channel: "Қазақстан тарихы_ЖИ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '05': [
    { youtubeId: "-LNSxxgB5Yw", title: "ҰБТ. Құқық негіздері. Жаңа Конституция.  Батыржан ағай.", channel: "BATYR_ONLINE_SCHOOL", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "IW27o52CyLQ", title: "ҚР КОНСТИТУЦИЯЛЫҚ ҚҰҚЫҚ ЖҮЙЕСІ. БЕЙНЕ САБАҚ", channel: "Гульназ Чалгинбаева", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '06': [
    { youtubeId: "luPaY4_NGek", title: "Әкімшілік құқық қандай қоғамдық қатынастарды реттейді", channel: "Сабақтар", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "yvCcxZe3F_g", title: "ҚҰҚЫҚ НЕГІЗДЕРІ | ТЕГІН ЛАГЕРЬ | ӘКІМШІЛІК ҚҰҚЫҚ | ӘДІЛЕТ АҒАЙ", channel: "JUZ40 ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '07': [
    { youtubeId: "ZdPLMc5uNnE", title: "Видеосабақ:   \"ҚР Экологиялық құқығы негіздері\"   Дюсенгалиев М. К.", channel: "ЖАҺАНША КОЛЛЕДЖІ", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "JMyhv_qduqo", title: "Жер құқығы ұғымы,жүйесі,қағидаттары 11 сынып", channel: "Куаныш ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '08': [
    { youtubeId: "e1Z4s3g8gKc", title: "Қылмыстық құқық бұзушылықтың түсінігі. Қылмыстық құқық бұзушылықтың құрамы", channel: "АЮИ МВД. Qazaqstan. Police academy", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "VLgX_wWP_cw", title: "Қылмыс құрамдарының түрлері", channel: "MunTube", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '09': [
    { youtubeId: "D-ha918bSaU", title: "\"СЫБАЙЛАС ЖЕМҚОРЛЫҚҚА ҚАРСЫ ЖҮЙЕ\"", channel: "TDFA KZ", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "2l9bkbzWJys", title: "Сыбайлас жемқорлыққа қарсы іс-қимыл туралы", channel: "Emergency care kz", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '10': [
    { youtubeId: "oHAJfv5HmWI", title: "АЗАМАТТЫҚ ҚҰҚЫҚ / ҚҰҚЫҚ НЕГІЗДЕРІ", channel: "Ayakoz Otemis", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "S_0tWoEBqWM", title: "Азаматтық құқық түсінігі", channel: "Құқық негіздері", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '11': [
    { youtubeId: "rmaZtvMkngw", title: "Авторлық және сабақтас құқық түсінігі және нысаны", channel: "Куаныш ", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "--n8kJkuGlU", title: "Тұтынушылар құқығы туралы №3", channel: "Bauyrzhan Kaziyev", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '12': [
    { youtubeId: "grU9ItHIkQM", title: "Неке және отбасы құқығы түсінігі 9 сынып", channel: "Куаныш ", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "GKmHb2NGdWc", title: "ОТБАСЫ ҚҰҚЫҒЫ ТҮСІНІГІ. 9 сыныпқа арналған Құқық пәні бойынша сабағы", channel: "Тлеужан Ташимов", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '13': [
    { youtubeId: "W94PtX3q-Jw", title: "Тақырыбы: \"Еңбек шарты\"  Хабибуллина  Д.Т.", channel: "Құқық негіздері", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "ZYm0EVzVGNU", title: "ҰБТ-2025 | Құқық негіздері / Еңбек құқығы", channel: "QAZBILIM TV", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '14': [
    { youtubeId: "CQlpDSD8Oms", title: "ҚЫЛМЫСТЫҚ ІС ЖҮРГІЗУ ҚҰҚЫҒЫ/ ҚҰҚЫҚ НЕГІЗДЕРІ ҰБТ", channel: "Ayakoz Otemis", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "9hDCbEwRbsI", title: "ҚҰҚЫҚ НЕГІЗДЕРІ | ҚЫЛМЫСТЫҚ ІС ЖҮРГІЗУ | ЖҰБАНЫШ АҒАЙ", channel: "JUZ40 ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '15': [
    { youtubeId: "pSLXBOmj1uY", title: "АЗАМАТТЫҚ ІС ЖҮРГІЗУ ҚҰҚЫҒЫ / ҚҰҚЫҚ НЕГІЗДЕРІ ҰБТ", channel: "Ayakoz Otemis", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "8zRzHW7tud0", title: "Азаматтық іс жүргізу құқығы. 1 дәріс", channel: "ЗКИТУ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '16': [
    { youtubeId: "rzkWJDUrwPI", title: "ӘКІМШІЛІК ІС ЖҮРГІЗУ ҚҰҚЫҒЫ", channel: "Ayakoz Otemis", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "uGnDupK1drw", title: "ҚҰҚЫҚ НЕГІЗДЕРІ | ӘКІМШІЛІК ІС ЖҮРГІЗУ | ЖҰБАНЫШ АҒАЙ", channel: "JUZ40 ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '17': [
    { youtubeId: "NB6e3F3ls8o", title: "Қазақстан – халықаралық құқық субеъектісі", channel: "Talgat Syzdykov", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "vXR9-I4HulE", title: "Халықаралық құқық. ҰБТ-ға дайындық", channel: " ЕРЛАН КӨБЕЙ | ДЖТ АКАДЕМИЯСЫ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '18': [
    { youtubeId: "ZAZPn0flPGE", title: "№10 Қазақстан Республикасында адам құқығын қорғау | #ҰБТ | #ҚҰҚЫҚ | #ТЕГІН САБАҚ | #EDUSER ONLINE |", channel: "EDUSER ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "tAcpN0w7y9Y", title: "Қазіргі халықаралық құқықта адам құқықтарын қорғау механизмдері мен процедуралары #қазақстан #заң ", channel: "Қазақстан тарихы_ЖИ", lang: 'kk', checkedOn: '2026-11-08' },
  ],
  '19': [
    { youtubeId: "VRMinsRWKFA", title: "ҰБТ.Құқық негіздері 2026. I", channel: "Куаныш ", lang: 'kk', checkedOn: '2026-11-08' },
    { youtubeId: "OFpu_mwoIo8", title: "Құқық негіздері НҰСҚА ТАЛДАУ - 1", channel: "EDUSER ONLINE", lang: 'kk', checkedOn: '2026-11-08' },
  ],
};
