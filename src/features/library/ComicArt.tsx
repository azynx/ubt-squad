import React, { useId } from 'react';
import { m, useReducedMotion } from '../../design/motion/Motion';
import type { Bilingual, CastId, Mood, SceneId } from './content/types';

/**
 * Hand-drawn SVG art for the recap comics: one chibi figure builder for every
 * person, a horse for Тұлпар, and scenes built from reusable layers. Nothing
 * here is traced from a photo or a book; the looks are our own cartoons.
 */

const INK = '#1b1b1b';
const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

type Hair = 'short' | 'long' | 'bun' | 'pony' | 'braids' | 'none';
type Hat = 'saka' | 'golden' | 'crown' | 'persian' | 'fur' | 'helmet' | 'horned' | 'turban' | 'kalpak' | 'cap' | 'skullcap' | 'tophat';
type Item = 'bow' | 'sword' | 'book' | 'phone' | 'paper' | 'scroll' | 'staff' | 'cup' | 'hammer' | 'bowl' | 'coin';

interface PersonLook {
  skin: string;
  hair: string;
  hairStyle: Hair;
  hat?: Hat;
  hatColor?: string;
  beard?: 'short' | 'long' | 'mustache';
  coat: string;
  trim: string;
  item?: Item;
  glasses?: boolean;
  gold?: boolean;
}

const HORSE = { coat: '#b0733f', mane: '#f0c24b' };

const LOOKS: Record<Exclude<CastId, 'tulpar'>, PersonLook> = {
  dana: { skin: '#f3cba5', hair: '#2b1a12', hairStyle: 'pony', coat: '#ff7ac6', trim: '#ffe14d', item: 'book' },
  arman: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'cap', hatColor: '#5ee38f', coat: '#7cb7ff', trim: '#ffffff', item: 'phone' },
  botai: { skin: '#d9a173', hair: '#4a2a12', hairStyle: 'long', beard: 'short', coat: '#a5703f', trim: '#e0c08a', item: 'bowl' },
  smith: { skin: '#d9a173', hair: '#3a2412', hairStyle: 'short', beard: 'short', coat: '#6b4a2e', trim: '#f0c24b', item: 'hammer' },
  tomiris: { skin: '#f0c39c', hair: '#2b1a12', hairStyle: 'braids', hat: 'crown', coat: '#d63a2f', trim: '#f0c24b', item: 'sword' },
  cyrus: { skin: '#d8a27a', hair: '#1a1a1a', hairStyle: 'short', hat: 'persian', hatColor: '#f0c24b', beard: 'long', coat: '#7b3fbf', trim: '#f0c24b', item: 'staff' },
  shyrak: { skin: '#c98c5e', hair: '#d9d9d9', hairStyle: 'short', hat: 'saka', hatColor: '#8a552e', beard: 'long', coat: '#8a552e', trim: '#e0c08a', item: 'staff' },
  persian: { skin: '#d8a27a', hair: '#1a1a1a', hairStyle: 'short', hat: 'helmet', beard: 'short', coat: '#5b6bbf', trim: '#f0c24b', item: 'sword' },
  golden: { skin: '#f0c39c', hair: '#2b1a12', hairStyle: 'short', hat: 'golden', coat: '#f0c24b', trim: '#d63a2f', item: 'cup', gold: true },
  mode: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', hat: 'fur', hatColor: '#6b4a2e', beard: 'mustache', coat: '#2e6b5b', trim: '#f0c24b', item: 'bow' },
  attila: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'short', hat: 'helmet', beard: 'short', coat: '#7a2e2e', trim: '#d0d6dc', item: 'sword' },
  gunmo: { skin: '#e8b48a', hair: '#2b1a12', hairStyle: 'long', hat: 'crown', beard: 'mustache', coat: '#2e7bbf', trim: '#f0c24b', item: 'staff' },
  kangly: { skin: '#d9a173', hair: '#2b1a12', hairStyle: 'short', hat: 'turban', hatColor: '#ff8a3d', beard: 'short', coat: '#5e9e3a', trim: '#ffe14d', item: 'coin' },
  bumyn: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'long', hat: 'fur', hatColor: '#b0733f', beard: 'mustache', coat: '#1b3a8c', trim: '#f0c24b', item: 'paper' },
  envoy: { skin: '#f3cba5', hair: '#6b4a2e', hairStyle: 'short', beard: 'short', coat: '#7b3fbf', trim: '#f0c24b', item: 'scroll' },
  scribe: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'long', coat: '#8f969c', trim: '#5ee38f', item: 'hammer' },
  ushlik: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'long', hat: 'fur', hatColor: '#4a2a15', beard: 'short', coat: '#ff8a3d', trim: '#1e2a5a', item: 'staff' },
  sulu: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'long', hat: 'horned', beard: 'mustache', coat: '#d63a2f', trim: '#f0c24b', item: 'sword' },
  arab: { skin: '#c98c5e', hair: '#1a1a1a', hairStyle: 'short', hat: 'turban', hatColor: '#ffffff', beard: 'long', coat: '#2e6b5b', trim: '#f0c24b', item: 'sword' },
  karluk: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', hat: 'kalpak', beard: 'mustache', coat: '#2e8b57', trim: '#ffe14d', item: 'bow' },
  tang: { skin: '#f3cba5', hair: '#1a1a1a', hairStyle: 'bun', hat: 'helmet', beard: 'mustache', coat: '#b8322a', trim: '#1b1b1b', item: 'sword' },
  jabgu: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'long', hat: 'crown', beard: 'mustache', coat: '#2e8b57', trim: '#f0c24b', item: 'staff' },
  subashi: { skin: '#d9a173', hair: '#1a1a1a', hairStyle: 'short', hat: 'helmet', beard: 'short', coat: '#b0733f', trim: '#1e2a5a', item: 'sword' },
  kashgari: { skin: '#d9a173', hair: '#2b1a12', hairStyle: 'short', hat: 'turban', hatColor: '#ffffff', beard: 'long', coat: '#1b3a8c', trim: '#f0c24b', item: 'book' },
  balasaguni: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'short', hat: 'skullcap', hatColor: '#d63a2f', beard: 'short', coat: '#5b2bd6', trim: '#ffe14d', item: 'scroll' },
  kimak: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'long', hat: 'fur', hatColor: '#efe6d6', beard: 'mustache', coat: '#3a7a8a', trim: '#f0c24b', item: 'staff' },
  idrisi: { skin: '#c98c5e', hair: '#2b1a12', hairStyle: 'short', hat: 'turban', hatColor: '#ffe14d', beard: 'short', coat: '#f6f1e6', trim: '#2e7bbf', item: 'book' },
  kipchak: { skin: '#f0c39c', hair: '#6b4a2e', hairStyle: 'long', hat: 'kalpak', beard: 'mustache', coat: '#ff8a3d', trim: '#1e2a5a', item: 'bow' },
  beibars: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'short', hat: 'turban', hatColor: '#f0c24b', beard: 'short', coat: '#d63a2f', trim: '#f0c24b', item: 'sword' },
  merchant: { skin: '#d9a173', hair: '#2b1a12', hairStyle: 'short', hat: 'saka', hatColor: '#5b2bd6', beard: 'short', coat: '#ff8a3d', trim: '#ffe14d', item: 'coin' },
  richthofen: { skin: '#f6d5b8', hair: '#8a6a4a', hairStyle: 'short', hat: 'tophat', beard: 'long', glasses: true, coat: '#2b2b2b', trim: '#ffffff', item: 'book' },
  genghis: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'long', hat: 'fur', hatColor: '#4a2a15', beard: 'long', coat: '#1e2a5a', trim: '#f0c24b', item: 'sword' },
  kair: { skin: '#d9a173', hair: '#1a1a1a', hairStyle: 'short', hat: 'turban', hatColor: '#3fb6c8', beard: 'short', coat: '#7a2e2e', trim: '#f0c24b', item: 'sword' },
  batu: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'long', hat: 'crown', beard: 'mustache', coat: '#c79a2a', trim: '#7a2e2e', item: 'staff' },
  urus: { skin: '#e8b48a', hair: '#2b1a12', hairStyle: 'short', hat: 'crown', beard: 'short', coat: '#efe6d6', trim: '#2e7bbf', item: 'staff' },
  abulkhair: { skin: '#d9a173', hair: '#1a1a1a', hairStyle: 'short', hat: 'turban', hatColor: '#ff5c6c', beard: 'long', coat: '#2e6b5b', trim: '#f0c24b', item: 'staff' },
  kerey: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'kalpak', beard: 'short', coat: '#2e7bbf', trim: '#f0c24b', item: 'staff' },
  zhanibek: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'short', hat: 'kalpak', beard: 'mustache', coat: '#d63a2f', trim: '#f0c24b', item: 'sword' },
  kasym: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'short', hat: 'crown', beard: 'long', coat: '#5b2bd6', trim: '#f0c24b', item: 'scroll' },
  haqnazar: { skin: '#d9a173', hair: '#1a1a1a', hairStyle: 'short', hat: 'fur', hatColor: '#b0733f', beard: 'short', coat: '#2e8b57', trim: '#ffe14d', item: 'sword' },
  esim: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'crown', beard: 'mustache', coat: '#1b3a8c', trim: '#f0c24b', item: 'sword' },
  zhangir: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', hat: 'helmet', beard: 'short', coat: '#7a2e2e', trim: '#d0d6dc', item: 'sword' },
  tauke: { skin: '#e8b48a', hair: '#d9d9d9', hairStyle: 'short', hat: 'crown', beard: 'long', coat: '#2e6b5b', trim: '#f0c24b', item: 'scroll' },
  tole: { skin: '#d9a173', hair: '#d9d9d9', hairStyle: 'short', hat: 'kalpak', beard: 'long', coat: '#8a552e', trim: '#e0c08a', item: 'staff' },
  kazybek: { skin: '#d9a173', hair: '#d9d9d9', hairStyle: 'short', hat: 'kalpak', beard: 'long', coat: '#3a7a8a', trim: '#f0c24b', item: 'staff' },
  aiteke: { skin: '#e0aa7a', hair: '#8f969c', hairStyle: 'short', hat: 'kalpak', beard: 'short', coat: '#6b4a2e', trim: '#f0c24b', item: 'scroll' },
  dzungar: { skin: '#d8a27a', hair: '#1a1a1a', hairStyle: 'long', hat: 'helmet', beard: 'mustache', coat: '#5b6b3a', trim: '#b89cff', item: 'sword' },
  abilkair: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'short', hat: 'fur', hatColor: '#d0d6dc', beard: 'mustache', coat: '#7b3fbf', trim: '#f0c24b', item: 'staff' },
  bogenbay: { skin: '#d9a173', hair: '#1a1a1a', hairStyle: 'short', hat: 'helmet', beard: 'long', coat: '#2e8b57', trim: '#d0d6dc', item: 'sword' },
  abylai: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'crown', beard: 'short', coat: '#d63a2f', trim: '#f0c24b', item: 'scroll' },
  tevkelev: { skin: '#f3cba5', hair: '#6b4a2e', hairStyle: 'short', beard: 'mustache', coat: '#2e4a8c', trim: '#f0c24b', item: 'paper' },
  syrym: { skin: '#d9a173', hair: '#1a1a1a', hairStyle: 'short', hat: 'kalpak', beard: 'short', coat: '#ff8a3d', trim: '#1e2a5a', item: 'bow' },
  isatay: { skin: '#d9a173', hair: '#2b1a12', hairStyle: 'short', hat: 'fur', hatColor: '#6b4a2e', beard: 'long', coat: '#5e9e3a', trim: '#ffe14d', item: 'sword' },
  makhambet: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'kalpak', beard: 'mustache', coat: '#ff5c6c', trim: '#ffe14d', item: 'scroll' },
  kenesary: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', hat: 'crown', beard: 'short', coat: '#1b3a8c', trim: '#ffe14d', item: 'sword' },
  officer: { skin: '#f6d5b8', hair: '#8a6a4a', hairStyle: 'short', beard: 'mustache', coat: '#3a4a5a', trim: '#f0c24b', item: 'paper' },
  shokan: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', beard: 'mustache', coat: '#2b3a5a', trim: '#f0c24b', item: 'book' },
  ybyrai: { skin: '#d9a173', hair: '#1a1a1a', hairStyle: 'short', hat: 'skullcap', hatColor: '#1e2a5a', beard: 'short', coat: '#6b4a2e', trim: '#efe6d6', item: 'book' },
  abai: { skin: '#d9a173', hair: '#2b1a12', hairStyle: 'short', hat: 'skullcap', hatColor: '#2b2b2b', beard: 'long', coat: '#3a2a5a', trim: '#f0c24b', item: 'book' },
  amangeldy: { skin: '#d9a173', hair: '#1a1a1a', hairStyle: 'short', hat: 'fur', hatColor: '#8a552e', beard: 'mustache', coat: '#6b4a2e', trim: '#d63a2f', item: 'sword' },
  bokeikhan: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', beard: 'mustache', coat: '#2b2b2b', trim: '#ffffff', item: 'book' },
  baitursyn: { skin: '#e0aa7a', hair: '#2b1a12', hairStyle: 'short', beard: 'mustache', glasses: true, coat: '#3a3a4a', trim: '#ffffff', item: 'paper' },
  dulatuly: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', beard: 'mustache', coat: '#2e4a5a', trim: '#ffffff', item: 'book' },
  magzhan: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', coat: '#1e2a5a', trim: '#ffffff', item: 'scroll' },
  elder: { skin: '#d9a173', hair: '#d9d9d9', hairStyle: 'short', hat: 'skullcap', hatColor: '#1e2a5a', beard: 'long', coat: '#5a4a3a', trim: '#e0c08a', item: 'staff' },
  momyshuly: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', hat: 'cap', hatColor: '#4a5a3a', coat: '#4a5a3a', trim: '#d63a2f', item: 'paper' },
  aliya: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'cap', hatColor: '#4a5a3a', coat: '#4a5a3a', trim: '#d63a2f' },
  tselinnik: { skin: '#f3cba5', hair: '#8a6a4a', hairStyle: 'short', hat: 'cap', hatColor: '#2e7bbf', coat: '#2e7bbf', trim: '#ffe14d', item: 'hammer' },
  student: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', coat: '#3a4a7a', trim: '#ffffff', item: 'book' },
  kurokawa: { skin: '#f3cba5', hair: '#2b2b2b', hairStyle: 'short', glasses: true, coat: '#2b2b2b', trim: '#ffffff', item: 'paper' },
  uzbek: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', hat: 'turban', hatColor: '#f0c24b', beard: 'short', coat: '#5b2bd6', trim: '#f0c24b', item: 'staff' },
  toktamys: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'crown', beard: 'mustache', coat: '#3a7a8a', trim: '#f0c24b', item: 'sword' },
  timur: { skin: '#d9a173', hair: '#6b4a2e', hairStyle: 'short', hat: 'turban', hatColor: '#2e6b5b', beard: 'long', coat: '#7a2e2e', trim: '#f0c24b', item: 'sword' },
  togluk: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'crown', coat: '#ff8a3d', trim: '#f0c24b', item: 'staff' },
  edige: { skin: '#d9a173', hair: '#2b1a12', hairStyle: 'short', hat: 'fur', hatColor: '#5b2bd6', beard: 'long', coat: '#2e6b5b', trim: '#ffe14d', item: 'staff' },
  tauekel: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', hat: 'crown', beard: 'short', coat: '#b8322a', trim: '#f0c24b', item: 'sword' },
  dostoevsky: { skin: '#f3cba5', hair: '#6b4a2e', hairStyle: 'short', beard: 'long', coat: '#3a3a4a', trim: '#ffffff', item: 'book' },
  mikhaelis: { skin: '#f3cba5', hair: '#8a6a4a', hairStyle: 'short', beard: 'short', coat: '#4a3a2a', trim: '#ffffff', item: 'book' },
  kolchakman: { skin: '#f6d5b8', hair: '#8f969c', hairStyle: 'short', beard: 'mustache', coat: '#efe6d6', trim: '#2e4a8c', item: 'paper' },
  panfilov: { skin: '#f3cba5', hair: '#6b4a2e', hairStyle: 'short', hat: 'cap', hatColor: '#4a5a3a', beard: 'mustache', coat: '#4a5a3a', trim: '#f0c24b', item: 'paper' },
  manshuk: { skin: '#e8b48a', hair: '#1a1a1a', hairStyle: 'short', hat: 'fur', hatColor: '#d9d9d9', coat: '#4a5a3a', trim: '#d63a2f' },
  koshkarbaev: { skin: '#e0aa7a', hair: '#1a1a1a', hairStyle: 'short', hat: 'cap', hatColor: '#4a5a3a', coat: '#4a5a3a', trim: '#d63a2f', item: 'sword' },
};

export const CAST_NAMES: Record<CastId, Bilingual> = {
  dana: { kk: 'Дана', ru: 'Дана' },
  arman: { kk: 'Арман', ru: 'Арман' },
  tulpar: { kk: 'Тұлпар', ru: 'Тулпар' },
  botai: { kk: 'Ботай тұрғыны', ru: 'Житель Ботая' },
  smith: { kk: 'Ұста', ru: 'Мастер' },
  tomiris: { kk: 'Томирис', ru: 'Томирис' },
  cyrus: { kk: 'Кир II', ru: 'Кир II' },
  shyrak: { kk: 'Шырақ', ru: 'Ширак' },
  persian: { kk: 'Парсы сарбазы', ru: 'Персидский воин' },
  golden: { kk: 'Алтын адам', ru: 'Золотой человек' },
  mode: { kk: 'Мөде шаньюй', ru: 'Шаньюй Модэ' },
  attila: { kk: 'Еділ (Аттила)', ru: 'Аттила' },
  gunmo: { kk: 'Үйсін гуньмосы', ru: 'Гуньмо усуней' },
  kangly: { kk: 'Қаңлы саудагері', ru: 'Канглыйский купец' },
  bumyn: { kk: 'Бумын қаған', ru: 'Бумын-каган' },
  envoy: { kk: 'Византия елшісі', ru: 'Посол Византии' },
  scribe: { kk: 'Тас қашаушы', ru: 'Резчик по камню' },
  ushlik: { kk: 'Үшлік қаған', ru: 'Ушлик-каган' },
  sulu: { kk: 'Сұлу қаған', ru: 'Сулу-каган' },
  arab: { kk: 'Араб қолбасшысы', ru: 'Арабский полководец' },
  karluk: { kk: 'Қарлұқ жауынгері', ru: 'Карлукский воин' },
  tang: { kk: 'Тан қолбасшысы', ru: 'Танский полководец' },
  jabgu: { kk: 'Қарлұқ жабғуы', ru: 'Карлукский джабгу' },
  subashi: { kk: 'Оғыз сү-басысы', ru: 'Огузский субаши' },
  kashgari: { kk: 'Махмұд Қашқари', ru: 'Махмуд Кашгари' },
  balasaguni: { kk: 'Жүсіп Баласағұни', ru: 'Юсуф Баласагуни' },
  kimak: { kk: 'Қимақ қағаны', ru: 'Кимакский каган' },
  idrisi: { kk: 'Әл-Идриси', ru: 'Аль-Идриси' },
  kipchak: { kk: 'Қыпшақ ханы', ru: 'Кипчакский хан' },
  beibars: { kk: 'Бейбарыс', ru: 'Бейбарс' },
  merchant: { kk: 'Соғды саудагері', ru: 'Согдийский купец' },
  richthofen: { kk: 'Рихтгофен', ru: 'Рихтгофен' },
  genghis: { kk: 'Шыңғыс хан', ru: 'Чингисхан' },
  kair: { kk: 'Қайыр хан', ru: 'Кайыр-хан' },
  batu: { kk: 'Бату хан', ru: 'Бату-хан' },
  urus: { kk: 'Орыс хан', ru: 'Урус-хан' },
  abulkhair: { kk: 'Әбілқайыр хан (XV ғ.)', ru: 'Абулхаир-хан (XV в.)' },
  kerey: { kk: 'Керей', ru: 'Керей' },
  zhanibek: { kk: 'Жәнібек', ru: 'Жанибек' },
  kasym: { kk: 'Қасым хан', ru: 'Касым-хан' },
  haqnazar: { kk: 'Хақназар хан', ru: 'Хакназар-хан' },
  esim: { kk: 'Есім хан', ru: 'Есим-хан' },
  zhangir: { kk: 'Жәңгір хан', ru: 'Жангир-хан' },
  tauke: { kk: 'Тәуке хан', ru: 'Тауке-хан' },
  tole: { kk: 'Төле би', ru: 'Толе-би' },
  kazybek: { kk: 'Қазыбек би', ru: 'Казыбек-би' },
  aiteke: { kk: 'Әйтеке би', ru: 'Айтеке-би' },
  dzungar: { kk: 'Жоңғар жауынгері', ru: 'Джунгарский воин' },
  abilkair: { kk: 'Әбілқайыр хан (XVIII ғ.)', ru: 'Абулхаир-хан (XVIII в.)' },
  bogenbay: { kk: 'Бөгенбай батыр', ru: 'Богенбай-батыр' },
  abylai: { kk: 'Абылай хан', ru: 'Абылай-хан' },
  tevkelev: { kk: 'Тевкелев', ru: 'Тевкелев' },
  syrym: { kk: 'Сырым Датұлы', ru: 'Сырым Датулы' },
  isatay: { kk: 'Исатай', ru: 'Исатай' },
  makhambet: { kk: 'Махамбет', ru: 'Махамбет' },
  kenesary: { kk: 'Кенесары', ru: 'Кенесары' },
  officer: { kk: 'Империя шенеунігі', ru: 'Имперский чиновник' },
  shokan: { kk: 'Шоқан', ru: 'Шокан' },
  ybyrai: { kk: 'Ыбырай', ru: 'Ыбырай' },
  abai: { kk: 'Абай', ru: 'Абай' },
  amangeldy: { kk: 'Амангелді', ru: 'Амангельды' },
  bokeikhan: { kk: 'Әлихан Бөкейхан', ru: 'Алихан Букейхан' },
  baitursyn: { kk: 'Ахмет Байтұрсынұлы', ru: 'Ахмет Байтурсынулы' },
  dulatuly: { kk: 'Міржақып Дулатұлы', ru: 'Миржакып Дулатулы' },
  magzhan: { kk: 'Мағжан Жұмабаев', ru: 'Магжан Жумабаев' },
  elder: { kk: 'Ата', ru: 'Ата' },
  momyshuly: { kk: 'Бауыржан Момышұлы', ru: 'Бауыржан Момышулы' },
  aliya: { kk: 'Әлия Молдағұлова', ru: 'Алия Молдагулова' },
  tselinnik: { kk: 'Тың жастары', ru: 'Целинник' },
  student: { kk: 'Студент', ru: 'Студент' },
  kurokawa: { kk: 'Кисё Курокава', ru: 'Кисё Курокава' },
  uzbek: { kk: 'Өзбек хан', ru: 'Хан Узбек' },
  toktamys: { kk: 'Тоқтамыс', ru: 'Токтамыш' },
  timur: { kk: 'Әмір Темір', ru: 'Эмир Тимур' },
  togluk: { kk: 'Тоғылық Темір', ru: 'Туглук-Тимур' },
  edige: { kk: 'Едіге', ru: 'Едиге' },
  tauekel: { kk: 'Тәуекел хан', ru: 'Тауекель-хан' },
  dostoevsky: { kk: 'Достоевский', ru: 'Достоевский' },
  mikhaelis: { kk: 'Михаэлис', ru: 'Михаэлис' },
  kolchakman: { kk: 'Колчак өкілі', ru: 'Представитель Колчака' },
  panfilov: { kk: 'Иван Панфилов', ru: 'Иван Панфилов' },
  manshuk: { kk: 'Мәншүк Мәметова', ru: 'Маншук Маметова' },
  koshkarbaev: { kk: 'Рақымжан Қошқарбаев', ru: 'Рахимжан Кошкарбаев' },
};

/* ---------------------------------- faces --------------------------------- */

function Eyes({ mood, x: cx = 0, y = -116, gap = 12 }: { mood: Mood; x?: number; y?: number; gap?: number }) {
  // gap 0 draws one eye (a horse in profile).
  const at = gap ? [cx - gap, cx + gap] : [cx];
  if (mood === 'shock')
    return (
      <g>
        {at.map(x => (
          <g key={x}>
            <circle cx={x} cy={y} r={7.5} fill="#fff" {...line} strokeWidth={2.5} />
            <circle cx={x} cy={y + 1} r={3} fill={INK} />
          </g>
        ))}
      </g>
    );
  if (mood === 'laugh' || mood === 'happy')
    return mood === 'laugh' ? (
      <g fill="none" {...line}>
        {at.map(x => (
          <path key={x} d={`M${x - 6} ${y + 2} Q${x} ${y - 6} ${x + 6} ${y + 2}`} />
        ))}
      </g>
    ) : (
      <g>
        {at.map(x => (
          <g key={x}>
            <ellipse cx={x} cy={y} rx={4} ry={5} fill={INK} />
            <circle cx={x + 1.5} cy={y - 2} r={1.5} fill="#fff" />
          </g>
        ))}
      </g>
    );
  if (mood === 'sly')
    return (
      <g {...line} fill="none">
        {at.map(x => (
          <path key={x} d={`M${x - 6} ${y} L${x + 6} ${y}`} />
        ))}
        {at.map(x => (
          <path key={`b${x}`} d={`M${x - 7} ${y - 7} L${x + 7} ${y - 7}`} />
        ))}
      </g>
    );
  // angry, sad, calm: dots with brows that tell the mood (inner end down when angry, up when sad)
  const brow = mood === 'angry' || mood === 'sad'
    ? at.map(x => {
        const inner = x < cx ? 1 : -1;
        const tilt = mood === 'angry' ? 5 : -5;
        return `M${x - 7 * inner} ${y - 10} L${x + 7 * inner} ${y - 10 + tilt}`;
      })
    : [];
  return (
    <g>
      {at.map(x => (
        <circle key={x} cx={x} cy={y} r={3.5} fill={INK} />
      ))}
      {brow.map(d => (
        <path key={d} d={d} {...line} fill="none" />
      ))}
    </g>
  );
}

function Mouth({ mood, x = 0, y = -97 }: { mood: Mood; x?: number; y?: number }) {
  switch (mood) {
    case 'laugh':
      return <path d={`M${x - 10} ${y - 3} Q${x} ${y + 14} ${x + 10} ${y - 3} Z`} fill="#7a1f2b" {...line} strokeWidth={2.5} />;
    case 'shock':
      return <ellipse cx={x} cy={y} rx={5} ry={7} fill="#7a1f2b" {...line} strokeWidth={2.5} />;
    case 'angry':
    case 'sad':
      return <path d={`M${x - 8} ${y + 3} Q${x} ${y - 5} ${x + 8} ${y + 3}`} fill="none" {...line} />;
    case 'sly':
      return <path d={`M${x - 8} ${y} Q${x + 2} ${y + 5} ${x + 10} ${y - 4}`} fill="none" {...line} />;
    case 'calm':
      return <path d={`M${x - 6} ${y} L${x + 6} ${y}`} fill="none" {...line} />;
    default:
      return <path d={`M${x - 9} ${y - 2} Q${x} ${y + 8} ${x + 9} ${y - 2}`} fill="none" {...line} />;
  }
}

/* ---------------------------------- people -------------------------------- */

function HatShape({ hat, color }: { hat: Hat; color?: string }) {
  switch (hat) {
    case 'saka':
    case 'golden': {
      const gold = hat === 'golden';
      return (
        <g>
          {gold && (
            <g {...line} strokeWidth={2.5}>
              <path d="M-6 -196 L-26 -222 M0 -200 L0 -228 M6 -196 L26 -222" />
              <path d="M-26 -222 l-4 6 l8 -2 Z M0 -228 l-4 7 l8 0 Z M26 -222 l-4 -2 l8 6 Z" fill="#f0c24b" />
            </g>
          )}
          <path d="M-31 -128 Q0 -138 31 -128 L5 -200 Q0 -205 -5 -200 Z" fill={gold ? '#f0c24b' : color} {...line} />
          <path d="M-29 -134 Q0 -143 29 -134" fill="none" stroke={gold ? '#d63a2f' : '#f0c24b'} strokeWidth={6} />
          {gold && <path d="M-14 -150 L-6 -162 L2 -150 L10 -162 L18 -150 M-8 -176 L0 -186 L8 -176" fill="none" stroke="#d63a2f" strokeWidth={3} strokeLinejoin="round" />}
        </g>
      );
    }
    case 'crown':
      return (
        <g>
          <path d="M-27 -134 L-29 -162 L-14 -148 L0 -168 L14 -148 L29 -162 L27 -134 Z" fill="#f0c24b" {...line} />
          <circle cx={0} cy={-145} r={4} fill="#d63a2f" stroke={INK} strokeWidth={2} />
        </g>
      );
    case 'persian':
      return (
        <g>
          <path d="M-22 -134 L-22 -176 L-14 -176 L-14 -168 L-5 -168 L-5 -180 L5 -180 L5 -168 L14 -168 L14 -176 L22 -176 L22 -134 Z" fill={color} {...line} />
          <path d="M-22 -146 L22 -146" stroke="#7b3fbf" strokeWidth={5} />
        </g>
      );
    case 'fur':
      return (
        <g>
          <path d="M-26 -138 Q0 -186 26 -138 Z" fill={color} {...line} />
          <ellipse cx={0} cy={-136} rx={37} ry={11} fill="#ece2cf" {...line} />
        </g>
      );
    case 'helmet':
    case 'horned':
      return (
        <g>
          {hat === 'horned' && (
            <g fill="#f5ecd8" {...line}>
              <path d="M-26 -146 Q-56 -146 -54 -184 Q-44 -162 -20 -158 Z" />
              <path d="M26 -146 Q56 -146 54 -184 Q44 -162 20 -158 Z" />
            </g>
          )}
          <path d="M-34 -116 Q-35 -166 0 -168 Q35 -166 34 -116 Q0 -126 -34 -116 Z" fill="#b8c2cc" {...line} />
          <path d="M0 -168 L0 -184" {...line} />
          <circle cx={0} cy={-186} r={4} fill="#f0c24b" stroke={INK} strokeWidth={2} />
          <rect x={-3} y={-128} width={6} height={20} rx={2} fill="#b8c2cc" stroke={INK} strokeWidth={2} />
        </g>
      );
    case 'turban':
      return (
        <g>
          <ellipse cx={0} cy={-140} rx={37} ry={17} fill={color} {...line} />
          <ellipse cx={0} cy={-154} rx={28} ry={14} fill={color} {...line} />
          <path d="M-30 -146 Q0 -132 30 -150" fill="none" stroke={INK} strokeWidth={2} />
          <circle cx={0} cy={-142} r={5} fill="#5ee38f" stroke={INK} strokeWidth={2} />
        </g>
      );
    case 'kalpak':
      return (
        <g>
          <path d="M-29 -132 Q-26 -172 0 -180 Q26 -172 29 -132 Z" fill="#f6f1e6" {...line} />
          <path d="M-35 -128 L-30 -146 L-10 -140 L0 -134 L10 -140 L30 -146 L35 -128 Z" fill={INK} {...line} />
          <circle cx={0} cy={-181} r={4} fill="#d63a2f" stroke={INK} strokeWidth={2} />
        </g>
      );
    case 'cap':
      return (
        <g>
          <path d="M-34 -120 Q-33 -162 0 -160 Q33 -162 34 -120 Q0 -132 -34 -120 Z" fill={color} {...line} />
          <path d="M-30 -124 Q-56 -124 -58 -114 L-30 -116 Z" fill={color} {...line} />
        </g>
      );
    case 'skullcap':
      return (
        <g>
          <path d="M-30 -128 Q0 -160 30 -128 Q0 -136 -30 -128 Z" fill={color} {...line} />
          {[-16, 0, 16].map(x => (
            <circle key={x} cx={x} cy={-138} r={2.5} fill="#ffe14d" />
          ))}
        </g>
      );
    case 'tophat':
      return (
        <g>
          <rect x={-20} y={-184} width={40} height={50} rx={3} fill={INK} {...line} />
          <rect x={-34} y={-140} width={68} height={8} rx={3} fill={INK} {...line} />
          <rect x={-20} y={-150} width={40} height={7} fill="#d63a2f" />
        </g>
      );
  }
}

function HeldItem({ item }: { item: Item }) {
  switch (item) {
    case 'bow':
      return (
        <g>
          <path d="M44 -102 Q72 -52 44 -2" fill="none" stroke="#8a552e" strokeWidth={6} strokeLinecap="round" />
          <path d="M44 -102 L44 -2" stroke="#f6f1e6" strokeWidth={1.5} />
        </g>
      );
    case 'sword':
      return (
        <g>
          <path d="M40 -50 L58 -124" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d="M40 -50 L58 -124" stroke="#dfe6ec" strokeWidth={5} strokeLinecap="round" />
          <path d="M30 -60 L50 -52" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M30 -60 L50 -52" stroke="#f0c24b" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'book':
      return (
        <g>
          <rect x={33} y={-72} width={26} height={32} rx={3} fill="#1b3a8c" {...line} />
          <path d="M39 -64 L53 -64 M39 -57 L53 -57" stroke="#ffe14d" strokeWidth={2.5} />
        </g>
      );
    case 'phone':
      return (
        <g>
          <rect x={34} y={-70} width={17} height={28} rx={4} fill={INK} {...line} />
          <rect x={37} y={-66} width={11} height={19} rx={2} fill="#7cb7ff" />
        </g>
      );
    case 'paper':
      return (
        <g transform="rotate(12 46 -56)">
          <rect x={33} y={-72} width={26} height={30} rx={2} fill="#fffbe8" {...line} strokeWidth={2.5} />
          <path d="M37 -65 l6 -2 l5 3 l6 -2 M37 -58 l8 -1 l5 2 l5 -2 M37 -51 l6 1 l6 -2" fill="none" stroke="#2e7bbf" strokeWidth={1.8} />
        </g>
      );
    case 'scroll':
      return (
        <g>
          <rect x={30} y={-70} width={32} height={22} fill="#f3e2b5" {...line} strokeWidth={2.5} />
          <circle cx={30} cy={-59} r={6} fill="#e0c08a" {...line} strokeWidth={2.5} />
          <circle cx={62} cy={-59} r={6} fill="#e0c08a" {...line} strokeWidth={2.5} />
        </g>
      );
    case 'staff':
      return <path d="M44 0 L44 -150" stroke="#8a552e" strokeWidth={7} strokeLinecap="round" />;
    case 'cup':
      return (
        <g>
          <path d="M30 -74 L60 -74 Q58 -54 45 -52 Q32 -54 30 -74 Z" fill="#dfe6ec" {...line} strokeWidth={2.5} />
          <path d="M45 -52 L45 -44 M37 -42 L53 -42" {...line} strokeWidth={2.5} />
          <path d="M36 -68 l3 3 M43 -68 l3 3 M50 -68 l3 3" stroke="#6b7b8c" strokeWidth={1.8} />
        </g>
      );
    case 'hammer':
      return (
        <g>
          <path d="M40 -46 L50 -96" stroke="#8a552e" strokeWidth={7} strokeLinecap="round" />
          <rect x={38} y={-108} width={26} height={14} rx={3} fill="#8f969c" {...line} transform="rotate(12 51 -101)" />
        </g>
      );
    case 'bowl':
      return (
        <g>
          <path d="M28 -62 Q44 -38 60 -62 Z" fill="#c98c5e" {...line} strokeWidth={2.5} />
          <ellipse cx={44} cy={-62} rx={16} ry={4} fill="#fffaf0" stroke={INK} strokeWidth={2} />
        </g>
      );
    case 'coin':
      return (
        <g>
          <circle cx={47} cy={-64} r={11} fill="#f0c24b" {...line} strokeWidth={2.5} />
          <rect x={43} y={-68} width={8} height={8} fill="#8a552e" />
        </g>
      );
  }
}

function Person({ look, mood }: { look: PersonLook; mood: Mood }) {
  const backHair = look.hairStyle === 'long' || look.hairStyle === 'braids';
  return (
    <g>
      {look.item === 'staff' && <HeldItem item="staff" />}
      {backHair && <path d="M-35 -118 Q-42 -82 -30 -74 L30 -74 Q42 -82 35 -118 Z" fill={look.hair} {...line} />}
      {look.hairStyle === 'pony' && <ellipse cx={-38} cy={-118} rx={11} ry={24} transform="rotate(-25 -38 -118)" fill={look.hair} {...line} />}
      <rect x={-18} y={-32} width={14} height={32} rx={5} fill="#3a2a22" {...line} />
      <rect x={4} y={-32} width={14} height={32} rx={5} fill="#3a2a22" {...line} />
      <path d="M-24 -82 Q-31 -50 -35 -26 L35 -26 Q31 -50 24 -82 Q0 -91 -24 -82 Z" fill={look.coat} {...line} />
      <path d="M0 -86 L0 -27" stroke={look.trim} strokeWidth={6} />
      <rect x={-31} y={-52} width={62} height={7} rx={2} fill={look.trim} stroke={INK} strokeWidth={2} />
      <path d="M-23 -76 Q-40 -62 -36 -44" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M-23 -76 Q-40 -62 -36 -44" fill="none" stroke={look.coat} strokeWidth={8} strokeLinecap="round" />
      <circle cx={-36} cy={-42} r={6.5} fill={look.skin} {...line} strokeWidth={2.5} />
      <path d="M23 -76 Q40 -66 40 -52" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M23 -76 Q40 -66 40 -52" fill="none" stroke={look.coat} strokeWidth={8} strokeLinecap="round" />
      {look.item && look.item !== 'staff' && <HeldItem item={look.item} />}
      <circle cx={40} cy={-50} r={6.5} fill={look.skin} {...line} strokeWidth={2.5} />
      {look.hairStyle === 'braids' && (
        <g fill={look.hair} {...line} strokeWidth={2.5}>
          {[-90, -78, -66].map(y => (
            <React.Fragment key={y}>
              <circle cx={-30} cy={y} r={6} />
              <circle cx={30} cy={y} r={6} />
            </React.Fragment>
          ))}
        </g>
      )}
      <circle cx={-32} cy={-110} r={6} fill={look.skin} {...line} strokeWidth={2.5} />
      <circle cx={32} cy={-110} r={6} fill={look.skin} {...line} strokeWidth={2.5} />
      <circle cx={0} cy={-114} r={32} fill={look.skin} {...line} />
      {look.hairStyle === 'bun' && <circle cx={0} cy={-150} r={11} fill={look.hair} {...line} />}
      {look.hairStyle !== 'none' && (
        <path d="M-33 -112 Q-35 -150 0 -149 Q35 -150 33 -112 Q28 -128 12 -132 Q0 -124 -14 -132 Q-28 -128 -33 -112 Z" fill={look.hair} {...line} />
      )}
      <circle cx={-21} cy={-101} r={5} fill="#ff7ac6" opacity={0.45} />
      <circle cx={21} cy={-101} r={5} fill="#ff7ac6" opacity={0.45} />
      <Eyes mood={mood} />
      {look.glasses && (
        <g fill="none" {...line} strokeWidth={2.5}>
          <circle cx={-12} cy={-116} r={9} />
          <circle cx={12} cy={-116} r={9} />
          <path d="M-3 -116 L3 -116" />
        </g>
      )}
      {look.beard === 'short' && <path d="M-27 -108 Q-25 -78 0 -74 Q25 -78 27 -108 Q14 -92 0 -92 Q-14 -92 -27 -108 Z" fill={look.hair} {...line} />}
      {look.beard === 'long' && <path d="M-27 -108 Q-27 -60 0 -46 Q27 -60 27 -108 Q14 -92 0 -92 Q-14 -92 -27 -108 Z" fill={look.hair} {...line} />}
      <Mouth mood={mood} y={look.beard === 'short' || look.beard === 'long' ? -95 : -97} />
      {look.beard === 'mustache' && (
        <g fill={look.hair} {...line} strokeWidth={2.5}>
          <path d="M-1 -103 Q-14 -108 -21 -88 Q-13 -97 -1 -99 Z" />
          <path d="M1 -103 Q14 -108 21 -88 Q13 -97 1 -99 Z" />
        </g>
      )}
      {look.hat && <HatShape hat={look.hat} color={look.hatColor} />}
      {look.gold && (
        <g className="cm-twinkle" fill="#fff6b0" stroke={INK} strokeWidth={1.5}>
          {[
            [-46, -150],
            [46, -170],
            [-40, -40],
            [52, -100],
          ].map(([x, y]) => (
            <path key={`${x}${y}`} d={`M${x} ${y - 8} L${x + 2.5} ${y - 2.5} L${x + 8} ${y} L${x + 2.5} ${y + 2.5} L${x} ${y + 8} L${x - 2.5} ${y + 2.5} L${x - 8} ${y} L${x - 2.5} ${y - 2.5} Z`} />
          ))}
        </g>
      )}
    </g>
  );
}

function Horse({ mood }: { mood: Mood }) {
  const { coat, mane } = HORSE;
  return (
    <g>
      <path d="M-42 -76 Q-74 -70 -66 -26 Q-56 -52 -40 -62 Z" fill={mane} {...line} />
      {[-36, -18, 14, 30].map(x => (
        <g key={x}>
          <rect x={x} y={-52} width={11} height={50} rx={4} fill={coat} {...line} />
          <rect x={x - 1} y={-10} width={13} height={10} rx={3} fill={INK} />
        </g>
      ))}
      <ellipse cx={0} cy={-66} rx={48} ry={27} fill={coat} {...line} />
      <path d="M20 -84 L38 -134 L64 -122 L44 -70 Z" fill={coat} {...line} />
      <path d="M40 -152 Q22 -124 16 -84 Q30 -110 48 -140 Z" fill={mane} {...line} />
      <path d="M42 -150 L46 -170 L54 -148 Z" fill={coat} {...line} />
      <ellipse cx={58} cy={-130} rx={27} ry={17} transform="rotate(25 58 -130)" fill={coat} {...line} />
      <ellipse cx={74} cy={-118} rx={13} ry={11} fill="#d9a06a" {...line} />
      <circle cx={79} cy={-120} r={2} fill={INK} />
      <Eyes mood={mood} x={60} y={-136} gap={0} />
      <Mouth mood={mood} x={72} y={-110} />
      <path d="M24 -96 Q40 -84 54 -96 L52 -86 Q40 -76 26 -86 Z" fill="#ffe14d" {...line} strokeWidth={2.5} />
      <path d="M30 -88 L24 -70 L34 -74 Z" fill="#ffe14d" {...line} strokeWidth={2.5} />
    </g>
  );
}

/* ----------------------------------- cast --------------------------------- */

const SLOTS: Record<number, number[]> = { 1: [200], 2: [125, 275], 3: [78, 200, 322], 4: [56, 150, 250, 344] };

/** Where a cast member stands, 0..100 across the panel (for bubble tails). */
export function slotOf(cast: CastId[], who: CastId) {
  const i = cast.indexOf(who);
  if (i < 0) return 50;
  return ((SLOTS[cast.length] ?? SLOTS[4])[i] / 400) * 100;
}

export function CastRow({ cast, mood, speaking, delay = 0 }: { cast: CastId[]; mood?: Partial<Record<CastId, Mood>>; speaking: CastId[]; delay?: number }) {
  const reduce = useReducedMotion();
  const xs = SLOTS[cast.length] ?? SLOTS[4];
  const k = cast.length >= 4 ? 0.74 : 0.82;
  return (
    <svg className="cm-cast" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {cast.slice(0, 4).map((id, i) => {
        const x = xs[i];
        // Everyone faces the middle of the panel.
        const face = x > 200 ? -1 : 1;
        const look = id === 'tulpar' ? null : LOOKS[id];
        const m0 = mood?.[id] ?? 'happy';
        return (
          <g key={id} transform={`translate(${x} 197) scale(${face * k} ${k})`}>
            <m.g
              initial={reduce ? false : { opacity: 0, x: -60, scale: 0.6 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18, delay: delay + i * 0.08 }}
              whileTap={{ y: -26, rotate: -6 }}
              className="cm-actor-tap"
            >
              <g className="cm-actor" data-talk={speaking.includes(id)} style={{ animationDelay: `${i * -0.7}s` }}>
                {look ? <Person look={look} mood={m0} /> : <Horse mood={m0} />}
              </g>
            </m.g>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------------------------- scenes -------------------------------- */

type Prop =
  | 'sun' | 'moon' | 'stars' | 'clouds' | 'grass' | 'pithouse' | 'yurt' | 'horses' | 'fire' | 'anvil' | 'petroglyphs'
  | 'mausoleum' | 'kurgan' | 'wall' | 'temple' | 'lake' | 'river' | 'reeds' | 'camels' | 'city' | 'stalls' | 'stele'
  | 'palace' | 'trees' | 'pyramids' | 'palms' | 'walls' | 'banners' | 'dust' | 'balbals' | 'shelves' | 'swirl' | 'dunes'
  | 'snow' | 'board' | 'desk' | 'factory' | 'wheat' | 'rocket' | 'wire' | 'towers' | 'bayterek';

interface SceneDef {
  sky: [string, string];
  ground?: string;
  far?: { kind: 'hills' | 'mountains' | 'snowy'; color: string };
  props: Prop[];
}

const SCENES: Record<SceneId, SceneDef> = {
  library: { sky: ['#4a3426', '#2d1f16'], ground: '#6b4428', props: ['shelves'] },
  portal: { sky: ['#5b2bd6', '#ff7ac6'], props: ['swirl'] },
  botai: { sky: ['#7cc4ff', '#e8f6ff'], ground: '#cdb46c', far: { kind: 'hills', color: '#a9b85a' }, props: ['sun', 'clouds', 'pithouse', 'horses', 'grass'] },
  forge: { sky: ['#2b1a12', '#6a2d12'], ground: '#3a2416', props: ['fire', 'anvil'] },
  tamgaly: { sky: ['#ffbf73', '#ffe9c4'], ground: '#c4925e', props: ['sun', 'petroglyphs', 'grass'] },
  begazy: { sky: ['#8fcaff', '#e8f4ff'], ground: '#c7a86a', far: { kind: 'hills', color: '#b49a5e' }, props: ['clouds', 'mausoleum', 'grass'] },
  battle: { sky: ['#ff8a4c', '#ffd28a'], ground: '#c79a52', far: { kind: 'hills', color: '#b0844a' }, props: ['sun', 'banners', 'dust'] },
  desert: { sky: ['#ffc93d', '#fff0b0'], ground: '#ecbc5c', props: ['sun', 'dunes'] },
  kurgan: { sky: ['#141844', '#3b3f8a'], ground: '#4e5c32', props: ['moon', 'stars', 'kurgan'] },
  hunCamp: { sky: ['#86ccff', '#dff1ff'], ground: '#9fbf5a', far: { kind: 'hills', color: '#7fa64a' }, props: ['clouds', 'yurt', 'banners', 'grass'] },
  wall: { sky: ['#a0dcff', '#eaf7ff'], ground: '#8fb35a', far: { kind: 'hills', color: '#6f9a48' }, props: ['clouds', 'wall'] },
  europe: { sky: ['#92c3ff', '#e7f1ff'], ground: '#bdb6a2', props: ['clouds', 'temple'] },
  issyk: { sky: ['#6fbfff', '#d8f0ff'], ground: '#8cc06a', far: { kind: 'snowy', color: '#7a8fb0' }, props: ['sun', 'lake', 'grass'] },
  syr: { sky: ['#ffc98a', '#fff1d6'], ground: '#d9b779', props: ['sun', 'river', 'camels', 'reeds'] },
  altai: { sky: ['#86c8ff', '#e4f4ff'], ground: '#7fb35a', far: { kind: 'snowy', color: '#6d86a8' }, props: ['clouds', 'yurt', 'grass'] },
  runes: { sky: ['#bfe0ff', '#f0f8ff'], ground: '#a7b56a', far: { kind: 'hills', color: '#8fa25a' }, props: ['clouds', 'stele', 'grass'] },
  suyab: { sky: ['#ffc48a', '#fff0d8'], ground: '#d2b07a', far: { kind: 'snowy', color: '#9a8fb0' }, props: ['sun', 'city'] },
  bazaar: { sky: ['#ffd76a', '#fff6d0'], ground: '#d8b27a', props: ['city', 'stalls'] },
  yangikent: { sky: ['#ffcf9a', '#fff1d6'], ground: '#d9b779', props: ['sun', 'city', 'river', 'reeds'] },
  palace: { sky: ['#6fcfe0', '#e0f7fb'], ground: '#d9c39a', props: ['sun', 'palace'] },
  irtysh: { sky: ['#9ed3ff', '#eaf6ff'], ground: '#6fa05a', props: ['clouds', 'trees', 'river'] },
  desht: { sky: ['#94d2ff', '#eaf7ff'], ground: '#b8c76a', far: { kind: 'hills', color: '#9fb05a' }, props: ['clouds', 'horses', 'balbals', 'grass'] },
  egypt: { sky: ['#ffc85a', '#fff2c4'], ground: '#e9c27a', props: ['sun', 'pyramids', 'palms'] },
  caravanserai: { sky: ['#ffb86a', '#ffe9c8'], ground: '#d6ad74', props: ['sun', 'walls', 'camels'] },
  otrar: { sky: ['#ff8a4c', '#ffd28a'], ground: '#c79a52', props: ['sun', 'walls', 'banners', 'dust'] },
  horde: { sky: ['#9ed3ff', '#eef8ff'], ground: '#c7c07a', far: { kind: 'hills', color: '#a9b85a' }, props: ['clouds', 'palace', 'yurt', 'grass'] },
  ordabasy: { sky: ['#86c8ff', '#e4f4ff'], ground: '#a7b56a', far: { kind: 'mountains', color: '#8a7a9a' }, props: ['clouds', 'yurt', 'banners', 'grass'] },
  kultobe: { sky: ['#ffcf9a', '#fff1d6'], ground: '#cdb46c', far: { kind: 'hills', color: '#b49a5e' }, props: ['sun', 'yurt', 'grass'] },
  turkistan: { sky: ['#8fd3ff', '#e8f6ff'], ground: '#d9c39a', props: ['clouds', 'mausoleum', 'city'] },
  winter: { sky: ['#8fa4c0', '#dfe8f2'], ground: '#eef3f8', far: { kind: 'hills', color: '#c6d2de' }, props: ['snow', 'yurt'] },
  fort: { sky: ['#a9c4d8', '#eaf2f8'], ground: '#b8b07a', props: ['clouds', 'walls', 'river'] },
  school: { sky: ['#e7d3a8', '#f6ecd6'], ground: '#a9744a', props: ['board', 'desk'] },
  newsroom: { sky: ['#4a3426', '#2d1f16'], ground: '#6b4428', props: ['shelves', 'desk'] },
  semey: { sky: ['#9ed3ff', '#eaf6ff'], ground: '#c7c07a', props: ['clouds', 'city', 'river'] },
  frontline: { sky: ['#5a6472', '#b4bcc6'], ground: '#e4e9ee', props: ['snow', 'dust'] },
  factory: { sky: ['#6a7078', '#c4c8cc'], ground: '#6b6258', props: ['factory'] },
  wheat: { sky: ['#7cc4ff', '#e8f6ff'], ground: '#d9b84a', props: ['sun', 'clouds', 'wheat'] },
  cosmodrome: { sky: ['#141844', '#ff8a4c'], ground: '#c4925e', props: ['stars', 'rocket'] },
  camp: { sky: ['#6a7078', '#b4bcc6'], ground: '#e4e9ee', props: ['snow', 'wire'] },
  square: { sky: ['#141844', '#3b3f8a'], ground: '#dfe6ee', props: ['moon', 'snow', 'towers'] },
  astana: { sky: ['#6fbfff', '#d8f0ff'], ground: '#8cc06a', props: ['clouds', 'towers', 'bayterek'] },
};

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" stroke={INK} strokeWidth={2.5}>
      <path d="M0 14 Q-4 0 10 -2 Q14 -14 28 -10 Q38 -18 48 -6 Q60 -6 58 8 Q60 16 48 16 L4 16 Q-2 16 0 14 Z" />
    </g>
  );
}

function SceneProp({ prop, def }: { prop: Prop; def: SceneDef }) {
  switch (prop) {
    case 'sun':
      return (
        <g>
          <g className="cm-spin" style={{ transformOrigin: '342px 48px' }} stroke="#ffb800" strokeWidth={5} strokeLinecap="round">
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <line key={i} x1={342 + Math.cos(a) * 30} y1={48 + Math.sin(a) * 30} x2={342 + Math.cos(a) * 42} y2={48 + Math.sin(a) * 42} />;
            })}
          </g>
          <circle cx={342} cy={48} r={22} fill="#ffe14d" stroke={INK} strokeWidth={3} />
        </g>
      );
    case 'moon':
      return (
        <g>
          <circle cx={340} cy={44} r={20} fill="#fff6c8" stroke={INK} strokeWidth={2.5} />
          <circle cx={350} cy={38} r={17} fill={def.sky[0]} />
        </g>
      );
    case 'stars':
      return (
        <g fill="#fff6b0">
          {[
            [40, 30], [90, 60], [140, 24], [200, 50], [250, 22], [290, 70], [380, 90], [20, 90], [170, 88], [310, 30],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1.8 : 2.8} className="cm-twinkle" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </g>
      );
    case 'clouds':
      return (
        <g className="cm-drift">
          <Cloud x={40} y={34} />
          <Cloud x={220} y={22} s={0.8} />
        </g>
      );
    case 'grass':
      return (
        <g fill="none" stroke="#4f7a2a" strokeWidth={2.5} strokeLinecap="round">
          {[18, 120, 262, 372].map(x => (
            <path key={x} d={`M${x} 214 l4 -12 l3 12 l4 -10 l2 10`} />
          ))}
        </g>
      );
    case 'pithouse':
      return (
        <g>
          <path d="M8 176 Q58 118 108 176 Z" fill="#8a6a3a" stroke={INK} strokeWidth={3} />
          <path d="M44 176 L44 156 Q58 146 72 156 L72 176 Z" fill="#3a2416" stroke={INK} strokeWidth={2.5} />
          <g className="cm-smoke" fill="#efe9df" stroke={INK} strokeWidth={2}>
            <circle cx={60} cy={126} r={7} />
            <circle cx={66} cy={110} r={9} />
          </g>
        </g>
      );
    case 'yurt':
      return (
        <g>
          <rect x={296} y={140} width={72} height={34} fill="#f3ead6" stroke={INK} strokeWidth={3} />
          <path d="M290 142 Q332 98 374 142 Z" fill="#efe2c4" stroke={INK} strokeWidth={3} />
          <path d="M300 150 L364 150 M300 160 L364 160" stroke="#d63a2f" strokeWidth={3} />
          <rect x={324} y={148} width={16} height={26} fill="#d63a2f" stroke={INK} strokeWidth={2.5} />
        </g>
      );
    case 'horses':
      return (
        <g fill="#6b4428" className="cm-graze">
          {[
            [150, 150],
            [196, 156],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <ellipse cx={0} cy={0} rx={14} ry={7} />
              <path d="M10 -2 L18 -12 L22 -10 L16 2 Z" />
              <path d="M-10 4 L-10 14 M-5 4 L-5 14 M6 4 L6 14 M10 4 L10 14" stroke="#6b4428" strokeWidth={2.5} />
            </g>
          ))}
        </g>
      );
    case 'fire':
      return (
        <g>
          <circle cx={330} cy={176} r={60} fill="#ff8a3d" opacity={0.25} className="cm-glow" />
          <path d="M306 200 L354 186 M306 186 L354 200" stroke="#6b4428" strokeWidth={8} strokeLinecap="round" />
          <g className="cm-flicker" style={{ transformOrigin: '330px 196px' }}>
            <path d="M330 140 Q352 168 344 190 L316 190 Q308 168 330 140 Z" fill="#ff8a3d" stroke={INK} strokeWidth={3} />
            <path d="M330 160 Q342 176 338 190 L322 190 Q318 176 330 160 Z" fill="#ffe14d" />
          </g>
        </g>
      );
    case 'anvil':
      return <path d="M30 168 L96 168 Q92 178 78 180 L74 198 L88 206 L38 206 L52 198 L48 180 Q34 178 30 168 Z" fill="#5a5f66" stroke={INK} strokeWidth={3} />;
    case 'petroglyphs':
      return (
        <g>
          <path d="M0 40 L130 26 L178 80 L162 180 L0 180 Z" fill="#a0623a" stroke={INK} strokeWidth={3} />
          <path d="M248 60 L400 44 L400 180 L232 180 Z" fill="#9a5a34" stroke={INK} strokeWidth={3} />
          <g fill="none" stroke="#4a1f0e" strokeWidth={3} strokeLinecap="round">
            <circle cx={62} cy={84} r={11} />
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return <line key={i} x1={62 + Math.cos(a) * 14} y1={84 + Math.sin(a) * 14} x2={62 + Math.cos(a) * 21} y2={84 + Math.sin(a) * 21} />;
            })}
            <path d="M62 95 L62 128 M48 108 L76 108 M62 128 L52 146 M62 128 L72 146" />
            <path d="M300 96 Q314 86 330 96 L336 120 M304 96 L298 120 M326 96 L330 120 M300 96 L292 80 M298 82 L290 78" />
            <path d="M120 120 Q130 108 140 120 L140 140 M124 120 L122 140" />
          </g>
        </g>
      );
    case 'mausoleum':
      return (
        <g fill="#a39478" stroke={INK} strokeWidth={3}>
          <rect x={262} y={140} width={116} height={36} />
          <rect x={278} y={116} width={84} height={26} />
          <rect x={298} y={96} width={44} height={22} />
          <rect x={310} y={150} width={20} height={26} fill="#3a2a22" />
        </g>
      );
    case 'kurgan':
      return (
        <g>
          <ellipse cx={270} cy={150} rx={120} ry={60} fill="#ffe14d" opacity={0.25} className="cm-glow" />
          <path d="M150 178 Q264 70 392 178 Z" fill="#5b6a36" stroke={INK} strokeWidth={3} />
          <path d="M240 120 L262 130 L284 120" fill="none" stroke="#ffe14d" strokeWidth={3} className="cm-twinkle" />
        </g>
      );
    case 'wall':
      return (
        <g>
          <path d="M-10 150 L60 132 L130 146 L200 118 L270 136 L340 112 L410 128" fill="none" stroke={INK} strokeWidth={16} strokeLinejoin="round" />
          <path d="M-10 150 L60 132 L130 146 L200 118 L270 136 L340 112 L410 128" fill="none" stroke="#c9b28e" strokeWidth={11} strokeLinejoin="round" />
          {[60, 200, 340].map((x, i) => (
            <rect key={x} x={x - 12} y={[110, 96, 90][i]} width={24} height={26} fill="#c9b28e" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
    case 'temple':
      return (
        <g fill="#f1ead9" stroke={INK} strokeWidth={3}>
          <path d="M240 84 L320 52 L400 84 Z" />
          <rect x={240} y={84} width={160} height={12} />
          {[252, 284, 316, 348, 380].map(x => (
            <rect key={x} x={x} y={96} width={12} height={74} />
          ))}
          <rect x={232} y={168} width={176} height={10} />
        </g>
      );
    case 'lake':
      return (
        <g>
          <path d="M0 148 Q200 132 400 148 L400 176 Q200 186 0 176 Z" fill="#4aa3df" stroke={INK} strokeWidth={3} />
          <g className="cm-shimmer" stroke="#d8f0ff" strokeWidth={3} strokeLinecap="round">
            <path d="M40 158 L70 158 M150 152 L190 152 M260 160 L300 160 M340 154 L370 154" />
          </g>
        </g>
      );
    case 'river':
      return (
        <g>
          <path d="M0 158 Q120 146 220 160 T400 152 L400 172 Q300 180 200 174 T0 178 Z" fill="#5aaee8" stroke={INK} strokeWidth={3} />
          <path className="cm-shimmer" d="M60 166 L96 166 M210 166 L250 166 M320 162 L356 162" stroke="#e0f4ff" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case 'reeds':
      return (
        <g className="cm-sway" style={{ transformOrigin: '20px 200px' }} stroke="#4f7a2a" strokeWidth={3} strokeLinecap="round">
          {[6, 16, 28].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 210 Q${x + 4} 170 ${x + 2} ${140 + i * 6}`} fill="none" />
              <ellipse cx={x + 2} cy={140 + i * 6} rx={3.5} ry={9} fill="#8a552e" stroke={INK} strokeWidth={2} />
            </g>
          ))}
        </g>
      );
    case 'camels':
      return (
        <g className="cm-walk" fill="#8a552e">
          {[260, 316].map(x => (
            <g key={x} transform={`translate(${x} 128)`}>
              <path d="M0 10 Q4 -6 12 4 Q18 -8 26 6 L32 2 L36 -8 L40 -6 L36 10 L30 14 L4 14 Z" />
              <path d="M6 14 L6 24 M12 14 L12 24 M24 14 L24 24 M30 14 L30 24" stroke="#8a552e" strokeWidth={2.5} />
            </g>
          ))}
        </g>
      );
    case 'city':
      return (
        <g stroke={INK} strokeWidth={3}>
          <rect x={170} y={124} width={240} height={50} fill="#d9ab6a" />
          {[170, 250, 330].map(x => (
            <rect key={x} x={x} y={104} width={26} height={70} fill="#c8955a" />
          ))}
          <path d="M264 104 Q280 80 296 104 Z M344 104 Q360 82 376 104 Z" fill="#3fb6c8" />
          <path d="M206 174 L206 150 Q220 136 234 150 L234 174 Z" fill="#5a3a22" />
        </g>
      );
    case 'stalls':
      return (
        <g stroke={INK} strokeWidth={3}>
          <rect x={10} y={150} width={100} height={30} fill="#c8955a" />
          <path d="M0 132 L120 132 L110 150 L10 150 Z" fill="#d63a2f" />
          <path d="M20 132 L16 150 M44 132 L42 150 M68 132 L68 150 M92 132 L94 150" stroke="#fff" strokeWidth={6} />
          {[28, 52, 76, 98].map((x, i) => (
            <circle key={x} cx={x} cy={146} r={6} fill={['#ffe14d', '#ff8a3d', '#5ee38f', '#ff7ac6'][i]} strokeWidth={2} />
          ))}
        </g>
      );
    case 'stele':
      return (
        <g>
          <path d="M300 178 L300 76 Q330 56 360 76 L360 178 Z" fill="#9aa0a6" stroke={INK} strokeWidth={3} />
          <path d="M314 92 l6 0 l-3 8 M332 92 l0 10 l6 -5 M314 112 l8 4 l-8 4 M334 114 l6 -6 l0 12 M318 134 l0 12 l6 -6 M334 136 l8 0 l-4 10" fill="none" stroke="#3a3f44" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    case 'palace':
      return (
        <g stroke={INK} strokeWidth={3}>
          <rect x={220} y={110} width={170} height={66} fill="#e7d3a8" />
          <path d="M262 110 Q305 46 348 110 Z" fill="#3fb6c8" />
          <path d="M305 56 L305 40" />
          <circle cx={305} cy={38} r={4} fill="#f0c24b" />
          {[240, 290, 340].map(x => (
            <path key={x} d={`M${x} 176 L${x} 142 Q${x + 15} 124 ${x + 30} 142 L${x + 30} 176`} fill="#2e6b5b" />
          ))}
        </g>
      );
    case 'trees':
      return (
        <g stroke={INK} strokeWidth={3} fill="#2e6b3a">
          {[20, 62, 330, 374].map((x, i) => (
            <path key={x} d={`M${x} ${60 + (i % 2) * 14} L${x + 26} 160 L${x - 26} 160 Z`} />
          ))}
        </g>
      );
    case 'pyramids':
      return (
        <g stroke={INK} strokeWidth={3}>
          <path d="M210 168 L270 80 L330 168 Z" fill="#e5b866" />
          <path d="M270 80 L330 168 L292 168 Z" fill="#cf9d4c" />
          <path d="M300 168 L346 104 L392 168 Z" fill="#e5b866" />
        </g>
      );
    case 'palms':
      return (
        <g stroke={INK} strokeWidth={3}>
          <path d="M40 176 Q46 130 38 96" fill="none" stroke="#8a552e" strokeWidth={8} />
          <path d="M38 96 Q14 84 2 100 Q20 92 38 98 Q60 80 78 96 Q58 92 40 100 Q44 76 26 66 Q46 74 40 96 Z" fill="#3f9a3a" />
        </g>
      );
    case 'walls':
      return (
        <g stroke={INK} strokeWidth={3}>
          <rect x={-4} y={112} width={408} height={64} fill="#d9a86a" />
          {[0, 120, 260, 380].map(x => (
            <rect key={x} x={x - 14} y={92} width={30} height={84} fill="#c8955a" />
          ))}
          <path d="M176 176 L176 136 Q200 112 224 136 L224 176 Z" fill="#5a3a22" />
        </g>
      );
    case 'banners':
      return (
        <g stroke={INK} strokeWidth={3}>
          {[
            [24, '#d63a2f'],
            [376, '#1b3a8c'],
          ].map(([x, c]) => (
            <g key={x as number}>
              <path d={`M${x} 176 L${x} 70`} />
              <path className="cm-wave" style={{ transformOrigin: `${x}px 74px` }} d={`M${x} 72 Q${(x as number) + 18} 66 ${(x as number) + 34} 76 Q${(x as number) + 18} 84 ${x} 96 Z`} fill={c as string} />
            </g>
          ))}
        </g>
      );
    case 'dust':
      return (
        <g className="cm-puff" fill="#e9d2a4" stroke={INK} strokeWidth={2}>
          <circle cx={150} cy={172} r={12} />
          <circle cx={168} cy={166} r={16} />
          <circle cx={250} cy={170} r={13} />
        </g>
      );
    case 'balbals':
      return (
        <g fill="#9aa0a6" stroke={INK} strokeWidth={3}>
          {[300, 344].map(x => (
            <g key={x}>
              <rect x={x - 12} y={128} width={24} height={48} rx={8} />
              <circle cx={x} cy={120} r={11} />
              <path d={`M${x - 5} 120 l2 0 M${x + 3} 120 l2 0`} strokeWidth={2.5} />
            </g>
          ))}
        </g>
      );
    case 'shelves':
      return (
        <g stroke={INK} strokeWidth={3}>
          {[30, 84, 138].map(y => (
            <g key={y}>
              <rect x={-4} y={y + 38} width={408} height={8} fill="#8a552e" />
              {Array.from({ length: 22 }, (_, i) => (
                <rect key={i} x={4 + i * 18} y={y + (i % 3) * 3} width={14} height={38 - (i % 3) * 3} fill={['#d63a2f', '#1b3a8c', '#ffe14d', '#5ee38f', '#ff7ac6', '#ff8a3d', '#b89cff'][i % 7]} strokeWidth={2} />
              ))}
            </g>
          ))}
          <circle cx={200} cy={0} r={70} fill="#ffe14d" opacity={0.18} stroke="none" className="cm-glow" />
        </g>
      );
    case 'swirl':
      return (
        <g>
          <g className="cm-spin-fast" style={{ transformOrigin: '200px 120px' }}>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i / 16) * Math.PI * 2;
              const b = a + 0.18;
              return <path key={i} d={`M200 120 L${200 + Math.cos(a) * 320} ${120 + Math.sin(a) * 320} L${200 + Math.cos(b) * 320} ${120 + Math.sin(b) * 320} Z`} fill={i % 2 ? '#ffe14d' : '#7cb7ff'} opacity={0.5} />;
            })}
          </g>
          <circle cx={200} cy={120} r={40} fill="#fff" opacity={0.85} className="cm-glow" />
        </g>
      );
    case 'snow':
      return (
        <g fill="#fff">
          {[[30, 40], [86, 92], [132, 28], [178, 70], [228, 34], [262, 104], [312, 52], [366, 86], [52, 130], [348, 136]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={3.5} />
          ))}
        </g>
      );
    case 'board':
      return (
        <g stroke={INK} strokeWidth={3}>
          <rect x={120} y={36} width={170} height={92} fill="#2e6b5b" />
          <path d="M140 62 h60 M140 82 h110 M140 102 h80" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'desk':
      return (
        <g stroke={INK} strokeWidth={3}>
          <rect x={284} y={150} width={104} height={12} fill="#8a552e" />
          <path d="M296 162 v22 M376 162 v22" />
          <rect x={304} y={132} width={52} height={18} fill="#f6f1e6" />
        </g>
      );
    case 'factory':
      return (
        <g stroke={INK} strokeWidth={3}>
          <path d="M60 174 L60 118 L120 142 L120 118 L180 142 L180 118 L240 142 L240 174 Z" fill="#8a6a5a" />
          <rect x={268} y={62} width={24} height={112} fill="#a0584a" />
          <rect x={312} y={84} width={22} height={90} fill="#a0584a" />
          <path d="M280 56 Q296 34 322 40 Q336 22 362 32" fill="none" stroke="#e4e4e4" strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    case 'wheat':
      return (
        <g stroke="#a8831f" strokeWidth={3} strokeLinecap="round">
          {[16, 52, 88, 124, 276, 312, 348, 384].map(x => (
            <path key={x} d={`M${x} 186 L${x} 150 M${x} 156 l-7 -8 M${x} 156 l7 -8 M${x} 168 l-7 -8 M${x} 168 l7 -8`} fill="none" />
          ))}
        </g>
      );
    case 'rocket':
      return (
        <g stroke={INK} strokeWidth={3}>
          <path d="M300 170 L300 70 Q314 34 328 70 L328 170 Z" fill="#f6f1e6" />
          <path d="M300 170 L286 186 L300 186 Z M328 170 L342 186 L328 186 Z" fill="#d63a2f" />
          <circle cx={314} cy={92} r={7} fill="#7cb7ff" />
          <path d="M60 176 L60 96 L96 96 L96 176 M60 122 L96 122 M60 148 L96 148" fill="none" />
        </g>
      );
    case 'wire':
      return (
        <g stroke={INK} strokeWidth={3}>
          {[30, 130, 230, 330].map(x => (
            <path key={x} d={`M${x} 176 L${x} 92`} />
          ))}
          <path d="M30 104 L330 104 M30 124 L330 124 M30 144 L330 144" fill="none" stroke="#3a3f44" strokeDasharray="10 6" />
        </g>
      );
    case 'towers':
      return (
        <g stroke={INK} strokeWidth={3}>
          {[[16, 70, 62], [262, 88, 52], [322, 58, 64]].map(([x, y, w]) => (
            <g key={x}>
              <rect x={x} y={y} width={w} height={176 - y} fill="#8a9cb4" />
              <path d={`M${x + 12} ${y + 16} v${150 - y} M${x + w - 12} ${y + 16} v${150 - y}`} stroke="#e7eef6" strokeWidth={5} strokeDasharray="6 8" />
            </g>
          ))}
        </g>
      );
    case 'bayterek':
      return (
        <g stroke={INK} strokeWidth={3}>
          <path d="M190 176 L196 72 M210 176 L204 72 M190 176 L176 96 M210 176 L224 96 M190 176 L164 112 M210 176 L236 112" fill="none" />
          <circle cx={200} cy={54} r={22} fill="#f0c24b" />
          <path d="M162 176 h76" />
        </g>
      );
    case 'dunes':
      return (
        <g stroke={INK} strokeWidth={3}>
          <path d="M-10 160 Q80 120 170 156 Q260 126 410 154 L410 240 L-10 240 Z" fill="#e2ad4a" />
        </g>
      );
  }
}

/** A panel's background: sky, far hills, ground and props, with a halftone print over it. */
export function Scene({ id }: { id: SceneId }) {
  const def = SCENES[id];
  const uid = useId().replace(/:/g, '');
  const ground = def.ground;
  return (
    <svg className="cm-scene" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={def.sky[0]} />
          <stop offset="1" stopColor={def.sky[1]} />
        </linearGradient>
        <pattern id={`dots${uid}`} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#000" opacity="0.12" />
        </pattern>
      </defs>
      <rect width="400" height="240" fill={`url(#sky${uid})`} />
      {def.far?.kind === 'hills' && <path d="M0 172 Q60 128 130 160 Q200 116 270 156 Q340 126 400 148 L400 240 L0 240 Z" fill={def.far.color} stroke={INK} strokeWidth={3} />}
      {(def.far?.kind === 'mountains' || def.far?.kind === 'snowy') && (
        <g stroke={INK} strokeWidth={3}>
          <path d="M-4 170 L50 104 L96 146 L152 82 L212 148 L262 96 L322 150 L372 100 L404 128 L404 240 L-4 240 Z" fill={def.far.color} />
          {def.far.kind === 'snowy' && <path d="M152 82 L138 100 L148 96 L154 104 L166 98 Z M262 96 L250 112 L260 108 L266 114 L274 108 Z M50 104 L40 118 L50 114 L58 118 Z" fill="#fff" strokeWidth={2} />}
        </g>
      )}
      {ground && <path d="M-4 174 Q100 162 200 172 T404 168 L404 244 L-4 244 Z" fill={ground} stroke={INK} strokeWidth={3} />}
      {def.props.map(p => (
        <SceneProp key={p} prop={p} def={def} />
      ))}
      <rect width="400" height="240" fill={`url(#dots${uid})`} />
    </svg>
  );
}
