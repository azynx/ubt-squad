/**
 * Periodic table for the ҰБТ tools: Z, symbol, Kazakh name, relative atomic mass.
 * Masses are IUPAC standard atomic weights rounded for school use; a value in brackets is the
 * mass number of the longest-lived isotope (no stable isotopes).
 */
export type ElementCategory =
  | 'alkali' | 'alkaline' | 'transition' | 'post' | 'metalloid' | 'nonmetal' | 'halogen' | 'noble' | 'lanthanide' | 'actinide';

const RAW = `H Сутек 1.008|He Гелий 4.003|Li Литий 6.94|Be Бериллий 9.012|B Бор 10.81|C Көміртек 12.011|N Азот 14.007|O Оттек 15.999|F Фтор 18.998|Ne Неон 20.180|
Na Натрий 22.990|Mg Магний 24.305|Al Алюминий 26.982|Si Кремний 28.085|P Фосфор 30.974|S Күкірт 32.06|Cl Хлор 35.45|Ar Аргон 39.948|
K Калий 39.098|Ca Кальций 40.078|Sc Скандий 44.956|Ti Титан 47.867|V Ванадий 50.942|Cr Хром 51.996|Mn Марганец 54.938|Fe Темір 55.845|Co Кобальт 58.933|Ni Никель 58.693|Cu Мыс 63.546|Zn Мырыш 65.38|Ga Галлий 69.723|Ge Германий 72.630|As Мышьяк 74.922|Se Селен 78.971|Br Бром 79.904|Kr Криптон 83.798|
Rb Рубидий 85.468|Sr Стронций 87.62|Y Иттрий 88.906|Zr Цирконий 91.224|Nb Ниобий 92.906|Mo Молибден 95.95|Tc Технеций [98]|Ru Рутений 101.07|Rh Родий 102.91|Pd Палладий 106.42|Ag Күміс 107.87|Cd Кадмий 112.41|In Индий 114.82|Sn Қалайы 118.71|Sb Сурьма 121.76|Te Теллур 127.60|I Йод 126.90|Xe Ксенон 131.29|
Cs Цезий 132.91|Ba Барий 137.33|La Лантан 138.91|Ce Церий 140.12|Pr Празеодим 140.91|Nd Неодим 144.24|Pm Прометий [145]|Sm Самарий 150.36|Eu Европий 151.96|Gd Гадолиний 157.25|Tb Тербий 158.93|Dy Диспрозий 162.50|Ho Гольмий 164.93|Er Эрбий 167.26|Tm Тулий 168.93|Yb Иттербий 173.05|Lu Лютеций 174.97|Hf Гафний 178.49|Ta Тантал 180.95|W Вольфрам 183.84|Re Рений 186.21|Os Осмий 190.23|Ir Иридий 192.22|Pt Платина 195.08|Au Алтын 196.97|Hg Сынап 200.59|Tl Таллий 204.38|Pb Қорғасын 207.2|Bi Висмут 208.98|Po Полоний [209]|At Астат [210]|Rn Радон [222]|
Fr Франций [223]|Ra Радий [226]|Ac Актиний [227]|Th Торий 232.04|Pa Протактиний 231.04|U Уран 238.03|Np Нептуний [237]|Pu Плутоний [244]|Am Америций [243]|Cm Кюрий [247]|Bk Берклий [247]|Cf Калифорний [251]|Es Эйнштейний [252]|Fm Фермий [257]|Md Менделевий [258]|No Нобелий [259]|Lr Лоуренсий [266]|Rf Резерфордий [267]|Db Дубний [268]|Sg Сиборгий [269]|Bh Борий [270]|Hs Хассий [269]|Mt Мейтнерий [278]|Ds Дармштадтий [281]|Rg Рентгений [282]|Cn Коперниций [285]|Nh Нихоний [286]|Fl Флеровий [289]|Mc Московий [290]|Lv Ливерморий [293]|Ts Теннессин [294]|Og Оганесон [294]`;

const SETS: [ElementCategory, number[]][] = [
  ['alkali', [3, 11, 19, 37, 55, 87]],
  ['alkaline', [4, 12, 20, 38, 56, 88]],
  ['noble', [2, 10, 18, 36, 54, 86, 118]],
  ['halogen', [9, 17, 35, 53, 85, 117]],
  ['nonmetal', [1, 6, 7, 8, 15, 16, 34]],
  ['metalloid', [5, 14, 32, 33, 51, 52]],
  ['post', [13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116]],
];
const categoryOf = (z: number): ElementCategory =>
  SETS.find(([, zs]) => zs.includes(z))?.[0] ?? (z >= 57 && z <= 71 ? 'lanthanide' : z >= 89 && z <= 103 ? 'actinide' : 'transition');

const STARTS = [1, 3, 11, 19, 37, 55, 87];
/** Grid cell in an 18-column table; lanthanides and actinides go to rows 9 and 10. */
function cellOf(z: number): { row: number; col: number; period: number; group?: number } {
  const p = STARTS.filter((s) => s <= z).length;
  const i = z - STARTS[p - 1];
  if (p === 1) return { row: 1, col: z === 1 ? 1 : 18, period: 1, group: z === 1 ? 1 : 18 };
  if (p <= 3) { const g = i < 2 ? i + 1 : i + 10; return { row: p, col: g, period: p, group: g }; }
  if (p <= 5) return { row: p, col: i + 1, period: p, group: i + 1 };
  if (i < 2) return { row: p, col: i + 1, period: p, group: i + 1 };
  if (i <= 16) return { row: p + 3, col: i + 1, period: p };
  return { row: p, col: i - 13, period: p, group: i - 13 };
}

export interface ChemElement { z: number; symbol: string; name: string; mass: string; category: ElementCategory; row: number; col: number; period: number; group?: number }

export const ELEMENTS: ChemElement[] = RAW.split('|').map((chunk, k) => {
  const [symbol, name, mass] = chunk.trim().split(' ');
  return { z: k + 1, symbol, name, mass, category: categoryOf(k + 1), ...cellOf(k + 1) };
});

export const CATEGORY_NAMES: Record<ElementCategory, string> = {
  alkali: 'Сілтілік металдар', alkaline: 'Сілтілік-жер металдар', transition: 'Ауыспалы металдар', post: 'Басқа металдар',
  metalloid: 'Металлоидтар', nonmetal: 'Бейметалдар', halogen: 'Галогендер', noble: 'Инертті газдар',
  lanthanide: 'Лантаноидтар', actinide: 'Актиноидтар',
};
