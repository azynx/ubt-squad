import type { PythonLesson } from '../types';

export const LESSONS_WORLDS_5_TO_8: PythonLesson[] = [
  /* ═══════════ WORLD 5: ЦИТАДЕЛЬ АРХИТЕКТУРЫ (LESSONS 12–14) ═══════════ */
  {
    id: 'py-12-functions',
    number: 12,
    worldId: 'w5-citadel',
    free: false,
    xp: 110,
    durationMin: 12,
    sphere: 'core',
    widget: 'oop_blueprint',
    title: {
      kk: '12-сабақ · Функциялар (def), return vs print, әдепкі мәндер және Рекурсия',
      ru: 'Урок 12 · Функции def, return vs print, аргументы и Рекурсия',
    },
    subtitle: {
      kk: 'Қайта қолданылатын блоктар, локалды айнымалылар және өзін-өзі шақыратын функция',
      ru: 'В чём пропасть между print и return, локальные области видимости и классическая рекурсия',
    },
    theory: [
      {
        heading: { kk: '1. print() пен return арасындағы ЕҢ ҮЛКЕН айырмашылық', ru: '1. Главное непонимание новичков: return против print()' },
        body: {
          kk: 'print() тек экранға мәтін көрсетіп жоғалады — оны басқа формулада қолдана алмайсың! Ал return — функцияның НӘТИЖЕСІН шақырған жерге қайтарады (add(2, 3) * 10 == 50). Рекурсияда функция өзін шақырады: тоқтату шарты (base case) болмаса шексіз жалғасады!',
          ru: 'print() просто рисует буквы на экране, а функция при этом возвращает None! Настоящее значение даёт ТОЛЬКО return: тогда результат можно сохранить в переменную (x = square(5)) и передать дальше. А рекурсивная функция вызывает сама себя, уменьшая задачу до базового условия (n <= 1).',
        },
        codeExample: 'def power(base, exp=2):\n    return base ** exp\n\nprint(power(5), power(2, 5))',
        sampleOutput: '25 32',
      },
    ],
    pitfall: {
      wrong: 'def add(a, b):\n    print(a + b)\n\nx = add(2, 3) + 10  # TypeError: NoneType + int!',
      right: 'def add(a, b):\n    return a + b\n\nx = add(2, 3) + 10  # 15!',
      explanation: {
        kk: 'Егер return болмаса, функция None қайтарады да, оған 10 қосу қате береді.',
        ru: 'Без return функция возвращает None, и к нему нельзя ничего прибавить.',
      },
    },
    cheatSheet: [
      { syntax: 'def f(x, k=1):', meaning: { kk: 'Әдепкі параметрі бар функция', ru: 'Функция с параметром по умолчанию' } },
      { syntax: 'return res', meaning: { kk: 'Мәнді қайтару және шығу', ru: 'Вернуть результат и выйти' } },
    ],
    quickQuiz: {
      question: { kk: 'Егер рекурсивті функцияда базалық тоқтау шарты (base case) болмаса не болады?', ru: 'Что произойдёт, если у рекурсивной функции нет базового условия выхода?' },
      options: [
        { kk: '0 қайтарады', ru: 'Вернёт 0' },
        { kk: 'Шексіз шақырудан кейін RecursionError шығады', ru: 'Переполнение стека (RecursionError)' },
        { kk: 'Автоматты түрде тоқтайды', ru: 'Остановится после 1 шага' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Тоқтайтын шартсыз функция жады таусылғанша өзін шақыра береді.',
        ru: 'Без базового условия стек вызовов переполняется.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Әдепкі жеңілдігі бар баға', ru: 'Разминка А: Скидка по умолчанию' },
      prompt: {
        kk: 'apply_discount(price, percent=10) функциясын жаз: бағадан percent% шегеріп, round(...) арқылы бүтін нәтиже қайтар.',
        ru: 'Напиши apply_discount(price, percent=10): уменьши price на percent процентов и верни round(...).',
      },
      starterCode: 'def apply_discount(price, percent=10):\n    pass\n\nprint(apply_discount(1000))\n',
      solutionCode: 'def apply_discount(price, percent=10):\n    return round(price * (100 - percent) / 100)\n\nprint(apply_discount(1000))\n',
      tests: [
        { id: 'w12-1', title: { kk: '1000, 10% -> 900', ru: 'По умолчанию 10% -> 900' }, appendCode: 'assert apply_discount(1000) == 900' },
        { id: 'w12-2', title: { kk: '1000, 25% -> 750', ru: 'Передано 25% -> 750' }, appendCode: 'assert apply_discount(1000, 25) == 750' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Рекурсивті Фибоначчи және Факториал', ru: 'Главная миссия: Рекурсия Фибоначчи' },
      prompt: {
        kk: 'fib(n) рекурсивті функциясын жаз (n >= 0):\nfib(0) = 0, fib(1) = 1, fib(n) = fib(n-1) + fib(n-2).',
        ru: 'Реализуй рекурсивную функцию fib(n) для n >= 0:\nfib(0) = 0, fib(1) = 1, fib(n) = fib(n - 1) + fib(n - 2).',
      },
      starterCode: 'def fib(n):\n    if n <= 1:\n        return n\n    # Рекурсивный вызов\n\nprint(fib(7))\n',
      solutionCode: 'def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(7))\n',
      hints: [
        { kk: 'return fib(n - 1) + fib(n - 2)', ru: 'Верни сумму fib(n - 1) + fib(n - 2).' },
      ],
      tests: [
        { id: 'c12-1', title: { kk: 'Базалық мәндер 0 және 1', ru: 'fib(0)==0 и fib(1)==1' }, appendCode: 'assert fib(0) == 0 and fib(1) == 1' },
        { id: 'c12-2', title: { kk: 'fib(7) == 13 и fib(8) == 21', ru: 'fib(7) == 13 и fib(8) == 21' }, appendCode: 'assert fib(7) == 13 and fib(8) == 21' },
      ],
    },
  },
  {
    id: 'py-13-errors-modules',
    number: 13,
    worldId: 'w5-citadel',
    free: false,
    xp: 115,
    durationMin: 11,
    sphere: 'core',
    widget: 'oop_blueprint',
    title: {
      kk: '13-сабақ · Қателерден қорғау (try / except), math, random және pip',
      ru: 'Урок 13 · Защита от сбоев try / except, модули math, random и pip',
    },
    subtitle: {
      kk: 'Бағдарлама құламас үшін қателерді ұстау және дайын кітапханаларды қосу',
      ru: 'Пишем неубиваемый код через try/except и разбираем модули + установку библиотек pip',
    },
    theory: [
      {
        heading: { kk: '1. try / except — қауіпсіздік жастығы', ru: '1. try / except — подушка безопасности программы' },
        body: {
          kk: 'Егер пайдаланушы сан орнына "абв" жазса, int("абв") бағдарламаны тоқтатады. Ал try: ішіндегі кодта қате шықса, Python құламай, бірден except: блогын орындайды!',
          ru: 'Когда пользователь вводит текст вместо числа или делит на ноль, обычная программа падает. Блок try: ... except: перехватывает сбой и позволяет вежливо вернуть запасное значение.',
        },
        codeExample: 'import math\ntry:\n    val = int("not_a_number")\nexcept:\n    val = 0\nprint("Safe val:", val, "sqrt(25):", math.sqrt(25))',
        sampleOutput: 'Safe val: 0 sqrt(25): 5.0',
      },
      {
        heading: { kk: '2. Дайын модульдер және pip install', ru: '2. Модули import math, random и мир библиотек pip' },
        body: {
          kk: 'Өзіңе қажет нәрсені нөлден жазба: математика үшін import math, кездейсоқ сандар үшін import random бар. Ал компьютерде Pygame (ойындар) немесе Aiogram (Telegram боттар) қосу үшін терминалда pip install pygame жазады!',
          ru: 'Не изобретай велосипед: в стандартной поставке Python уже есть math и random. А внешние пакеты (pygame для игр, aiogram для Telegram-ботов, pandas для данных) ставятся на ПК одной командой в терминале: pip install <пакет>.',
        },
      },
    ],
    pitfall: {
      wrong: 'n = int(input())  # Если придёт "abc" — программа упала!',
      right: 'try:\n    n = int(input())\nexcept:\n    n = 0',
      explanation: {
        kk: 'Сырттан келетін кірістерді try/except ішіне орау — кәсіби стандарт.',
        ru: 'Ненадёжный ввод лучше оборачивать в try/except.',
      },
    },
    cheatSheet: [
      { syntax: 'try: ... except: ...', meaning: { kk: 'Қатені ұстап қалу', ru: 'Безопасный перехват сбоя' } },
      { syntax: 'import math', meaning: { kk: 'math.sqrt, math.pi қосу', ru: 'Подключить модуль математики' } },
      { syntax: 'pip install pygame', meaning: { kk: 'ПК-ге кітапхана орнату', ru: 'Установка пакета на компьютер' } },
    ],
    quickQuiz: {
      question: { kk: 'Нақты компьютерде жаңа Python кітапханасын (мысалы pygame) орнату командасы қайсы?', ru: 'Какой командой в терминале на ПК устанавливают стороннюю библиотеку (например, aiogram или pygame)?' },
      options: [
        { kk: 'import install pygame', ru: 'import install pygame' },
        { kk: 'pip install pygame', ru: 'pip install pygame' },
        { kk: 'print("pygame")', ru: 'print("pygame")' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'pip — Python-ның ресми пакет менеджері.',
        ru: 'pip — стандартный пакетный менеджер Python.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Қауіпсіз бөлу safe_div', ru: 'Разминка А: Безопасное деление' },
      prompt: {
        kk: 'safe_div(a, b) функциясын жаз: try ішінде a / b қайтар, егер b == 0 болып қате туса except ішінде None қайтар.',
        ru: 'Напиши функцию safe_div(a, b): верни a / b в блоке try, а при делении на ноль (except) верни None.',
      },
      starterCode: 'def safe_div(a, b):\n    try:\n        return a / b\n    except:\n        # Что вернуть при ошибке?\n        pass\n\nprint(safe_div(10, 0))\n',
      solutionCode: 'def safe_div(a, b):\n    try:\n        return a / b\n    except:\n        return None\n\nprint(safe_div(10, 0))\n',
      tests: [
        { id: 'w13-1', title: { kk: '10/2 == 5.0', ru: '10 / 2 == 5.0' }, appendCode: 'assert safe_div(10, 2) == 5.0' },
        { id: 'w13-2', title: { kk: '10/0 == None', ru: '10 / 0 -> None без падения' }, appendCode: 'assert safe_div(10, 0) is None' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Гипотенуза + Қауіпсіз парсер', ru: 'Главная миссия: Сумма корректных чисел списка' },
      prompt: {
        kk: 'sum_valid_ints(items) функциясын жаз:\nІшінде саны да, қате сөзі де аралас жолдар тізімі берілген (мысалы ["10", "abc", "25", "-5"]).\ntry / except қолданып, тек дұрыс int-ке айналатын сандардың қосындысын есептеп қайтар (мысалда -> 30).',
        ru: 'Напиши функцию sum_valid_ints(items):\nДан список строк, где перемешаны числа и мусор: ["10", "abc", "25", "-5"].\nЧерез цикл + try/except просуммируй только те элементы, которые переводятся в int(), и верни общую сумму (для примера -> 30).',
      },
      starterCode:
        'def sum_valid_ints(items):\n    total = 0\n    for raw in items:\n        try:\n            total += int(raw)\n        except:\n            pass\n    return total\n\nprint(sum_valid_ints(["10", "abc", "25", "-5"]))\n',
      solutionCode:
        'def sum_valid_ints(items):\n    total = 0\n    for raw in items:\n        try:\n            total += int(raw)\n        except:\n            pass\n    return total\n\nprint(sum_valid_ints(["10", "abc", "25", "-5"]))\n',
      hints: [
        { kk: 'Алдын ала жазылған үлгіні тексер де іске қос — ол 100% дайын!', ru: 'Скелет уже почти готов — посмотри как try/except игнорирует мусор и запусти тесты!' },
      ],
      tests: [
        { id: 'c13-1', title: { kk: '["10", "abc", "25", "-5"] -> 30', ru: 'Смешанный список -> 30' }, appendCode: 'assert sum_valid_ints(["10", "abc", "25", "-5"]) == 30' },
        { id: 'c13-2', title: { kk: 'Тек қате сөздер -> 0', ru: 'Только мусор -> 0' }, appendCode: 'assert sum_valid_ints(["x", "y"]) == 0' },
      ],
    },
  },
  {
    id: 'py-14-oop-classes',
    number: 14,
    worldId: 'w5-citadel',
    free: false,
    xp: 125,
    durationMin: 13,
    sphere: 'core',
    widget: 'oop_blueprint',
    title: {
      kk: '14-сабақ · ООП шебері: class, __init__, self және нысандардың өзара әрекеті',
      ru: 'Урок 14 · Классы и ООП: от чертежа class до живых игровых героев',
    },
    subtitle: {
      kk: 'Ойын кейіпкерлерін, дрондарды және банк шоттарын объектілер ретінде құру',
      ru: 'Конструктор __init__, ссылка self, инкапсуляция состояния и методы',
    },
    theory: [
      {
        heading: { kk: '1. Класс — сызба (Blueprint), Нысан (Object) — нақты кейіпкер', ru: '1. Класс — чертёж, Объект — конкретный экземпляр в памяти' },
        body: {
          kk: '100 ойыншының әрқайсысына hero1_hp, hero2_hp ашқанша, БІР рет class Hero жазамыз! __init__(self, ...) — нысан жасалған сәтте автоматты шақырылатын конструктор. self — дәл сол нақты дананың өзі (мысалы, hero1 немесе hero2).',
          ru: 'Чтобы не плодить сотни переменных hero1_hp, hero2_hp, создают один чертёж class Hero. Метод __init__(self, ...) задаёт начальные атрибуты объекта (self.name, self.hp), а обычные методы (hit, heal) умеют безопасно менять его состояние.',
        },
        codeExample: 'class Account:\n    def __init__(self, owner, bal=0):\n        self.owner = owner\n        self.bal = bal\n    def deposit(self, amt):\n        self.bal += amt\n\na = Account("Ali", 500)\na.deposit(250)\nprint(a.owner, a.bal)',
        sampleOutput: 'Ali 750',
      },
    ],
    pitfall: {
      wrong: 'class Bot:\n    def boost(xp):  # Забыли self первым параметром!',
      right: 'class Bot:\n    def boost(self, xp):\n        self.xp += xp',
      explanation: {
        kk: 'Кластың әрбір әдісінде бірінші аргумент МІНДЕТТІ түрде self болуы керек.',
        ru: 'В каждом методе класса первым аргументом обязательно пишется self.',
      },
    },
    cheatSheet: [
      { syntax: 'class Name:', meaning: { kk: 'Жаңа класс жариялау', ru: 'Объявление класса' } },
      { syntax: 'def __init__(self, ...):', meaning: { kk: 'Конструктор', ru: 'Конструктор объекта' } },
      { syntax: 'self.field = val', meaning: { kk: 'Нысан өрісін сақтау', ru: 'Поле конкретного объекта' } },
    ],
    quickQuiz: {
      question: { kk: '__init__ әдісі қашан шақырылады?', ru: 'Когда автоматически вызывается метод __init__?' },
      options: [
        { kk: 'Нысан жасалған сәтте (d = Drone("X"))', ru: 'В момент создания объекта d = Drone("X")' },
        { kk: 'Бағдарлама аяқталғанда', ru: 'При завершении программы' },
        { kk: 'Тек қолмен d.__init__() жазғанда', ru: 'Только при ручном вызове' },
      ],
      answerIndex: 0,
      explanation: {
        kk: '__init__ — конструктор, ол класс атауын функция сияқты шақырғанда бірден іске қосылады.',
        ru: 'Конструктор срабатывает сам при инстанцировании класса.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Кибер-Дрон батареясы', ru: 'Разминка А: Батарея класса Drone' },
      prompt: {
        kk: 'Drone класын жаз: __init__(self, name, battery=100) және charge(self, amt) әдісі battery-ді amt-қа арттырады, бірақ 100-ден асырмайды (min(100, ...)).',
        ru: 'Создай класс Drone с __init__(self, name, battery=100) и методом charge(self, amt), который заряжает self.battery (не выше 100) и возвращает self.battery.',
      },
      starterCode:
        'class Drone:\n    def __init__(self, name, battery=100):\n        self.name = name\n        self.battery = battery\n    def charge(self, amt):\n        # Пополни заряд (макс 100) и верни self.battery\n        pass\n',
      solutionCode:
        'class Drone:\n    def __init__(self, name, battery=100):\n        self.name = name\n        self.battery = battery\n    def charge(self, amt):\n        self.battery = min(100, self.battery + amt)\n        return self.battery\n',
      tests: [
        { id: 'w14-1', title: { kk: '100-ден аспайды', ru: 'Заряд ограничен 100' }, appendCode: 'd = Drone("A", 80)\nassert d.charge(50) == 100 and d.battery == 100' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Жауынгер Нысан (Hero класы)', ru: 'Главная миссия: Боевой класс Hero (hit & heal)' },
      prompt: {
        kk: 'Hero класын жаз:\n1) __init__(self, name, hp=100) — self.name, self.hp және self.max_hp = hp орнатады.\n2) take_damage(self, dmg) — self.hp мәнін азайтады (ең азы 0) және қалған hp қайтарады.\n3) is_alive(self) — егер self.hp > 0 болса True, әйтпесе False қайтарады.',
        ru: 'Реализуй класс Hero:\n1) __init__(self, name, hp=100) сохраняет self.name, self.hp и self.max_hp = hp.\n2) take_damage(self, dmg) уменьшает self.hp (минимум 0!) и возвращает новый self.hp.\n3) is_alive(self) возвращает True, если self.hp > 0.',
      },
      starterCode:
        'class Hero:\n    def __init__(self, name, hp=100):\n        self.name = name\n        self.hp = hp\n        self.max_hp = hp\n\n    def take_damage(self, dmg):\n        pass\n\n    def is_alive(self):\n        pass\n\nh = Hero("Batu", 60)\nprint(h.take_damage(25), h.is_alive())\n',
      solutionCode:
        'class Hero:\n    def __init__(self, name, hp=100):\n        self.name = name\n        self.hp = hp\n        self.max_hp = hp\n\n    def take_damage(self, dmg):\n        self.hp = max(0, self.hp - dmg)\n        return self.hp\n\n    def is_alive(self):\n        return self.hp > 0\n\nh = Hero("Batu", 60)\nprint(h.take_damage(25), h.is_alive())\n',
      hints: [
        { kk: 'take_damage ішінде self.hp = max(0, self.hp - dmg); return self.hp жаз.', ru: 'В take_damage используй max(0, self.hp - dmg), а в is_alive верни self.hp > 0.' },
      ],
      tests: [
        { id: 'c14-dmg', title: { kk: 'Зақым мен тірі қалу тексерісі', ru: 'Урон снижает hp до 0 и обновляет is_alive' }, appendCode: 'h = Hero("A", 50)\nassert h.take_damage(30) == 20 and h.is_alive() == True\nassert h.take_damage(100) == 0 and h.is_alive() == False' },
      ],
    },
  },

  /* ═══════════ WORLD 6: АРЕНА АЛГОРИТМОВ ЕНТ 140 (LESSONS 15–16) ═══════════ */
  {
    id: 'py-15-algos-search',
    number: 15,
    worldId: 'w6-arena',
    free: false,
    xp: 130,
    durationMin: 13,
    sphere: 'algos',
    widget: 'binary_race',
    title: {
      kk: '15-сабақ · O(N) vs O(log N) жарысы: Евклид (ЕҮОБ) және Бинарлық іздеу',
      ru: 'Урок 15 · Гонка O(N) vs O(log N): Алгоритм Евклида и Бинарный поиск',
    },
    subtitle: {
      kk: 'Миллион элементті 20 қадамда табу — жылдам алгоритмдер өнері',
      ru: 'Почему линейный поиск проигрывает в 50 000 раз и как писать бинарный поиск без багов',
    },
    theory: [
      {
        heading: { kk: '1. Бинарлық іздеу O(log N) vs Сызықтық O(N)', ru: '1. Бинарный поиск: отсекаем половину за шаг' },
        body: {
          kk: 'Сұрыпталған 1 000 000 сан ішінен сызықтық іздеу орташа 500 000 тексеру жасайды. Ал бинарлық іздеу әр қадамда ортасын (mid = (l + r) // 2) тексеріп, ауқымды екі есе кеседі — небәрі 20 қадам! Төмендегі жарысты іске қосып көзбен көр.',
          ru: 'В отсортированном списке мы тыкаем прямо в середину mid = (left + right) // 2. Если ответ меньше — отбрасываем всю правую половину! 1 миллион элементов сдаётся за 20 шагов. А для двух чисел a, b алгоритм Евклида while b: a, b = b, a % b находит НОД за миллисекунду.',
        },
        codeExample: 'def gcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n    return a\n\nprint("НОД(48, 18) =", gcd(48, 18))',
        sampleOutput: 'НОД(48, 18) = 6',
      },
    ],
    pitfall: {
      wrong: 'while left < right:   # Пропустит случай из 1 элемента left == right!',
      right: 'while left <= right:  # Включает последний оставшийся индекс!',
      explanation: {
        kk: '<= болмаса, left == right болған соңғы элемент тексерілмей қалады.',
        ru: 'Строгое < пропустит проверку последнего элемента, когда left сравняется с right.',
      },
    },
    cheatSheet: [
      { syntax: 'mid = (left + right) // 2', meaning: { kk: 'Ортаңғы индекс', ru: 'Индекс середины' } },
      { syntax: 'a, b = b, a % b', meaning: { kk: 'Евклид қадамы (ЕҮОБ)', ru: 'Шаг алгоритма Евклида' } },
    ],
    quickQuiz: {
      question: { kk: '1024 элементті сұрыпталған массивте бинарлық іздеу ең көбі неше қадам жасайды?', ru: 'Максимум сколько шагов нужно бинарному поиску для 1024 элементов (2¹⁰)?' },
      options: [
        { kk: '512 қадам', ru: '512 шагов' },
        { kk: '~10–11 қадам', ru: '~10–11 шагов' },
        { kk: '1024 қадам', ru: '1024 шага' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'log₂(1024) = 10 -> небәрі ~10–11 салыстыру!',
        ru: 'Так как 2¹⁰ = 1024, половина отсекается всего ~10–11 раз.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Евклид алгоритмі (ЕҮОБ)', ru: 'Разминка А: НОД через алгоритм Евклида' },
      prompt: {
        kk: 'gcd(a, b) функциясын жаз: while b != 0 циклімен a және b сандарының ең үлкен ортақ бөлгішін (НОД) тап.',
        ru: 'Напиши функцию gcd(a, b) через while b != 0: a, b = b, a % b, возвращающую НОД.',
      },
      starterCode: 'def gcd(a, b):\n    while b != 0:\n        # Замени шагом Евклида\n        pass\n    return a\n\nprint(gcd(56, 98))\n',
      solutionCode: 'def gcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n    return a\n\nprint(gcd(56, 98))\n',
      tests: [
        { id: 'w15-1', title: { kk: 'НОД(56, 98) == 14', ru: 'gcd(56, 98) == 14' }, appendCode: 'assert gcd(56, 98) == 14' },
        { id: 'w15-2', title: { kk: 'НОД(17, 5) == 1', ru: 'gcd(17, 5) == 1' }, appendCode: 'assert gcd(17, 5) == 1' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Бинарлық іздеу binary_search', ru: 'Главная миссия: Надёжный Бинарный поиск' },
      prompt: {
        kk: 'binary_search(arr, target) функциясын жаз:\nСұрыпталған arr тізімінен target санының индексін O(log N) жылдамдықпен тап. Жоқ болса -1 қайтар.',
        ru: 'Реализуй binary_search(arr, target):\nВерни индекс элемента target в отсортированном списке arr или -1, если его нет.',
      },
      starterCode:
        'def binary_search(arr, target):\n    l, r = 0, len(arr) - 1\n    while l <= r:\n        m = (l + r) // 2\n        # Проверь arr[m]\n        pass\n    return -1\n',
      solutionCode:
        'def binary_search(arr, target):\n    l, r = 0, len(arr) - 1\n    while l <= r:\n        m = (l + r) // 2\n        if arr[m] == target:\n            return m\n        elif arr[m] < target:\n            l = m + 1\n        else:\n            r = m - 1\n    return -1\n',
      hints: [
        { kk: 'if arr[m] == target: return m; elif arr[m] < target: l = m + 1; else: r = m - 1', ru: 'Сравни arr[m] с target и сдвинь l = m + 1 или r = m - 1.' },
      ],
      tests: [
        { id: 'c15-1', title: { kk: 'Ортаңғы және шеткі мәндер', ru: 'Находит первый, последний и средний элементы' }, appendCode: 'a = [3, 8, 12, 19, 25, 40]\nassert binary_search(a, 19) == 3 and binary_search(a, 3) == 0 and binary_search(a, 40) == 5' },
        { id: 'c15-2', title: { kk: 'Жоқ болса -1', ru: 'Отсутствует -> -1' }, appendCode: 'assert binary_search([1, 5, 9], 4) == -1' },
      ],
    },
  },
  {
    id: 'py-16-unt-cipher',
    number: 16,
    worldId: 'w6-arena',
    free: false,
    xp: 135,
    durationMin: 13,
    sphere: 'algos',
    widget: 'binary_race',
    title: {
      kk: '16-сабақ · ҰБТ Информатика 140/140: ASCII (ord/chr) және Цезарь шифры',
      ru: 'Урок 16 · Информатика ЕНТ 140/140: коды ASCII (ord/chr) и шифр Цезаря',
    },
    subtitle: {
      kk: 'Таңба кодтары, циклдік жылжу % 26 және нақты ҰБТ 2 балдық матрица есебі',
      ru: 'Секреты шифрования символов по кругу и разбор 2-балльных олимпиадных приёмов',
    },
    theory: [
      {
        heading: { kk: '1. Компьютер әріпті қалай сақтайды: ord() және chr()', ru: '1. Коды символов ord() и chr()' },
        body: {
          kk: 'Компьютер жадында әріптер жоқ — тек сандар бар! ord("A") == 65, ord("Z") == 90. Керісінше chr(65) == "A". Ал 26 латын әрпін айналдыра шифрлау үшін: code = (ord(ch) - ord("A") + shift) % 26 + ord("A") формуласын қолданамыз.',
          ru: 'Каждому символу присвоен код таблицы Unicode/ASCII: ord("A") == 65, ord("a") == 97. Чтобы сдвигать заглавную латиницу по кругу (от Z к A), отнимаем базовый код ord("A"), берём остаток от деления % 26 и прибавляем ord("A") обратно!',
        },
        codeExample: 'for ch in "AZ":\n    print(ch, "->", ord(ch), "->", chr((ord(ch) - 65 + 2) % 26 + 65))',
        sampleOutput: 'A -> 65 -> C\nZ -> 90 -> B',
      },
    ],
    pitfall: {
      wrong: 'chr(ord("Z") + 2)  # Выдаст символ "\\", а не букву "B"!',
      right: 'chr((ord("Z") - ord("A") + 2) % 26 + ord("A"))  # "B"!',
      explanation: {
        kk: '% 26 болмаса, Z-тен кейін тыныс белгілеріне шығып кетесің!',
        ru: 'Без % 26 после Z начинаются знаки препинания вместо возврата на букву A.',
      },
    },
    cheatSheet: [
      { syntax: 'ord("A") == 65', meaning: { kk: 'Әріптен ASCII код алу', ru: 'Код символа' } },
      { syntax: 'chr(65) == "A"', meaning: { kk: 'Кодтан әріп алу', ru: 'Символ по коду' } },
    ],
    quickQuiz: {
      question: { kk: '"Y" әрпін +3 қадамға Цезарь шифрымен жылжытсақ қай әріп шығады?', ru: 'Какая буква получится при сдвиге "Y" на +3 по Цезарю?' },
      options: [
        { kk: '"A"', ru: '"A"' },
        { kk: '"B"', ru: '"B"' },
        { kk: '"["', ru: '"["' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Y -> Z (1) -> A (2) -> B (3)!',
        ru: 'Y -> Z (+1) -> A (+2) -> B (+3).',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Жолдағы цифрлар қосындысы', ru: 'Разминка А: Сумма цифр внутри текста' },
      prompt: {
        kk: 'extract_digit_sum(text) функциясын жаз: мәтін ішіндегі барлық цифр таңбалардың (c.isdigit()) сандық қосындысын тап (мысалы "UBT-2026 PRO" -> 2+0+2+6 = 10).',
        ru: 'Напиши extract_digit_sum(text): сложи все цифры, спрятанные в строке ("UBT-2026 PRO" -> 10).',
      },
      starterCode: 'def extract_digit_sum(text):\n    pass\n\nprint(extract_digit_sum("UBT-2026 PRO"))\n',
      solutionCode:
        'def extract_digit_sum(text):\n    return sum(int(c) for c in text if c.isdigit())\n\nprint(extract_digit_sum("UBT-2026 PRO"))\n',
      tests: [
        { id: 'w16-1', title: { kk: 'UBT-2026 PRO -> 10', ru: 'UBT-2026 PRO -> 10' }, appendCode: 'assert extract_digit_sum("UBT-2026 PRO") == 10' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Цезарь шифраторы (A-Z)', ru: 'Главная миссия: Шифратор Цезаря caesar_upper' },
      prompt: {
        kk: 'caesar_upper(text, shift) функциясын жаз:\nТек бас латын әріптерін ("A" <= ch <= "Z") shift қадамға оңға жылжыт, қалған символдар мен бос орындарды өзгеріссіз сақта!',
        ru: 'Реализуй caesar_upper(text, shift):\nСдвигай заглавные A-Z по кругу (% 26) на shift, а пробелы, цифры и знаки оставляй как есть.',
      },
      starterCode:
        'def caesar_upper(text, shift):\n    out = ""\n    for ch in text:\n        if "A" <= ch <= "Z":\n            # Сдвинь символ с помощью ord/chr и % 26\n            pass\n        else:\n            out += ch\n    return out\n',
      solutionCode:
        'def caesar_upper(text, shift):\n    out = ""\n    for ch in text:\n        if "A" <= ch <= "Z":\n            code = (ord(ch) - ord("A") + shift) % 26 + ord("A")\n            out += chr(code)\n        else:\n            out += ch\n    return out\n',
      hints: [
        { kk: 'code = (ord(ch) - ord("A") + shift) % 26 + ord("A")', ru: 'Используй (ord(ch) - ord("A") + shift) % 26 + ord("A").' },
      ],
      tests: [
        { id: 'c16-1', title: { kk: 'XYZ + 2 -> ZAB', ru: 'Перенос XYZ -> ZAB' }, appendCode: 'assert caesar_upper("XYZ 2026!", 2) == "ZAB 2026!"' },
        { id: 'c16-2', title: { kk: 'Дешифр shift=-2 -> бастапқы мәтін', ru: 'Обратный сдвиг расшифровывает' }, appendCode: 'assert caesar_upper("ZAB", -2) == "XYZ"' },
      ],
    },
  },

  /* ═══════════ WORLD 7: ГЕЙМДЕВ АРКАДА (LESSONS 17–18) ═══════════ */
  {
    id: 'py-17-canvas-art',
    number: 17,
    worldId: 'w7-arcade',
    free: false,
    xp: 140,
    durationMin: 12,
    sphere: 'gamedev',
    widget: 'game_loop',
    title: {
      kk: '17-сабақ · 2D Графика және Генеративті Арт (Canvas + Математика)',
      ru: 'Урок 17 · 2D-Графика и Генеративный Арт (Canvas + sin/cos)',
    },
    subtitle: {
      kk: 'Экран координаталары, циклдермен ғарыш салу және тригонометрия орбиталары',
      ru: 'Система координат (0,0 в левом верхнем углу) и процедурная графика кодом',
    },
    theory: [
      {
        heading: { kk: 'Экрандағы координаттар (400×300) және фигуралар', ru: 'Как работают координаты экрана и функции canvas' },
        body: {
          kk: 'Экранда X солдан оңға өседі (0..400), ал Y — ЖОҒАРЫДАН ТӨМЕН өседі (0..300)! Ортасы: (200, 150). math.cos(a) және math.sin(a) қолданып, шеңбер бойымен планеталар мен шоқжұлдыздар салу өте оңай!',
          ru: 'В компьютерной графике точка (0, 0) всегда в левом верхнем углу: X растёт вправо, а Y — ВНИЗ! Совмещая циклы for и math.cos / math.sin, можно рисовать спирали, галактики и игровые уровни.',
        },
        codeExample: 'import math\ncanvas.clear("#070b14")\nfor i in range(8):\n    a = i * math.pi / 4\n    canvas.circle(200 + math.cos(a) * 80, 150 + math.sin(a) * 80, 10, "#ff7ac6")',
      },
    ],
    pitfall: {
      wrong: '# Рисуем без clear — на холсте останется предыдущий фон!',
      right: 'canvas.clear("#070b14")  # Очищаем фон в начале!',
      explanation: {
        kk: 'Жаңа кадр алдында canvas.clear(...) шақыруды әдетке айналдыр.',
        ru: 'Каждый кадр/сцену начинай с очистки фона canvas.clear().',
      },
    },
    cheatSheet: [
      { syntax: 'canvas.clear("#070b14")', meaning: { kk: 'Фонды тазалау', ru: 'Залить фон цветом' } },
      { syntax: 'canvas.rect(x,y,w,h,col)', meaning: { kk: 'Тіктөртбұрыш', ru: 'Прямоугольник' } },
      { syntax: 'canvas.circle(x,y,r,col)', meaning: { kk: 'Шеңбер', ru: 'Круг / точка' } },
      { syntax: 'canvas.star(x,y,r,col)', meaning: { kk: 'Жұлдыз', ru: 'Звезда' } },
    ],
    quickQuiz: {
      question: { kk: 'Егер y координатасын көбейтсек (мысалы 50-ден 200-ге), фигура қай жаққа жылжиды?', ru: 'Куда сместится объект при увеличении Y от 50 до 200?' },
      options: [
        { kk: 'Жоғарыға', ru: 'Вверх' },
        { kk: 'Төменге', ru: 'Вниз' },
        { kk: 'Солға', ru: 'Влево' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Экранда Y осі жоғарыдан төмен бағытталған!',
        ru: 'На холсте ось Y направлена сверху вниз!',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Кибер-шеңбер орталығы', ru: 'Разминка А: Солнце в центре холста' },
      prompt: {
        kk: 'canvas.clear("#0a1929") жасап, дәл ортасына (200, 150) радиусы 45 болатын алтын шеңбер canvas.circle және жұлдыз canvas.star сал.',
        ru: 'Очисти фон canvas.clear("#0a1929"), нарисуй в центре (200, 150) круг и звезду.',
      },
      starterCode: 'canvas.clear("#0a1929")\n# Нарисуй circle(200, 150, 45, "#ffe14d") и star(200, 150, 22, "#111111")\n',
      solutionCode: 'canvas.clear("#0a1929")\ncanvas.circle(200, 150, 45, "#ffe14d")\ncanvas.star(200, 150, 22, "#111111")\n',
      tests: [
        {
          id: 'w17-1',
          title: { kk: 'Ортада шеңбер мен жұлдыз салынды', ru: 'Отрисованы clear + circle + star' },
          check: (res) => ({
            pass: res.canvasOps.some((o) => o.type === 'clear') && res.canvasOps.some((o) => o.type === 'circle') && res.canvasOps.some((o) => o.type === 'star'),
            expected: 'clear + circle + star',
            actual: `${res.canvasOps.length} ops`,
          }),
        },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Планеталық сақина салу', ru: 'Главная миссия: Орбита из 6 планет' },
      prompt: {
        kk: '1) canvas.clear("#070b14") шақыр\n2) Цикл for i in range(6): арқылы math.cos және math.sin көмегімен (200, 150) ортасынан 90px қашықтықта 6 шеңбер (canvas.circle) сал\n3) Ортасына жұлдыз (canvas.star(200, 150, 22, "#ffe14d")) қос!',
        ru: '1) Очисти холст canvas.clear("#070b14")\n2) В цикле for i in range(6): по кругу радиусом 90 от центра (200, 150) нарисуй 6 планет canvas.circle(...)\n3) В центр поставь звезду canvas.star(200, 150, 22, "#ffe14d").',
      },
      starterCode:
        'import math\ncanvas.clear("#070b14")\ncanvas.grid(40)\n\nfor i in range(6):\n    angle = i * math.pi / 3\n    # Вычисли x, y и нарисуй canvas.circle(x, y, 12, "#5ee38f")\n\ncanvas.star(200, 150, 22, "#ffe14d")\n',
      solutionCode:
        'import math\ncanvas.clear("#070b14")\ncanvas.grid(40)\n\nfor i in range(6):\n    angle = i * math.pi / 3\n    x = 200 + math.cos(angle) * 90\n    y = 150 + math.sin(angle) * 90\n    canvas.circle(x, y, 12, "#5ee38f")\n\ncanvas.star(200, 150, 22, "#ffe14d")\n',
      hints: [
        { kk: 'x = 200 + math.cos(angle) * 90; y = 150 + math.sin(angle) * 90; canvas.circle(x, y, 12, "#5ee38f")', ru: 'x = 200 + math.cos(angle) * 90, y = 150 + math.sin(angle) * 90, затем canvas.circle.' },
      ],
      tests: [
        {
          id: 'c17-1',
          title: { kk: '6 планета + орталық жұлдыз салынды', ru: '6 планет (circle) + звезда (star)' },
          check: (res) => {
            const circles = res.canvasOps.filter((o) => o.type === 'circle').length;
            const hasStar = res.canvasOps.some((o) => o.type === 'star');
            return { pass: circles >= 6 && hasStar, expected: '>=6 circles and star', actual: `${circles} circles` };
          },
        },
      ],
    },
  },
  {
    id: 'py-18-arcade-engine',
    number: 18,
    worldId: 'w7-arcade',
    free: false,
    xp: 160,
    durationMin: 14,
    sphere: 'gamedev',
    widget: 'game_loop',
    title: {
      kk: '18-сабақ · Нағыз ойын жасау: Game Loop (Snake / Catcher / Pong) + ПК Pygame 🎮',
      ru: 'Урок 18 · GameDev: Игровой цикл, аркада прямо здесь + проект Pygame для ПК 🎮',
    },
    subtitle: {
      kk: '60fps ойын логикасы, басқару және компьютерде іске қосылатын дайын pygame кодын жүктеу',
      ru: 'Разбираем Input -> Update -> Render, настраиваем игру и скачиваем реальный код Pygame!',
    },
    theory: [
      {
        heading: { kk: 'Кез келген ойынның жүрегі — Game Loop (Input → Update → Render)', ru: 'Архитектура всех игр: Input → Update → Render' },
        body: {
          kk: 'GTA, Minecraft немесе Snake — бәрі секундына 60 рет осы 3 қадамды қайталайды: 1) Пернетақтаны оқу (Input), 2) Координаттар мен соқтығысуды есептеу (Update), 3) Кадрды салу (Render). Біздің game.setup(...) осында ойнауға дайын 3 аркаданы іске қосады, ал «ПК жобасын жүктеу» батырмасы үй компьютеріңе толық pygame файлын береді!',
          ru: 'Любая игра от Snake до AAA-хитов крутит бесконечный цикл 60 раз в секунду: 1) Считать клавиши (Input), 2) Сдвинуть объекты и проверить столкновения (Update), 3) Отрисовать кадр (Render). Запусти игру прямо во вкладке «Игра» и при желании скачай реальный `snake_pygame.py` для запуска на своём компьютере!',
        },
      },
    ],
    pitfall: {
      wrong: 'game.setup(mode="snake", speed=1)  # Слишком медленно (черепаха!)',
      right: 'game.setup(mode="snake", title="Cyber Snake", speed=6, win_score=7)',
      explanation: {
        kk: 'Аркада қызықты болуы үшін speed 5..8 аралығында болуы керек.',
        ru: 'Оптимальная динамика для аркад — скорость 5..8 и win_score от 5.',
      },
    },
    cheatSheet: [
      { syntax: 'game.setup(mode="snake", ...)', meaning: { kk: 'Змейка аркадасын қосу', ru: 'Запустить движок Змейки' } },
      { syntax: 'mode="catcher" / "pong"', meaning: { kk: 'Ловец немесе Пинг-Понг', ru: 'Режим Ловец или Пинг-Понг' } },
      { syntax: 'pip install pygame', meaning: { kk: 'ПК-де ойын ойнату кітапханасы', ru: 'Установка Pygame на свой ПК' } },
    ],
    quickQuiz: {
      question: { kk: 'Ойын циклінің (Game Loop) дұрыс реті қандай?', ru: 'В каком порядке выполняются фазы игрового цикла на каждом кадре?' },
      options: [
        { kk: 'Render -> Stop -> Delete', ru: 'Render -> Stop -> Delete' },
        { kk: 'Input -> Update -> Render', ru: 'Input -> Update -> Render' },
        { kk: 'Print -> Exit', ru: 'Print -> Exit' },
      ],
      answerIndex: 1,
      explanation: {
        kk: 'Пернені оқу -> координата жаңарту -> кадрды салу.',
        ru: 'Сначала ввод игрока, потом физика/логика, затем отрисовка.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Бастапқы аркада конфигурациясы', ru: 'Разминка А: Быстрый старт Pong' },
      prompt: {
        kk: 'game.setup(mode="pong", title="UBT Pong", speed=5, win_score=5) шақырып, оң жақ экранда ойнап көр!',
        ru: 'Вызови game.setup(mode="pong", title="UBT Pong", speed=5, win_score=5) и проверь движок.',
      },
      starterCode: '# Запусти Neon Pong\ngame.setup(mode="pong", title="UBT Pong", speed=5, win_score=5)\n',
      solutionCode: 'game.setup(mode="pong", title="UBT Pong", speed=5, win_score=5)\n',
      tests: [
        {
          id: 'w18-1',
          title: { kk: 'Pong іске қосылды', ru: 'Конфигурация pong запущена' },
          check: (res) => ({
            pass: res.gameConfig?.mode === 'pong' && res.gameConfig.winScore === 5,
            expected: 'mode=pong, winScore=5',
            actual: res.gameConfig ? `${res.gameConfig.mode}, win=${res.gameConfig.winScore}` : 'None',
          }),
        },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: Өз аркадаңды жасап іске қос', ru: 'Главная миссия: Настрой и запусти свою игру!' },
      prompt: {
        kk: 'game.setup(...) шақырып:\n• mode="snake", "catcher" немесе "pong"\n• speed >= 5 және speed <= 9\n• win_score >= 6\n• өз title атауыңды бер! Тексеруден кейін батырмамен ПК-ге Pygame жобасын да жүктей аласың.',
        ru: 'Вызови game.setup(...):\n• выбери режим ("snake", "catcher" или "pong")\n• speed от 5 до 9\n• win_score >= 6 и своё название title!',
      },
      starterCode:
        'game.setup(\n    mode="snake",\n    title="My Python Arcade",\n    speed=6,\n    player_color="#5ee38f",\n    target_color="#ffe14d",\n    win_score=8\n)\n',
      solutionCode:
        'game.setup(\n    mode="snake",\n    title="VIP Python Arcade",\n    speed=6,\n    player_color="#5ee38f",\n    target_color="#ffe14d",\n    win_score=8\n)\n',
      hints: [
        { kk: 'speed=6 және win_score=8 қойып «Тексеру» батырмасын бас.', ru: 'Убедись, что speed в диапазоне 5..9 и win_score >= 6.' },
      ],
      tests: [
        {
          id: 'c18-1',
          title: { kk: 'Аркада параметрі шартқа сай', ru: 'Параметры игры (speed 5..9, win_score >= 6)' },
          check: (res) => ({
            pass: !!res.gameConfig && res.gameConfig.speed >= 5 && res.gameConfig.speed <= 9 && res.gameConfig.winScore >= 6,
            expected: 'speed 5..9 and winScore >= 6',
            actual: res.gameConfig ? `speed=${res.gameConfig.speed}, win=${res.gameConfig.winScore}` : 'None',
          }),
        },
      ],
    },
    desktopExport: {
      filename: 'snake_pygame.py',
      label: { kk: 'snake_pygame.py жүктеу (ПК)', ru: 'Скачать snake_pygame.py для ПК' },
      runHint: 'pip install pygame && python snake_pygame.py',
      code: `# Запуск на ПК:
# 1) pip install pygame
# 2) python snake_pygame.py
import pygame, random

pygame.init()
W, H, CELL = 600, 400, 20
screen = pygame.display.set_mode((W, H))
pygame.display.set_caption("UBT SQUAD · VIP Python Snake")
clock = pygame.time.Clock()

snake = [(100, 100), (80, 100), (60, 100)]
dx, dy = CELL, 0
food = (300, 200)
score = 0

running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == pygame.KEYDOWN:
            if event.key == pygame.K_UP and dy == 0: dx, dy = 0, -CELL
            elif event.key == pygame.K_DOWN and dy == 0: dx, dy = 0, CELL
            elif event.key == pygame.K_LEFT and dx == 0: dx, dy = -CELL, 0
            elif event.key == pygame.K_RIGHT and dx == 0: dx, dy = CELL, 0

    head = ((snake[0][0] + dx) % W, (snake[0][1] + dy) % H)
    if head in snake:
        running = False
    snake.insert(0, head)
    if head == food:
        score += 1
        food = (random.randrange(0, W, CELL), random.randrange(0, H, CELL))
    else:
        snake.pop()

    screen.fill((12, 18, 28))
    pygame.draw.rect(screen, (255, 225, 77), (*food, CELL - 2, CELL - 2))
    for i, seg in enumerate(snake):
        color = (94, 227, 143) if i == 0 else (56, 189, 248)
        pygame.draw.rect(screen, color, (*seg, CELL - 2, CELL - 2))
    pygame.display.flip()
    clock.tick(10)

print("Game Over! Final score:", score)
pygame.quit()
`,
    },
  },

  /* ═══════════ WORLD 8: НЕЙРО-ЛАБОРАТОРИЯ И ФИНАЛЬНЫЙ БОСС (LESSONS 19–20) ═══════════ */
  {
    id: 'py-19-ai-ml-nlp',
    number: 19,
    worldId: 'w8-neural',
    free: false,
    xp: 165,
    durationMin: 14,
    sphere: 'ai',
    widget: 'ml_line',
    title: {
      kk: '19-сабақ · ЖИ жасау: Machine Learning + NLP + Telegram Бот коды 🤖',
      ru: 'Урок 19 · ИИ на Python: ML-регрессия + NLP + Telegram-бот на aiogram 🤖',
    },
    subtitle: {
      kk: 'Деректерден заңдылық үйрену, эмоция тану және нақты Telegram ИИ-ботын жүктеу',
      ru: 'Обучаем линейную модель, строим анализатор отзывов и скачиваем код Telegram-бота',
    },
    theory: [
      {
        heading: { kk: 'ИИ қалай үйренеді (y = weight * x + bias) және NLP деген не?', ru: 'Как работают Machine Learning и NLP в Python?' },
        body: {
          kk: 'Machine Learning-те біз дайын ереже жазбаймыз — компьютер мысалдардан (xs, ys) формуланы өзі табады (ai.train_linear). Ал NLP (Natural Language Processing) адам мәтінінің көңіл-күйін (ai.sentiment) таниды! Төмендегі интерактивті графикте нүктелер мен көлбеуді реттеп көр.',
          ru: 'В классическом коде ты сам пишешь формулу, а в Machine Learning — даёшь данные xs, ys, и алгоритм сам подбирает оптимальную прямую y = weight * x + bias (ai.train_linear)! А NLP анализирует текст через токены (ai.sentiment). Плюс по кнопке ниже ты можешь скачать готовый шаблон Telegram-бота на aiogram!',
        },
        codeExample: 'm = ai.train_linear([2, 4, 6], [70, 90, 110])\nprint("R2:", m["r2"], "Прогноз 8ч:", ai.predict(m, 8))\nprint(ai.sentiment("Курс просто супер!"))',
      },
    ],
    pitfall: {
      wrong: 'ai.train_linear([1, 2], [50, 70, 90])  # Длины списков не равны!',
      right: 'ai.train_linear([1, 2, 3], [50, 70, 90])',
      explanation: {
        kk: 'X және Y тізімдерінің ұзындығы бірдей және кемінде 2 нүкте болуы шарт.',
        ru: 'У каждого X должна быть пара Y — длины списков обязаны совпадать.',
      },
    },
    cheatSheet: [
      { syntax: 'm = ai.train_linear(x, y)', meaning: { kk: 'ML моделін оқыту', ru: 'Обучить линейную модель' } },
      { syntax: 'ai.predict(m, x_new)', meaning: { kk: 'Жаңа мәнге болжам', ru: 'Сделать прогноз для x_new' } },
      { syntax: 'ai.sentiment(text)', meaning: { kk: 'Мәтін тональдылығы', ru: 'Определить позитив/негатив' } },
    ],
    quickQuiz: {
      question: { kk: 'Егер R² = 0.99 болса, модель деректерді қалай сипаттайды?', ru: 'Что говорит метрика точности R² = 0.99?' },
      options: [
        { kk: 'Өте жоғары дәлдікпен үйренді', ru: 'Модель почти идеально уловила зависимость' },
        { kk: 'Модель қателесті', ru: 'Модель не обучилась' },
        { kk: 'Деректер жоқ', ru: 'Данных нет' },
      ],
      answerIndex: 0,
      explanation: {
        kk: '1.0-ге жақын R² — модельдің тамаша сапасы.',
        ru: 'Чем ближе R² к 1.0, тем точнее прогнозы модели.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: Позитивті фильтр', ru: 'Разминка А: Тональность отзыва' },
      prompt: {
        kk: 'is_happy(text) функциясын жаз: ai.sentiment(text)["label"] == "positive" екенін тексеріп True немесе False қайтар.',
        ru: 'Напиши is_happy(text): проверь через ai.sentiment(text)["label"] == "positive".',
      },
      starterCode: 'def is_happy(text):\n    pass\n\nprint(is_happy("Отличный и крутой курс!"))\n',
      solutionCode: 'def is_happy(text):\n    return ai.sentiment(text)["label"] == "positive"\n\nprint(is_happy("Отличный и крутой курс!"))\n',
      tests: [
        { id: 'w19-1', title: { kk: 'Позитив -> True, негатив -> False', ru: 'Позитив vs негатив' }, appendCode: 'assert is_happy("Супер класс!") == True and is_happy("Ужас баг") == False' },
      ],
    },
    challenge: {
      title: { kk: 'Басты миссия: ҰБТ ЖИ-Болжамшысын оқыту', ru: 'Главная миссия: Модель прогноза балла ЕНТ' },
      prompt: {
        kk: 'Деректер: hours = [2, 4, 6, 8, 10], scores = [60, 75, 90, 105, 120].\n1) model = ai.train_linear(hours, scores)\n2) pred = ai.predict(model, 12)\n3) Экранға round(pred) мәнін шығар (135 шығуы керек!).',
        ru: 'Даны hours = [2, 4, 6, 8, 10] и scores = [60, 75, 90, 105, 120].\nОбучи модель через ai.train_linear, предскажи результат для 12 часов через ai.predict и выведи print(round(pred)).',
      },
      starterCode:
        'hours = [2, 4, 6, 8, 10]\nscores = [60, 75, 90, 105, 120]\n# 1. model = ai.train_linear(...)\n# 2. pred = ai.predict(model, 12)\n# 3. print(round(pred))\n',
      solutionCode:
        'hours = [2, 4, 6, 8, 10]\nscores = [60, 75, 90, 105, 120]\nmodel = ai.train_linear(hours, scores)\npred = ai.predict(model, 12)\nprint(round(pred))\n',
      hints: [
        { kk: 'model = ai.train_linear(hours, scores); print(round(ai.predict(model, 12)))', ru: 'Три строчки с train_linear, predict(model, 12) и print(round(pred)).' },
      ],
      tests: [
        { id: 'c19-out', title: { kk: 'Болжам -> 135', ru: 'Прогноз для 12 ч = 135' }, expectedStdout: ['135'] },
        {
          id: 'c19-vis',
          title: { kk: 'ИИ графигі салынды', ru: 'ML-модель и прогноз визуализированы' },
          check: (res) => ({
            pass: res.aiVisuals.some((v) => v.kind === 'linear' && v.predictions.length > 0),
            expected: 'Linear ML visual + prediction',
            actual: `${res.aiVisuals.length} AI visuals`,
          }),
        },
      ],
    },
    desktopExport: {
      filename: 'squad_telegram_bot.py',
      label: { kk: 'squad_telegram_bot.py жүктеу', ru: 'Скачать Telegram-бота (aiogram)' },
      runHint: 'pip install aiogram google-genai && python squad_telegram_bot.py',
      code: `# Запуск на своём ПК:
# pip install aiogram google-genai
import asyncio
import os
from aiogram import Bot, Dispatcher
from aiogram.filters import CommandStart
from aiogram.types import Message

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "PASTE_BOTFATHER_TOKEN_HERE")
dp = Dispatcher()

@dp.message(CommandStart())
async def start_cmd(msg: Message):
    await msg.answer(f"Привет, {msg.from_user.first_name}! Я Python-бот из UBT SQUAD 🐍")

@dp.message()
async def smart_echo(msg: Message):
    text = (msg.text or "").lower()
    if "python" in text or "код" in text:
        await msg.answer("Python — сила! Учи циклы, ООП и AI 🚀")
    else:
        await msg.answer(f"Ты написал: {msg.text}")

async def main():
    bot = Bot(token=TOKEN)
    print("Bot started!")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
`,
    },
  },
  {
    id: 'py-20-final-boss',
    number: 20,
    worldId: 'w8-neural',
    free: false,
    xp: 250,
    durationMin: 16,
    sphere: 'ai',
    isBoss: true,
    widget: 'ml_line',
    title: {
      kk: '20-сабақ · ФИНАЛДЫҚ БОСС: Кибер-Ядро «SQUAD AI Architect» + VIP Сертификат 👑',
      ru: 'Урок 20 · ФИНАЛЬНЫЙ БОСС: Ядро «SQUAD AI Architect» + VIP Сертификат 👑',
    },
    subtitle: {
      kk: 'Барлық 8 әлемді біріктіру: ООП + ML + Canvas голограммасы!',
      ru: 'Выпускной экзамен всего курса: ООП + Machine Learning + графика Canvas',
    },
    theory: [
      {
        heading: { kk: 'Соңғы емтихан: Нағыз инженер архитектурасы', ru: 'Финал: соединяем всё, чему научились за 8 миров' },
        body: {
          kk: 'Сен бұл деңгейге нөлден жеттің! Енді class SquadArchitect ішінде ML моделін оқытасың, болжам жасайсың және Canvas экранына Жеңіс жұлдызын саласың. Боссты жеңген бойда «Бейдждер & Сертификат» қойындысында сенің жеке VIP Архитектор Сертификатың ашылады!',
          ru: 'Ты прошёл путь от print() и PATH до классов, алгоритмов и ИИ! В финальном задании объедини класс SquadArchitect, обучение модели ai.train_linear и победную визуализацию на canvas — и открой свой именной VIP Сертификат выпускника!',
        },
      },
    ],
    pitfall: {
      wrong: '# Забыть return в методе forecast -> тесты не получат число!',
      right: 'return round(ai.predict(model, weeks))',
      explanation: {
        kk: 'Әдіс ішінде return жазуды ұмытпа!',
        ru: 'Метод обязан возвращать округлённое целое через return.',
      },
    },
    cheatSheet: [
      { syntax: 'class SquadArchitect:', meaning: { kk: 'Финалдық ИИ класы', ru: 'Класс выпускного проекта' } },
      { syntax: 'canvas.star(200,150,42)', meaning: { kk: 'Жеңіс жұлдызы', ru: 'Звезда победы на Canvas' } },
    ],
    quickQuiz: {
      question: { kk: 'Толық жобада ООП, ML және Canvas-ты неліктен бөлек модульдерге бөледі?', ru: 'Зачем делить код на классы (логику) и отрисовку (canvas)?' },
      options: [
        { kk: 'Код таза, оқылатын және оңай кеңейтілетін болуы үшін', ru: 'Чтобы код был чистым, тестируемым и масштабируемым' },
        { kk: 'Тек жол санын көбейту үшін', ru: 'Чтобы просто было больше строк' },
        { kk: 'Бөлудің қажеті жоқ', ru: 'Не имеет значения' },
      ],
      answerIndex: 0,
      explanation: {
        kk: 'Жауапкершілікті бөлу (Separation of Concerns) — кәсіби бағдарламалаудың негізі.',
        ru: 'Разделение логики и представления — золотой стандарт инженерии.',
      },
    },
    warmup: {
      title: { kk: 'Разминка А: VIP Холст дайындау', ru: 'Разминка А: Голограмма финала' },
      prompt: {
        kk: 'canvas.clear("#070b14"), canvas.star(200, 150, 38, "#ffe14d") және canvas.text(115, 230, "PYTHON VIP", "#5ee38f", 16) салып көр.',
        ru: 'Отрисуй финальный баннер на холсте: clear, star и text "PYTHON VIP".',
      },
      starterCode: 'canvas.clear("#070b14")\n# Нарисуй star и text\n',
      solutionCode: 'canvas.clear("#070b14")\ncanvas.star(200, 150, 38, "#ffe14d")\ncanvas.text(115, 230, "PYTHON VIP", "#5ee38f", 16)\n',
      tests: [
        {
          id: 'w20-1',
          title: { kk: 'Финалдық жұлдыз бен мәтін салынды', ru: 'Звезда и текст отрисованы' },
          check: (res) => ({
            pass: res.canvasOps.some((o) => o.type === 'star') && res.canvasOps.some((o) => o.type === 'text'),
            expected: 'star + text',
            actual: `${res.canvasOps.length} ops`,
          }),
        },
      ],
    },
    challenge: {
      title: { kk: 'Босс-миссия: SquadArchitect ядросын іске қос!', ru: 'Финальный Босс: Собери ядро SquadArchitect!' },
      prompt: {
        kk: '1) SquadArchitect класын жаз: __init__(self, hero) және forecast(self, weeks) әдісі [1, 2, 3, 4] -> [70, 85, 100, 115] деректерінде ai.train_linear оқытып, round(ai.predict(model, weeks)) қайтарады.\n2) canvas.clear("#070b14") және canvas.star(200, 150, 42, "#ffe14d") сал.\n3) core = SquadArchitect("VIP") құрып, print(core.forecast(5)) шығар (130 болуы тиіс!).',
        ru: '1) Создай класс SquadArchitect с __init__(self, hero) и методом forecast(self, weeks): обучи модель ai.train_linear([1, 2, 3, 4], [70, 85, 100, 115]) и верни round(ai.predict(model, weeks)).\n2) Нарисуй победную звезду: canvas.clear("#070b14") + canvas.star(200, 150, 42, "#ffe14d").\n3) Создай объект core = SquadArchitect("VIP") и выведи core.forecast(5)!',
      },
      starterCode:
        'class SquadArchitect:\n    def __init__(self, hero):\n        self.hero = hero\n\n    def forecast(self, weeks):\n        model = ai.train_linear([1, 2, 3, 4], [70, 85, 100, 115])\n        # Верни round(ai.predict(model, weeks))\n        pass\n\ncore = SquadArchitect("VIP")\ncanvas.clear("#070b14")\ncanvas.star(200, 150, 42, "#ffe14d")\nprint(core.forecast(5))\n',
      solutionCode:
        'class SquadArchitect:\n    def __init__(self, hero):\n        self.hero = hero\n\n    def forecast(self, weeks):\n        model = ai.train_linear([1, 2, 3, 4], [70, 85, 100, 115])\n        return round(ai.predict(model, weeks))\n\ncore = SquadArchitect("VIP")\ncanvas.clear("#070b14")\ncanvas.star(200, 150, 42, "#ffe14d")\ncanvas.text(110, 245, "VIP PYTHON ARCHITECT", "#5ee38f", 15)\nprint(core.forecast(5))\n',
      hints: [
        { kk: 'forecast ішінде return round(ai.predict(model, weeks)) жаз.', ru: 'В методе forecast напиши return round(ai.predict(model, weeks)).' },
      ],
      tests: [
        {
          id: 'c20-cls',
          title: { kk: 'SquadArchitect және forecast(5) == 130', ru: 'Класс SquadArchitect и forecast(5) == 130' },
          appendCode: 'obj = SquadArchitect("Test")\nassert obj.hero == "Test" and obj.forecast(5) == 130',
        },
        {
          id: 'c20-vis',
          title: { kk: 'ИИ және Canvas голограммасы тексерілді', ru: 'Отрисована звезда и обучен ИИ' },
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
