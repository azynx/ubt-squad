/**
 * The moving map of a book part: which peoples and cultures lived where, and
 * when. Areas are rough circles around the core lands (never borders), dates
 * are the textbook approximations. Years: negative = before our era.
 */

export interface EraArea {
  lon: number;
  lat: number;
  /** Radius in degrees of longitude. */
  r: number;
  from?: number;
  to?: number;
}

export interface Era {
  id: string;
  name: string;
  from: number;
  to: number;
  color: string;
  areas: EraArea[];
  /** A movement drawn as the years pass: points in order, with the years it spans. */
  route?: { from: number; to: number; points: [number, number][] };
}

export interface EraEvent {
  year: number;
  label: string;
}

export interface PartChronicle {
  /** Modern parts span few years, so the moving year is shown exactly. */
  yearly?: boolean;
  /** Slider knots: position 0..1 → year, so short eras still get room. */
  knots: [number, number][];
  eras: Era[];
  events: EraEvent[];
  /** Topic § → the eras it is about. */
  focus: Record<number, string[]>;
}

export const ANCIENT_CHRONICLE: PartChronicle = {
  knots: [
    [0, -3700],
    [0.18, -1800],
    [0.42, -800],
    [0.68, -200],
    [1, 500],
  ],
  eras: [
    { id: 'botai', name: 'Ботай', from: -3700, to: -3100, color: '#ff8a3d', areas: [{ lon: 67.6, lat: 53.2, r: 3 }] },
    { id: 'andronovo', name: 'Андронов мәдениеті', from: -1800, to: -1200, color: '#e0b800', areas: [{ lon: 66, lat: 51, r: 6 }, { lon: 75, lat: 48.5, r: 4.5 }] },
    { id: 'begazy', name: 'Беғазы-Дәндібай', from: -1200, to: -800, color: '#b89cff', areas: [{ lon: 74.5, lat: 47.5, r: 3.2 }] },
    {
      id: 'saka',
      name: 'Сақтар',
      from: -800,
      to: -200,
      color: '#ff7ac6',
      areas: [{ lon: 78, lat: 44, r: 3.4 }, { lon: 61, lat: 44.5, r: 3.4 }, { lon: 86.2, lat: 49.4, r: 2.6 }],
    },
    {
      id: 'huns',
      name: 'Ғұндар',
      from: -209,
      to: 460,
      color: '#ff5c6c',
      areas: [{ lon: 102, lat: 47, r: 6, to: 90 }, { lon: 72, lat: 47, r: 4, from: 150, to: 380 }, { lon: 47, lat: 47.5, r: 3.5, from: 360 }],
      route: { from: 48, to: 375, points: [[102, 47], [88, 47.5], [76, 46], [64, 47], [52, 47.5], [46, 47.5]] },
    },
    { id: 'wusun', name: 'Үйсіндер', from: -160, to: 500, color: '#5ee38f', areas: [{ lon: 78, lat: 43.6, r: 3 }] },
    { id: 'kangju', name: 'Қаңлылар', from: -300, to: 500, color: '#7cb7ff', areas: [{ lon: 67.8, lat: 42.6, r: 3 }] },
  ],
  events: [
    { year: -3500, label: 'Ботайда жылқы қолға үйретілді' },
    { year: -1800, label: 'Қола дәуірі: Андронов мәдениеті' },
    { year: -800, label: 'Сақ тайпалық одақтары' },
    { year: -530, label: 'Томирис парсы патшасы Кир II-ні жеңді' },
    { year: -400, label: 'Есік қорғаны, «Алтын адам»' },
    { year: -209, label: 'Мөде шаньюй билікке келді' },
    { year: 48, label: 'Ғұндар екіге бөлінді' },
    { year: 375, label: 'Ғұндар Еуропаға жетті' },
    { year: 434, label: 'Еділ (Аттила) билігі' },
  ],
  focus: { 1: ['botai'], 2: ['andronovo', 'begazy'], 3: ['saka'], 4: ['huns'], 5: ['wusun', 'kangju'] },
};

export const MEDIEVAL_CHRONICLE: PartChronicle = {
  knots: [
    [0, 552],
    [0.3, 704],
    [0.5, 850],
    [0.75, 1050],
    [1, 1220],
  ],
  eras: [
    { id: 'turkic', name: 'Түрік қағанаты', from: 552, to: 603, color: '#7cb7ff', areas: [{ lon: 95, lat: 47.5, r: 7 }, { lon: 79, lat: 45, r: 4.5 }] },
    { id: 'west_turkic', name: 'Батыс Түрік қағанаты', from: 603, to: 704, color: '#5b8de0', areas: [{ lon: 75, lat: 43.6, r: 4 }] },
    { id: 'turgesh', name: 'Түргештер', from: 704, to: 756, color: '#ff8a3d', areas: [{ lon: 76, lat: 43.8, r: 3.6 }] },
    { id: 'karluk', name: 'Қарлұқтар', from: 756, to: 940, color: '#5ee38f', areas: [{ lon: 76.5, lat: 43.8, r: 3.8 }] },
    { id: 'oguz', name: 'Оғыздар', from: 850, to: 1050, color: '#e0b800', areas: [{ lon: 63, lat: 45, r: 4 }] },
    { id: 'kimak', name: 'Қимақтар', from: 850, to: 1050, color: '#b89cff', areas: [{ lon: 81, lat: 50.5, r: 4.5 }] },
    { id: 'karakhan', name: 'Қарахандар', from: 940, to: 1210, color: '#ff5c6c', areas: [{ lon: 75.3, lat: 42.6, r: 3.6 }, { lon: 76, lat: 39.5, r: 2.6 }] },
    { id: 'kipchak', name: 'Қыпшақтар', from: 1050, to: 1219, color: '#ff7ac6', areas: [{ lon: 70, lat: 49.5, r: 6.5 }, { lon: 52, lat: 48.5, r: 4 }, { lon: 66, lat: 44, r: 2.4 }] },
    {
      id: 'silk',
      name: 'Ұлы Жібек жолы',
      from: 552,
      to: 1219,
      color: '#8a552e',
      areas: [],
      route: { from: 552, to: 640, points: [[80.26, 45.67], [77.22, 43.28], [75.2, 42.8], [71.37, 42.9], [69.77, 42.3], [68.3, 42.85], [62, 45]] },
    },
  ],
  events: [
    { year: 552, label: 'Бумын қаған Түрік қағанатын құрды' },
    { year: 568, label: 'Түріктер Византиямен одақ құрды' },
    { year: 603, label: 'Қағанат екіге бөлінді' },
    { year: 704, label: 'Түргеш қағанаты құрылды' },
    { year: 751, label: 'Атлах шайқасы' },
    { year: 756, label: 'Жетісуда қарлұқтар билігі' },
    { year: 940, label: 'Қарахандар Баласағұнды алды' },
    { year: 960, label: 'Ислам мемлекеттік дін болды' },
    { year: 1041, label: 'Қарахан мемлекеті екіге бөлінді' },
    { year: 1069, label: '«Құтты білік» жазылды' },
    { year: 1219, label: 'Моңғол шапқыншылығы басталды' },
  ],
  focus: { 6: ['turkic', 'west_turkic'], 7: ['turgesh'], 8: ['karluk'], 9: ['oguz'], 10: ['karakhan'], 11: ['kimak'], 12: ['kipchak'], 13: ['silk'] },
};

export const MONGOL_CHRONICLE: PartChronicle = {
  knots: [
    [0, 1206],
    [0.25, 1243],
    [0.5, 1360],
    [0.78, 1440],
    [1, 1520],
  ],
  eras: [
    {
      id: 'mongols',
      name: 'Моңғол империясы',
      from: 1206,
      to: 1260,
      color: '#7cb7ff',
      areas: [{ lon: 100.5, lat: 47, r: 6 }],
      route: { from: 1218, to: 1221, points: [[100.5, 47], [88, 47.5], [80.26, 45.67], [75, 43.5], [68.3, 42.85], [66.9, 44.1], [64.42, 39.77], [66.97, 39.65], [59.15, 42.33]] },
    },
    { id: 'chagatai', name: 'Шағатай ұлысы', from: 1224, to: 1348, color: '#5ee38f', areas: [{ lon: 72, lat: 41.5, r: 4 }] },
    {
      id: 'golden_horde',
      name: 'Алтын Орда',
      from: 1243,
      to: 1502,
      color: '#e0b800',
      areas: [{ lon: 48.5, lat: 48, r: 5.5, to: 1400 }, { lon: 48, lat: 50, r: 3, from: 1400 }],
    },
    { id: 'ak_orda', name: 'Ақ Орда', from: 1260, to: 1428, color: '#8fd3ff', areas: [{ lon: 67, lat: 46.5, r: 5 }] },
    { id: 'mogholstan', name: 'Моғолстан', from: 1348, to: 1520, color: '#ff8a3d', areas: [{ lon: 80, lat: 43.5, r: 4 }] },
    { id: 'timur', name: 'Әмір Темір мемлекеті', from: 1370, to: 1507, color: '#b89cff', areas: [{ lon: 66.5, lat: 39.8, r: 3.5 }] },
    { id: 'abulkhair', name: 'Әбілқайыр хандығы', from: 1428, to: 1468, color: '#ff5c6c', areas: [{ lon: 64, lat: 49, r: 5.5 }] },
    { id: 'nogai', name: 'Ноғай Ордасы', from: 1400, to: 1520, color: '#5b8de0', areas: [{ lon: 53.5, lat: 46.8, r: 3 }] },
    { id: 'kazakh', name: 'Қазақ хандығы', from: 1465, to: 1520, color: '#ff7ac6', areas: [{ lon: 70, lat: 45.5, r: 3.5 }] },
  ],
  events: [
    { year: 1206, label: 'Темучин Шыңғыс хан болып жарияланды' },
    { year: 1211, label: 'Жетісу қарлұқтары моңғолдарға бағынды' },
    { year: 1218, label: 'Отырар апаты: керуен қырылды' },
    { year: 1219, label: 'Отырар қорғанысы басталды' },
    { year: 1227, label: 'Шыңғыс хан қайтыс болды' },
    { year: 1243, label: 'Бату Алтын Орданы құрды' },
    { year: 1312, label: 'Өзбек хан: ислам мемлекеттік дін' },
    { year: 1348, label: 'Моғолстан құрылды' },
    { year: 1380, label: 'Тоқтамыс Алтын Орданы біріктірді' },
    { year: 1395, label: 'Әмір Темір Тоқтамысты жеңді' },
    { year: 1405, label: 'Әмір Темір Отырарда қайтыс болды' },
    { year: 1428, label: 'Әбілқайыр хан болды' },
    { year: 1446, label: 'Сығанақ Әбілқайырдың астанасы болды' },
    { year: 1457, label: 'Ойраттар Әбілқайырды жеңді' },
    { year: 1465, label: 'Қазақ хандығы құрылды' },
    { year: 1502, label: 'Алтын Орданың соңғы бөлігі жойылды' },
  ],
  focus: { 14: ['mongols'], 15: ['golden_horde'], 16: ['ak_orda'], 17: ['mogholstan'], 18: ['abulkhair'], 19: ['nogai'] },
};

export const KHANATE_CHRONICLE: PartChronicle = {
  knots: [
    [0, 1457],
    [0.2, 1538],
    [0.45, 1652],
    [0.75, 1730],
    [1, 1781],
  ],
  eras: [
    { id: 'kerey', name: 'Керей мен Жәнібек', from: 1457, to: 1511, color: '#ff7ac6', areas: [{ lon: 74, lat: 43.8, r: 3, to: 1480 }, { lon: 70, lat: 44.5, r: 5, from: 1480 }] },
    { id: 'kasym', name: 'Қасым хан', from: 1511, to: 1523, color: '#ff5c6c', areas: [{ lon: 66, lat: 46, r: 9 }] },
    { id: 'haqnazar', name: 'Хақназар хан', from: 1538, to: 1580, color: '#ff8a3d', areas: [{ lon: 66, lat: 46, r: 8 }] },
    { id: 'esim', name: 'Тәуекел, Есім, Жәңгір', from: 1582, to: 1652, color: '#e0b800', areas: [{ lon: 67, lat: 45.5, r: 8 }, { lon: 69.2, lat: 41.3, r: 1.8, from: 1598 }] },
    { id: 'tauke', name: 'Тәуке хан', from: 1680, to: 1715, color: '#5ee38f', areas: [{ lon: 67, lat: 46, r: 8.5 }] },
    {
      id: 'dzungar',
      name: 'Жоңғар хандығы',
      from: 1635,
      to: 1758,
      color: '#b89cff',
      areas: [{ lon: 86, lat: 46, r: 6 }],
      route: { from: 1723, to: 1727, points: [[85, 45.5], [78, 44], [72, 43], [69.2, 41.3], [68.3, 43.3]] },
    },
    { id: 'anyrakay', name: 'Азаттық соғысы', from: 1726, to: 1730, color: '#7cb7ff', areas: [{ lon: 69.4, lat: 42.7, r: 1.8 }, { lon: 66.9, lat: 48.5, r: 2 }, { lon: 73.5, lat: 44.9, r: 2.2 }] },
    { id: 'abylai', name: 'Абылай хан', from: 1740, to: 1781, color: '#8fd3ff', areas: [{ lon: 69, lat: 49, r: 7 }] },
    { id: 'russia', name: 'Ресей бекіністері', from: 1716, to: 1781, color: '#8a552e', areas: [{ lon: 73.4, lat: 55, r: 2.2 }, { lon: 55.1, lat: 51.8, r: 2.2, from: 1735 }] },
  ],
  events: [
    { year: 1465, label: 'Қазақ хандығы құрылды' },
    { year: 1511, label: 'Билік Қасымның қолына көшті' },
    { year: 1538, label: 'Хақназар хан болды' },
    { year: 1598, label: 'Ташкент қаратылды, Есім хан болды' },
    { year: 1643, label: 'Орбұлақ шайқасы' },
    { year: 1680, label: 'Тәуке хан болды' },
    { year: 1723, label: 'Ақтабан шұбырынды басталды' },
    { year: 1726, label: 'Ордабасы басқосуы' },
    { year: 1728, label: 'Бұланты шайқасы' },
    { year: 1729, label: 'Аңырақай шайқасы' },
    { year: 1758, label: 'Цин империясы Жоңғарияны жойды' },
    { year: 1771, label: 'Абылай үш жүздің ханы болды' },
  ],
  focus: { 20: ['kerey'], 21: ['kasym'], 22: ['haqnazar'], 23: ['esim'], 24: ['tauke'], 25: ['dzungar'], 26: ['anyrakay'], 27: ['abylai'] },
};

export const COLONIAL_CHRONICLE: PartChronicle = {
  knots: [
    [0, 1731],
    [0.3, 1800],
    [0.6, 1847],
    [0.82, 1868],
    [1, 1904],
  ],
  eras: [
    { id: 'junior', name: 'Кіші жүз бен Ресей', from: 1731, to: 1824, color: '#7cb7ff', areas: [{ lon: 57, lat: 47.5, r: 5 }] },
    { id: 'srym', name: 'Сырым қозғалысы', from: 1783, to: 1797, color: '#ff8a3d', areas: [{ lon: 53, lat: 49, r: 4 }] },
    { id: 'bokey', name: 'Исатай мен Махамбет', from: 1836, to: 1838, color: '#ff5c6c', areas: [{ lon: 49, lat: 48.5, r: 3.2 }, { lon: 56, lat: 47.5, r: 2.6 }] },
    { id: 'kenesary', name: 'Кенесары', from: 1837, to: 1847, color: '#e0b800', areas: [{ lon: 69, lat: 50, r: 4.5, to: 1842 }, { lon: 66.5, lat: 45, r: 4, from: 1842, to: 1845 }, { lon: 76, lat: 43.5, r: 3, from: 1845 }] },
    { id: 'reform', name: 'Империя облыстары', from: 1867, to: 1904, color: '#b89cff', areas: [{ lon: 77.5, lat: 44.5, r: 3 }, { lon: 66.5, lat: 43, r: 3 }, { lon: 63.5, lat: 49.5, r: 3 }, { lon: 53, lat: 49.5, r: 2.6 }, { lon: 71.4, lat: 52, r: 2.8 }, { lon: 79.5, lat: 49.5, r: 3 }] },
    { id: 'shokan', name: 'Шоқан', from: 1835, to: 1865, color: '#5ee38f', areas: [{ lon: 73.4, lat: 55, r: 1.8, to: 1855 }, { lon: 76, lat: 39.8, r: 2.2, from: 1856 }] },
    { id: 'ybyrai', name: 'Ыбырай', from: 1841, to: 1889, color: '#ff7ac6', areas: [{ lon: 63.5, lat: 49.6, r: 2.2 }] },
    { id: 'abai', name: 'Абай', from: 1845, to: 1904, color: '#8fd3ff', areas: [{ lon: 79.3, lat: 49.3, r: 2.2 }] },
  ],
  events: [
    { year: 1731, label: 'Әбілқайыр ант берді' },
    { year: 1783, label: 'Сырым қозғалысы кеңейді' },
    { year: 1801, label: 'Бөкей Ордасы құрылды' },
    { year: 1822, label: 'Орта жүзде хандық жойылды' },
    { year: 1824, label: 'Кіші жүзде хандық жойылды' },
    { year: 1838, label: 'Ақбұлақ шайқасы' },
    { year: 1841, label: 'Кенесары хан сайланды' },
    { year: 1847, label: 'Кенесары қаза тапты' },
    { year: 1864, label: 'Торғай мектебі ашылды' },
    { year: 1867, label: 'Түркістан генерал-губернаторлығы' },
    { year: 1886, label: 'Абайдың ақындық жолы' },
    { year: 1891, label: '«Дала ережесі»' },
  ],
  focus: { 28: ['junior'], 29: ['srym'], 30: ['bokey'], 31: ['kenesary'], 32: ['reform'], 33: ['shokan'], 34: ['ybyrai'], 35: ['abai'] },
};

export const ALASH_CHRONICLE: PartChronicle = {
  yearly: true,
  knots: [
    [0, 1905],
    [0.35, 1916],
    [0.7, 1918],
    [1, 1920],
  ],
  eras: [
    { id: 'zhadid', name: 'Газет пен петиция', from: 1905, to: 1917, color: '#7cb7ff', areas: [{ lon: 75.5, lat: 49.4, r: 2 }, { lon: 61.6, lat: 54.1, r: 1.8 }, { lon: 55.1, lat: 51.8, r: 2 }] },
    { id: 'uprising', name: '1916 жылғы көтеріліс', from: 1916, to: 1917, color: '#ff5c6c', areas: [{ lon: 63.5, lat: 49.6, r: 3 }, { lon: 79, lat: 43, r: 2.8 }] },
    { id: 'alash', name: 'Алаш партиясы', from: 1917, to: 1918, color: '#5ee38f', areas: [{ lon: 55.1, lat: 51.8, r: 2.4 }] },
    { id: 'alashorda', name: 'Алашорда', from: 1917.9, to: 1920, color: '#e0b800', areas: [{ lon: 80.25, lat: 50.4, r: 2.8 }, { lon: 49.8, lat: 50.3, r: 2.4 }] },
  ],
  events: [
    { year: 1905, label: 'Қарқаралы петициясы' },
    { year: 1909, label: '«Оян, қазақ!» кітабы' },
    { year: 1913, label: '«Қазақ» газеті шықты' },
    { year: 1916, label: 'Николай II жарлығы' },
    { year: 1917, label: 'I және II жалпықазақ съездері' },
    { year: 1920, label: 'Алашорда таратылды, Қазақ АКСР құрылды' },
  ],
  focus: { 36: ['uprising'], 37: ['zhadid'], 38: ['alashorda'] },
};

export const SOVIET_CHRONICLE: PartChronicle = {
  yearly: true,
  knots: [
    [0, 1925],
    [0.3, 1938],
    [0.5, 1945],
    [0.75, 1961],
    [1, 1991],
  ],
  eras: [
    { id: 'famine', name: 'Ұжымдастыру, ашаршылық', from: 1928, to: 1933, color: '#ff5c6c', areas: [{ lon: 67, lat: 47.5, r: 9 }] },
    { id: 'repression', name: 'Қуғын-сүргін, лагерьлер', from: 1931, to: 1956, color: '#b89cff', areas: [{ lon: 72.7, lat: 49.7, r: 2.8 }, { lon: 71.1, lat: 51.2, r: 1.8, from: 1938 }] },
    { id: 'war', name: 'Соғыс және тыл', from: 1941, to: 1945, color: '#e0b800', areas: [{ lon: 76.95, lat: 43.2, r: 2 }, { lon: 73.1, lat: 49.8, r: 2 }, { lon: 69.6, lat: 42.3, r: 1.8 }, { lon: 75, lat: 46.8, r: 1.8 }] },
    { id: 'polygon', name: 'Семей полигоны', from: 1949, to: 1989, color: '#ff8a3d', areas: [{ lon: 78.5, lat: 50.4, r: 2.4 }] },
    { id: 'virgin', name: 'Тың игеру', from: 1954, to: 1965, color: '#5ee38f', areas: [{ lon: 68.5, lat: 52.5, r: 5 }] },
    { id: 'baikonur', name: 'Байқоңыр', from: 1955, to: 1991, color: '#7cb7ff', areas: [{ lon: 63.3, lat: 46, r: 1.8 }] },
    { id: 'december', name: 'Желтоқсан', from: 1985, to: 1990, color: '#ff7ac6', areas: [{ lon: 76.95, lat: 43.2, r: 2.4 }] },
  ],
  events: [
    { year: 1928, label: 'Тәркілеу туралы декрет' },
    { year: 1931, label: 'Жаппай ашаршылық басталды' },
    { year: 1937, label: 'Жаппай қуғын-сүргін' },
    { year: 1941, label: 'Соғыс басталды' },
    { year: 1945, label: 'Жеңіс' },
    { year: 1949, label: 'Семейдегі алғашқы сынақ' },
    { year: 1954, label: 'Тың игеру басталды' },
    { year: 1961, label: 'Гагарин Байқоңырдан ұшты' },
    { year: 1986, label: 'Желтоқсан оқиғасы' },
    { year: 1989, label: '«Невада–Семей» қозғалысы' },
  ],
  focus: { 39: ['famine'], 40: ['repression'], 41: ['war'], 42: ['virgin', 'polygon'], 43: ['december'] },
};

export const INDEPENDENT_CHRONICLE: PartChronicle = {
  yearly: true,
  knots: [
    [0, 1990],
    [0.45, 1998],
    [0.75, 2019],
    [1, 2026],
  ],
  eras: [
    { id: 'independence', name: 'Тәуелсіздік алу', from: 1990, to: 1993, color: '#e0b800', areas: [{ lon: 76.95, lat: 43.2, r: 2.8 }] },
    { id: 'constitution', name: 'Конституциялар', from: 1993, to: 2026, color: '#7cb7ff', areas: [{ lon: 76.95, lat: 43.2, r: 1.8, to: 1997 }, { lon: 71.43, lat: 51.13, r: 2.2, from: 1997 }] },
    { id: 'capital', name: 'Астананың көшуі', from: 1994, to: 2026, color: '#5ee38f', areas: [{ lon: 71.43, lat: 51.13, r: 3 }], route: { from: 1994, to: 1997, points: [[76.95, 43.24], [74, 47], [71.43, 51.13]] } },
  ],
  events: [
    { year: 1990, label: 'Егемендік декларациясы' },
    { year: 1991, label: 'Тәуелсіздік туралы заң' },
    { year: 1992, label: 'БҰҰ мүшесі болды' },
    { year: 1993, label: 'Теңге енгізілді' },
    { year: 1995, label: 'Екінші Конституция' },
    { year: 1997, label: 'Астана Ақмолаға көшірілді' },
    { year: 1998, label: 'Қала Астана деп аталды' },
    { year: 2017, label: 'EXPO-2017' },
    { year: 2022, label: 'Астана атауы қайтарылды' },
    { year: 2026, label: 'Жаңа Конституция, Құрылтай' },
  ],
  focus: { 44: ['independence'], 45: ['constitution'], 46: ['capital'] },
};

export function yearAt(knots: [number, number][], p: number) {
  for (let i = 1; i < knots.length; i++) {
    const [p0, y0] = knots[i - 1];
    const [p1, y1] = knots[i];
    if (p <= p1) return y0 + ((p - p0) / (p1 - p0)) * (y1 - y0);
  }
  return knots[knots.length - 1][1];
}

export function positionOf(knots: [number, number][], year: number) {
  for (let i = 1; i < knots.length; i++) {
    const [p0, y0] = knots[i - 1];
    const [p1, y1] = knots[i];
    if (year <= y1) return p0 + ((year - y0) / (y1 - y0)) * (p1 - p0);
  }
  return 1;
}

/** The moving year is rounded to tens so it does not flicker; event dates stay exact. */
export function formatYear(year: number, exact = false) {
  const y = (exact ? Math.abs(Math.round(year)) : Math.abs(Math.round(year / 10) * 10)) || 1;
  if (year < 0) return `б.з.б. ${y} ж.`;
  return year < 1000 ? `б.з. ${y} ж.` : `${y} ж.`;
}
