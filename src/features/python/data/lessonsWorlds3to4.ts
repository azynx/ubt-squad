import type { PythonLesson } from '../types';

export const LESSONS_WORLDS_3_TO_4: PythonLesson[] = [
  /* ═══════════ WORLD 3: ШЕСТЕРЁНКИ ЦИКЛОВ (LESSONS 6–8) ═══════════ */
  {
    id: 'py-06-for-range',
    number: 6,
    worldId: 'w3-clockwork',
    free: false,
    xp: 90,
    durationMin: 11,
    sphere: 'core',
    widget: 'loop_stepper',
    title: {
      kk: '6-сабақ · Цикл for, range() генераторы және аккумулятор',
      ru: 'Урок 6 · Цикл for, генератор range() и переменная-аккумулятор',
    },
    subtitle: {
      kk: 'Бір әрекетті жүз рет қайталау, range(start, stop, step) және enumerate()',
      ru: 'Автоматизация повторов, 3 формы range(), сумма и произведение рядов',
    },
    theory: [
      {
        heading: { kk: '1. range()-тің 3 түрі қалай жұмыс істейді?', ru: '1. Три лица range(): один, два или три аргумента' },
        body: {
          kk: 'range(5) -> 0, 1, 2, 3, 4 (5 рет). range(2, 6) -> 2, 3, 4, 5 (оң жақ шекара КІРМЕЙДІ!). range(10, 0, -2) -> 10, 8, 6, 4, 2 (кері санау). Ал тізім элементтерімен индексті қатар алу үшін enumerate(items) өте ыңғайлы!',
          ru: 'range(N) считает от 0 до N-1. range(start, stop) идёт от start, НО правая граница stop НЕ включается! Третий параметр step задаёт шаг (даже отрицательный: range(5, 0, -1) считает вниз). Попробуй тренажёр range() слева, чтобы увидеть числа вживую!',
        },
        codeExample: 'for step in range(2, 10, 3):\n    print(step, end=" ")\nprint()',
        sampleOutput: '2 5 8 ',
      },
      {
        heading: { kk: '2. Аккумулятор паттерні (total = 0 немесе prod = 1)', ru: '2. Главный паттерн — Аккумулятор' },
        body: {
          kk: 'Қосынды жинау үшін цикл АЛДЫНДА total = 0 жарияла, сосын цикл ішінде total += x. Көбейтінді (мысалы, факториал) жинау үшін міндетті түрде 1-ден баста (prod = 1), 0-ден бастасаң бәрі 0 болып қалады!',
          ru: 'Чтобы накопить сумму ряда, перед циклом создай total = 0 и внутри добавляй total += x. А для произведения ставь старт prod = 1 (если поставить 0, всё умножение обнулится!).',
        },
      },
    ],
    pitfall: {
      wrong: 'total = 0\nfor i in range(1, 5):\n    total = 0   # Сбросили внутри цикла!',
      right: 'total = 0  # Обнуляем ТОЛЬКО до цикла\nfor i in range(1, 5):\n    total += i',
      explanation: {
        kk: 'Аккумулятор циклдың ішінде нөлденсе, алдыңғы қадамдар жойылады.',
        ru: 'Инициализация счётчика всегда пишется ДО цикла, иначе на каждой итерации сумма затрётся.',
      },
    },
    cheatSheet: [
      { syntax: 'for i in range(n):', meaning: { kk: '0-ден n-1 дейін қайталау', ru: 'Повторить n раз (0..n-1)' } },
      { syntax: 'range(2, n+1, 2)', meaning: { kk: '2-ден бастап жұп сандар', ru: 'Чётные числа от 2 до n' } },
      { syntax: 'for i, v in enumerate(a):', meaning: { kk: 'Индекс пен мәнді бірге алу', ru: 'Получить и индекс, и элемент' } },
    ],
    quickQuiz: {
      question: { kk: 'for i in range(1, 7, 2) циклі неше рет орындалады және қандай сандар береді?', ru: 'Какие числа сгенерирует range(1, 7, 2)?' },
      options: [
        { kk: '1, 3, 5, 7', ru: '1, 3, 5, 7' },
        { kk: '1, 3, 5', ru: '1, 3, 5' },
        { kk: '0, 2, 4, 6', ru: '0, 2, 4, 6' },
      ],
      answerIndex: 1,
      explanation: {
        kk: '7 шекарасы кірмейді, сондықтан 1, 3, 5.',
        ru: 'Правая граница 7 не включается, поэтому только 1, 3, 5.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Кері санақ зымыраны', ru: 'Разминка А: Обратный отсчёт старта' },
      prompt: {
        kk: 'n = int(input()) санынан 1-ге дейін кері санап, барлығын бір жолға бос орын арқылы шығар: мысалы n=4 -> "4 3 2 1 GO".',
        ru: 'Считай n = int(input()). Выведи числа от n до 1 и слово "GO" на одной строке через пробел (для 4: "4 3 2 1 GO").',
      },
      defaultInputs: ['4'],
      starterCode: 'n = int(input())\nfor i in range(n, 0, -1):\n    print(i, end=" ")\n# Добавь вывод "GO"\n',
      solutionCode: 'n = int(input())\nfor i in range(n, 0, -1):\n    print(i, end=" ")\nprint("GO")\n',
      tests: [
        { id: 'w6-1', title: { kk: 'n = 4 -> 4 3 2 1 GO', ru: 'n = 4 -> 4 3 2 1 GO' }, inputs: ['4'], expectedStdout: ['4 3 2 1 GO'] },
        { id: 'w6-2', title: { kk: 'n = 2 -> 2 1 GO', ru: 'n = 2 -> 2 1 GO' }, inputs: ['2'], expectedStdout: ['2 1 GO'] },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Көбейту генераторы және қосынды', ru: 'Главная миссия: Сумма квадратов кратных 3' },
      prompt: {
        kk: 'sum_triple_squares(n) функциясын жаз:\n1-ден n-ге дейінгі (n-ді қоса алғанда!) 3-ке бөлінетін барлық сандардың КВАДРАТТАРЫНЫҢ қосындысын қайтар.\nМысалы: n = 6 -> 3² + 6² = 9 + 36 = 45.',
        ru: 'Напиши функцию sum_triple_squares(n):\nВерни сумму квадратов всех чисел от 1 до n включительно, которые делятся на 3 без остатка (например, для n = 6: 3**2 + 6**2 = 45).',
      },
      starterCode:
        'def sum_triple_squares(n):\n    total = 0\n    # Используй range(3, n + 1, 3) или проверку i % 3 == 0\n    return total\n\nprint(sum_triple_squares(6))\n',
      solutionCode:
        'def sum_triple_squares(n):\n    total = 0\n    for i in range(3, n + 1, 3):\n        total += i ** 2\n    return total\n\nprint(sum_triple_squares(6))\n',
      hints: [
        {
          kk: 'range(3, n + 1, 3) арқылы тек 3-ке еселік сандарды өт те, total += i ** 2 қос.',
          ru: 'Перебери range(3, n + 1, 3) и на каждом шаге делай total += i ** 2.',
        },
      ],
      tests: [
        { id: 'c6-6', title: { kk: 'n = 6 -> 45', ru: 'n = 6 -> 45' }, appendCode: 'assert sum_triple_squares(6) == 45' },
        { id: 'c6-9', title: { kk: 'n = 9 -> 126', ru: 'n = 9 -> 126' }, appendCode: 'assert sum_triple_squares(9) == 126' },
        { id: 'c6-2', title: { kk: 'n = 2 -> 0', ru: 'n = 2 -> 0' }, appendCode: 'assert sum_triple_squares(2) == 0' },
      ],
    },
  },
  {
    id: 'py-07-while-digits',
    number: 7,
    worldId: 'w3-clockwork',
    free: false,
    xp: 95,
    durationMin: 11,
    sphere: 'core',
    widget: 'loop_stepper',
    title: {
      kk: '7-сабақ · Цикл while, break / continue және сан цифрларын талдау',
      ru: 'Урок 7 · Цикл while, break / continue и разбор цифр числа (% 10)',
    },
    subtitle: {
      kk: 'Қадам саны белгісіз циклдер, break арқылы ерте шығу және ҰБТ-дағы цифр есептері',
      ru: 'Когда не знаешь число повторов заранее, управление потоком и алгоритм цифр числа',
    },
    theory: [
      {
        heading: { kk: '1. while циклі, break және continue', ru: '1. Цикл while и управляющие команды break / continue' },
        body: {
          kk: 'for циклды қанша рет айналдыру белгілі болғанда қолданамыз. Ал while — «шарт орындалып тұрғанша» айналады. break циклды толық тоқтатады, ал continue тек ағымдағы қадамды өткізіп, келесі итерацияға өтеді.',
          ru: 'Цикл while крутится до тех пор, пока условие истинно. Команда break экстренно прерывает весь цикл, а continue пропускает только текущий шаг и сразу переходит к следующей проверке.',
        },
        codeExample: 'for x in range(1, 8):\n    if x % 2 == 0: continue\n    if x > 5: break\n    print(x, end=" ")',
        sampleOutput: '1 3 5 ',
      },
      {
        heading: { kk: '2. Санды соңғы цифрдан бастап бөлу (% 10 және // 10)', ru: '2. Золотое правило цифр числа: % 10 и // 10' },
        body: {
          kk: 'n % 10 — санның соңғы цифрын береді (472 % 10 == 2). n //= 10 — сол соңғы цифрды алып тастайды (472 // 10 == 47). Бұл тәсіл палиндром, цифрлар қосындысы және ең үлкен цифр есептерін оңай шешеді!',
          ru: 'Чтобы разобрать любое число по цифрам без перевода в строку: digit = n % 10 забирает последнюю цифру справа, а n //= 10 отрезает её. Крутим while n > 0 — так решается половина числовых задач олимпиад и ЕНТ.',
        },
      },
    ],
    pitfall: {
      wrong: 'x = 5\nwhile x > 0:\n    print(x)  # Забыли x -= 1 -> вечный цикл!',
      right: 'x = 5\nwhile x > 0:\n    print(x)\n    x -= 1',
      explanation: {
        kk: 'while циклінде шартты өзгертетін қадамды міндетті түрде жаз!',
        ru: 'Без изменения переменной цикла условие никогда не станет False.',
      },
    },
    cheatSheet: [
      { syntax: 'n % 10', meaning: { kk: 'Соңғы цифр', ru: 'Последняя цифра числа' } },
      { syntax: 'n //= 10', meaning: { kk: 'Соңғы цифрды кесу', ru: 'Отрезать последнюю цифру' } },
      { syntax: 'break', meaning: { kk: 'Циклдан шығу', ru: 'Выйти из цикла досрочно' } },
      { syntax: 'continue', meaning: { kk: 'Келесі қадамға секіру', ru: 'Перейти к следующей итерации' } },
    ],
    quickQuiz: {
      question: { kk: '3805 санына 3805 // 10 жасап, сосын % 10 алсақ қай цифр шығады?', ru: 'Что даст (3805 // 10) % 10?' },
      options: [
        { kk: '5', ru: '5' },
        { kk: '0', ru: '0' },
        { kk: '8', ru: '8' },
      ],
      answerIndex: 1,
      explanation: {
        kk: '3805 // 10 = 380, ал 380 % 10 = 0 (оң жақтан екінші цифр).',
        ru: 'Сначала отрезается 5 (остаётся 380), затем берётся последняя цифра 0.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Цифрлар саны', ru: 'Разминка А: Сколько цифр в числе?' },
      prompt: {
        kk: 'count_digits(n) функциясын жаз: оң сан n-де неше цифр бар екенін while циклімен тап (мысалы 1024 -> 4).',
        ru: 'Напиши функцию count_digits(n) для целого n >= 1, которая в цикле while считает количество его цифр.',
      },
      starterCode: 'def count_digits(n):\n    c = 0\n    while n > 0:\n        c += 1\n        # Отрежь последнюю цифру n //= 10\n    return c\n\nprint(count_digits(1024))\n',
      solutionCode:
        'def count_digits(n):\n    c = 0\n    while n > 0:\n        c += 1\n        n //= 10\n    return c\n\nprint(count_digits(1024))\n',
      tests: [
        { id: 'w7-1', title: { kk: '1024 -> 4', ru: '1024 -> 4' }, appendCode: 'assert count_digits(1024) == 4' },
        { id: 'w7-2', title: { kk: '9 -> 1', ru: '9 -> 1' }, appendCode: 'assert count_digits(9) == 1' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Сандағы ең үлкен цифр', ru: 'Главная миссия: Максимальная цифра числа' },
      prompt: {
        kk: 'max_digit(n) функциясын жаз:\nОң бүтін n санының ішіндегі ең үлкен цифрды тап (мысалы: 4927 -> 9, 1005 -> 5). Жолға str() түрлендірмей, while + % 10 + //= 10 арқылы шеш!',
        ru: 'Напиши функцию max_digit(n) (без str, через while):\nНайди и верни самую большую цифру числа n (например, max_digit(4927) == 9).',
      },
      starterCode:
        'def max_digit(n):\n    best = 0\n    while n > 0:\n        d = n % 10\n        # Обнови best и уменьши n\n    return best\n\nprint(max_digit(4927))\n',
      solutionCode:
        'def max_digit(n):\n    best = 0\n    while n > 0:\n        d = n % 10\n        if d > best:\n            best = d\n        n //= 10\n    return best\n\nprint(max_digit(4927))\n',
      hints: [
        {
          kk: 'if d > best: best = d, ал цикл соңында n //= 10 жазуды ұмытпа.',
          ru: 'Внутри цикла сравнивай if d > best: best = d и сдвигай n //= 10.',
        },
      ],
      tests: [
        { id: 'c7-1', title: { kk: '4927 -> 9', ru: '4927 -> 9' }, appendCode: 'assert max_digit(4927) == 9' },
        { id: 'c7-2', title: { kk: '1005 -> 5', ru: '1005 -> 5' }, appendCode: 'assert max_digit(1005) == 5' },
        { id: 'c7-3', title: { kk: '0 -> 0', ru: '0 -> 0' }, appendCode: 'assert max_digit(0) == 0' },
      ],
    },
  },
  {
    id: 'py-08-nested-grid',
    number: 8,
    worldId: 'w3-clockwork',
    free: false,
    xp: 105,
    durationMin: 11,
    sphere: 'core',
    widget: 'loop_stepper',
    title: {
      kk: '8-сабақ · Ішкі циклдер (Nested Loops): 2D-кестелер және жұлдызды өрнектер',
      ru: 'Урок 8 · Вложенные циклы: 2D-координаты, таблицы и узоры',
    },
    subtitle: {
      kk: 'Цикл ішіндегі цикл: жол мен баған (row, col), көбейту кестесі және пирамида',
      ru: 'Как работают два вложенных for: матрица (строка × столбец) и генератор фигур',
    },
    theory: [
      {
        heading: { kk: 'Сыртқы цикл — жол (Y), ішкі цикл — баған (X)', ru: 'Внешний цикл — строки, внутренний — столбцы' },
        body: {
          kk: 'Ішкі цикл сыртқы циклдың ӘРБІР қадамы үшін толық айналып шығады! Ойындардағы тор (grid) мен кестелер дәл осылай салынады. Ішкі циклде print("*", end="") жазып, ішкі цикл біткен соң келесі жолға түсу үшін бос print() шақырамыз.',
          ru: 'На каждый шаг внешнего цикла (строка row) внутренний цикл (столбец col) пробегает ОТ НАЧАЛА ДО КОНЦА! Печатай символы строки с end="", а после внутреннего цикла ставь пустой print() для перехода на новую строку.',
        },
        codeExample: 'for r in range(3):\n    for c in range(4):\n        print("#", end="")\n    print()',
        sampleOutput: '####\n####\n####',
      },
    ],
    pitfall: {
      wrong: 'for r in range(3):\n    for c in range(3):\n        print("#")  # Выведет 9 строк вместо 3×3 квадрата!',
      right: 'for r in range(3):\n    for c in range(3):\n        print("#", end="")\n    print()',
      explanation: {
        kk: 'end="" болмаса әр жұлдызша жаңа жолға түседі.',
        ru: 'Без end="" каждый символ прыгнет на новую строку.',
      },
    },
    cheatSheet: [
      { syntax: '"*" * k', meaning: { kk: 'Бір жолдық өрнек қулығы', ru: 'Быстрый повтор символа k раз' } },
      { syntax: 'for r in range(H):\n  for c in range(W):', meaning: { kk: 'H×W 2D-торын аралау', ru: 'Обход 2D-сетки H на W' } },
    ],
    quickQuiz: {
      question: { kk: 'for i in range(4): ішінде for j in range(5): болса, ішкі код барлығы неше рет орындалады?', ru: 'Сколько всего раз выполнится тело внутри for i in range(4): for j in range(5):?' },
      options: [
        { kk: '9 рет', ru: '9 раз' },
        { kk: '20 рет', ru: '20 раз' },
        { kk: '5 рет', ru: '5 раз' },
      ],
      answerIndex: 1,
      explanation: {
        kk: '4 жол × 5 баған = 20 рет!',
        ru: '4 раза внешнего цикла × 5 раз внутреннего = 20.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Өсетін жұлдызша баспалдағы', ru: 'Разминка А: Лесенка из звёздочек' },
      prompt: {
        kk: 'n = int(input()) биіктігі берілген. 1-ден n-ге дейін әр жолда i жұлдызша "*" шығар (мысалы n=3:\n*\n**\n***).',
        ru: 'Считай n = int(input()). Выведи n строк-ступенек: 1 звезда, 2 звезды, ..., n звёзд.',
      },
      defaultInputs: ['3'],
      starterCode: 'n = int(input())\nfor i in range(1, n + 1):\n    # Выведи "*" * i\n    pass\n',
      solutionCode: 'n = int(input())\nfor i in range(1, n + 1):\n    print("*" * i)\n',
      tests: [
        { id: 'w8-3', title: { kk: 'n=3 баспалдағы', ru: 'Треугольник высотой 3' }, inputs: ['3'], expectedStdout: ['*', '**', '***'] },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Көбейту матрицасын есептеу', ru: 'Главная миссия: Сумма таблицы умножения' },
      prompt: {
        kk: 'matrix_sum(rows, cols) функциясын жаз:\n1-ден rows-қа дейінгі r және 1-ден cols-қа дейінгі c үшін барлық (r * c) мәндерін екі ішкі цикл арқылы қосып, қосындысын қайтар.\nМысалы: rows=2, cols=3 -> (1+2+3) + (2+4+6) = 18.',
        ru: 'Напиши функцию matrix_sum(rows, cols):\nДвумя вложенными циклами по r от 1 до rows и по c от 1 до cols сложи все произведения (r * c) и верни сумму.',
      },
      starterCode:
        'def matrix_sum(rows, cols):\n    total = 0\n    for r in range(1, rows + 1):\n        # Внутренний цикл по c от 1 до cols\n        pass\n    return total\n\nprint(matrix_sum(2, 3))\n',
      solutionCode:
        'def matrix_sum(rows, cols):\n    total = 0\n    for r in range(1, rows + 1):\n        for c in range(1, cols + 1):\n            total += r * c\n    return total\n\nprint(matrix_sum(2, 3))\n',
      hints: [
        {
          kk: 'Ішіне for c in range(1, cols + 1): total += r * c қос.',
          ru: 'Внутри цикла r напиши for c in range(1, cols + 1): и прибавляй total += r * c.',
        },
      ],
      tests: [
        { id: 'c8-23', title: { kk: '2×3 -> 18', ru: 'Таблица 2×3 -> 18' }, appendCode: 'assert matrix_sum(2, 3) == 18' },
        { id: 'c8-33', title: { kk: '3×3 -> 36', ru: 'Таблица 3×3 -> 36' }, appendCode: 'assert matrix_sum(3, 3) == 36' },
      ],
    },
  },

  /* ═══════════ WORLD 4: СКЛАД ДАННЫХ (LESSONS 9–11) ═══════════ */
  {
    id: 'py-09-lists-slices',
    number: 9,
    worldId: 'w4-vault',
    free: false,
    xp: 100,
    durationMin: 12,
    sphere: 'core',
    widget: 'slice_explorer',
    title: {
      kk: '9-сабақ · Тізімдер (list), теріс индекстер, кесінді [::-1] және List Comprehension',
      ru: 'Урок 9 · Списки list, отрицательные срезы [::-1] и генераторы списков',
    },
    subtitle: {
      kk: 'Элемент қосу/өшіру, сұрыптау және бір жолмен жаңа тізім құрастыру',
      ru: 'Управляем коллекциями как профи: срезы [start:stop:step], .append, .sort и генераторы',
    },
    theory: [
      {
        heading: { kk: '1. Индекстер 0-ден басталады және теріс индекстер [-1]', ru: '1. Индексы, срезы [start:stop:step] и реверс [::-1]' },
        body: {
          kk: 'Тізімнің бірінші элементі — nums[0], соңғысы — nums[-1]! Кесінді (slice) nums[1:4] 1, 2, 3 индексті алады (4 кірмейді). Ал nums[::-1] бүкіл тізімді (немесе сөзді!) кері аударады. Төмендегі Срез Зерттеушісінде индекстерді сипап көр!',
          ru: 'Индексация в Python идёт с нуля (0), а с конца — с -1! Срез arr[start:stop:step] вырезает подсписок без изменения оригинала, а arr[::-1] мгновенно переворачивает любой список задом наперёд.',
        },
        codeExample: 'gems = ["A", "B", "C", "D"]\nprint(gems[1:3], gems[::-1])',
        sampleOutput: "['B', 'C'] ['D', 'C', 'B', 'A']",
      },
      {
        heading: { kk: '2. List Comprehension: [өрнек for x in тізім if шарт]', ru: '2. List Comprehension — магия в 1 строку' },
        body: {
          kk: 'Бес жолдық for орнына sq = [x ** 2 for x in nums if x > 0] жаза саламыз — әрі қысқа, әрі тез оқылады!',
          ru: 'Генератор списков [x * 2 for x in arr if x >= 100] одновременно фильтрует и преобразует данные в одну элегантную строку.',
        },
      },
    ],
    pitfall: {
      wrong: 'a = [3, 1, 2]\nb = a.sort()\nprint(b)  # Выведет None!',
      right: 'a = [3, 1, 2]\nb = sorted(a)  # ИЛИ a.sort() без присваивания!',
      explanation: {
        kk: '.sort() тізімді өз орнында сұрыптайды да, None қайтарады. Жаңа тізім үшін sorted(a) қолдан!',
        ru: 'Метод .sort() меняет список на месте и возвращает None. Для нового списка используй функцию sorted(a)!',
      },
    },
    cheatSheet: [
      { syntax: 'arr[-1] / arr[::-1]', meaning: { kk: 'Соңғы элемент / Кері аудару', ru: 'Последний / Разворот списка' } },
      { syntax: 'arr.append(x)', meaning: { kk: 'Соңына қосу', ru: 'Добавить элемент в конец' } },
      { syntax: 'sorted(arr, reverse=True)', meaning: { kk: 'Кему ретімен жаңа тізім', ru: 'Новый список по убыванию' } },
      { syntax: '[x*2 for x in arr if x>0]', meaning: { kk: 'Бір жолды генератор', ru: 'Генератор списка с фильтром' } },
    ],
    quickQuiz: {
      question: { kk: 'nums = [10, 20, 30, 40, 50] болса, nums[1:-1] не қайтарады?', ru: 'Что вернёт срез nums[1:-1] для [10, 20, 30, 40, 50]?' },
      options: [
        { kk: '[20, 30, 40]', ru: '[20, 30, 40]' },
        { kk: '[10, 20, 30, 40]', ru: '[10, 20, 30, 40]' },
        { kk: '[20, 30, 40, 50]', ru: '[20, 30, 40, 50]' },
      ],
      answerIndex: 0,
      explanation: {
        kk: '1-индекс 20-дан бастап, соңғы элемент (50, яғни -1) кірмейді -> [20, 30, 40].',
        ru: 'От индекса 1 (20) до предпоследнего (индекс -1 в stop не входит) -> [20, 30, 40].',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Тізім ортасы және реверс', ru: 'Разминка А: Палиндром-проверка списка' },
      prompt: {
        kk: 'is_mirror(arr) функциясын жаз: егер тізім кері аударғанда өзіне тең болса True, әйтпесе False қайтар.',
        ru: 'Напиши is_mirror(arr): верни True, если список читается одинаково слева направо и справа налево (arr == arr[::-1]).',
      },
      starterCode: 'def is_mirror(arr):\n    pass\n\nprint(is_mirror([1, 2, 1]))\n',
      solutionCode: 'def is_mirror(arr):\n    return arr == arr[::-1]\n\nprint(is_mirror([1, 2, 1]))\n',
      tests: [
        { id: 'w9-1', title: { kk: '[1,2,1] -> True', ru: '[1,2,1] -> True' }, appendCode: 'assert is_mirror([1, 2, 1]) == True' },
        { id: 'w9-2', title: { kk: '[1,2,3] -> False', ru: '[1,2,3] -> False' }, appendCode: 'assert is_mirror([1, 2, 3]) == False' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Топ-3 снайперді іріктеу', ru: 'Главная миссия: Отбор Top-3 игроков' },
      prompt: {
        kk: 'top_three(scores) функциясын жаз:\n1) Барлық 100-ден кем емес (>= 100) балдарды ал,\n2) Оларды кему ретімен сұрыпта (sorted(..., reverse=True)),\n3) Срез [:3] арқылы тек алғашқы 3 үздігін қайтар!',
        ru: 'Напиши функцию top_three(scores):\nОтфильтруй баллы >= 100, отсортируй их по убыванию и верни срез первых трёх [:3]!',
      },
      starterCode:
        'def top_three(scores):\n    # Используй List Comprehension + sorted(..., reverse=True) + [:3]\n    pass\n\nprint(top_three([85, 134, 140, 102, 128, 99]))\n',
      solutionCode:
        'def top_three(scores):\n    filtered = sorted([s for s in scores if s >= 100], reverse=True)\n    return filtered[:3]\n\nprint(top_three([85, 134, 140, 102, 128, 99]))\n',
      hints: [
        {
          kk: 'sorted([s for s in scores if s >= 100], reverse=True)[:3]',
          ru: 'В одну строчку: return sorted([s for s in scores if s >= 100], reverse=True)[:3]',
        },
      ],
      tests: [
        { id: 'c9-1', title: { kk: 'Топ-3 дәл іріктелді', ru: 'Топ-3: [140, 134, 128]' }, appendCode: 'assert top_three([85, 134, 140, 102, 128, 99]) == [140, 134, 128]' },
        { id: 'c9-2', title: { kk: '3-тен аз болса да жұмыс істейді', ru: 'Если подходящих меньше 3 -> вернёт сколько есть' }, appendCode: 'assert top_three([50, 105]) == [105]' },
      ],
    },
  },
  {
    id: 'py-10-strings-pro',
    number: 10,
    worldId: 'w4-vault',
    free: false,
    xp: 105,
    durationMin: 11,
    sphere: 'core',
    widget: 'slice_explorer',
    title: {
      kk: '10-сабақ · Жолдарды өңдеу: split(), join(), strip() және мәтін тазалау',
      ru: 'Урок 10 · Строки профи: split, join, strip, replace и валидация',
    },
    subtitle: {
      kk: 'Сөйлемді сөздерге бөлу, хэштегтер жинау және құпиясөз беріктігін тексеру',
      ru: 'Парсинг текста, очистка ввода пользователя и сборка строк через разделители',
    },
    theory: [
      {
        heading: { kk: 'Жол — өзгермейтін (immutable) символдар тізбегі', ru: 'Строковые суперметоды: strip -> lower -> split -> join' },
        body: {
          kk: 'Нақты өмірде пайдаланушы деректі бос орынмен не әртүрлі әріппен жазады ("  Ali,  Dana "). Тазалау конвейері: .strip() (шетін тазалау), .lower() (кіші әріп), .split(",") (бөлу), ", ".join(list) (қайта біріктіру). Назар аудар: Python-да жолды s[0] = "A" деп өзгертуге БОЛМАЙДЫ!',
          ru: 'В Python строки нельзя менять по символу (immutable), поэтому строковые методы всегда возвращают НОВУЮ строку. Самая частая связка: line.strip().lower().split() превратит грязную фразу в аккуратный список слов, а "-".join(words) соберёт их обратно!',
        },
        codeExample: 'raw = "  Python  is   COOL "\nwords = raw.strip().lower().split()\nprint("_".join(words))',
        sampleOutput: 'python_is_cool',
      },
    ],
    pitfall: {
      wrong: 's = "hello"\ns[0] = "H"  # TypeError! Строки в Python неизменяемы!',
      right: 's = "hello"\ns = "H" + s[1:]  # Или s.capitalize()',
      explanation: {
        kk: 'Жолдар өзгермейді — жаңа жолды срез арқылы құрастыру керек.',
        ru: 'Строки неизменяемы (immutable) — собирай новую строку через срез или .replace().',
      },
    },
    cheatSheet: [
      { syntax: 's.strip()', meaning: { kk: 'Шетіндегі бос орындарды өшіру', ru: 'Убрать пробелы по краям' } },
      { syntax: 's.split(",")', meaning: { kk: 'Бөлгіш бойынша тізім жасау', ru: 'Разбить в список по запятой' } },
      { syntax: '"-".join(lst)', meaning: { kk: 'Тізімді жолға біріктіру', ru: 'Склеить список через дефис' } },
      { syntax: 'ch.isdigit()', meaning: { kk: 'Цифр екенін тексеру', ru: 'Состоит ли только из цифр' } },
    ],
    quickQuiz: {
      question: { kk: '"-".join(["ubt", "pro", "2026"]) нәтижесі қандай?', ru: 'Что вернёт "-".join(["ubt", "pro", "2026"])?' },
      options: [
        { kk: '"ubt pro 2026"', ru: '"ubt pro 2026"' },
        { kk: '"ubt-pro-2026"', ru: '"ubt-pro-2026"' },
        { kk: '["ubt", "-", "pro"]', ru: '["ubt", "-", "pro"]' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'join() әдісі тізімдегі барлық сөздерді өзіне дейінгі "-" белгісімен байланыстырады.',
        ru: 'Метод join() вставляет строку-разделитель "-" между элементами списка.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Slug URL генераторы', ru: 'Разминка А: Генератор красивого URL (slug)' },
      prompt: {
        kk: 'make_slug(title) функциясын жаз: шетіндегі бос орындарды алып (.strip()), кіші әріпке түсіріп (.lower()), сөздерді "-" арқылы біріктір ("  Python Course PRO  " -> "python-course-pro").',
        ru: 'Напиши make_slug(title): убери лишние пробелы, переведи в нижний регистр и соедини слова дефисом "-" ("  Hello   World " -> "hello-world").',
      },
      starterCode: 'def make_slug(title):\n    pass\n\nprint(make_slug("  Python   Course PRO "))\n',
      solutionCode: 'def make_slug(title):\n    return "-".join(title.strip().lower().split())\n\nprint(make_slug("  Python   Course PRO "))\n',
      tests: [
        { id: 'w10-1', title: { kk: 'Мәтінді slug-қа айналдыру', ru: 'Очистка лишних пробелов в slug' }, appendCode: 'assert make_slug("  Python   Course PRO ") == "python-course-pro"' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Құпиясөз қауіпсіздігін тексеру', ru: 'Главная миссия: Валидатор надёжности пароля' },
      prompt: {
        kk: 'is_strong_password(pwd) функциясын жаз. Құпиясөз мықты (True) болады, ЕГЕР:\n1) Ұзындығы кемінде 8 таңба (len(pwd) >= 8),\n2) Ішінде кемінде 1 цифр бар (any(c.isdigit() for c in pwd)),\n3) Ішінде бос орын " " ЖОҚ (" " not in pwd).',
        ru: 'Реализуй функцию is_strong_password(pwd), возвращающую True/False:\n• длина не менее 8 символов (len(pwd) >= 8),\n• содержит хотя бы одну цифру (c.isdigit()),\n• НЕ содержит пробелов (" " not in pwd).',
      },
      starterCode:
        'def is_strong_password(pwd):\n    if len(pwd) < 8 or " " in pwd:\n        return False\n    # Проверь наличие хотя бы одной цифры\n    return False\n\nprint(is_strong_password("Squad2026"))\n',
      solutionCode:
        'def is_strong_password(pwd):\n    if len(pwd) < 8 or " " in pwd:\n        return False\n    return any(c.isdigit() for c in pwd)\n\nprint(is_strong_password("Squad2026"))\n',
      hints: [
        {
          kk: 'any(c.isdigit() for c in pwd) немесе цикл ішінде if c.isdigit(): return True қолдан.',
          ru: 'Проверь цифры через any(c.isdigit() for c in pwd) или циклом for c in pwd.',
        },
      ],
      tests: [
        { id: 'c10-ok', title: { kk: 'Squad2026 -> True', ru: 'Надёжный пароль Squad2026 -> True' }, appendCode: 'assert is_strong_password("Squad2026") == True' },
        { id: 'c10-nodig', title: { kk: 'Цифр жоқ -> False', ru: 'Без цифр -> False' }, appendCode: 'assert is_strong_password("SuperPass") == False' },
        { id: 'c10-space', title: { kk: 'Бос орын немесе қысқа -> False', ru: 'С пробелом или короткий -> False' }, appendCode: 'assert is_strong_password("Pass 1234") == False and is_strong_password("Ab1") == False' },
      ],
    },
  },
  {
    id: 'py-11-dicts-sets',
    number: 11,
    worldId: 'w4-vault',
    free: false,
    xp: 110,
    durationMin: 12,
    sphere: 'core',
    widget: 'ram_boxes',
    title: {
      kk: '11-сабақ · Сөздіктер (dict), кортеждер (tuple) және жиындар (set)',
      ru: 'Урок 11 · Словари dict, кортежи tuple и множества set — база за O(1)',
    },
    subtitle: {
      kk: 'Кілт → Мән кестесі, .get() пен .items(), бірегей элементтер жиыны',
      ru: 'Хэш-таблицы в Python: мгновенный поиск по ключу, частотные словари и множества',
    },
    theory: [
      {
        heading: { kk: '1. Неге сөздік (dict) тізімнен 1000 есе жылдам?', ru: '1. Зачем нужны словари dict (ключи и значения)' },
        body: {
          kk: 'Тізімнен оқушыны іздеу үшін басынан соңына дейін қарап шығу керек. Ал сөздікте students["Ali"] = 138 кілт арқылы 1 қадамда O(1) табылады! Егер кілт жоқ болса қате шығармас үшін students.get("Unknown", 0) әдісін қолдан.',
          ru: 'Список хранит элементы по номеру 0, 1, 2, а словарь dict — по осмысленным ключам: scores = {"Ali": 138, "Dana": 135}. Чтобы не поймать KeyError при отсутствии ключа, читай через безопасный scores.get(name, 0). Перебор пар делается циклом for k, v in d.items().',
        },
        codeExample: 'inv = {"potion": 2, "key": 1}\ninv["potion"] = inv.get("potion", 0) + 1\nprint(inv["potion"])',
        sampleOutput: '3',
      },
      {
        heading: { kk: '2. tuple (өзгермейтін) және set (бірегей жиын)', ru: '2. tuple для защиты координат и set от дубликатов' },
        body: {
          kk: 'tuple — (x, y) түрінде жазылады, кездейсоқ өзгертіп алмас үшін қорғалған тізім. Ал set — {1, 2, 2, 3} -> {1, 2, 3} барлық қайталауларды лезде жояды!',
          ru: 'Кортеж tuple (10, 20) защищён от изменений (удобен для координат x, y), а множество set({1, 2, 2, 3}) автоматически убирает дубликаты и умеет находить пересечения &!',
        },
      },
    ],
    pitfall: {
      wrong: 'd = {}\nprint(d["missing"])  # KeyError!',
      right: 'd = {}\nprint(d.get("missing", 0))  # Безопасно вернёт 0!',
      explanation: {
        kk: 'Жоқ кілтке [] арқылы жүгіну бағдарламаны құлатады, ал .get(key, default) қорғайды.',
        ru: 'Прямой доступ d[key] падает с KeyError, если ключа нет; .get() даёт запасное значение.',
      },
    },
    cheatSheet: [
      { syntax: 'd.get(k, 0)', meaning: { kk: 'Кілтті қауіпсіз оқу', ru: 'Безопасно получить или 0' } },
      { syntax: 'for k, v in d.items():', meaning: { kk: 'Кілт + Мән аралау', ru: 'Перебор ключей и значений' } },
      { syntax: 'len(set(arr))', meaning: { kk: 'Бірегей элементтер саны', ru: 'Число уникальных элементов' } },
    ],
    quickQuiz: {
      question: { kk: 'a = [1, 2, 2, 3]\nb = set(a)\nb жиынының ұзындығы len(b) нешеге тең?', ru: 'Чему равно len(set([1, 2, 2, 3]))?' },
      options: [
        { kk: '4', ru: '4' },
        { kk: '3', ru: '3' },
        { kk: '2', ru: '2' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Жиын екінші 2-ні өшіреді, қалатыны {1, 2, 3} -> ұзындығы 3.',
        ru: 'Множество оставляет только уникальные значения {1, 2, 3}, длина = 3.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Екі сыныпта да бар оқушылар', ru: 'Разминка А: Пересечение двух множеств' },
      prompt: {
        kk: 'common_count(a, b) функциясын жаз: a және b тізімдерінің ЕКЕУІНДЕ де кездесетін бірегей элементтер санын қайтар (set(...).intersection(...) арқылы).',
        ru: 'Напиши common_count(a, b): верни количество уникальных элементов, которые есть ОДНОВРЕМЕННО и в списке a, и в списке b.',
      },
      starterCode: 'def common_count(a, b):\n    pass\n\nprint(common_count(["Ali", "Tim", "Ali"], ["Tim", "Sara"]))\n',
      solutionCode: 'def common_count(a, b):\n    return len(set(a).intersection(set(b)))\n\nprint(common_count(["Ali", "Tim", "Ali"], ["Tim", "Sara"]))\n',
      tests: [
        { id: 'w11-1', title: { kk: 'Ортақ элементтер -> 1', ru: 'Общий элемент "Tim" -> 1' }, appendCode: 'assert common_count(["Ali", "Tim", "Ali"], ["Tim", "Sara"]) == 1' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Сөздік статистикасы және Чемпионды табу', ru: 'Главная миссия: Счётчик побед и поиск лидера клана' },
      prompt: {
        kk: 'best_clan(winners) функциясын жаз:\nЖеңімпаз кландар тізімі берілген, мысалы ["Bars", "Eagle", "Bars", "Wolf", "Bars"].\n1) Әр кланның неше рет жеңгенін dict арқылы сана,\n2) Ең көп жеңген кланның АТЫН (str) қайтар!',
        ru: 'Напиши функцию best_clan(winners):\nДан список названий победивших кланов (например, ["Bars", "Eagle", "Bars"]).\nПосчитай победы каждого в словаре dict и верни НАЗВАНИЕ клана с наибольшим числом побед!',
      },
      starterCode:
        'def best_clan(winners):\n    counts = {}\n    for w in winners:\n        counts[w] = counts.get(w, 0) + 1\n    # Найди и верни ключ с максимальным значением в counts\n\nprint(best_clan(["Bars", "Eagle", "Bars", "Wolf", "Bars"]))\n',
      solutionCode:
        'def best_clan(winners):\n    counts = {}\n    for w in winners:\n        counts[w] = counts.get(w, 0) + 1\n    best_name = ""\n    best_val = -1\n    for name, cnt in counts.items():\n        if cnt > best_val:\n            best_val = cnt\n            best_name = name\n    return best_name\n\nprint(best_clan(["Bars", "Eagle", "Bars", "Wolf", "Bars"]))\n',
      hints: [
        {
          kk: 'for name, cnt in counts.items(): циклінде if cnt > best_val арқылы ең үлкенін тап.',
          ru: 'Пройди по for name, cnt in counts.items(): и запоминай имя с наибольшим cnt.',
        },
      ],
      tests: [
        { id: 'c11-1', title: { kk: 'Bars жеңді (3 рет)', ru: 'Лидер "Bars" с 3 победами' }, appendCode: 'assert best_clan(["Bars", "Eagle", "Bars", "Wolf", "Bars"]) == "Bars"' },
        { id: 'c11-2', title: { kk: 'Жалғыз клан', ru: 'Один элемент -> "Alpha"' }, appendCode: 'assert best_clan(["Alpha"]) == "Alpha"' },
      ],
    },
  },
];
