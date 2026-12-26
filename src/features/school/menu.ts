/** The canteen and park shop menus. Shared by the client and the server, so prices cannot be changed from the browser. */
export interface MenuItem { id: string; kk: string; ru: string; emoji: string; price: number; energy: number; place?: 'shop' }

export const MENU: MenuItem[] = [
  { id: 'tea', kk: 'Шай', ru: 'Чай', emoji: '🍵', price: 5, energy: 10 },
  { id: 'juice', kk: 'Жеміс шырыны', ru: 'Фруктовый сок', emoji: '🧃', price: 8, energy: 15 },
  { id: 'baursak', kk: 'Бауырсақ', ru: 'Баурсаки', emoji: '🥯', price: 10, energy: 20 },
  { id: 'samsa', kk: 'Самса', ru: 'Самса', emoji: '🥟', price: 15, energy: 30 },
  { id: 'palau', kk: 'Палау', ru: 'Плов', emoji: '🍛', price: 30, energy: 60 },
  // The park shop.
  { id: 'kurt', kk: 'Құрт', ru: 'Курт', emoji: '🧀', price: 6, energy: 10, place: 'shop' },
  { id: 'lemonade', kk: 'Лимонад', ru: 'Лимонад', emoji: '🍋', price: 8, energy: 15, place: 'shop' },
  { id: 'chocolate', kk: 'Шоколад', ru: 'Шоколад', emoji: '🍫', price: 10, energy: 20, place: 'shop' },
  { id: 'icecream', kk: 'Балмұздақ', ru: 'Мороженое', emoji: '🍦', price: 12, energy: 25, place: 'shop' },
  { id: 'hotdog', kk: 'Хот-дог', ru: 'Хот-дог', emoji: '🌭', price: 18, energy: 35, place: 'shop' },
];

export const menuItem = (id: unknown) => MENU.find((m) => m.id === id) || null;
