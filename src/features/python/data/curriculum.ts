import type { PlaygroundTemplate, PythonLesson, PythonWorld } from '../types';

export const PYTHON_WORLDS: PythonWorld[] = [
  {
    id: 'w1-start',
    number: 1,
    sphere: 'core',
    title: { kk: '1-әлем · Нөлден бастау (Тегін)', ru: 'Мир 1 · Старт с нуля (Бесплатно)' },
    subtitle: {
      kk: 'Python негіздері: айнымалылар, f-жолдар, input() және if/elif/else логикасы',
      ru: 'Основы Python с нуля: переменные, f-строки, input() и логика if/elif/else',
    },
    accent: '#22d3ee',
  },
  {
    id: 'w2-loops',
    number: 2,
    sphere: 'core',
    title: { kk: '2-әлем · Циклдер және алгоритм қуаты', ru: 'Мир 2 · Циклы и энергия алгоритмов' },
    subtitle: {
      kk: 'for, while, range() және автоматтандыру күші',
      ru: 'Автоматизация повторов: for, while, range() и аккумуляторы',
    },
    accent: '#34d399',
  },
  {
    id: 'w3-data',
    number: 3,
    sphere: 'core',
    title: { kk: '3-әлем · Деректер құрылымы', ru: 'Мир 3 · Структуры данных профи' },
    subtitle: {
      kk: 'Тізімдер (list), кесінділер (slices), List Comprehension, сөздіктер (dict) және жиындар',
      ru: 'Списки, срезы, генераторы списков, словари dict и множества set',
    },
    accent: '#a78bfa',
  },
  {
    id: 'w4-oop',
    number: 4,
    sphere: 'core',
    title: { kk: '4-әлем · Функциялар, рекурсия және ООП', ru: 'Мир 4 · Функции, рекурсия и ООП' },
    subtitle: {
      kk: 'Таза сәулет: def функциялары, рекурсия және class нысандары',
      ru: 'Архитектура кода: функции def, рекурсия и классы ООП',
    },
    accent: '#f472b6',
  },
  {
    id: 'w5-unt',
    number: 5,
    sphere: 'algos',
    title: { kk: '5-әлем · ҰБТ Информатика & Алгоритмдер 140/140', ru: 'Мир 5 · Алгоритмы и Информатика ЕНТ 140/140' },
    subtitle: {
      kk: 'Евклид алгоритмі, бинарлық іздеу, шифрлау және күрделі есептер',
      ru: 'Алгоритм Евклида, бинарный поиск, ASCII-шифры и задачи уровня ЕНТ',
    },
    accent: '#fbbf24',
  },
  {
    id: 'w6-gamedev',
    number: 6,
    sphere: 'gamedev',
    title: { kk: '6-әлем · Python-да GameDev 🎮', ru: 'Мир 6 · Разработка игр на Python 🎮' },
    subtitle: {
      kk: 'Код арқылы графика салу және экранда тірі аркада ойынын құрастыру',
      ru: 'Рисуем миры на Canvas и запускаем собственную играбельную аркаду кодом',
    },
    accent: '#fb7185',
  },
  {
    id: 'w7-ai',
    number: 7,
    sphere: 'ai',
    title: { kk: '7-әлем · Жасанды Интеллект & Боттар 🤖', ru: 'Мир 7 · Искусственный Интеллект и Боты 🤖' },
    subtitle: {
      kk: 'Machine Learning, NLP тональдылық талдауы және AI Arena Финалдық Босс',
      ru: 'Обучение ML-модели, NLP-анализатор текста и Финальный Босс SQUAD AI Arena',
    },
    accent: '#38bdf8',
  },
];

export const PYTHON_LESSONS: PythonLesson[] = [
  /* ──────────────────────────── WORLD 1: FREE LESSONS 1 & 2 ──────────────────────────── */
  {
    id: 'py-01-hello',
    number: 1,
    worldId: 'w1-start',
    free: true,
    xp: 60,
    durationMin: 6,
    sphere: 'core',
    title: {
      kk: '1-сабақ · Алғашқы код: print(), айнымалылар және f-жолдар',
      ru: 'Урок 1 · Первая программа: print(), переменные и f-строки',
    },
    subtitle: {
      kk: 'Python тіліне алғашқы қадам: экранға мәтін шығару және деректерді сақтау',
      ru: 'С нуля за 5 минут: выводим данные, храним переменные и собираем профиль кибер-кадета',
    },
    theory: [
      {
        heading: { kk: 'print() — компьютермен сөйлесу', ru: 'print() — твой голос в программе' },
        body: {
          kk: 'Python-да экранға кез келген ақпаратты шығару үшін print(...) командасы қолданылады. Мәтіндер тырнақша ішінде ("..." немесе \'...\') жазылады.',
          ru: 'Чтобы компьютер вывел текст или число на экран, пиши print(...). Любой текст (строка, str) заключается в одинарные или двойные кавычки.',
        },
        codeExample: 'print("Салем, UBT SQUAD!")\nprint(2026)',
      },
      {
        heading: { kk: 'Айнымалылар (Variables) және f-жолдар', ru: 'Переменные и магия f-строк' },
        body: {
          kk: 'Айнымалы — дерек сақтайтын қорапша: name = "Aruzhan", score = 135. Ал f-жол (f"...") мәтіннің ішіне айнымалыны {score} түрінде әдемі қоюға мүмкіндік береді.',
          ru: 'Переменная — это именная коробка для данных: name = "Ali". С помощью f-строки f"Привет, {name}!" переменные легко подставляются прямо внутрь текста.',
        },
        codeExample: 'hero = "Ali"\nxp = 140\nprint(f"Кадет {hero}: балл {xp}")',
      },
    ],
    quickQuiz: {
      question: {
        kk: 'Мына код экранға не шығарады?\nscore = 120\nprint(f"Ұпай: {score + 20}")',
        ru: 'Что выведет этот код?\nscore = 120\nprint(f"Балл: {score + 20}")',
      },
      options: [
        { kk: 'Ұпай: score + 20', ru: 'Балл: score + 20' },
        { kk: 'Ұпай: 140', ru: 'Балл: 140' },
        { kk: 'Қате (Error)', ru: 'Ошибку TypeError' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Фигуралық жақша {score + 20} ішіндегі математика бірден есептеліп, 140 саны мәтінге айналады.',
        ru: 'Выражение внутри фигурных скобок {score + 20} вычисляется сразу и автоматически превращается в текст: 140.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Кибер-кадет картасы', ru: 'Миссия: Карта кибер-кадета' },
      prompt: {
        kk: '1) hero айнымалысына "Squad" мәнін бер.\n2) level = 1 және power = 25 айнымалыларын жаз.\n3) Экранға екі жол шығар:\n   1-жол: Hero: Squad\n   2-жол: Power: 50  (мұнда power * 2 есептелсін).',
        ru: '1) Создай переменную hero = "Squad".\n2) Создай level = 1 и power = 25.\n3) Выведи ровно две строки через print:\n   1-я строка: Hero: Squad\n   2-я строка: Power: 50  (используй выражение power * 2).',
      },
      starterCode:
        '# Урок 1: создай переменные и выведи профиль\nhero = "Squad"\nlevel = 1\npower = 25\n\nprint(f"Hero: {hero}")\n# Допиши вторую строку с Power: ...\n',
      solutionCode:
        'hero = "Squad"\nlevel = 1\npower = 25\n\nprint(f"Hero: {hero}")\nprint(f"Power: {power * 2}")\n',
      hints: [
        {
          kk: 'Екінші print ішіне f"Power: {power * 2}" деп жазып көр.',
          ru: 'Используй во втором print f-строку: print(f"Power: {power * 2}")',
        },
      ],
      tests: [
        {
          id: 't1-hero-vars',
          title: { kk: 'Айнымалылар hero, level, power дұрыс', ru: 'Переменные hero, level, power заданы верно' },
          check: (res) => ({
            pass: res.globals.hero === 'Squad' && res.globals.level === 1 && res.globals.power === 25,
            expected: 'hero="Squad", level=1, power=25',
            actual: `hero=${JSON.stringify(res.globals.hero)}, level=${res.globals.level}, power=${res.globals.power}`,
          }),
        },
        {
          id: 't1-output',
          title: { kk: 'Консольдегі дәл нәтиже', ru: 'Точный вывод в консоль' },
          expectedStdout: ['Hero: Squad', 'Power: 50'],
        },
      ],
    },
  },
  {
    id: 'py-02-logic',
    number: 2,
    worldId: 'w1-start',
    free: true,
    xp: 70,
    durationMin: 8,
    sphere: 'core',
    title: {
      kk: '2-сабақ · Ввод деректер, математика және if / elif / else',
      ru: 'Урок 2 · Ввод input(), математика и условия if / elif / else',
    },
    subtitle: {
      kk: 'Бағдарламаға ойлау және шешім қабылдау қабілетін береміз (Тегін сабақ)',
      ru: 'Учим программу принимать решения, работать с вводом пользователя и считать проценты',
    },
    theory: [
      {
        heading: { kk: 'input() және int() түрлендіруі', ru: 'input() и превращение текста в число int()' },
        body: {
          kk: 'input() функциясы әрқашан жол (str) қайтарады. Санмен есеп жүргізу үшін int(input()) деп түрлендіру қажет. Бүтін бөлу // және қалдық % операторлары да өте пайдалы.',
          ru: 'Функция input() всегда возвращает строку. Чтобы сравнивать или складывать числа, оборачивай её в int(input()). Для целых чисел также важны // (целое деление) и % (остаток).',
        },
        codeExample: 'score = int(input())\nprint(score >= 100)',
      },
      {
        heading: { kk: 'Шартты оператор if / elif / else және шегініс', ru: 'Ветвление if / elif / else и отступы (4 пробела)' },
        body: {
          kk: 'Python блоктарды жақшамен емес, 4 бос орындық шегініспен ажыратады! Шарттың соңында міндетті түрде қос нүкте (:) тұрады.',
          ru: 'В Python блоки кода выделяются ровно 4 пробелами (Tab), а после условия ставится двоеточие (:). Python проверяет условия сверху вниз: if -> elif -> else.',
        },
        codeExample: 'if score >= 120:\n    print("GRANT PRO")\nelif score >= 80:\n    print("PASSED")\nelse:\n    print("RETRY")',
      },
    ],
    quickQuiz: {
      question: {
        kk: '23 // 5 және 23 % 5 өрнектерінің нәтижесі қандай?',
        ru: 'Чему равны 23 // 5 и 23 % 5 в Python?',
      },
      options: [
        { kk: '4.6 және 3', ru: '4.6 и 3' },
        { kk: '4 және 3', ru: '4 и 3' },
        { kk: '3 және 4', ru: '3 и 4' },
      ],
      answerIndex: 1,
      explanation: {
        kk: '23 санын 5-ке бүтін бөлгенде 4 (//), ал қалдығы 3 (%).',
        ru: '23 // 5 даёт целую часть (4), а 23 % 5 — остаток от деления (3).',
      },
    },
    challenge: {
      title: { kk: 'Миссия: ҰБТ Грант Детекторы', ru: 'Миссия: Детектор гранта ЕНТ' },
      prompt: {
        kk: 'Кірістен int(input()) арқылы score балын оқы.\n• Егер score >= 125 болса -> "TOP GRANT"\n• Әйтпесе егер score >= 100 болса -> "GRANT"\n• Әйтпесе -> "TRAINING" сөзін шығар.',
        ru: 'Считай целое число score = int(input()).\n• Если score >= 125 — выведи "TOP GRANT"\n• Иначе если score >= 100 — выведи "GRANT"\n• Иначе — выведи "TRAINING".',
      },
      defaultInputs: ['132'],
      starterCode:
        'score = int(input())\n\n# Напиши проверку if / elif / else:\nif score >= 125:\n    print("TOP GRANT")\n',
      solutionCode:
        'score = int(input())\n\nif score >= 125:\n    print("TOP GRANT")\nelif score >= 100:\n    print("GRANT")\nelse:\n    print("TRAINING")\n',
      hints: [
        {
          kk: 'elif score >= 100: және else: тармақтарын 4 бос орындық шегініспен қос.',
          ru: 'Добавь ветку elif score >= 100: с print("GRANT") и ветку else: с print("TRAINING").',
        },
      ],
      tests: [
        { id: 't2-top', title: { kk: 'score = 132 -> TOP GRANT', ru: 'score = 132 -> TOP GRANT' }, inputs: ['132'], expectedStdout: ['TOP GRANT'] },
        { id: 't2-grant', title: { kk: 'score = 100 -> GRANT', ru: 'score = 100 -> GRANT' }, inputs: ['100'], expectedStdout: ['GRANT'] },
        { id: 't2-train', title: { kk: 'score = 84 -> TRAINING', ru: 'score = 84 -> TRAINING' }, inputs: ['84'], expectedStdout: ['TRAINING'] },
      ],
    },
  },

  /* ──────────────────────────── WORLD 2: PRO LOOPS ──────────────────────────── */
  {
    id: 'py-03-for',
    number: 3,
    worldId: 'w2-loops',
    free: false,
    xp: 80,
    durationMin: 8,
    sphere: 'core',
    title: {
      kk: '3-сабақ · Цикл for және range() генераторы',
      ru: 'Урок 3 · Цикл for и магия range()',
    },
    subtitle: {
      kk: 'Бір кодты жүздеген рет қайталау, қосынды мен көбейтінді есептеу',
      ru: 'Повторяем действия без копипаста, суммируем ряды и считаем шаги',
    },
    theory: [
      {
        heading: { kk: 'range(start, stop, step) қалай жұмыс істейді?', ru: 'Как устроен range(start, stop, step)?' },
        body: {
          kk: 'range(1, 6) функциясы 1-ден 5-ке дейінгі сандарды береді (6 кірмейді!). Ал range(2, 11, 2) тек жұп сандарды береді: 2, 4, 6, 8, 10.',
          ru: 'range(1, 6) генерирует 1, 2, 3, 4, 5 (верхняя граница НЕ включается!). Третий аргумент — шаг: range(2, 11, 2) даст чётные числа.',
        },
        codeExample: 'total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)  # 10',
      },
    ],
    quickQuiz: {
      question: { kk: 'list(range(3, 10, 3)) нәтижесі қандай?', ru: 'Что даст list(range(3, 10, 3))?' },
      options: [
        { kk: '[3, 6, 9, 10]', ru: '[3, 6, 9, 10]' },
        { kk: '[3, 6, 9]', ru: '[3, 6, 9]' },
        { kk: '[0, 3, 6, 9]', ru: '[0, 3, 6, 9]' },
      ],
      answerIndex: 1,
      explanation: {
        kk: '3-тен бастап 3 қадаммен өседі: 3, 6, 9 (келесі 12 саны 10-нан үлкен).',
        ru: 'Старт с 3 с шагом 3: 3, 6, 9. Следующее число 12 уже больше границы 10.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Реактордың жұп энергиясы', ru: 'Миссия: Энергия чётных блоков' },
      prompt: {
        kk: 'Кірістен n = int(input()) санын оқы.\n1-ден n-ге дейінгі (n-ді қоса алғанда!) барлық ЖҰП сандардың қосындысын есептеп, экранға шығар.',
        ru: 'Считай целое число n = int(input()).\nПосчитай сумму всех ЧЁТНЫХ чисел от 1 до n включительно и выведи это одно число.',
      },
      defaultInputs: ['10'],
      starterCode: 'n = int(input())\ntotal = 0\n# Используй цикл for i in range(...):\n\nprint(total)\n',
      solutionCode:
        'n = int(input())\ntotal = 0\nfor i in range(2, n + 1, 2):\n    total += i\nprint(total)\n',
      hints: [
        {
          kk: 'range(2, n + 1, 2) қолдансаң, цикл тек жұп сандармен жүреді!',
          ru: 'Удобнее всего написать range(2, n + 1, 2) и прибавлять i к total.',
        },
      ],
      tests: [
        { id: 't3-10', title: { kk: 'n = 10 -> 30', ru: 'n = 10 -> 30' }, inputs: ['10'], expectedStdout: ['30'] },
        { id: 't3-7', title: { kk: 'n = 7 -> 12', ru: 'n = 7 -> 12' }, inputs: ['7'], expectedStdout: ['12'] },
        { id: 't3-1', title: { kk: 'n = 1 -> 0', ru: 'n = 1 -> 0' }, inputs: ['1'], expectedStdout: ['0'] },
      ],
    },
  },
  {
    id: 'py-04-while',
    number: 4,
    worldId: 'w2-loops',
    free: false,
    xp: 85,
    durationMin: 9,
    sphere: 'core',
    title: {
      kk: '4-сабақ · Цикл while, break және сан цифрлары',
      ru: 'Урок 4 · Цикл while, break и разбор цифр числа',
    },
    subtitle: {
      kk: 'Шарт ақиқат болғанша жұмыс істейтін цикл және санды цифрларға бөлу',
      ru: 'Цикл с неизвестным числом шагов, оператор break и взлом числового шифра',
    },
    theory: [
      {
        heading: { kk: 'Санның цифрларын while арқылы алу', ru: 'Классика олимпиад: цифры числа через while' },
        body: {
          kk: 'n > 0 болғанша n % 10 соңғы цифрды береді, ал n //= 10 соңғы цифрды өшіреді. Бұл ҰБТ Информатикадағы ең көп кездесетін тәсіл!',
          ru: 'Пока n > 0: остаток n % 10 достаёт последнюю цифру, а n //= 10 отрезает её. Это главный паттерн задач ЕНТ и собеседований.',
        },
        codeExample: 'n = 472\ncount = 0\nwhile n > 0:\n    count += 1\n    n //= 10\nprint(count)  # 3',
      },
    ],
    quickQuiz: {
      question: { kk: 'Егер while циклінде n //= 10 жазуды ұмытып кетсек не болады?', ru: 'Что случится, если внутри while n > 0 забыть уменьшать n?' },
      options: [
        { kk: 'Python өзі 1-ге азайтады', ru: 'Python сам вычтет 1' },
        { kk: 'Шексіз цикл (Infinite Loop)', ru: 'Бесконечный цикл (наша IDE защитит лимитом шагов!)' },
        { kk: 'Цикл 0 рет орындалады', ru: 'Цикл не выполнится ни разу' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Шарт ешқашан жалған болмайды. Біздің платформа 25 000 қадамнан кейін сені қорғап тоқтатады.',
        ru: 'Условие останется True навсегда. Встроенный предохранитель нашей IDE поймает это на 25 000 шаге.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Сейф шифры (цифрлар қосындысы)', ru: 'Миссия: Взлом шифра (сумма цифр)' },
      prompt: {
        kk: 'Оң бүтін сан n = int(input()) берілген.\nwhile циклін пайдаланып осы санның барлық цифрларының қосындысын тап және экранға шығар. (Мысалы: 2048 -> 14).',
        ru: 'Дано положительное целое число n = int(input()).\nС помощью цикла while найди и выведи сумму всех его цифр (например, для 2048 -> 14).',
      },
      defaultInputs: ['2048'],
      starterCode: 'n = int(input())\ns = 0\nwhile n > 0:\n    # Добавь последнюю цифру n % 10 и обрежь n\n    pass\nprint(s)\n',
      solutionCode:
        'n = int(input())\ns = 0\nwhile n > 0:\n    s += n % 10\n    n //= 10\nprint(s)\n',
      hints: [
        {
          kk: 'Цикл ішінде s += n % 10 және n //= 10 жаз.',
          ru: 'Внутри цикла замени pass на две строки: s += n % 10 и n //= 10.',
        },
      ],
      tests: [
        { id: 't4-2048', title: { kk: '2048 -> 14', ru: '2048 -> 14' }, inputs: ['2048'], expectedStdout: ['14'] },
        { id: 't4-999', title: { kk: '999 -> 27', ru: '999 -> 27' }, inputs: ['999'], expectedStdout: ['27'] },
        { id: 't4-5', title: { kk: '5 -> 5', ru: '5 -> 5' }, inputs: ['5'], expectedStdout: ['5'] },
      ],
    },
  },

  /* ──────────────────────────── WORLD 3: DATA STRUCTURES ──────────────────────────── */
  {
    id: 'py-05-lists',
    number: 5,
    worldId: 'w3-data',
    free: false,
    xp: 90,
    durationMin: 9,
    sphere: 'core',
    title: {
      kk: '5-сабақ · Тізімдер (list), кесінділер және List Comprehension',
      ru: 'Урок 5 · Списки list, срезы и List Comprehension',
    },
    subtitle: {
      kk: 'Массивтерді сұрыптау, сүзу және бір жолмен жаңа тізім құру',
      ru: 'Срезы [:], сортировка и генераторы списков в одну строку как у сеньоров',
    },
    theory: [
      {
        heading: { kk: 'List Comprehension — Python-ның суперкүші', ru: 'Генераторы списков — суперсила Python' },
        body: {
          kk: '[x * 2 for x in nums if x > 0] өрнегі бір жолда сүзіп әрі түрлендіреді. Ал sorted(nums, reverse=True)[:3] ең үлкен 3 элементті береді.',
          ru: '[x * 2 for x in nums if x > 0] в одну строку фильтрует и преобразует список. А срез sorted(nums, reverse=True)[:3] мгновенно берёт топ-3 значений.',
        },
        codeExample: 'scores = [78, 134, 95, 140, 112]\ntop = [s for s in scores if s >= 100]\nprint(sorted(top, reverse=True))',
      },
    ],
    quickQuiz: {
      question: { kk: 'arr = [10, 20, 30, 40]\narr[-2:] не қайтарады?', ru: 'Что вернёт срез arr[-2:] для arr = [10, 20, 30, 40]?' },
      options: [
        { kk: '[10, 20]', ru: '[10, 20]' },
        { kk: '[30, 40]', ru: '[30, 40]' },
        { kk: '[40, 30]', ru: '[40, 30]' },
      ],
      answerIndex: 1,
      explanation: {
        kk: '-2 соңынан екінші элементтен бастап соңына дейін алады: [30, 40].',
        ru: 'Отрицательный индекс -2 отсчитывает 2 элемента с конца и берёт хвост до конца: [30, 40].',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Кланның Топ-снайперлері', ru: 'Миссия: Топ-снайперы клана' },
      prompt: {
        kk: 'filter_top(scores) функциясын жаз:\nОл scores тізімінен 100-ден кіші емес (>= 100) барлық балдарды алып, кему ретімен (үлкенінен кішісіне) сұрыпталған жаңа тізім қайтаруы тиіс.',
        ru: 'Напиши функцию filter_top(scores), которая возвращает новый список только с баллами >= 100, отсортированный по убыванию (от большего к меньшему).',
      },
      starterCode:
        'def filter_top(scores):\n    # Верни отфильтрованный (>= 100) и отсортированный по убыванию список\n    pass\n\nprint(filter_top([88, 135, 99, 140, 110]))\n',
      solutionCode:
        'def filter_top(scores):\n    return sorted([x for x in scores if x >= 100], reverse=True)\n\nprint(filter_top([88, 135, 99, 140, 110]))\n',
      hints: [
        {
          kk: 'sorted([x for x in scores if x >= 100], reverse=True) құрылымын қолдан.',
          ru: 'Совмести list comprehension [x for x in scores if x >= 100] и sorted(..., reverse=True).',
        },
      ],
      tests: [
        {
          id: 't5-a',
          title: { kk: '[88, 135, 99, 140, 110] -> [140, 135, 110]', ru: 'Базовый тест [88, 135, 99, 140, 110]' },
          appendCode: 'assert filter_top([88, 135, 99, 140, 110]) == [140, 135, 110]',
        },
        {
          id: 't5-b',
          title: { kk: '[50, 99] -> []', ru: 'Если никого нет >= 100 -> []' },
          appendCode: 'assert filter_top([50, 99]) == []',
        },
      ],
    },
  },
  {
    id: 'py-06-dicts',
    number: 6,
    worldId: 'w3-data',
    free: false,
    xp: 95,
    durationMin: 9,
    sphere: 'core',
    title: {
      kk: '6-сабақ · Сөздіктер (dict) және жиындар (set)',
      ru: 'Урок 6 · Словари dict и множества set',
    },
    subtitle: {
      kk: 'Кілт-мән жұптары, жиілік есептегіші және дубликаттарды лезде жою',
      ru: 'Храним профили в dict, считаем частоту слов и убираем дубликаты через set',
    },
    theory: [
      {
        heading: { kk: 'Сөздікпен қауіпсіз жұмыс: .get()', ru: 'Счётчик на словаре через .get()' },
        body: {
          kk: 'counts[word] = counts.get(word, 0) + 1 өрнегі кез келген заттың санын жылдам есептейді — кілт жоқ болса қате шығармайды!',
          ru: 'Приём counts[k] = counts.get(k, 0) + 1 безопасно считает сколько раз встретился каждый ключ без KeyError.',
        },
        codeExample: 'bag = ["potion", "sword", "potion"]\ncounts = {}\nfor item in bag:\n    counts[item] = counts.get(item, 0) + 1\nprint(counts)',
      },
    ],
    quickQuiz: {
      question: { kk: 'len({1, 2, 2, 3, 3, 3}) мәні неге тең?', ru: 'Чему равно len({1, 2, 2, 3, 3, 3})?' },
      options: [
        { kk: '6', ru: '6' },
        { kk: '3', ru: '3' },
        { kk: '1', ru: '1' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Жиын (set) тек бірегей элементтерді сақтайды: {1, 2, 3}.',
        ru: 'Множество set автоматически отбрасывает все повторы, оставляя только 3 элемента.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Инвентарь санауышы', ru: 'Миссия: Подсчёт артефактов инвентаря' },
      prompt: {
        kk: 'count_items(items) функциясын жаз:\nОл items тізіміндегі әр элементтің қанша рет кездескенін санайтын сөздік (dict) қайтарсын.',
        ru: 'Напиши функцию count_items(items), которая принимает список строк и возвращает словарь dict с количеством каждого элемента.',
      },
      starterCode:
        'def count_items(items):\n    stats = {}\n    # Посчитай каждый предмет через .get()\n    return stats\n\nprint(count_items(["gem", "coin", "gem", "shield"]))\n',
      solutionCode:
        'def count_items(items):\n    stats = {}\n    for x in items:\n        stats[x] = stats.get(x, 0) + 1\n    return stats\n\nprint(count_items(["gem", "coin", "gem", "shield"]))\n',
      hints: [
        {
          kk: 'for x in items: stats[x] = stats.get(x, 0) + 1',
          ru: 'Используй цикл for x in items: и строчку stats[x] = stats.get(x, 0) + 1.',
        },
      ],
      tests: [
        {
          id: 't6-1',
          title: { kk: 'Негізгі санау дұрыс', ru: 'Подсчёт списка артефактов' },
          appendCode: 'assert count_items(["gem", "coin", "gem"]) == {"gem": 2, "coin": 1}',
        },
        {
          id: 't6-2',
          title: { kk: 'Бос тізім -> бос сөздік {}', ru: 'Пустой список -> {}' },
          appendCode: 'assert count_items([]) == {}',
        },
      ],
    },
  },

  /* ──────────────────────────── WORLD 4: FUNCTIONS & OOP ──────────────────────────── */
  {
    id: 'py-07-functions',
    number: 7,
    worldId: 'w4-oop',
    free: false,
    xp: 100,
    durationMin: 10,
    sphere: 'core',
    title: {
      kk: '7-сабақ · Функциялар (def), әдепкі параметрлер және рекурсия',
      ru: 'Урок 7 · Функции def, аргументы по умолчанию и рекурсия',
    },
    subtitle: {
      kk: 'Өз функцияңды өзі шақыратын рекурсия және кәсіби модульдік код',
      ru: 'Переиспользуемый код, параметры по умолчанию и классическая рекурсия',
    },
    theory: [
      {
        heading: { kk: 'Рекурсия — функция өзін шақырғанда', ru: 'Рекурсия: база и рекурсивный шаг' },
        body: {
          kk: 'Әр рекурсивті функцияда 2 нәрсе болуы тиіс: 1) Тоқтайтын базалық шарт (n <= 1), 2) Өлшемді кішірейтетін өзіне шақыру (fact(n - 1)).',
          ru: 'У рекурсии всегда две части: базовый случай (чтобы не зациклиться навсегда) и шаг к нему. Пример: факториал n! = n * factorial(n - 1).',
        },
        codeExample: 'def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\nprint(fact(5))  # 120',
      },
    ],
    quickQuiz: {
      question: { kk: 'def boost(x, mul=2): return x * mul\nboost(10) шақыруы не қайтарады?', ru: 'Что вернёт вызов boost(10) для def boost(x, mul=2): return x * mul?' },
      options: [
        { kk: '10', ru: '10' },
        { kk: '20', ru: '20' },
        { kk: 'Қате TypeError', ru: 'Ошибка TypeError' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'mul аргументі берілмегендіктен, әдепкі мән mul=2 қолданылады: 10 * 2 = 20.',
        ru: 'Раз второй аргумент не передан, берётся значение по умолчанию mul=2 -> 20.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Фибоначчи энергия толқыны', ru: 'Миссия: Импульс Фибоначчи' },
      prompt: {
        kk: 'fib(n) функциясын жаз (n >= 0):\nfib(0) = 0, fib(1) = 1, fib(n) = fib(n-1) + fib(n-2).\nМысалы: fib(6) -> 8, fib(7) -> 13.',
        ru: 'Напиши функцию fib(n) для n >= 0:\nfib(0) = 0, fib(1) = 1, fib(n) = fib(n - 1) + fib(n - 2).\nПроверь на fib(6) == 8 и fib(7) == 13.',
      },
      starterCode:
        'def fib(n):\n    if n <= 1:\n        return n\n    # Верни сумму двух предыдущих значений\n\nprint(fib(6))\n',
      solutionCode:
        'def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(6))\n',
      hints: [
        {
          kk: 'return fib(n - 1) + fib(n - 2)',
          ru: 'Просто верни return fib(n - 1) + fib(n - 2).',
        },
      ],
      tests: [
        { id: 't7-0', title: { kk: 'fib(0) == 0 и fib(1) == 1', ru: 'База fib(0) == 0 и fib(1) == 1' }, appendCode: 'assert fib(0) == 0 and fib(1) == 1' },
        { id: 't7-6', title: { kk: 'fib(6) == 8', ru: 'fib(6) == 8' }, appendCode: 'assert fib(6) == 8' },
        { id: 't7-8', title: { kk: 'fib(8) == 21', ru: 'fib(8) == 21' }, appendCode: 'assert fib(8) == 21' },
      ],
    },
  },
  {
    id: 'py-08-oop',
    number: 8,
    worldId: 'w4-oop',
    free: false,
    xp: 110,
    durationMin: 11,
    sphere: 'core',
    title: {
      kk: '8-сабақ · ООП негіздері: class, __init__ және нысан әдістері',
      ru: 'Урок 8 · ООП: классы class, __init__ и методы объектов',
    },
    subtitle: {
      kk: 'Ойын кейіпкерлерін, дрондарды және ИИ-агенттерді жобалау',
      ru: 'Проектируем собственные сущности — как в реальных играх и backend-проектах',
    },
    theory: [
      {
        heading: { kk: 'class — нысанның сызбасы', ru: 'class — чертёж для создания объектов' },
        body: {
          kk: 'class Hero: ішінде __init__(self, ...) конструкторы нысанды бастапқы күйге келтіреді, ал self.hp нысанның жеке айнымалысын сақтайды.',
          ru: 'Метод __init__(self, ...) вызывается при создании объекта и записывает его поля (self.name, self.battery). Остальные методы получают self первым параметром.',
        },
        codeExample: 'class Bot:\n    def __init__(self, name):\n        self.name = name\n        self.xp = 0\n    def train(self, pts):\n        self.xp += pts',
      },
    ],
    quickQuiz: {
      question: { kk: 'Класстың әдістеріндегі бірінші параметр self нені білдіреді?', ru: 'Что такое параметр self в методах класса?' },
      options: [
        { kk: 'Глобалды айнымалы', ru: 'Глобальная переменная файла' },
        { kk: 'Дәл сол нақты нысанның өзіне сілтеме', ru: 'Ссылка на конкретный экземпляр объекта, у которого вызвали метод' },
        { kk: 'Қосымша сандық аргумент', ru: 'Обязательное число' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'self дәл қай нысанның өрісін (self.battery) өзгертіп жатқанымызды көрсетеді.',
        ru: 'Через self метод обращается к атрибутам конкретного созданного объекта.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Жауынгер Дрон конструкторы', ru: 'Миссия: Конструктор класса Drone' },
      prompt: {
        kk: 'Drone класын жаз:\n1) __init__(self, name, battery=100) — self.name және self.battery өрістерін орнатады.\n2) fly(self, cost) әдісі — self.battery мәнін cost-қа азайтады, бірақ 0-ден төмен түсірмейді (0-ге теңестіреді), және жаңа battery мәнін қайтарады.',
        ru: 'Создай класс Drone:\n1) __init__(self, name, battery=100) сохраняет self.name и self.battery.\n2) Метод fly(self, cost) уменьшает self.battery на cost (но не ниже 0!) и возвращает оставшийся заряд.',
      },
      starterCode:
        'class Drone:\n    def __init__(self, name, battery=100):\n        self.name = name\n        self.battery = battery\n\n    def fly(self, cost):\n        # Уменьши self.battery, не опускайся ниже 0, верни self.battery\n        pass\n\nd = Drone("Falcon", 50)\nprint(d.fly(20))\n',
      solutionCode:
        'class Drone:\n    def __init__(self, name, battery=100):\n        self.name = name\n        self.battery = battery\n\n    def fly(self, cost):\n        self.battery = max(0, self.battery - cost)\n        return self.battery\n\nd = Drone("Falcon", 50)\nprint(d.fly(20))\n',
      hints: [
        {
          kk: 'max(0, self.battery - cost) қолдану өте ыңғайлы!',
          ru: 'Удобная строчка: self.battery = max(0, self.battery - cost)',
        },
      ],
      tests: [
        {
          id: 't8-fly',
          title: { kk: 'Заряд дұрыс азаяды', ru: 'Заряд уменьшается и не уходит в минус' },
          appendCode: 'x = Drone("X", 40)\nassert x.fly(15) == 25\nassert x.fly(100) == 0\nassert x.battery == 0',
        },
        {
          id: 't8-def',
          title: { kk: 'Әдепкі battery=100 жұмыс істейді', ru: 'Заряд по умолчанию равен 100' },
          appendCode: 'y = Drone("Scout")\nassert y.name == "Scout" and y.battery == 100',
        },
      ],
    },
  },

  /* ──────────────────────────── WORLD 5: ALGOS & UNT INFORMATICS ──────────────────────────── */
  {
    id: 'py-09-unt-algos',
    number: 9,
    worldId: 'w5-unt',
    free: false,
    xp: 120,
    durationMin: 12,
    sphere: 'algos',
    title: {
      kk: '9-сабақ · Алгоритмдер: Евклид (ЕҮОБ) және Бинарлық іздеу',
      ru: 'Урок 9 · Алгоритмы ЕНТ и олимпиад: НОД и Бинарный поиск',
    },
    subtitle: {
      kk: 'O(log N) жылдамдығы және ҰБТ Информатиканың 2 балдық есептері',
      ru: 'Скорость O(log N) и классические алгоритмические задачи, дающие +2 балла на ЕНТ',
    },
    theory: [
      {
        heading: { kk: 'Бинарлық іздеу (Binary Search) — O(log N)', ru: 'Бинарный поиск — находим элемент за пару шагов' },
        body: {
          kk: 'Сұрыпталған 1 миллион элементтің ішінен санды бинарлық іздеу небәрі 20 қадамда табады! Әр қадамда ортасын (mid = (left + right) // 2) тексеріп, ауқымды екі есе қысқартамыз.',
          ru: 'В отсортированном массиве на каждом шаге берём середину mid = (left + right) // 2 и отбрасываем половину массива. Среди миллиона чисел нужно всего ~20 сравнений!',
        },
        codeExample: 'def binary_search(arr, target):\n    l, r = 0, len(arr) - 1\n    while l <= r:\n        m = (l + r) // 2\n        if arr[m] == target: return m\n        elif arr[m] < target: l = m + 1\n        else: r = m - 1\n    return -1',
      },
    ],
    quickQuiz: {
      question: { kk: 'Бинарлық іздеу дұрыс жұмыс істеуі үшін тізімге қандай шарт қойылады?', ru: 'Главное требование к массиву для бинарного поиска?' },
      options: [
        { kk: 'Тек жұп сандар болуы', ru: 'Только чётные числа' },
        { kk: 'Массив сұрыпталған (sorted) болуы керек', ru: 'Массив должен быть отсортирован' },
        { kk: 'Ұзындығы 10-нан аз болуы', ru: 'Длина не больше 100 элементов' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Сұрыпталмаған массивте қай жартысын тастау керегін анықтау мүмкін емес.',
        ru: 'Только в отсортированном списке сравнение с серединой гарантированно отсекает половину вариантов.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Алгоритм Евклида + Binary Search', ru: 'Миссия: Бинарный поиск цели' },
      prompt: {
        kk: 'binary_search(arr, target) функциясын жаз:\nСұрыпталған arr тізімінен target санының индексін тап. Егер сан табылмаса, -1 қайтар.',
        ru: 'Реализуй функцию binary_search(arr, target):\nВ отсортированном списке arr найди и верни индекс элемента target. Если такого элемента нет — верни -1.',
      },
      starterCode:
        'def binary_search(arr, target):\n    left = 0\n    right = len(arr) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        # Сравни arr[mid] с target и сдвинь left или right\n        pass\n    return -1\n\nprint(binary_search([2, 5, 9, 14, 21, 35], 14))\n',
      solutionCode:
        'def binary_search(arr, target):\n    left = 0\n    right = len(arr) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1\n\nprint(binary_search([2, 5, 9, 14, 21, 35], 14))\n',
      hints: [
        {
          kk: 'Егер arr[mid] < target болса -> left = mid + 1, әйтпесе -> right = mid - 1.',
          ru: 'Если arr[mid] == target: return mid. Если arr[mid] < target: left = mid + 1, иначе right = mid - 1.',
        },
      ],
      tests: [
        { id: 't9-hit', title: { kk: 'Элемент табылды -> индекс 3', ru: 'Элемент найден -> индекс 3' }, appendCode: 'assert binary_search([2, 5, 9, 14, 21, 35], 14) == 3' },
        { id: 't9-edge', title: { kk: 'Шеткі элемент -> 0 және 5', ru: 'Крайние границы списка' }, appendCode: 'assert binary_search([2, 5, 9, 14, 21, 35], 2) == 0 and binary_search([2, 5, 9, 14, 21, 35], 35) == 5' },
        { id: 't9-miss', title: { kk: 'Табылмаса -> -1', ru: 'Отсутствующий элемент -> -1' }, appendCode: 'assert binary_search([2, 5, 9], 7) == -1' },
      ],
    },
  },
  {
    id: 'py-10-cipher',
    number: 10,
    worldId: 'w5-unt',
    free: false,
    xp: 120,
    durationMin: 11,
    sphere: 'algos',
    title: {
      kk: '10-сабақ · Жолдар алгоритмі: ASCII кодтары және Цезарь шифры',
      ru: 'Урок 10 · Строки, коды ASCII (ord/chr) и шифр Цезаря',
    },
    subtitle: {
      kk: 'Криптография негіздері: әріптерді шифрлау және ҰБТ жолдық есептері',
      ru: 'Основы кибербезопасности: сдвиг символов с сохранением регистра и пробелов',
    },
    theory: [
      {
        heading: { kk: 'ord() және chr() функциялары', ru: 'Функции ord() и chr()' },
        body: {
          kk: 'Компьютер әр әріпті сан ретінде сақтайды: ord("A") == 65, ord("a") == 97. Керісінше chr(65) == "A". Айналу үшін % 26 қолданамыз.',
          ru: 'Каждая буква имеет числовой код ASCII: ord("A") == 65, ord("a") == 97. А сдвиг по кругу в латинице из 26 букв делается через (ord(ch) - base + shift) % 26 + base.',
        },
        codeExample: 'print(ord("A"), chr(65 + 3))  # 65 D',
      },
    ],
    quickQuiz: {
      question: { kk: 'ord("C") - ord("A") мәні неге тең?', ru: 'Чему равно ord("C") - ord("A")?' },
      options: [
        { kk: '3', ru: '3' },
        { kk: '2', ru: '2' },
        { kk: '67', ru: '67' },
      ],
      answerIndex: 1,
      explanation: {
        kk: '"A"=65, "B"=66, "C"=67 -> 67 - 65 = 2.',
        ru: '"A" имеет код 65, "C" — 67. Разница равна 2.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Кибер-шифратор Цезаря', ru: 'Миссия: Шифратор Цезаря для заглавных A-Z' },
      prompt: {
        kk: 'caesar_upper(text, shift) функциясын жаз:\nОл тек бас латын әріптерін ("A".."Z") shift қадамға оңға жылжытсын (мысалы, "XYZ", shift=2 -> "ZAB"), ал бос орындар мен басқа символдарды өзгеріссіз қалдырсын.',
        ru: 'Напиши функцию caesar_upper(text, shift):\nОна сдвигает каждую заглавную латинскую букву от "A" до "Z" по кругу на shift вперёд, а пробелы и знаки препинания оставляет без изменений.',
      },
      starterCode:
        'def caesar_upper(text, shift):\n    out = ""\n    for ch in text:\n        if "A" <= ch <= "Z":\n            # Сдвинь символ с помощью ord/chr и % 26\n            pass\n        else:\n            out += ch\n    return out\n\nprint(caesar_upper("UBT XYZ", 3))\n',
      solutionCode:
        'def caesar_upper(text, shift):\n    out = ""\n    for ch in text:\n        if "A" <= ch <= "Z":\n            code = (ord(ch) - ord("A") + shift) % 26 + ord("A")\n            out += chr(code)\n        else:\n            out += ch\n    return out\n\nprint(caesar_upper("UBT XYZ", 3))\n',
      hints: [
        {
          kk: 'code = (ord(ch) - ord("A") + shift) % 26 + ord("A"), сосын out += chr(code).',
          ru: 'Используй формулу: code = (ord(ch) - ord("A") + shift) % 26 + ord("A"), и добавь chr(code) к out.',
        },
      ],
      tests: [
        { id: 't10-1', title: { kk: 'UBT XYZ + 3 -> XEW ABC', ru: 'Перенос через Z -> ABC' }, appendCode: 'assert caesar_upper("UBT XYZ", 3) == "XEW ABC"' },
        { id: 't10-2', title: { kk: 'Бос орын мен сандар сақталады', ru: 'Пробелы и цифры не меняются' }, appendCode: 'assert caesar_upper("PRO 2026!", 1) == "QSP 2026!"' },
      ],
    },
  },

  /* ──────────────────────────── WORLD 6: GAMEDEV ON PYTHON ──────────────────────────── */
  {
    id: 'py-11-canvas',
    number: 11,
    worldId: 'w6-gamedev',
    free: false,
    xp: 130,
    durationMin: 10,
    sphere: 'gamedev',
    title: {
      kk: '11-сабақ · Графика қозғалтқышы canvas: кодпен өнер жасау',
      ru: 'Урок 11 · Графика Canvas на Python: рисуем кибер-город кодом',
    },
    subtitle: {
      kk: 'Оң жақтағы Визуализация экранында координаттар мен геометрияны жандандыру',
      ru: 'Выводим графику, неон-фигуры и цикличные узоры прямо на холст 400×300',
    },
    theory: [
      {
        heading: { kk: 'canvas модулімен сурет салу', ru: 'Команды модуля canvas' },
        body: {
          kk: 'Біздің IDE-де canvas дайын модуль ретінде қосылған: canvas.clear("#070b14"), canvas.grid(40), canvas.rect(x, y, w, h, color), canvas.circle(x, y, r, color), canvas.star(x, y, r, color), canvas.text(x, y, txt, color).',
          ru: 'Встроенный модуль canvas позволяет рисовать кодом: canvas.clear("#070b14"), canvas.rect(x, y, w, h, color), canvas.circle(x, y, r, color), canvas.star(x, y, r, color), canvas.text(x, y, text, color).',
        },
        codeExample: 'canvas.clear("#070b14")\nfor i in range(5):\n    canvas.circle(60 + i * 70, 150, 22, "#22d3ee")\ncanvas.star(200, 70, 24, "#fbbf24")',
      },
    ],
    quickQuiz: {
      question: { kk: 'Холсттың ені 400px, биіктігі 300px болса, дәл ортасының координатасы қайсы?', ru: 'Какие координаты у центра холста 400×300?' },
      options: [
        { kk: '(0, 0)', ru: '(0, 0)' },
        { kk: '(200, 150)', ru: '(200, 150)' },
        { kk: '(400, 300)', ru: '(400, 300)' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'x = 400 / 2 = 200, y = 300 / 2 = 150.',
        ru: 'Половина ширины — 200, половина высоты — 150.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Түнгі неон аспан сызу', ru: 'Миссия: Неоновый рассвет над городом' },
      prompt: {
        kk: '1) Фонды тазала: canvas.clear("#070b14")\n2) Цикл for арқылы кемінде 4 ғимарат (canvas.rect) немесе шеңбер сал\n3) Ортасына жұлдыз (canvas.star) немесе жазу (canvas.text) қос!',
        ru: '1) Задай ночной фон: canvas.clear("#070b14")\n2) В цикле for нарисуй минимум 4 неоновых здания (canvas.rect)\n3) Добавь звезду canvas.star(...) и подпись canvas.text(...), чтобы увидеть результат на вкладке Визуализация!',
      },
      starterCode:
        'canvas.clear("#070b14")\ncanvas.grid(40)\n\n# Нарисуй в цикле 5 небоскрёбов canvas.rect(x, y, w, h, color):\nfor i in range(5):\n    pass\n\ncanvas.star(200, 55, 22, "#fbbf24")\ncanvas.text(120, 285, "UBT CYBER CITY", "#38bdf8", 16)\n',
      solutionCode:
        'canvas.clear("#070b14")\ncanvas.grid(40)\n\ncolors = ["#22d3ee", "#a855f7", "#34d399", "#38bdf8", "#f472b6"]\nfor i in range(5):\n    h = 90 + (i % 3) * 35\n    canvas.rect(45 + i * 68, 250 - h, 46, h, colors[i])\n\ncanvas.star(200, 55, 22, "#fbbf24")\ncanvas.text(120, 285, "UBT CYBER CITY", "#38bdf8", 16)\n',
      hints: [
        {
          kk: 'Цикл ішінде pass орнына canvas.rect(45 + i * 68, 120, 46, 130, "#22d3ee") жаз.',
          ru: 'Замени pass на canvas.rect(45 + i * 68, 120, 46, 130, "#22d3ee").',
        },
      ],
      tests: [
        {
          id: 't11-bg',
          title: { kk: 'Фон тазаланды (canvas.clear)', ru: 'Холст очищен (canvas.clear)' },
          check: (res) => ({
            pass: res.canvasOps.some((op) => op.type === 'clear'),
            expected: 'canvas.clear(...)',
            actual: `${res.canvasOps.filter((o) => o.type === 'clear').length} clear calls`,
          }),
        },
        {
          id: 't11-shapes',
          title: { kk: 'Кемінде 4 фигура салынды', ru: 'Нарисовано >= 4 фигур/элементов' },
          check: (res) => {
            const count = res.canvasOps.filter((o) => o.type === 'rect' || o.type === 'circle' || o.type === 'star').length;
            return { pass: count >= 4, expected: '>= 4 shapes', actual: `${count} shapes` };
          },
        },
      ],
    },
  },
  {
    id: 'py-12-arcade',
    number: 12,
    worldId: 'w6-gamedev',
    free: false,
    xp: 150,
    durationMin: 12,
    sphere: 'gamedev',
    title: {
      kk: '12-сабақ · Өз ойыныңды құрастыр: game.setup() аркадасы 🎮',
      ru: 'Урок 12 · Создаём настоящую мини-игру на Python 🎮',
    },
    subtitle: {
      kk: 'Python коды арқылы Neon Snake / Cyber Catcher ойынын баптап, бірден ойна!',
      ru: 'Задаём физику, скорость, цвета и правила — и сразу играем прямо внутри платформы!',
    },
    theory: [
      {
        heading: { kk: 'Код арқылы ойын қозғалтқышын басқару', ru: 'Как работает наш Python Game Engine' },
        body: {
          kk: 'game.setup(mode=..., title=..., speed=..., win_score=...) функциясы 3 ойын режимін қосады: "snake" (Неон Жылан), "catcher" (Алтын жинаушы) және "pong" (Неон Пинг-Понг). Кодты іске қосқан бойда экранда ОЙНАУ мүмкіндігі ашылады!',
          ru: 'Функция game.setup(...) настраивает встроенный 60fps игровой движок прямо из Python! Доступны 3 режима: "snake", "catcher" (ловец бонусов) и "pong". Настрой скорость, цвета и сразу играй стрелками или кнопками!',
        },
        codeExample: 'game.setup(\n    mode="snake",\n    title="Cyber Snake",\n    speed=6,\n    player_color="#22d3ee",\n    target_color="#fbbf24",\n    win_score=8\n)',
      },
    ],
    quickQuiz: {
      question: { kk: 'Қай параметр ойын жылдамдығын анықтайды?', ru: 'Какой параметр game.setup управляет скоростью игры?' },
      options: [
        { kk: 'win_score', ru: 'win_score' },
        { kk: 'speed', ru: 'speed' },
        { kk: 'title', ru: 'title' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'speed (1-ден 10-ға дейін) ойынның жылдамдығын реттейді.',
        ru: 'Параметр speed от 1 до 10 задаёт скорость движения.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Аркада ойынын баптау және іске қосу', ru: 'Миссия: Собери и запусти свою игру!' },
      prompt: {
        kk: 'game.setup(...) шақырып, өз ойыныңды жаса:\n• mode: "snake", "catcher" немесе "pong"\n• speed: 4 пен 9 арасында болсын\n• win_score >= 5 және өз title атауын қой.\nІске қосқан соң оң жақтағы Визуализация / Игра қойындысында ойнап көр!',
        ru: 'Вызови game.setup(...) и настрой свою игру:\n• mode="snake", "catcher" или "pong"\n• speed от 4 до 9\n• win_score >= 5 и название title.\nПосле запуска переключись в «Игра» и протестируй управление стрелками!',
      },
      starterCode:
        '# Создай свою игру на Python!\n# Доступные режимы: "snake", "catcher", "pong"\ngame.setup(\n    mode="snake",\n    title="My Neon Arcade",\n    speed=6,\n    player_color="#22d3ee",\n    target_color="#fbbf24",\n    win_score=5\n)\n',
      solutionCode:
        'game.setup(\n    mode="snake",\n    title="SQUAD Cyber Snake",\n    speed=6,\n    player_color="#22d3ee",\n    target_color="#fbbf24",\n    win_score=8\n)\n',
      hints: [
        {
          kk: 'Тек game.setup(...) кодын іске қосып, параметрлердің шартын тексерсең жеткілікті!',
          ru: 'Убедись, что speed в диапазоне 4..9 и win_score >= 5, а затем нажми «Проверить решение»!',
        },
      ],
      tests: [
        {
          id: 't12-cfg',
          title: { kk: 'Ойын конфигурациясы іске қосылды', ru: 'Движок game.setup(...) активирован' },
          check: (res) => ({
            pass: !!res.gameConfig && res.gameConfig.speed >= 4 && res.gameConfig.speed <= 9 && res.gameConfig.winScore >= 5,
            expected: 'gameConfig with speed 4..9 and win_score >= 5',
            actual: res.gameConfig ? `${res.gameConfig.mode}, speed=${res.gameConfig.speed}, win=${res.gameConfig.winScore}` : 'None',
          }),
        },
      ],
    },
  },

  /* ──────────────────────────── WORLD 7: AI & MACHINE LEARNING + BOSS ──────────────────────────── */
  {
    id: 'py-13-ai-ml',
    number: 13,
    worldId: 'w7-ai',
    free: false,
    xp: 150,
    durationMin: 12,
    sphere: 'ai',
    title: {
      kk: '13-сабақ · Machine Learning: ҰБТ балын болжайтын ИИ оқыту 🤖',
      ru: 'Урок 13 · Machine Learning: обучаем ИИ предсказывать балл ЕНТ 🤖',
    },
    subtitle: {
      kk: 'Сызықтық регрессия: деректерден заңдылық үйрену және болжам жасау',
      ru: 'Тренируем настоящую ML-модель (Linear Regression) и строим живой график прогноза',
    },
    theory: [
      {
        heading: { kk: 'ИИ қалай үйренеді?', ru: 'Как работает линейная модель в Machine Learning?' },
        body: {
          kk: 'Біз ИИ-ге мысалдар береміз: аптасына дайындық сағаты (hours) және ҰБТ балы (scores). model = ai.train_linear(hours, scores) ең дәл y = weight * x + bias түзуін табады. Ал ai.predict(model, 10) жаңа санды болжайды!',
          ru: 'Мы передаём примеры: часы подготовки hours и реальные баллы scores. Функция model = ai.train_linear(hours, scores) вычисляет коэффициенты y = weight * x + bias и метрику точности R². Затем ai.predict(model, x) предсказывает будущее значение!',
        },
        codeExample: 'hours = [2, 4, 6, 8]\nscores = [65, 80, 95, 110]\nmodel = ai.train_linear(hours, scores)\nprint("R2 =", model["r2"])\nprint("10 ч ->", ai.predict(model, 10))',
      },
    ],
    quickQuiz: {
      question: { kk: 'Егер R² (r2) метрикасы 1.0-ге жақын болса, бұл нені білдіреді?', ru: 'Что означает значение точности r2 близкое к 1.0?' },
      options: [
        { kk: 'Модель өте дәл үйренді', ru: 'Модель нашла очень точную зависимость в данных' },
        { kk: 'Деректер қате', ru: 'Ошибка в данных' },
        { kk: 'Бағдарлама тоқтады', ru: 'Обучение остановлено' },
      ],
      answerIndex: 0,
      explanation: {
        kk: 'R² = 1.0 — модель барлық нүктелерді мінсіз сипаттайды.',
        ru: 'Коэффициент детерминации R² = 1.0 означает идеальное попадание модели в тренд данных.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: ЖИ-Прогнозшыны оқыту', ru: 'Миссия: Обучи модель предсказания ЕНТ' },
      prompt: {
        kk: 'hours = [2, 4, 6, 8, 10]\nscores = [60, 75, 90, 105, 120]\n1) model = ai.train_linear(hours, scores) арқылы модельді оқыт.\n2) pred = ai.predict(model, 12) арқылы 12 сағатқа болжам жаса.\n3) round(pred) мәнін print(round(pred)) деп шығар (135 шығуы тиіс!).',
        ru: 'Используй данные:\nhours = [2, 4, 6, 8, 10]\nscores = [60, 75, 90, 105, 120]\n1) Обучи модель: model = ai.train_linear(hours, scores)\n2) Предскажи балл для x = 12: pred = ai.predict(model, 12)\n3) Выведи print(round(pred)) (должно получиться 135) и посмотри график во вкладке ИИ!',
      },
      starterCode:
        'hours = [2, 4, 6, 8, 10]\nscores = [60, 75, 90, 105, 120]\n\n# 1. Обучи модель\n# 2. Сделай прогноз для 12 часов\n# 3. Выведи round(pred)\n',
      solutionCode:
        'hours = [2, 4, 6, 8, 10]\nscores = [60, 75, 90, 105, 120]\n\nmodel = ai.train_linear(hours, scores)\npred = ai.predict(model, 12)\nprint(round(pred))\n',
      hints: [
        {
          kk: 'model = ai.train_linear(hours, scores); pred = ai.predict(model, 12); print(round(pred))',
          ru: 'Три строчки: model = ai.train_linear(hours, scores), pred = ai.predict(model, 12), print(round(pred)).',
        },
      ],
      tests: [
        { id: 't13-out', title: { kk: 'Болжам 135 дұрыс есептелді', ru: 'Предсказание для 12 часов равно 135' }, expectedStdout: ['135'] },
        {
          id: 't13-vis',
          title: { kk: 'ML графигі салынды', ru: 'Модель обучена и график построен' },
          check: (res) => ({
            pass: res.aiVisuals.some((v) => v.kind === 'linear' && v.predictions.length > 0),
            expected: 'Trained linear model + prediction point',
            actual: `${res.aiVisuals.length} AI visuals`,
          }),
        },
      ],
    },
  },
  {
    id: 'py-14-ai-nlp',
    number: 14,
    worldId: 'w7-ai',
    free: false,
    xp: 150,
    durationMin: 11,
    sphere: 'ai',
    title: {
      kk: '14-сабақ · NLP және Чат-боттар: мәтін эмоциясын түсіну',
      ru: 'Урок 14 · NLP и умные боты: анализ тональности и намерений',
    },
    subtitle: {
      kk: 'Адамның жазған хабарламасын позитив/негативке бөлетін ИИ-модератор жазу',
      ru: 'Создаём интеллектуального бота на Python, понимающего настроение и команду',
    },
    theory: [
      {
        heading: { kk: 'NLP: ai.sentiment және ai.classify_intent', ru: 'Два инструмента NLP-инженера' },
        body: {
          kk: 'res = ai.sentiment(text) мәтіннің көңіл-күйін ("positive", "negative", "neutral") анықтайды. Ал ai.classify_intent(text, intents_dict) қолданушы не сұрап тұрғанын табады.',
          ru: 'ai.sentiment(text) возвращает словарь {"label": "positive" | "negative" | "neutral", "score": ..., "confidence": ...}. А ai.classify_intent(text, intents) определяет категорию запроса пользователя!',
        },
        codeExample: 'mood = ai.sentiment("Бұл курс керемет, өте крутой!")\nprint(mood["label"], mood["confidence"])',
      },
    ],
    quickQuiz: {
      question: { kk: 'ai.sentiment(text)["label"] қандай мәндерді қайтара алады?', ru: 'Какие значения может вернуть ai.sentiment(text)["label"]?' },
      options: [
        { kk: 'Сан 0..100', ru: 'Число от 0 до 100' },
        { kk: '"positive", "negative" немесе "neutral"', ru: '"positive", "negative" или "neutral"' },
        { kk: 'True немесе False', ru: 'True или False' },
      ],
      answerIndex: 1,
      explanation: {
        kk: '"label" кілті мәтіннің эмоционалды сипатын көрсетеді.',
        ru: 'Ключ label хранит текстовый класс тональности: positive, negative или neutral.',
      },
    },
    challenge: {
      title: { kk: 'Миссия: Ақылды SQUAD Модераторы', ru: 'Миссия: ИИ-Модератор комментариев' },
      prompt: {
        kk: 'reply_mood(text) функциясын жаз:\nІшінде ai.sentiment(text) қолданып:\n• Егер "positive" болса -> "Thanks! Keep going!"\n• Егер "negative" болса -> "Support activated!"\n• Әйтпесе -> "Got it!" сөзін қайтар.',
        ru: 'Напиши функцию reply_mood(text), которая анализирует текст через ai.sentiment(text):\n• если label == "positive" -> возвращает "Thanks! Keep going!"\n• если label == "negative" -> возвращает "Support activated!"\n• иначе -> возвращает "Got it!".',
      },
      starterCode:
        'def reply_mood(text):\n    res = ai.sentiment(text)\n    # Проверь res["label"] и верни ответ\n\nprint(reply_mood("Супер крутой урок!"))\n',
      solutionCode:
        'def reply_mood(text):\n    res = ai.sentiment(text)\n    if res["label"] == "positive":\n        return "Thanks! Keep going!"\n    elif res["label"] == "negative":\n        return "Support activated!"\n    return "Got it!"\n\nprint(reply_mood("Супер крутой урок!"))\n',
      hints: [
        {
          kk: 'label = res["label"] деп алып, if / elif арқылы тексер.',
          ru: 'Сохрани label = res["label"] и верни нужную строку через if / elif / return.',
        },
      ],
      tests: [
        { id: 't14-pos', title: { kk: 'Позитивті хабарлама', ru: 'Позитивный текст -> Thanks!' }, appendCode: 'assert reply_mood("Супер керемет курс!") == "Thanks! Keep going!"' },
        { id: 't14-neg', title: { kk: 'Негативті хабарлама', ru: 'Негативный текст -> Support!' }, appendCode: 'assert reply_mood("Ужас сложный баг") == "Support activated!"' },
        { id: 't14-neu', title: { kk: 'Бейтарап хабарлама', ru: 'Нейтральный текст -> Got it!' }, appendCode: 'assert reply_mood("Сегодня вторник") == "Got it!"' },
      ],
    },
  },
  {
    id: 'py-15-boss',
    number: 15,
    worldId: 'w7-ai',
    free: false,
    xp: 250,
    durationMin: 15,
    sphere: 'ai',
    isBoss: true,
    title: {
      kk: '15-сабақ · ФИНАЛДЫҚ БОСС: «SQUAD AI Arena» жобасы 👑',
      ru: 'Урок 15 · ФИНАЛЬНЫЙ БОСС: Кибер-Ядро «SQUAD AI Arena» 👑',
    },
    subtitle: {
      kk: 'ООП + Machine Learning + Графика Canvas — толыққанды жоба құру!',
      ru: 'Объединяем ООП, обучение ИИ и визуализацию на Canvas в единый выпускной проект',
    },
    theory: [
      {
        heading: { kk: 'Финалдық жоба: нағыз инженер сияқты ойлау', ru: 'Финальный экзамен курса Python PRO' },
        body: {
          kk: 'Мұнда сен барлық біліміңді біріктіресің: class Architect жазасың, ai.train_linear арқылы прогресті есептейсің және canvas арқылы финалдық голограмманы саласың!',
          ru: 'Настоящие проекты объединяют всё сразу: архитектуру ООП (классы), вычисления ИИ (ai) и рендер результата на экран (canvas). Победи Босса и получи титул AI Architect!',
        },
      },
    ],
    quickQuiz: {
      question: { kk: 'Толық жобада ООП, ML және Canvas-ты біріктіру не береді?', ru: 'Зачем в реальных проектах соединяют ООП, ИИ и визуализацию?' },
      options: [
        { kk: 'Тек кодты ұзарту үшін', ru: 'Чтобы просто усложнить код' },
        { kk: 'Модульдік таза архитектура, интеллект және қолданушыға түсінікті UI алу үшін', ru: 'Чистая структура, умная логика и наглядный результат для пользователя' },
        { kk: 'Қажет емес', ru: 'В этом нет смысла' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Өндірістік қосымшалар дәл осылай: Деректер + Модульдер + Визуалды интерфейс ретінде құрылады.',
        ru: 'Именно так устроен любой серьёзный продукт: модели данных + ИИ-логика + визуальный слой.',
      },
    },
    challenge: {
      title: { kk: 'Босс-миссия: SQUAD AI Arena ядросы', ru: 'Босс-миссия: Собери ядро SQUAD AI Arena' },
      prompt: {
        kk: '1) SquadAI класын құр (__init__(self, name) өрісімен).\n2) forecast(self, weeks) әдісін жаз: [1, 2, 3, 4] аптасына [70, 85, 100, 115] балл деректерінде ai.train_linear оқытып, ai.predict(model, weeks) мәнін round(...) етіп қайтар.\n3) canvas.clear("#070b14") және кемінде 1 canvas.star(...) салып, соңында round нәтижесін print ет!',
        ru: '1) Создай класс SquadAI с конструктором __init__(self, name).\n2) Реализуй метод forecast(self, weeks): обучи ai.train_linear([1, 2, 3, 4], [70, 85, 100, 115]) и верни round(ai.predict(model, weeks)).\n3) Отрисуй значок победы: canvas.clear("#070b14") + canvas.star(200, 150, 42, "#fbbf24") и выведи прогноз bot.forecast(5).',
      },
      starterCode:
        'class SquadAI:\n    def __init__(self, name):\n        self.name = name\n\n    def forecast(self, weeks):\n        model = ai.train_linear([1, 2, 3, 4], [70, 85, 100, 115])\n        # Верни round(ai.predict(model, weeks))\n        pass\n\nbot = SquadAI("REX-AI")\ncanvas.clear("#070b14")\ncanvas.star(200, 150, 42, "#fbbf24")\nprint(bot.forecast(5))\n',
      solutionCode:
        'class SquadAI:\n    def __init__(self, name):\n        self.name = name\n\n    def forecast(self, weeks):\n        model = ai.train_linear([1, 2, 3, 4], [70, 85, 100, 115])\n        return round(ai.predict(model, weeks))\n\nbot = SquadAI("REX-AI")\ncanvas.clear("#070b14")\ncanvas.star(200, 150, 42, "#fbbf24")\ncanvas.text(125, 240, "AI ARCHITECT READY", "#22d3ee", 15)\nprint(bot.forecast(5))\n',
      hints: [
        {
          kk: 'forecast ішінде return round(ai.predict(model, weeks)) жаз — сонда bot.forecast(5) 130 қайтарады.',
          ru: 'Внутри forecast напиши return round(ai.predict(model, weeks)) — для 5 недель получится 130.',
        },
      ],
      tests: [
        {
          id: 't15-cls',
          title: { kk: 'SquadAI класы және forecast(5) == 130', ru: 'Класс SquadAI и forecast(5) == 130' },
          appendCode: 'b = SquadAI("Core")\nassert b.name == "Core" and b.forecast(5) == 130',
        },
        {
          id: 't15-vis',
          title: { kk: 'ИИ және Canvas голограммасы іске қосылды', ru: 'Отрисована звезда на Canvas и обучен ИИ' },
          check: (res) => ({
            pass: res.canvasOps.some((o) => o.type === 'star') && res.aiVisuals.some((v) => v.kind === 'linear'),
            expected: 'star on canvas + linear ML model',
            actual: `canvas=${res.canvasOps.length}, ai=${res.aiVisuals.length}`,
          }),
        },
      ],
    },
  },
];

/* ──────────────────────────── PLAYGROUND TEMPLATES ──────────────────────────── */

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'tpl-snake-free',
    free: true,
    sphere: 'gamedev',
    title: { kk: '🎮 Neon Snake (Тегін демо)', ru: '🎮 Неоновая Змейка (Демо)' },
    desc: { kk: 'Тікелей Python кодынан іске қосылатын аркада ойыны', ru: 'Запусти и сразу играй стрелками или свайпами!' },
    code: `# Настрой параметры и нажми «Запустить» (Ctrl+Enter)
game.setup(
    mode="snake",
    title="SQUAD Neon Snake",
    speed=6,
    player_color="#22d3ee",
    target_color="#fbbf24",
    win_score=10
)
print("Игра запущена! Открой вкладку Визуализация / Игра ->")
`,
  },
  {
    id: 'tpl-galaxy-free',
    free: true,
    sphere: 'gamedev',
    title: { kk: '🌌 Кибер-Галактика (Canvas)', ru: '🌌 Неоновая Галактика (Canvas)' },
    desc: { kk: 'Цикл мен математика арқылы геометриялық арт', ru: 'Процедурная графика: спираль орбит и звёзды кодом' },
    code: `import math

canvas.clear("#060913")
canvas.grid(40, "rgba(56,189,248,0.12)")

colors = ["#22d3ee", "#a855f7", "#34d399", "#f472b6", "#fbbf24"]
for i in range(18):
    angle = i * 0.45
    radius = 12 + i * 6.5
    x = 200 + math.cos(angle) * radius
    y = 150 + math.sin(angle) * radius
    canvas.circle(x, y, 6 + (i % 4) * 2, colors[i % len(colors)])

canvas.star(200, 150, 20, "#fbbf24")
canvas.text(115, 280, "PYTHON PROCEDURAL ART", "#e2e8f0", 14)
print("Галактика отрисована!")
`,
  },
  {
    id: 'tpl-ai-free',
    free: true,
    sphere: 'ai',
    title: { kk: '🤖 ҰБТ ИИ-Болжамшы (ML Demo)', ru: '🤖 ИИ-Предсказатель ЕНТ (ML)' },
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
    desc: { kk: 'Жылдам ракетка және ИИ қарсылас', ru: 'Аркадный пинг-понг против ИИ-бота с настраиваемой скоростью' },
    code: `game.setup(
    mode="pong",
    title="CYBER PONG 2026",
    speed=7,
    player_color="#34d399",
    target_color="#fb7185",
    win_score=7
)
print("Управляй ракеткой стрелками Вверх/Вниз или W/S!")
`,
  },
  {
    id: 'tpl-catcher-pro',
    free: false,
    sphere: 'gamedev',
    title: { kk: '⚡ Cyber Drop Catcher PRO', ru: '⚡ Ловец бонусов (Аркада)' },
    desc: { kk: 'Құлап жатқан энергия кристалдарын аула', ru: 'Лови падающие кристаллы и уворачивайся от красных мин!' },
    code: `game.setup(
    mode="catcher",
    title="Crystal Catcher PRO",
    speed=7,
    player_color="#a855f7",
    target_color="#fbbf24",
    win_score=12
)
print("Собирай золотые кристаллы стрелками Влево/Вправо!")
`,
  },
  {
    id: 'tpl-nlp-pro',
    free: false,
    sphere: 'ai',
    title: { kk: '🧠 SQUAD NLP & Intent Bot PRO', ru: '🧠 Умный NLP-Классификатор PRO' },
    desc: { kk: 'Мәтін тональдылығы мен ниетін анықтайтын бот', ru: 'Анализирует тональность сообщений и маршрутизирует запросы' },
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
