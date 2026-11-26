import type { PythonLesson } from '../types';

export const LESSONS_WORLDS_1_TO_2: PythonLesson[] = [
  /* ═══════════ WORLD 1: ДЖУНГЛИ СИНТАКСИСА (FREE LESSONS 1 & 2) ═══════════ */
  {
    id: 'py-01-awakening',
    number: 1,
    worldId: 'w1-jungle',
    free: true,
    xp: 60,
    durationMin: 12,
    sphere: 'core',
    widget: 'path_installer',
    title: {
      kk: '1-сабақ · Питон оянады: ПК-ге орнату (PATH + VS Code) және print()',
      ru: 'Урок 1 · Пробуждение Python: установка на ПК (PATH + VS Code) и print()',
    },
    subtitle: {
      kk: 'Python қалай жұмыс істейді, компьютерге дұрыс орнату, sep/end және алғашқы код',
      ru: 'Полный старт с нуля: зачем нужен PATH, консоль, комментарии #, print(sep, end)',
    },
    theory: [
      {
        heading: { kk: '1. Python деген не және ол қалай компьютерде жұмыс істейді?', ru: '1. Как компьютер понимает Python-код?' },
        body: {
          kk: 'Python — аудармашы тіл (интерпретатор). Сен main.py файлына адам оқи алатын код жазасың, ал Python интерпретаторы оны жолма-жол процессор тіліне аударып, бірден орындайды. Сондықтан дәл осы тілде Telegram боттары, ойындар, сайттар және ChatGPT сияқты ИИ жазылады.',
          ru: 'Python — интерпретируемый язык: ты пишешь понятные человеку команды в файле main.py, а программа-интерпретатор читает их сверху вниз строка за строкой и мгновенно исполняет. На Python пишут всё: от парсеров и 2D-игр до бэкенда Instagram и нейросетей.',
        },
      },
      {
        heading: { kk: '2. Компьютерге орнатудың алтын ережесі: Add python.exe to PATH', ru: '2. Главное правило установки на ПК: Add python.exe to PATH' },
        body: {
          kk: 'Үй компьютерде python.org-тан орнатқанда, 90% жаңа бастаушылар бірінші экранның төменіндегі "Add python.exe to PATH" құсбелгісін қоюды ұмытады. Онсыз терминал python командасын танымайды! Одан кейін VS Code орнатып, "Python" расширениесін қос.',
          ru: 'Когда ставишь Python на Windows с python.org, главное — на самом первом окне поставить галочку ☑️ «Add python.exe to PATH». Без неё Windows скажет «python не найден»! А писать код удобнее всего в VS Code с официальным расширением Python от Microsoft. Попробуй переключатель PATH справа ниже и открой вкладку «💻 Установка на ПК»!',
        },
      },
      {
        heading: { kk: '3. print(), тырнақша, # түсініктеме және sep / end параметрлері', ru: '3. Суперсилы print(): кавычки, комментарии # и sep / end' },
        body: {
          kk: 'print(...) экранға мәтін немесе сан шығарады. Бірнеше мәнді үтірмен бөлсең, Python арасына бос орын қояды (мұны sep=" | " арқылы өзгертуге болады). Ал end=" " келесі print-ті жаңа жолға түсірмей жалғайды. # символынан кейінгі мәтін — кодқа әсер етпейтін түсініктеме.',
          ru: 'Функция print(...) печатает данные на экран. Текст всегда берётся в кавычки "текст" или \'текст\', а числа пишутся без кавычек. Аргумент sep меняет разделитель между элементами, а end убирает перенос строки! Всё после решётки # — комментарий для людей, компьютер его игнорирует.',
        },
        codeExample: '# Знакомство с параметрами sep и end\nprint("Python", "2026", "PRO", sep=" -> ")\nprint("Загрузка:", end=" ")\nprint("100%")',
        sampleOutput: 'Python -> 2026 -> PRO\nЗагрузка: 100%',
      },
    ],
    pitfall: {
      wrong: 'print(Салем!)',
      right: 'print("Салем!")',
      explanation: {
        kk: 'Тырнақшасыз жазылған сөзді Python айнымалы атауы деп ойлап, SyntaxError немесе NameError береді!',
        ru: 'Без кавычек Python считает слово именем переменной или функцией — текст ВСЕГДА бери в "кавычки".',
      },
    },
    cheatSheet: [
      { syntax: 'print("Привет")', meaning: { kk: 'Мәтін шығару', ru: 'Вывод строки' } },
      { syntax: 'print("A", "B", sep="-")', meaning: { kk: 'Бөлгішті ауыстыру -> A-B', ru: 'Разделитель -> A-B' } },
      { syntax: 'print("X", end="")', meaning: { kk: 'Келесі жолға көшпеу', ru: 'Без переноса строки' } },
      { syntax: '# комментарий', meaning: { kk: 'Кодқа түсініктеме', ru: 'Комментарий в коде' } },
    ],
    quickQuiz: {
      question: {
        kk: 'Мына код не шығарады?\nprint("A", "B", sep=":")\nprint("C")',
        ru: 'Что точно выведет этот код?\nprint("A", "B", sep=":")\nprint("C")',
      },
      options: [
        { kk: 'A B C', ru: 'A B C' },
        { kk: 'A:B және келесі жолда C', ru: 'A:B на первой строке и C на второй' },
        { kk: 'Қате SyntaxError', ru: 'Ошибку SyntaxError' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'sep=":" бірінші print-те A мен B-ны қос нүктемен біріктіреді, сосын автоматты түрде жаңа жолға түсіп C басылады.',
        ru: 'sep=":" склеил A и B через двоеточие, а стандартный end="\\n" перенёс C на следующую строку.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Үтірмен және sep-пен ойнау', ru: 'Разминка А: Склейка через sep' },
      prompt: {
        kk: 'print("UBT", "SQUAD", "PYTHON", sep="-") командасын жазып, экранға UBT-SQUAD-PYTHON сөзін шығар.',
        ru: 'Выведи одной командой print слова "UBT", "SQUAD", "PYTHON", соединив их дефисом "-" через sep="-".',
      },
      starterCode: '# Замени ?? на правильное значение sep\nprint("UBT", "SQUAD", "PYTHON", sep=" ")',
      solutionCode: 'print("UBT", "SQUAD", "PYTHON", sep="-")',
      tests: [
        { id: 'w1-sep', title: { kk: 'UBT-SQUAD-PYTHON шықты', ru: 'Вывод UBT-SQUAD-PYTHON' }, expectedStdout: ['UBT-SQUAD-PYTHON'] },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Терминал визиткасы', ru: 'Главная миссия: Визитка разработчика' },
      prompt: {
        kk: 'Екі жолдан тұратын таза нәтиже шығар:\n1-жол: System: Python 3.12 (мұнда "System:" және "Python 3.12" екі бөлек print пен end=" " арқылы біріктірілсін!)\n2-жол: PATH | VS Code | Ready (sep=" | " арқылы).',
        ru: 'Выведи ровно 2 строки:\n1-я строка: System: Python 3.12  (объедини два вызова print("System:", end=" ") и print("Python 3.12"))\n2-я строка: PATH | VS Code | Ready  (используя sep=" | ").',
      },
      starterCode:
        '# Главная миссия урока 1:\nprint("System:", end=" ")\n# Выведи "Python 3.12"\n\n# Выведи "PATH", "VS Code", "Ready" с разделителем sep=" | "\n',
      solutionCode:
        'print("System:", end=" ")\nprint("Python 3.12")\nprint("PATH", "VS Code", "Ready", sep=" | ")\n',
      hints: [
        {
          kk: 'Екінші жолға print("Python 3.12"), үшінші жолға print("PATH", "VS Code", "Ready", sep=" | ") жаз.',
          ru: 'Допиши print("Python 3.12") и ниже print("PATH", "VS Code", "Ready", sep=" | ").',
        },
      ],
      tests: [
        {
          id: 'c1-out',
          title: { kk: 'Екі жол дәл сәйкес келеді', ru: 'Точный формат 2 строк с sep и end' },
          expectedStdout: ['System: Python 3.12', 'PATH | VS Code | Ready'],
        },
      ],
    },
  },
  {
    id: 'py-02-memory',
    number: 2,
    worldId: 'w1-jungle',
    free: true,
    xp: 75,
    durationMin: 12,
    sphere: 'core',
    widget: 'ram_boxes',
    title: {
      kk: '2-сабақ · Жады қораптары (RAM), дерек типтері, input() және f-жолдар',
      ru: 'Урок 2 · Коробки памяти RAM: переменные, типы, input() и f-строки',
    },
    subtitle: {
      kk: 'Айнымалы қалай жадыда сақталады, 4 негізгі тип және мәтінді санға айналдыру',
      ru: 'Разбираем int, float, str, bool, функцию type(), ввод input() и конвертацию (Бесплатно)',
    },
    theory: [
      {
        heading: { kk: '1. Айнымалы — жедел жадыдағы (RAM) белгіленген қорап', ru: '1. Что такое переменная в памяти RAM?' },
        body: {
          kk: 'Сен x = 100 дегенде компьютер жедел жадыда ұяшық ашып, оған "x" деген жапсырма жабыстырады. = белгісі математикадағы теңдік емес — бұл «оң жақтағы мәнді сол жақтағы қорапқа САЛУ» командасы! Атау саннан басталмайды (1score болмайды) және бос орынсыз (snake_case) жазылады.',
          ru: 'Когда ты пишешь hero = "Ali", Python выделяет ячейку в оперативной памяти RAM и вешает на неё ярлык hero. Оператор = означает НЕ равенство, а ПРИСВАИВАНИЕ («положи справа в коробку слева»). Имя переменной пишется в snake_case, без пробелов и не начинается с цифры.',
        },
      },
      {
        heading: { kk: '2. 4 негізгі тип және input() тұзағы', ru: '2. Четыре базовых типа данных и ловушка input()' },
        body: {
          kk: 'Python-да 4 базалық тип бар: int (бүтін сан: 42), float (бөлшек сан: 3.14), str (жол/мәтін: "42"), bool (ақиқат/жалған: True / False). Назар аудар: input() қолданушыдан ӘРҚАШАН str (мәтін) алады! Онымен математика жасау үшін міндетті түрде int(input()) немесе float(input()) жаса.',
          ru: 'Запомни 4 главных типа: int (целое число: 140), float (дробное: 99.5), str (строка текста: "140"), bool (флаг True / False). Проверить тип любой коробки можно через type(x). ВАЖНО: input() ВСЕГДА возвращает строку str — чтобы складывать числа, оборачивай её в int() или float()!',
        },
        codeExample: 'age_text = "17"\nage_num = int(age_text)\nprint(age_num + 1, type(age_num))',
        sampleOutput: "18 <class 'int'>",
      },
      {
        heading: { kk: '3. f-жолдар (f"...") — кәсіби форматтау', ru: '3. Магия f-строк: переменные и формулы внутри текста' },
        body: {
          kk: 'Қазіргі Python-да + белгісімен мәтін жалғаудың орнына f"Сәлем, {name}! Балл: {score * 2}" жазады. Жақша { } ішінде тіпті математика мен :.1f (үтірден кейін 1 таңба) жазуға болады.',
          ru: 'В современном Python строки собирают через f"..." — ставь f перед кавычками, а в {фигурных скобках} указывай переменные и выражения. Формат {gpa:.1f} аккуратно округлит дробь при выводе до 1 знака.',
        },
      },
    ],
    pitfall: {
      wrong: 'a = input()\nb = input()\nprint(a + b)  # При вводе 5 и 3 выведет 53!',
      right: 'a = int(input())\nb = int(input())\nprint(a + b)  # Выведет 8!',
      explanation: {
        kk: '"5" + "3" мәтін ретінде жалғанып "53" шығарады. Алдымен int() жаз!',
        ru: 'Сложение двух строк "5" + "3" склеивает их в "53" (конкатенация), а не складывает числа!',
      },
    },
    cheatSheet: [
      { syntax: 'x = int(input())', meaning: { kk: 'Бүтін сан оқу', ru: 'Ввод целого числа' } },
      { syntax: 'y = float("3.5")', meaning: { kk: 'Бөлшек санға айналдыру', ru: 'Перевод в дробь float' } },
      { syntax: 'f"{val:.2f}"', meaning: { kk: '2 таңбаға дейін дөңгелектеу', ru: 'Вывод с 2 знаками после точки' } },
      { syntax: 'type(x)', meaning: { kk: 'Дерек типін тексеру', ru: 'Узнать тип переменной' } },
    ],
    quickQuiz: {
      question: {
        kk: 'x = "10"\ny = 5\nprint(x * 2) және print(int(x) + y) не шығарады?',
        ru: 'Что выведет код:\nx = "10"\nprint(x * 2, int(x) + 5)',
      },
      options: [
        { kk: '20 15', ru: '20 15' },
        { kk: '1010 15', ru: '1010 15' },
        { kk: 'Қате TypeError', ru: 'Ошибку TypeError' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Жолды санға көбейту ("10" * 2) оны 2 рет қайталайды ("1010"), ал int("10") + 5 = 15 береді!',
        ru: 'Умножение строки "10" * 2 дублирует текст ("1010"), а int("10") превращает строку в число 10 -> 15!',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Коробкаларды ауыстыру', ru: 'Разминка А: Обмен переменных и сумма' },
      prompt: {
        kk: 'Кірістен екі бүтін сан оқы: a = int(input()) және b = int(input()). Экранға f"Sum={a + b}" форматында шығар.',
        ru: 'Считай два целых числа a и b через int(input()) и выведи строку f"Sum={a + b}".',
      },
      defaultInputs: ['15', '25'],
      starterCode: 'a = int(input())\nb = int(input())\n# Выведи f"Sum={...}"\n',
      solutionCode: 'a = int(input())\nb = int(input())\nprint(f"Sum={a + b}")\n',
      tests: [
        { id: 'w2-1', title: { kk: '15 + 25 -> Sum=40', ru: 'Ввод 15 и 25 -> Sum=40' }, inputs: ['15', '25'], expectedStdout: ['Sum=40'] },
        { id: 'w2-2', title: { kk: '7 + 3 -> Sum=10', ru: 'Ввод 7 и 3 -> Sum=10' }, inputs: ['7', '3'], expectedStdout: ['Sum=10'] },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Бағдарламашы калькуляторы', ru: 'Главная миссия: Карточка героя и XP-баланс' },
      prompt: {
        kk: 'Үш кірісті оқы:\n1) hero = input() (ойыншы аты, str)\n2) base_xp = int(input()) (бастапқы тәжірибе, int)\n3) boost = float(input()) (көбейткіш, float)\nTotal = round(base_xp * boost, 1) есептеп, дәл мына үлгіде шығар:\nPlayer: Ali | XP: 150.0',
        ru: 'Считай 3 значения с входа:\n1) name = input() (строка)\n2) base_xp = int(input()) (целое)\n3) boost = float(input()) (дробное)\nВычисли total = base_xp * boost и выведи в одну строку через f-строку:\nPlayer: Ali | XP: 150.0  (используй {total:.1f}).',
      },
      defaultInputs: ['Ali', '100', '1.5'],
      starterCode:
        'name = input()\nbase_xp = int(input())\nboost = float(input())\n\n# Вычисли total и выведи f"Player: {name} | XP: {total:.1f}"\n',
      solutionCode:
        'name = input()\nbase_xp = int(input())\nboost = float(input())\ntotal = base_xp * boost\nprint(f"Player: {name} | XP: {total:.1f}")\n',
      hints: [
        {
          kk: 'total = base_xp * boost деп есептеп, print(f"Player: {name} | XP: {total:.1f}") жаз.',
          ru: 'Напиши total = base_xp * boost и ниже print(f"Player: {name} | XP: {total:.1f}").',
        },
      ],
      tests: [
        {
          id: 'c2-1',
          title: { kk: 'Ali, 100, 1.5 -> Player: Ali | XP: 150.0', ru: 'Тест Ali, 100, 1.5' },
          inputs: ['Ali', '100', '1.5'],
          expectedStdout: ['Player: Ali | XP: 150.0'],
        },
        {
          id: 'c2-2',
          title: { kk: 'Dana, 80, 1.25 -> Player: Dana | XP: 100.0', ru: 'Тест Dana, 80, 1.25' },
          inputs: ['Dana', '80', '1.25'],
          expectedStdout: ['Player: Dana | XP: 100.0'],
        },
      ],
    },
  },

  /* ═══════════ WORLD 2: ПЕРЕКРЁСТОК ЛОГИКИ (PRO LESSONS 3–5) ═══════════ */
  {
    id: 'py-03-operators',
    number: 3,
    worldId: 'w2-crossroads',
    free: false,
    xp: 85,
    durationMin: 10,
    sphere: 'core',
    widget: 'if_gate',
    title: {
      kk: '3-сабақ · Математика (+, //, %, **) және логика (and, or, not)',
      ru: 'Урок 3 · Программистская математика (//, %, **) и булева логика',
    },
    subtitle: {
      kk: 'Сағат пен минутқа бөлу, жұп/тақты тексеру және күрделі логикалық сүзгілер',
      ru: 'Деление нацело //, остаток %, возведение в степень ** и цепочки and / or / not',
    },
    theory: [
      {
        heading: { kk: '1. Кәдімгі бөлу /, бүтін бөлу // және қалдық %', ru: '1. Разница между /, // и % (остаток от деления)' },
        body: {
          kk: 'Python-да 10 / 2 ӘРҚАШАН float (5.0) береді! Бүтін сан алу үшін // қолданамыз: 17 // 5 = 3. Ал % қалдықты береді: 17 % 5 = 2. Жұп санды тексерудің ең басты тәсілі: n % 2 == 0. Минутты сағат пен минутқа айналдыру: 135 // 60 = 2 сағат, 135 % 60 = 15 минут!',
          ru: 'Обычное деление / в Python ВСЕГДА возвращает дробь (10 / 2 == 5.0). Целочисленное // берёт целую часть (135 // 60 == 2 часа), а % берёт остаток (135 % 60 == 15 минут). Также x % 2 == 0 проверяет чётность числа.',
        },
        codeExample: 'mins = 145\nprint(f"{mins // 60} ч {mins % 60} мин")\nprint("2**10 =", 2 ** 10)',
        sampleOutput: '2 ч 25 мин\n2**10 = 1024',
      },
      {
        heading: { kk: '2. Логикалық операторлар and, or, not және қос теңсіздік', ru: '2. Булева алгебра: and, or, not и двойные сравнения' },
        body: {
          kk: 'and — екі шарт та рас болуы керек. or — кемінде біреуі рас болса жеткілікті. not — мәнді керісінше аударады. Python-да математикадағыдай 0 <= x <= 140 деп тікелей жазуға болады!',
          ru: 'and требует истинности ОБОИХ условий, or — ХОТЯ БЫ ОДНОГО, а not инвертирует результат. Приятный бонус Python: цепочки вроде 0 <= score <= 140 работают прямо как в учебнике математики!',
        },
      },
    ],
    pitfall: {
      wrong: 'if x = 10:   # Ошибка SyntaxError!',
      right: 'if x == 10:  # Двойное равно для сравнения!',
      explanation: {
        kk: '= сақтау үшін, ал == екі мәнді салыстыру үшін қолданылады.',
        ru: 'Одинарное = присваивает значение, а двойное == сравнивает два значения!',
      },
    },
    cheatSheet: [
      { syntax: 'a // b', meaning: { kk: 'Бүтін бөлу', ru: 'Целая часть деления' } },
      { syntax: 'a % b', meaning: { kk: 'Бөлуден қалдық', ru: 'Остаток от деления' } },
      { syntax: 'a ** b', meaning: { kk: 'Дәрежеге шығару', ru: 'Возведение в степень' } },
      { syntax: '0 <= x <= 100', meaning: { kk: 'Аралықты тексеру', ru: 'Проверка диапазона' } },
    ],
    quickQuiz: {
      question: {
        kk: 'True or False and False өрнегі неге тең? (and басымдығы or-дан жоғары)',
        ru: 'Чему равно True or False and False? (Подсказка: приоритет and выше чем or)',
      },
      options: [
        { kk: 'False', ru: 'False' },
        { kk: 'True', ru: 'True' },
        { kk: 'None', ru: 'None' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Алдымен False and False = False орындалады, содан кейін True or False = True!',
        ru: 'Сначала вычисляется False and False (False), а затем True or False даёт True.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Секунд конвертері', ru: 'Разминка А: Секунды в минуты и секунды' },
      prompt: {
        kk: 's = int(input()) секунд берілген. Экранға f"{s // 60}:{s % 60}" форматында шығар.',
        ru: 'Дано s = int(input()) секунд. Выведи f"{s // 60}m {s % 60}s".',
      },
      defaultInputs: ['195'],
      starterCode: 's = int(input())\n# Выведи f"{...}m {...}s"\n',
      solutionCode: 's = int(input())\nprint(f"{s // 60}m {s % 60}s")\n',
      tests: [
        { id: 'w3-1', title: { kk: '195с -> 3m 15s', ru: '195 секунд -> 3m 15s' }, inputs: ['195'], expectedStdout: ['3m 15s'] },
        { id: 'w3-2', title: { kk: '60с -> 1m 0s', ru: '60 секунд -> 1m 0s' }, inputs: ['60'], expectedStdout: ['1m 0s'] },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Квестке кіру рұқсаты', ru: 'Главная миссия: Логический шлюз доступа' },
      prompt: {
        kk: 'can_enter(level, has_key, is_banned) функциясын жаз.\nРұқсат (True) беріледі, ЕГЕР:\n• пайдаланушы бұғатталмаған (not is_banned) ЖӘНЕ\n• деңгейі кемінде 5 (level >= 5) НЕМЕСЕ қолында кілті бар (has_key).\nФункция bool (True/False) қайтарсын.',
        ru: 'Напиши функцию can_enter(level, has_key, is_banned), возвращающую True или False.\nДоступ разрешён ТОЛЬКО если:\n• игрок НЕ забанен (not is_banned), И\n• его level >= 5 ИЛИ есть ключ has_key == True.\nОсторожно со скобками приоритета (and vs or)!',
      },
      starterCode:
        'def can_enter(level, has_key, is_banned):\n    # Обрати внимание на скобки вокруг (level >= 5 or has_key)\n    return False\n\nprint(can_enter(3, True, False))\n',
      solutionCode:
        'def can_enter(level, has_key, is_banned):\n    return (not is_banned) and (level >= 5 or has_key)\n\nprint(can_enter(3, True, False))\n',
      hints: [
        {
          kk: '(not is_banned) and (level >= 5 or has_key) жазып, жақшаларды дұрыс қой.',
          ru: 'Используй скобки: return (not is_banned) and (level >= 5 or has_key)',
        },
      ],
      tests: [
        { id: 'c3-1', title: { kk: 'Кілтпен кіру', ru: 'Уровень 3 с ключом -> True' }, appendCode: 'assert can_enter(3, True, False) == True' },
        { id: 'c3-2', title: { kk: 'Забан алғанда кірмеу', ru: 'Забаненный даже с уровнем 10 -> False' }, appendCode: 'assert can_enter(10, True, True) == False' },
        { id: 'c3-3', title: { kk: 'Деңгей 4, кілт жоқ -> False', ru: 'Уровень 4 без ключа -> False' }, appendCode: 'assert can_enter(4, False, False) == False' },
      ],
    },
  },
  {
    id: 'py-04-conditions',
    number: 4,
    worldId: 'w2-crossroads',
    free: false,
    xp: 90,
    durationMin: 11,
    sphere: 'core',
    widget: 'if_gate',
    title: {
      kk: '4-сабақ · Шартты тармақтар if / elif / else және 4 бос орын ережесі',
      ru: 'Урок 4 · Ветвления if / elif / else, отступы 4 пробела и тернарный выбор',
    },
    subtitle: {
      kk: 'Бағдарлама тармақтары, иерархиялық шегіністер және бір жолды шарт',
      ru: 'Как строить каскад проверок без лишнего кода и не попадать в IndentationError',
    },
    theory: [
      {
        heading: { kk: '1. Неге elif бірнеше if-тен артық?', ru: '1. Почему if / elif / else надёжнее нескольких if подряд?' },
        body: {
          kk: 'Егер 3 бөлек if жазсаң, Python үшеуін де тексереді. Ал if -> elif -> else шынжырында ТЕК БІРІНШІ сәйкес келген тармақ орындалады да, қалғандарын өткізіп жібереді!',
          ru: 'Если написать три отдельных if, Python проверит каждый из них. В связке if -> elif -> else сработает ТОЛЬКО ПЕРВАЯ истинная ветка сверху вниз! Не забудь двоеточие (:) после каждого условия и ровно 4 пробела внутри блока.',
        },
        codeExample: 'score = 128\nrank = "PRO" if score >= 120 else "BASE"\nprint(rank)',
        sampleOutput: 'PRO',
      },
      {
        heading: { kk: '2. Ішкі шарттар (Nested if) және тернарлық оператор', ru: '2. Вложенные проверки и однострочный выбор' },
        body: {
          kk: 'Кейде 1 жолға сыятын қысқа таңдау керек болады: status = "Pass" if score >= 50 else "Fail". Ал күрделі логикада if ішінде тағы бір 8 бос орындық if жазуға болады.',
          ru: 'Простой выбор удобно писать в одну строку: status = "ОК" if x > 0 else "NO". Для многоуровневой логики пиши вложенный if с отступом 8 пробелов.',
        },
      },
    ],
    pitfall: {
      wrong: 'if n >= 50:\n    grade = "C"\nelif n >= 90:\n    grade = "A"  # Сюда НИКОГДА не дойдёт при n=95!',
      right: 'if n >= 90:\n    grade = "A"\nelif n >= 50:\n    grade = "C"',
      explanation: {
        kk: 'Тармақтарды ӘРҚАШАН ең қатал шарттан (90-нан) бастап төмен қарай жаз!',
        ru: 'Всегда ставь самое строгое (верхнее) условие первым, иначе первое условие >= 50 перехватит даже 95!',
      },
    },
    cheatSheet: [
      { syntax: 'if cond:\n    ...', meaning: { kk: 'Бастапқы шарт', ru: 'Первая проверка' } },
      { syntax: 'elif cond2:\n    ...', meaning: { kk: 'Әйтпесе егер', ru: 'Иначе если' } },
      { syntax: 'else:\n    ...', meaning: { kk: 'Басқа барлық жағдайда', ru: 'Во всех остальных случаях' } },
      { syntax: 'a if cond else b', meaning: { kk: 'Қысқа тернарлық өрнек', ru: 'Тернарный оператор в 1 строку' } },
    ],
    quickQuiz: {
      question: {
        kk: 'Бағдарламада\nx = 15\nif x > 10: a = "Big"\nelif x > 5: a = "Mid"\nelse: a = "Low"\na неге тең?',
        ru: 'Какое значение получит a для x = 15?\nif x > 10: a = "Big"\nelif x > 5: a = "Mid"\nelse: a = "Low"',
      },
      options: [
        { kk: '"Big"', ru: '"Big"' },
        { kk: '"Mid"', ru: '"Mid"' },
        { kk: '"BigMid"', ru: '"BigMid"' },
      ],
      answerIndex: 0,
      explanation: {
        kk: 'Бірінші шарт (15 > 10) ақиқат болғандықтан, elif пен else тіпті тексерілмейді.',
        ru: 'Сработала самая первая ветка x > 10, поэтому elif даже не проверялся.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Жұп па, тақ па?', ru: 'Разминка А: Чётное или нечётное' },
      prompt: {
        kk: 'n = int(input()) оқы. Жұп болса "EVEN", тақ болса "ODD" шығар.',
        ru: 'Считай целое число n = int(input()). Выведи "EVEN", если оно чётное, и "ODD", если нечётное.',
      },
      defaultInputs: ['42'],
      starterCode: 'n = int(input())\n# Проверь n % 2 == 0\n',
      solutionCode: 'n = int(input())\nprint("EVEN" if n % 2 == 0 else "ODD")\n',
      tests: [
        { id: 'w4-1', title: { kk: '42 -> EVEN', ru: '42 -> EVEN' }, inputs: ['42'], expectedStdout: ['EVEN'] },
        { id: 'w4-2', title: { kk: '7 -> ODD', ru: '7 -> ODD' }, inputs: ['7'], expectedStdout: ['ODD'] },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Күш-қуат деңгейі және Грант', ru: 'Главная миссия: Классификатор баллов ЕНТ' },
      prompt: {
        kk: 'classify_unt(score) функциясын жаз:\n• Егер score < 0 немесе score > 140 -> "INVALID"\n• Егер score >= 125 -> "ALASH GRANT"\n• Егер score >= 95 -> "GRANT"\n• Егер score >= 50 -> "PASSED"\n• Әйтпесе -> "RETRY" сөзін қайтар.',
        ru: 'Реализуй функцию classify_unt(score):\n• Если score < 0 или score > 140 -> вернуть "INVALID"\n• Если score >= 125 -> вернуть "ALASH GRANT"\n• Если score >= 95 -> вернуть "GRANT"\n• Если score >= 50 -> вернуть "PASSED"\n• Иначе -> вернуть "RETRY".',
      },
      starterCode:
        'def classify_unt(score):\n    # Расставь проверки от 140 и 125 вниз\n    pass\n\nprint(classify_unt(130))\n',
      solutionCode:
        'def classify_unt(score):\n    if score < 0 or score > 140:\n        return "INVALID"\n    elif score >= 125:\n        return "ALASH GRANT"\n    elif score >= 95:\n        return "GRANT"\n    elif score >= 50:\n        return "PASSED"\n    else:\n        return "RETRY"\n\nprint(classify_unt(130))\n',
      hints: [
        {
          kk: 'Ең алдымен score < 0 or score > 140 екенін тексер, сосын >= 125, >= 95, >= 50.',
          ru: 'Первой проверь валидацию границ < 0 or > 140, затем по убыванию порогов.',
        },
      ],
      tests: [
        { id: 'c4-inv', title: { kk: '150 және -5 -> INVALID', ru: 'Выход за 0..140 -> INVALID' }, appendCode: 'assert classify_unt(150) == "INVALID" and classify_unt(-5) == "INVALID"' },
        { id: 'c4-top', title: { kk: '130 -> ALASH GRANT', ru: '130 -> ALASH GRANT' }, appendCode: 'assert classify_unt(130) == "ALASH GRANT"' },
        { id: 'c4-mid', title: { kk: '100 -> GRANT, 60 -> PASSED, 40 -> RETRY', ru: 'Проверка всех остальных порогов' }, appendCode: 'assert classify_unt(100) == "GRANT" and classify_unt(60) == "PASSED" and classify_unt(40) == "RETRY"' },
      ],
    },
  },
  {
    id: 'py-05-quest-boss',
    number: 5,
    worldId: 'w2-crossroads',
    free: false,
    xp: 120,
    durationMin: 12,
    sphere: 'core',
    isBoss: true,
    widget: 'if_gate',
    title: {
      kk: '5-сабақ · Босс: RPG Шайқас және Банктік Скоринг қозғалтқышы ⚔️',
      ru: 'Урок 5 · Босс Мира 2: Движок решений RPG и Кибер-Банка ⚔️',
    },
    subtitle: {
      kk: 'Бірінші және екінші әлем білімін біріктіру: шайқас есебі және шешім қабылдау',
      ru: 'Контрольный проект первых двух миров: расчёт урона с критом, защитой и бонусом',
    },
    theory: [
      {
        heading: { kk: 'Ережелер жүйесін құру (Decision Engine)', ru: 'Как проектировать движок правил в играх и финтехе' },
        body: {
          kk: 'Нағыз ойындарда соққы күші бірнеше шартқа байланысты: базалық шабуыл + крит (егер энергия >= 80 болса 1.5x) - қарсылас қалқаны (defense), және зиян ешқашан 0-ден төмен болмауы тиіс (max(0, ...)). Дәл осы тәсіл банктерде несие скорингінде қолданылады.',
          ru: 'В реальном геймдеве и финтехе решение складывается из нескольких слоёв: базовое значение, множитель критического события и защита границы через max(0, dmg) — чтобы лечение не превращалось в отрицательный урон.',
        },
        codeExample: 'dmg = 40\ncrit = True\nfinal = int(dmg * (1.5 if crit else 1.0))\nprint("Урон:", final)',
        sampleOutput: 'Урон: 60',
      },
    ],
    pitfall: {
      wrong: 'raw = atk - defense\nreturn raw  # Если defense > atk, вернёт -15 вместо 0!',
      right: 'return max(0, atk - defense)',
      explanation: {
        kk: 'Зиян теріс сан бола алмайды — max(0, ...) арқылы шектеу қою керек.',
        ru: 'Защита не может «лечить» врага при уроне — ограничивай низ функцией max(0, ...).',
      },
    },
    cheatSheet: [
      { syntax: 'max(0, x)', meaning: { kk: 'Мәнді 0-ден төмен түсірмеу', ru: 'Не опускаться ниже нуля' } },
      { syntax: 'round(val)', meaning: { kk: 'Ең жақын бүтінге дөңгелектеу', ru: 'Округление до целого' } },
    ],
    quickQuiz: {
      question: {
        kk: 'atk = 50, is_crit = True (x1.5), defense = 20 болса, max(0, round(atk * 1.5) - defense) нешеге тең?',
        ru: 'Если atk = 50, крит x1.5, а defense = 20, чему равен итоговый урон?',
      },
      options: [
        { kk: '55', ru: '55' },
        { kk: '75', ru: '75' },
        { kk: '45', ru: '45' },
      ],
      answerIndex: 0,
      explanation: {
        kk: '50 * 1.5 = 75, сосын 75 - 20 = 55.',
        ru: '50 * 1.5 = 75 урона, минус 20 брони = 55.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Бос орынсыз квиз-көмекші', ru: 'Разминка А: Защита от отрицательного баланса' },
      prompt: {
        kk: 'spend(balance, cost) функциясын жаз: егер ақша жетсе (balance >= cost), жаңа қалдықты қайтар, жетпесе "LOW BALANCE" жолын қайтар.',
        ru: 'Напиши spend(balance, cost): если balance >= cost — верни остаток balance - cost, иначе верни строку "LOW BALANCE".',
      },
      starterCode: 'def spend(balance, cost):\n    pass\n\nprint(spend(100, 40))\n',
      solutionCode:
        'def spend(balance, cost):\n    if balance >= cost:\n        return balance - cost\n    return "LOW BALANCE"\n\nprint(spend(100, 40))\n',
      tests: [
        { id: 'w5-1', title: { kk: '100 - 40 -> 60', ru: '100 - 40 -> 60' }, appendCode: 'assert spend(100, 40) == 60' },
        { id: 'w5-2', title: { kk: '30 - 50 -> LOW BALANCE', ru: 'Недостаточно средств' }, appendCode: 'assert spend(30, 50) == "LOW BALANCE"' },
      ],
    },
    challenge: {
      title: { kk: 'Босс-миссия: Крит-соққы калькуляторы calc_damage', ru: 'Босс-миссия: Формула боя calc_damage' },
      prompt: {
        kk: 'calc_damage(atk, armor, energy) функциясын жаз:\n1) Егер energy >= 80 болса, крит іске қосылады -> шабуыл 1.5 еселенеді (кәдімгі жағдайда 1.0).\n2) Көбейтілген шабуылды int(...) немесе round(...) арқылы бүтін етіп, одан armor-ды азайт.\n3) Нәтиже 0-ден кем болмасын: max(0, ...) қайтар.',
        ru: 'Реализуй calc_damage(atk, armor, energy):\n1) Если energy >= 80, срабатывает крит x1.5 (иначе x1.0).\n2) Округли атаку (round(atk * mult)), вычти armor.\n3) Верни не меньше 0: max(0, ...).',
      },
      starterCode:
        'def calc_damage(atk, armor, energy):\n    # Шаг 1: выбери множитель 1.5 или 1.0\n    # Шаг 2: отними броню и верни max(0, ...)\n    pass\n\nprint(calc_damage(50, 20, 85))\n',
      solutionCode:
        'def calc_damage(atk, armor, energy):\n    mult = 1.5 if energy >= 80 else 1.0\n    dmg = round(atk * mult) - armor\n    return max(0, dmg)\n\nprint(calc_damage(50, 20, 85))\n',
      hints: [
        {
          kk: 'mult = 1.5 if energy >= 80 else 1.0; return max(0, round(atk * mult) - armor)',
          ru: 'Формула в две строки: mult = 1.5 if energy >= 80 else 1.0, затем return max(0, round(atk * mult) - armor).',
        },
      ],
      tests: [
        { id: 'c5-crit', title: { kk: 'Крит кезінде 50, armor=20, e=85 -> 55', ru: 'Крит 50 * 1.5 - 20 = 55' }, appendCode: 'assert calc_damage(50, 20, 85) == 55' },
        { id: 'c5-norm', title: { kk: 'Кәдімгі соққы e=40 -> 30', ru: 'Обычный удар при energy=40 -> 30' }, appendCode: 'assert calc_damage(50, 20, 40) == 30' },
        { id: 'c5-zero', title: { kk: 'Қалқан үлкен болса -> 0', ru: 'Мощная броня блокирует до 0' }, appendCode: 'assert calc_damage(10, 99, 50) == 0' },
      ],
    },
  },
];
