// Our own exam memes (text + emoji, no pictures of real people or borrowed images).
// Shown after a mock test: one for a good result, one for a tough one.

export interface Meme { face: string; top: string; bottom: string; lang: 'ru' | 'kk' | 'en'; mood: 'good' | 'bad' | 'any' }

export const MEMES: Meme[] = [
  { face: '😐', top: 'Listening: "The phone number is 0-7-7… sorry, 0-7-8…"', bottom: 'Мой мозг, который уже записал 077:', lang: 'ru', mood: 'bad' },
  { face: '🫠', top: 'Reading: TRUE, FALSE или NOT GIVEN?', bottom: 'Я, который 10 минут смотрит на одно предложение', lang: 'ru', mood: 'any' },
  { face: '😎', top: 'Сдал пробник на 7.0', bottom: 'Теперь я официально британец (нет)', lang: 'ru', mood: 'good' },
  { face: '🧍', top: 'Writing Task 2: "Discuss both views"', bottom: 'Я, у которого нет ни одного мнения', lang: 'ru', mood: 'any' },
  { face: '🤡', top: 'Учил 1000 слов неделю', bottom: 'В тексте слово "however" — и всё, я потерялся', lang: 'ru', mood: 'bad' },
  { face: '🐌', top: 'Таймер: осталось 5 минут', bottom: 'Я на втором тексте из трёх:', lang: 'ru', mood: 'bad' },
  { face: '🏆', top: 'Band 8 в Listening', bottom: 'Мама: «А теперь посуду помой»', lang: 'ru', mood: 'good' },
  { face: '😤', top: 'Спикер в Listening говорит со скоростью 300 слов в минуту', bottom: 'Мой карандаш:', lang: 'ru', mood: 'any' },
  { face: '🙃', top: 'Speaking: "Tell me about your hometown"', bottom: 'Я: «It is… a town. Home. Yes.»', lang: 'ru', mood: 'any' },
  { face: '😮‍💨', top: 'Тест бітті', bottom: 'Мен: енді бір апта ағылшынша сөйлемеймін', lang: 'kk', mood: 'any' },
  { face: '🤓', top: '7.0 алдым', bottom: 'Енді әжеме де ағылшынша жауап беремін', lang: 'kk', mood: 'good' },
  { face: '😵', top: 'Reading: 3 мәтін, 60 минут', bottom: 'Мен бірінші абзацта 20 минут отырмын', lang: 'kk', mood: 'bad' },
  { face: '🫡', top: 'Listening-те "fifteen" ме, "fifty" ме?', bottom: 'Мен: екеуін де жаздым, бірі дұрыс болар', lang: 'kk', mood: 'bad' },
  { face: '😏', top: 'Ағам: «IELTS оңай ғой»', bottom: 'Ағам IELTS тапсырып көрмеген', lang: 'kk', mood: 'any' },
  { face: '🥲', top: 'Тест бойы "NOT GIVEN" деп белгіледім', bottom: 'Жауаптың бәрі FALSE болып шықты', lang: 'kk', mood: 'bad' },
  { face: '💪', top: 'Сынақ тестінен кейінгі мен', bottom: 'Келесі жолы міндетті түрде 8.0!', lang: 'kk', mood: 'good' },
  { face: '🧠', top: 'Me after one mock test:', bottom: '"I think in English now" (I do not)', lang: 'en', mood: 'good' },
  { face: '🫥', top: 'The examiner: "Any questions?"', bottom: 'Me: "Can I have my vocabulary back?"', lang: 'en', mood: 'any' },
  { face: '📉', top: 'Expectation: band 8', bottom: 'Reality: band "I tried"', lang: 'en', mood: 'bad' },
  { face: '🚀', top: 'Nobody:', bottom: 'Me after scoring 35/40: "Cambridge, call me"', lang: 'en', mood: 'good' },
];

export function pickMeme(mood: 'good' | 'bad', seed = Date.now()): Meme {
  const pool = MEMES.filter((m) => m.mood === mood || m.mood === 'any');
  return pool[Math.abs(Math.floor(seed / 1000)) % pool.length];
}
