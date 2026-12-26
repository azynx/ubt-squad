import type { Photo } from './types';

/**
 * Photos of parts IV–VIII: every file was checked on Wikimedia Commons for its
 * author and licence. Captions and notes stay on the topic pages.
 */
const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/';
// Thumbnails are served from their own host and stay small for low-end phones.
const THUMBS = 'https://thumb.wikimedia.org/wikipedia/commons/';

const TABLE = {
  sauran: ["thumb/9/91/Sawran%2C_Kazakhstan_03.jpg/500px-Sawran%2C_Kazakhstan_03.jpg", "Man77, CC BY-SA 3.0", "Sawran, Kazakhstan 03.jpg"],
  yasawi: ["thumb/f/f5/Mausoleum_of_Khoja_Ahmed_Yasavi_in_Turkestan%2C_Kazakhstan.jpg/500px-Mausoleum_of_Khoja_Ahmed_Yasavi_in_Turkestan%2C_Kazakhstan.jpg", "Petar Milošević, CC BY-SA 4.0", "Mausoleum of Khoja Ahmed Yasavi in Turkestan, Kazakhstan.jpg"],
  dzungar: ["thumb/3/3f/Map_of_the_Dzungar_Khanate%2C_in_1717.png/500px-Map_of_the_Dzungar_Khanate%2C_in_1717.png", "HorseBro the hemionus, CC BY-SA 4.0", "Map of the Dzungar Khanate, in 1717.png"],
  anyrakay: ["thumb/8/89/%D0%90%D0%BD%D1%80%D0%B0%D1%85%D0%B0%D0%B9.jpg/500px-%D0%90%D0%BD%D1%80%D0%B0%D1%85%D0%B0%D0%B9.jpg", "mishaKa, CC BY-SA 3.0", "Анрахай.jpg"],
  stamp443: ["4/48/Stamp_of_Kazakhstan_443.jpg", "Post of Kazakhstan, Public domain", "Stamp of Kazakhstan 443.jpg"],
  letter: ["2/2d/Letter_of_Ablai_Khan_to_the_Qianlong_Emperor_in_Todo_Script.png", "Ablai Khan, Public domain", "Letter of Ablai Khan to the Qianlong Emperor in Todo Script.png"],
  residence: ["thumb/5/58/Museum_complex_%E2%80%9CResidence_of_Abylai_Khan%E2%80%9D.jpg/500px-Museum_complex_%E2%80%9CResidence_of_Abylai_Khan%E2%80%9D.jpg", "PlainVector, CC0", "Museum complex “Residence of Abylai Khan”.jpg"],
  abulkhair: ["e/e2/Abulkhair_Khan.jpg", "John Castle, Public domain", "Abulkhair Khan.jpg"],
  kenesary: ["thumb/0/03/Kenesary_monument%2C_Astana.jpg/500px-Kenesary_monument%2C_Astana.jpg", "Nikolamikovic82, CC0", "Kenesary monument, Astana.jpg"],
  kun: ["thumb/1/12/Types_of_Nationalities_in_the_Turkestan_Krai._Kyrgyz-Kazaks._Utkul_Bai_WDL11069.png/500px-Types_of_Nationalities_in_the_Turkestan_Krai._Kyrgyz-Kazaks._Utkul_Bai_WDL11069.png", "Kun, Aleksandr L., 1840-1888, Public domain", "Types of Nationalities in the Turkestan Krai. Kyrgyz-Kazaks. Utkul Bai WDL11069.png"],
  valikhanov: ["b/b9/Chokan_Valikhanov_portrait.jpg", "Белгісіз автор, Public domain", "Chokan Valikhanov portrait.jpg"],
  valik2: ["7/72/Russian_scientist_and_traveller_Shokan_Valikhanov_during_his_visit_in_Saint-Petersburg_in_1860.jpg", "I. A. Kordovskiy (?), Public domain", "Russian scientist and traveller Shokan Valikhanov during his visit in Saint-Petersburg in 1860.jpg"],
  altynsarin: ["6/67/Altynsarin.jpg", "Белгісіз автор, Public domain", "Altynsarin.jpg"],
  abai: ["thumb/2/23/Abai_Kunanbaev.jpg/500px-Abai_Kunanbaev.jpg", "Белгісіз автор, Public domain", "Abai Kunanbaev.jpg"],
  amangeldy: ["1/14/Amangeldy_Imanov_2023_stamp_of_Kazakhstan.jpg", "Post of Kazakhstan, Public domain", "Amangeldy Imanov 2023 stamp of Kazakhstan.jpg"],
  urkun: ["thumb/c/c4/Kyrgyz_fleeing_to_China_after_the_1916_Central_Asian_revolt.jpg/500px-Kyrgyz_fleeing_to_China_after_the_1916_Central_Asian_revolt.jpg", "Белгісіз автор, Public domain", "Kyrgyz fleeing to China after the 1916 Central Asian revolt.jpg"],
  trio: ["f/f0/Baitursynuly%2C_Bokeikhan_and_Dulatuly.jpg", "Белгісіз автор, Public domain", "Baitursynuly, Bokeikhan and Dulatuly.jpg"],
  bukei: ["4/4d/Alikhan_Bukeikhanov_in_1906.jpg", "Karl Bulla, Public domain", "Alikhan Bukeikhanov in 1906.jpg"],
  baitur: ["4/4c/%D0%90%D1%85%D0%BC%D0%B5%D1%82_%D0%91%D0%B0%D0%B9%D1%82%D2%B1%D1%80%D1%81%D1%8B%D0%BD%D2%B1%D0%BB%D1%8B_%281913-02-02%29.jpg", "Белгісіз автор, Public domain", "Ахмет Байтұрсынұлы (1913-02-02).jpg"],
  alagolod: ["thumb/1/13/ALAGolod.jpg/500px-ALAGolod.jpg", "Ds02006, Public domain", "ALAGolod.jpg"],
  alzhir: ["thumb/3/34/Aqmol_Alzhir_Museum.jpg/500px-Aqmol_Alzhir_Museum.jpg", "Man77, CC BY-SA 3.0", "Aqmol Alzhir Museum.jpg"],
  dolinka: ["thumb/0/01/Dolinka_Museum_1.JPG/500px-Dolinka_Museum_1.JPG", "Yakov Fedorov, CC BY-SA 4.0", "Dolinka Museum 1.JPG"],
  panfilov: ["thumb/5/53/The_memorial_park_of_Panfilov_28_guardsmen_-_panoramio.jpg/500px-The_memorial_park_of_Panfilov_28_guardsmen_-_panoramio.jpg", "Alexey Komarov, CC BY 3.0", "The memorial park of Panfilov 28 guardsmen - panoramio.jpg"],
  aliya: ["0/09/Sniper_Aliya_Nurmuhametqyzy_Moldagulova.jpg", "Белгісіз автор, Public domain", "Sniper Aliya Nurmuhametqyzy Moldagulova.jpg"],
  manshuk: ["8/80/Manshuk_Mametova_%281%29.jpg", "Бендель П. Э., Public domain", "Manshuk Mametova (1).jpg"],
  tselina: ["thumb/f/f7/25th_anniversary_of_conquering_virgin_land._USSR_block._1979.jpg/500px-25th_anniversary_of_conquering_virgin_land._USSR_block._1979.jpg", "Post of the Soviet Union, designer G. Komlev / Почта СССР, х, Public domain", "25th anniversary of conquering virgin land. USSR block. 1979.jpg"],
  crater: ["thumb/6/6a/Semipalatinsk_crater_and_lake.jpg/500px-Semipalatinsk_crater_and_lake.jpg", "The Official CTBTO Photostream, CC BY 2.0", "Semipalatinsk crater and lake.jpg"],
  jeltoqsan: ["thumb/d/d8/Jeltoqsan_memorial_commencement_%28Almaty%2C_2001%29.jpg/500px-Jeltoqsan_memorial_commencement_%28Almaty%2C_2001%29.jpg", "Torekhan Sarmanov, CC BY 2.0", "Jeltoqsan memorial commencement (Almaty, 2001).jpg"],
  indep: ["thumb/9/9c/Independence_Monument_Repubic_Square_Almaty.jpg/500px-Independence_Monument_Repubic_Square_Almaty.jpg", "Radosław Botev, CC BY 3.0 pl", "Independence Monument Repubic Square Almaty.jpg"],
  alma: ["b/b1/Nazarbayev_Alma-Ata_Protocol.jpg", "Dmitryi Donskoy / Дмитрий Донской, CC BY-SA 3.0", "Nazarbayev Alma-Ata Protocol.jpg"],
  astana: ["thumb/7/70/City_Gate%2C_Astana%2C_Skyline_of_Nur_Sultan.jpg/500px-City_Gate%2C_Astana%2C_Skyline_of_Nur_Sultan.jpg", "Nikolamikovic82, CC0", "City Gate, Astana, Skyline of Nur Sultan.jpg"],
  esil: ["thumb/a/a5/Night_at_Esil_District%2C_Astana_%28P1190721%29.jpg/500px-Night_at_Esil_District%2C_Astana_%28P1190721%29.jpg", "Matti Blume, CC BY-SA 4.0", "Night at Esil District, Astana (P1190721).jpg"],
} as const;

export type PhotoKey = keyof typeof TABLE;

export function photo(key: PhotoKey, caption: string, note?: string): Photo {
  const [src, credit, file] = TABLE[key];
  return {
    src: (src.startsWith('thumb/') ? THUMBS : COMMONS) + src,
    caption,
    credit: `${credit}, Wikimedia Commons`,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,
    note,
  };
}
