/** The canteen menu. Shared by the client and the server, so prices cannot be changed from the browser. */
export interface MenuItem { id: string; kk: string; ru: string; emoji: string; price: number; energy: number }

export const MENU: MenuItem[] = [
  { id: 'tea', kk: 'Шай', ru: 'Чай', emoji: '🍵', price: 5, energy: 10 },
  { id: 'juice', kk: 'Жеміс шырыны', ru: 'Фруктовый сок', emoji: '🧃', price: 8, energy: 15 },
  { id: 'baursak', kk: 'Бауырсақ', ru: 'Баурсаки', emoji: '🥯', price: 10, energy: 20 },
  { id: 'samsa', kk: 'Самса', ru: 'Самса', emoji: '🥟', price: 15, energy: 30 },
  { id: 'palau', kk: 'Палау', ru: 'Плов', emoji: '🍛', price: 30, energy: 60 },
];

export const menuItem = (id: unknown) => MENU.find((m) => m.id === id) || null;
