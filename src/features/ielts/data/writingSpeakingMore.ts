// More Writing tasks and Speaking topics, written for this course. Chart figures are illustrative.
import type { SpeakingTopic, WritingTask } from '../types';

export const WRITING_MORE: WritingTask[] = [
  {
    id: 'wt1-energy', task: 1, minWords: 150, minutes: 20,
    kind: ['Bar chart · источники энергии', 'Bar chart · энергия көздері'],
    prompt: 'The chart below shows the share of electricity produced from coal, gas and renewable sources in one country in 2005, 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    chart: {
      title: 'Electricity production by source (%)', unit: '%', series: ['Coal', 'Gas', 'Renewables'],
      rows: [
        { label: '2005', values: [60, 30, 10] },
        { label: '2015', values: [45, 35, 20] },
        { label: '2025', values: [25, 35, 40] },
      ],
    },
    plan: [
      ['Введение: перефразируй условие', 'Кіріспе: шартты басқаша айт'],
      ['Overview: уголь резко упал, возобновляемые стали первыми', 'Overview: көмір күрт төмендеді, жаңартылатын көздер бірінші орынға шықты'],
      ['Абзац 1: уголь и газ с цифрами', '1-абзац: көмір мен газ, сандармен'],
      ['Абзац 2: возобновляемые источники и сравнение', '2-абзац: жаңартылатын көздер және салыстыру'],
    ],
    starters: ['The bar chart illustrates…', 'Overall, …', 'Coal accounted for… in 2005, but…', 'Renewables, by contrast, …'],
    model:
      'The bar chart illustrates the proportion of a country\'s electricity that was generated from coal, gas and renewable sources in 2005, 2015 and 2025.\n\nOverall, although coal dominated electricity production at the start of the twenty-year period, the country steadily moved away from it. While gas remained fairly stable, renewable energy grew rapidly, which enabled it to become the largest source of electricity by 2025.\n\nIn 2005, coal was by far the most important source, accounting for 60% of electricity production. This share fell to 45% in 2015 before dropping sharply to only 25% in 2025, less than half of its original level. Gas, on the other hand, rose slightly from 30% to 35% in 2015 and remained at that level ten years later.\n\nRenewables showed the most dramatic shift over the period. Because investment expanded after 2005, their share doubled from just 10% to 20% in 2015 and doubled again to 40% in 2025. As a result, renewable sources overtook both gas and coal, ending the period as the main source of electricity.',
    modelNote: [
      'Overview без цифр показывает главный сдвиг. В абзацах — точные данные и слова изменения: fell, dropped sharply, doubled, overtook.',
      'Сансыз overview негізгі өзгерісті көрсетеді. Абзацтарда — нақты деректер және өзгеріс сөздері: fell, dropped sharply, doubled, overtook.',
    ],
  },
  {
    id: 'wt2-reading-decline', task: 2, minWords: 250, minutes: 40,
    kind: ['Problem / Solution · причины и решения', 'Problem / Solution · себептер мен шешімдер'],
    prompt: 'In many countries, young people are reading fewer books than in the past. Why is this happening? What can be done to encourage them to read more?',
    plan: [
      ['Введение: перефраз + «есть причины и есть решения»', 'Кіріспе: парафраз + «себептері де, шешімдері де бар»'],
      ['Абзац 1: две причины с объяснением', '1-абзац: түсіндірмесі бар екі себеп'],
      ['Абзац 2: решения, связанные с этими причинами', '2-абзац: осы себептерге байланысты шешімдер'],
      ['Заключение: кратко итог', 'Қорытынды: қысқаша нәтиже'],
    ],
    starters: ['There are several reasons why…', 'The main cause is…', 'One effective solution would be to…', 'In conclusion, …'],
    model:
      'It is widely reported that teenagers today read far fewer books than previous generations did. In my view, this is mainly the result of competition from digital entertainment and the way reading is taught, but both problems can be addressed.\n\nThe most obvious reason is the rise of smartphones. Short videos and social media offer instant entertainment that requires very little effort, so a novel, which demands concentration for several hours, can seem slow by comparison. Another cause lies in schools. Reading is often presented as a duty: pupils must analyse set texts for exams, and they rarely have the freedom to choose books that interest them. As a result, many young people come to associate books with tests rather than with pleasure.\n\nSeveral measures could reverse this trend. If schools set aside fifteen minutes each day for silent reading of any book a pupil chooses, with phones put away, this would rebuild the habit of concentration and allow students to discover genres they genuinely enjoy. Libraries could also meet young people where they are, for example by recommending books through short videos or by organising reading challenges with small prizes. Although screens will remain part of daily life, parents play a vital role; children who see adults reading at home are far more likely to read themselves.\n\nIn conclusion, young people read less today mainly because digital media constantly compete for their attention and because reading is linked to stressful schoolwork. Giving them daily quiet time, genuine choice and positive adult role models would help to make reading an enjoyable lifelong habit again.',
    modelNote: [
      'Каждая причина получает своё решение: телефоны → время для чтения без телефонов, «чтение = экзамен» → свободный выбор книг.',
      'Әр себепке өз шешімі берілген: телефондар → телефонсыз оқу уақыты, «оқу = емтихан» → кітапты еркін таңдау.',
    ],
  },
  {
    id: 'wt2-tourism', task: 2, minWords: 250, minutes: 40,
    kind: ['Advantages / Disadvantages · что перевешивает', 'Advantages / Disadvantages · қайсысы басым'],
    prompt: 'International tourism has grown rapidly in recent decades. Do the advantages of this development outweigh the disadvantages?',
    plan: [
      ['Введение: перефраз + твой ответ (да/нет)', 'Кіріспе: парафраз + сенің жауабың (иә/жоқ)'],
      ['Абзац 1: недостатки (честно признай)', '1-абзац: кемшіліктер (адал мойында)'],
      ['Абзац 2: преимущества — и почему они важнее', '2-абзац: артықшылықтар — және неге олар маңыздырақ'],
      ['Заключение: повтори позицию', 'Қорытынды: ұстанымды қайтала'],
    ],
    starters: ['In my opinion, the benefits… outweigh…', 'Admittedly, …', 'However, …', 'On balance, …'],
    model:
      'Over the last few decades, the number of people travelling abroad for pleasure has risen dramatically. Although this growth has created some serious problems, I believe that its benefits are greater.\n\nAdmittedly, mass tourism can cause damage. Popular destinations such as historic city centres become overcrowded, and local residents may be forced out as apartments are converted into short-term rentals for visitors. Air travel also contributes significantly to carbon emissions, and fragile natural areas, from coral reefs to mountain trails, can be harmed by large numbers of visitors.\n\nHowever, these problems can be managed, whereas the advantages of tourism are difficult to replace. For many regions, tourism is a major source of income and employment, supporting hotels, restaurants, guides and craftspeople. The money tourists spend can also fund the protection of the very places they come to see; entrance fees to national parks, for instance, often pay for rangers and conservation work. Perhaps most importantly, travel allows people from different cultures to meet, which can reduce prejudice and build understanding between nations. Measures such as limits on visitor numbers and taxes on short-term rentals show that the negative effects can be reduced without losing these benefits.\n\nOn balance, I believe that the growth of international tourism is a positive development overall. Although careless expansion can strain urban housing and fragile ecosystems, if governments consistently enforce practical, well-monitored regulatory safeguards, its long-term economic and cultural benefits will clearly outweigh its drawbacks while protecting both the natural environment and the everyday well-being of local communities.',
    modelNote: [
      'Позиция названа сразу. Недостатки признаны честно, но второй абзац объясняет, почему преимущества важнее, — так отвечают на вопрос «outweigh».',
      'Ұстаным бірден аталған. Кемшіліктер адал мойындалған, бірақ екінші абзац артықшылықтардың неге маңыздырақ екенін түсіндіреді — «outweigh» сұрағына осылай жауап береді.',
    ],
  },
];

export const SPEAKING_MORE: SpeakingTopic[] = [
  {
    id: 'sp-p1-technology', part: 1,
    title: ['Технологии в жизни', 'Өмірдегі технология'],
    questions: [
      'How often do you use your phone?',
      'What do you use the internet for most?',
      'Is there any technology you could not live without?',
      'Do you think people spend too much time online?',
    ],
    sample:
      "Honestly, I use my phone far more than I'd like to admit — probably four or five hours a day. Most of that time is for studying, actually: I watch lessons, look up words and message my classmates. I don't think I could live without a laptop, because all my assignments are online. That said, I do think many people spend too much time scrolling without any real purpose, and I'm trying to cut down on that myself.",
    phrases: ['Honestly, …', "I'd say that…", 'That said, …', "I'm trying to cut down on…"],
  },
  {
    id: 'sp-p1-food', part: 1,
    title: ['Еда', 'Тамақ'],
    questions: [
      'What kind of food do you like?',
      'Do you prefer eating at home or in restaurants?',
      'Can you cook?',
      'Has your diet changed since you were a child?',
    ],
    sample:
      "I'm a big fan of home-cooked food, especially my mother's beshbarmak. I prefer eating at home because it's healthier and cheaper, although I do enjoy going out with friends now and then. I can cook a few simple dishes, like pasta and omelettes, but nothing very impressive. My diet has definitely changed: as a child I ate a lot of sweets, whereas now I try to eat more vegetables and drink less sugary tea.",
    phrases: ["I'm a big fan of…", 'now and then', 'nothing very impressive', 'whereas now…'],
  },
  {
    id: 'sp-p2-book', part: 2,
    title: ['Книга, которая тебе понравилась', 'Саған ұнаған кітап'],
    questions: ['Describe a book you enjoyed reading.'],
    cue: ['what the book was', 'when you read it', 'what it was about', 'and explain why you enjoyed it'],
    sample:
      "I'd like to talk about a novel called \"The Old Man and the Sea\" by Ernest Hemingway. I read it last winter, mainly because it's quite short and my English teacher recommended it as a first book in English. It tells the story of an old fisherman who hasn't caught anything for months and finally hooks an enormous fish far out at sea. The struggle lasts for days, and in the end he brings back only the skeleton. What I enjoyed most was how simple the language is, yet how much it says about patience and dignity. Looking back, it also gave me confidence: it was the first whole book I finished in English, and since then I've read several more.",
    phrases: ["I'd like to talk about…", 'It tells the story of…', 'What I enjoyed most was…', 'Looking back, …'],
  },
  {
    id: 'sp-p2-achievement', part: 2,
    title: ['Достижение, которым ты гордишься', 'Мақтан тұтатын жетістігің'],
    questions: ['Describe an achievement you are proud of.'],
    cue: ['what you achieved', 'when it happened', 'how you achieved it', 'and explain why you are proud of it'],
    sample:
      "The achievement I'm proudest of is passing my regional maths olympiad last year. I'd failed the year before, which was quite disappointing, so I decided to prepare differently. Instead of just solving random problems, I made a plan: two hours every evening, one topic a week, and every Sunday I reviewed my mistakes. It was exhausting at times, especially during exams at school. When the results came out, I'd come third in the region. I'm proud of it not because of the medal itself, but because it showed me that failure isn't final if you change your approach.",
    phrases: ["The achievement I'm proudest of is…", 'I decided to…', 'It was exhausting at times', "I'm proud of it not because… but because…"],
  },
  {
    id: 'sp-p3-technology', part: 3,
    title: ['Технологии и общество', 'Технология және қоғам'],
    questions: [
      'How has technology changed the way people communicate?',
      'Do you think children should be allowed to have smartphones?',
      'Will computers replace teachers in the future?',
      'What are the risks of relying too much on technology?',
    ],
    sample:
      "I'd say technology has made communication much faster but, in some ways, shallower. We can talk to relatives on the other side of the world every day, which was unthinkable thirty years ago, yet many conversations are now short messages rather than real discussions. As for teachers, I don't believe computers will replace them entirely. Software can explain a formula, but it can't notice that a student is upset or motivate a class that has lost interest. The main risk, in my view, is that we stop developing skills we hand over to machines, such as navigation or mental arithmetic.",
    phrases: ["I'd say…", 'in some ways', 'As for…', 'The main risk, in my view, is…'],
  },
];
