import { PYTHON_WORLDS } from './worlds';
import { LESSONS_WORLDS_1_TO_2 } from './lessonsWorlds1to2';
import { LESSONS_WORLDS_3_TO_4 } from './lessonsWorlds3to4';
import { LESSONS_WORLDS_5_TO_8 } from './lessonsWorlds5to8';
import type { PlaygroundTemplate, PythonLesson } from '../types';

export { PYTHON_WORLDS };

export const PYTHON_LESSONS: PythonLesson[] = [
  ...LESSONS_WORLDS_1_TO_2,
  ...LESSONS_WORLDS_3_TO_4,
  ...LESSONS_WORLDS_5_TO_8,
];

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'tpl-snake-free',
    free: true,
    sphere: 'gamedev',
    title: { kk: '🎮 Neon Snake (Тегін демо)', ru: '🎮 Неоновая Змейка (Демо)' },
    desc: { kk: 'Тікелей Python кодынан іске қосылатын аркада ойыны', ru: 'Настрой скорость и цвета — играй стрелками или кнопками!' },
    code: `# Настрой параметры и нажми «Запустить» (Ctrl+Enter)
game.setup(
    mode="snake",
    title="SQUAD Royal Snake",
    speed=6,
    player_color="#5ee38f",
    target_color="#ffe14d",
    win_score=10
)
print("Игра запущена! Переключись во вкладку Визуализация ->")
`,
  },
  {
    id: 'tpl-galaxy-free',
    free: true,
    sphere: 'gamedev',
    title: { kk: '🌌 Кибер-Галактика (Canvas)', ru: '🌌 Процедурная Галактика (Canvas)' },
    desc: { kk: 'Цикл мен тригонометрия арқылы ғарыш спиралі', ru: 'Спираль орбит и звёзды на math.sin / math.cos' },
    code: `import math

canvas.clear("#070b14")
canvas.grid(40, "rgba(124,183,255,0.14)")

colors = ["#5ee38f", "#ffe14d", "#7cb7ff", "#ff7ac6", "#ff8a3d"]
for i in range(20):
    angle = i * 0.44
    radius = 12 + i * 6.0
    x = 200 + math.cos(angle) * radius
    y = 150 + math.sin(angle) * radius
    canvas.circle(x, y, 5 + (i % 4) * 2, colors[i % len(colors)])

canvas.star(200, 150, 20, "#ffe14d")
canvas.text(105, 282, "PYTHON PROCEDURAL ART", "#f7f2e8", 14)
print("Галактика отрисована!")
`,
  },
  {
    id: 'tpl-ai-free',
    free: true,
    sphere: 'ai',
    title: { kk: '🤖 ҰБТ ИИ-Болжамшы (ML Demo)', ru: '🤖 ИИ-Предсказатель ЕНТ (ML Demo)' },
    desc: { kk: 'Сызықтық регрессияны 5 жолмен оқытып көр', ru: 'Обучи модель за 5 строк и посмотри график R²' },
    code: `hours = [1, 3, 5, 7, 9, 11]
scores = [58, 74, 88, 102, 118, 134]

model = ai.train_linear(hours, scores)
print(f"Точность модели R² = {model['r2']}")

for test_h in [10, 12]:
    p = ai.predict(model, test_h)
    print(f"При {test_h} ч/нед прогноз балла: {round(p)} / 140")
`,
  },
  {
    id: 'tpl-pong-pro',
    free: false,
    sphere: 'gamedev',
    title: { kk: '🏓 Neon Pong PRO', ru: '🏓 Neon Pong PRO (Игры)' },
    desc: { kk: 'Жылдам ракетка және ИИ қарсылас', ru: 'Аркадный пинг-понг против ИИ-бота' },
    code: `game.setup(
    mode="pong",
    title="CYBER PONG VIP",
    speed=7,
    player_color="#5ee38f",
    target_color="#ff5c6c",
    win_score=7
)
print("Управляй ракеткой стрелками Вверх/Вниз или W/S!")
`,
  },
  {
    id: 'tpl-catcher-pro',
    free: false,
    sphere: 'gamedev',
    title: { kk: '⚡ Кристалл аулаушы PRO', ru: '⚡ Ловец кристаллов PRO' },
    desc: { kk: 'Құлап жатқан энергия кристалдарын аула', ru: 'Лови золотые кристаллы и уклоняйся от красных мин!' },
    code: `game.setup(
    mode="catcher",
    title="Crystal Catcher VIP",
    speed=7,
    player_color="#b89cff",
    target_color="#ffe14d",
    win_score=12
)
print("Двигай платформу Влево/Вправо или A/D!")
`,
  },
  {
    id: 'tpl-nlp-pro',
    free: false,
    sphere: 'ai',
    title: { kk: '🧠 SQUAD NLP & Intent Bot PRO', ru: '🧠 Умный NLP-Классификатор PRO' },
    desc: { kk: 'Мәтін тональдылығы мен ниетін анықтайтын бот', ru: 'Анализирует эмоции текста и классифицирует намерения' },
    code: `intents = {
    "unt_prep": ["ент", "ұбт", "балл", "тест", "история", "грант"],
    "coding": ["python", "код", "игра", "ошибка", "алгоритм", "программ"],
    "support": ["подписка", "pro", "kaspi", "доступ", "оплата"],
}

messages = [
    "Хочу написать игру на python и выучить алгоритмы!",
    "Сколько баллов нужно на грант ЕНТ? Курс просто супер!",
    "Не работает код, ужасная ошибка!"
]

for msg in messages:
    intent = ai.classify_intent(msg, intents)
    mood = ai.sentiment(msg)
    print(f"[{intent}] mood={mood['label']} ({mood['confidence']}%) -> {msg}")
`,
  },
];
