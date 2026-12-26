// A graded reader written for this course: one chapter a day, B1 rising to B2.
// Each chapter has a short glossary (ru / kk) and comprehension questions.
import type { Bi, Cefr } from '../types';

export interface BookChapter {
  id: string;
  title: string;
  cefr: Cefr;
  paragraphs: string[];
  glossary: Array<[en: string, ru: string, kk: string]>;
  questions: Array<{ question: string; options: string[]; answer: number; why: Bi }>;
}

export interface Book {
  id: string;
  title: string;
  blurb: Bi;
  chapters: BookChapter[];
}

export const BOOK: Book = {
  id: 'map-in-the-attic',
  title: 'The Map in the Attic',
  blurb: [
    'Повесть, написанная для курса. Арман находит в доме деда старую карту и отправляется по Казахстану. Одна глава в день — около 5 минут.',
    'Курс үшін жазылған повесть. Арман атасының үйінен ескі карта тауып, Қазақстанды аралауға аттанады. Күніне бір тарау — шамамен 5 минут.',
  ],
  chapters: [
    {
      id: 'ch1', title: 'Chapter 1. A Box of Dust', cefr: 'B1',
      paragraphs: [
        'Arman had never wanted to spend his summer holiday in his grandfather\'s old house. The village was three hours from the city, the internet was slow, and there was nothing to do except help his aunt in the garden. But his parents were working abroad that year, so he had no choice.',
        'On the third day it rained, and his aunt asked him to tidy the attic. "Nobody has been up there for years," she said. "Throw away anything that is broken." The attic was dark and smelled of dust and old paper. Arman opened the small window, and grey light fell on boxes, a broken chair and a heavy wooden chest.',
        'The chest was locked, but the key was hanging on a nail above it, as if someone had wanted it to be found. Inside, under a pile of newspapers from the 1970s, Arman found a folded piece of thick paper. He opened it carefully. It was a hand-drawn map of Kazakhstan, with a thin red line that started in their village and went south, then east, then north again. Next to the line were small notes in his grandfather\'s neat handwriting.',
        'At the bottom of the map, someone had written in English: "For the one who is curious enough to look." Arman read it twice. His grandfather had died when Arman was eight, and he remembered him as a quiet man who taught geography and loved crosswords. Why had he written in English? And who was the map for?',
      ],
      glossary: [
        ['attic', 'чердак', 'шатыр асты'],
        ['to tidy', 'убирать, наводить порядок', 'жинастыру'],
        ['chest', 'сундук', 'сандық'],
        ['nail', 'гвоздь', 'шеге'],
        ['handwriting', 'почерк', 'қолжазба'],
        ['curious', 'любопытный', 'әуесқой, білуге құмар'],
      ],
      questions: [
        { question: 'Why did Arman spend the summer in the village?', options: ['He loved the countryside', 'His parents were working abroad', 'He wanted to learn gardening'], answer: 1,
          why: ['"His parents were working abroad that year, so he had no choice."', '"His parents were working abroad that year, so he had no choice."'] },
        { question: 'Where was the key to the chest?', options: ['In a newspaper', 'In his aunt\'s pocket', 'On a nail above the chest'], answer: 2,
          why: ['"The key was hanging on a nail above it."', '"The key was hanging on a nail above it."'] },
        { question: 'What was unusual about the note at the bottom of the map?', options: ['It was written in English', 'It was written in red', 'It had no words'], answer: 0,
          why: ['Арман удивился: зачем дед писал по-английски?', 'Арман таңданды: атасы неге ағылшынша жазды?'] },
      ],
    },
    {
      id: 'ch2', title: 'Chapter 2. The First Clue', cefr: 'B1',
      paragraphs: [
        'That evening Arman showed the map to his aunt. She looked at it for a long time. "Your grandfather made many maps," she said at last. "He travelled every summer when he was young. But I have never seen this one." She pointed at the first note. It said: "Ask Bolat about the singing sand."',
        '"Bolat?" Arman asked. "Who is that?" His aunt smiled. "Bolat-aga lives at the end of the street. He and your grandfather were best friends at school." The next morning Arman knocked on a green gate. An old man with a white beard opened it, looked at the map, and laughed. "So he finally gave it to someone," he said. "Come in. This will take some tea."',
        'Over several cups, Bolat explained. In 1968, he and Arman\'s grandfather had travelled across the country with almost no money, sleeping in shepherds\' huts and asking for rides on lorries. "Your grandfather drew everything," he said. "He believed that you only really understand a place when you have walked through it." The "singing sand", he said, was a huge dune in Altyn-Emel, in the south-east. When the wind blows, the sand makes a deep sound, like an organ.',
        '"But why is the note in English?" Arman asked. Bolat shrugged. "He was learning it. He said that one day the world would be open, and his grandchildren would need English to walk through it." Arman felt something warm in his chest. He decided right then that he would follow the red line, at least as far as he could.',
      ],
      glossary: [
        ['clue', 'подсказка, улика', 'кілт, белгі'],
        ['gate', 'ворота', 'қақпа'],
        ['shepherd', 'пастух', 'малшы, қойшы'],
        ['lorry', 'грузовик', 'жүк көлігі'],
        ['dune', 'дюна, бархан', 'құм төбе'],
        ['to shrug', 'пожать плечами', 'иық қомдау'],
      ],
      questions: [
        { question: 'Who was Bolat?', options: ['Arman\'s uncle', 'His grandfather\'s school friend', 'A geography teacher'], answer: 1,
          why: ['"He and your grandfather were best friends at school."', '"He and your grandfather were best friends at school."'] },
        { question: 'How did the two friends travel in 1968?', options: ['By plane', 'With very little money, getting rides on lorries', 'In their own car'], answer: 1,
          why: ['"With almost no money… asking for rides on lorries."', '"With almost no money… asking for rides on lorries."'] },
        { question: 'Why was the grandfather learning English?', options: ['For his job', 'He thought his grandchildren would need it', 'To read maps'], answer: 1,
          why: ['"His grandchildren would need English to walk through it."', '"His grandchildren would need English to walk through it."'] },
      ],
    },
    {
      id: 'ch3', title: 'Chapter 3. The Singing Dune', cefr: 'B1',
      paragraphs: [
        'It took Arman two weeks to persuade his parents. In the end they agreed on one condition: his cousin Dana, who was twenty and studying tourism, would go with him. Dana was not enthusiastic at first. "A treasure map from Grandpa? Really?" But when she saw the drawings, she went quiet and then started planning the route on her phone.',
        'They took a night train to Almaty and then a minibus to the national park. The landscape changed slowly from green fields to dry, empty plains with low red hills. When they finally saw the dune, Arman could not believe its size. It rose out of the flat ground like a golden mountain, more than a hundred metres high.',
        'Climbing it was harder than it looked. Every step forward seemed to slide half a step back. At the top, out of breath, they sat down and waited. For a while nothing happened. Then the wind grew stronger, and from somewhere beneath them came a low, humming sound, like a distant plane. Dana grabbed his arm. "It\'s actually singing," she whispered.',
        'Arman took out the map. Next to the dune, his grandfather had drawn a small star and written: "The sand is never the same twice. Neither are we. Next: the city of the poet." Dana frowned. "Which poet? There are hundreds." Arman looked at the red line. It went west, towards the oldest cities of the south.',
      ],
      glossary: [
        ['to persuade', 'убедить', 'көндіру'],
        ['enthusiastic', 'полный энтузиазма', 'ынталы'],
        ['plain', 'равнина', 'жазық'],
        ['to slide', 'скользить', 'сырғу'],
        ['out of breath', 'запыхавшись', 'ентігіп'],
        ['to hum', 'гудеть', 'гуілдеу'],
      ],
      questions: [
        { question: 'What was the condition for Arman\'s trip?', options: ['He had to go by plane', 'His cousin had to go with him', 'He had to come back in a week'], answer: 1,
          why: ['"His cousin Dana… would go with him."', '"His cousin Dana… would go with him."'] },
        { question: 'Why was climbing the dune difficult?', options: ['It was too hot', 'The sand kept sliding back', 'There was no path'], answer: 1,
          why: ['"Every step forward seemed to slide half a step back."', '"Every step forward seemed to slide half a step back."'] },
        { question: 'In which direction did the red line go next?', options: ['West', 'North', 'East'], answer: 0,
          why: ['"It went west, towards the oldest cities of the south."', '"It went west, towards the oldest cities of the south."'] },
      ],
    },
    {
      id: 'ch4', title: 'Chapter 4. The City of the Poet', cefr: 'B2',
      paragraphs: [
        'They spent a whole evening in a roadside café arguing about the clue. Dana was convinced it meant Semey, where Abai had lived, but that was in the north-east, nowhere near the red line. Arman kept staring at the map until he noticed something he had missed: a tiny drawing of a turquoise dome. "Turkistan," he said. "The mausoleum of Khoja Ahmed Yasawi. He was a poet too — a Sufi poet."',
        'Turkistan was hotter than anywhere they had been. The mausoleum was even larger than Arman had imagined, its blue dome shining against a white sky. A guide explained that it had been built at the end of the fourteenth century on the orders of Timur, and that it had never been entirely finished; some of the walls still showed the wooden supports the builders had left in place.',
        'Arman found himself thinking about that unfinished wall all afternoon. Six hundred years later, it was still standing, still incomplete, and still beautiful. On the map, beside the dome, his grandfather had written a single line: "Not everything needs to be finished to be worth keeping." Dana read it over his shoulder and was silent for a moment. "I think he wasn\'t just writing about buildings," she said.',
        'That night, in a small guesthouse, Dana told him something she had not told anyone in the family. She was thinking of leaving her university course. She was good at it, but she did not love it, and she was afraid of disappointing everyone. Arman did not know what to say, so he simply pushed the map across the table towards her and pointed at the line about the wall.',
      ],
      glossary: [
        ['convinced', 'уверенный', 'сенімді'],
        ['dome', 'купол', 'күмбез'],
        ['mausoleum', 'мавзолей', 'кесене'],
        ['on the orders of', 'по приказу', 'бұйрығымен'],
        ['support', 'опора', 'тірек'],
        ['to disappoint', 'разочаровать', 'көңілін қалдыру'],
      ],
      questions: [
        { question: 'Why did Dana first think of Semey?', options: ['Abai had lived there', 'It was on the red line', 'Their grandfather was born there'], answer: 0,
          why: ['"Semey, where Abai had lived".', '"Semey, where Abai had lived".'] },
        { question: 'What helped Arman solve the clue?', options: ['A guidebook', 'A small drawing of a turquoise dome', 'A phone call to Bolat'], answer: 1,
          why: ['Он заметил крошечный рисунок бирюзового купола.', 'Ол көгілдір күмбездің кішкентай суретін байқады.'] },
        { question: 'What does the grandfather\'s note about the wall most likely mean?', options: ['Old buildings should be repaired', 'Something can be valuable even if it is not complete', 'Builders in the past were lazy'], answer: 1,
          why: ['Это вывод из текста: Дана говорит, что дед писал не только о зданиях.', 'Бұл мәтіннен шығатын қорытынды: Дана атасы тек ғимарат туралы жазбағанын айтады.'] },
      ],
    },
    {
      id: 'ch5', title: 'Chapter 5. The Lake That Shrank', cefr: 'B2',
      paragraphs: [
        'The red line now turned north-west, across a long empty stretch marked only with the words "Ask the fishermen." It led to Aralsk, a town that had once stood on the shore of the Aral Sea. When their bus arrived, however, there was no sea to be seen — only a dusty harbour where rusty cranes stood over dry land.',
        'An old fisherman named Serik showed them a faded photograph of the harbour in the 1960s, full of boats. "The water was right here," he said, tapping the ground with his stick. Over the following decades, he explained, so much water had been taken from the rivers for cotton fields that the sea had shrunk to a fraction of its original size and split into separate parts. Thousands of people had lost their jobs, and the climate had become harsher.',
        'But Serik\'s story did not end there. In 2005 a dam had been completed to hold water in the northern part of the sea, the part that belonged to Kazakhstan. Since then, the water level had risen again, fish had returned, and some fishermen were back at work. "It is not the sea I knew as a boy," Serik said. "But it is alive. People said it was impossible."',
        'Arman looked at the map. Next to Aralsk, in faded ink, was a note written in 1968, long before the disaster had become famous: "Water remembers everything we take from it." Below it, in a different pen, clearly added many years later, was a second line: "But it also forgives, if we let it." Arman realised his grandfather had come back here — and that he had been hoping for exactly what Serik had just described.',
      ],
      glossary: [
        ['to shrink (shrank, shrunk)', 'уменьшаться, сжиматься', 'тарылу, кішірею'],
        ['harbour', 'гавань, порт', 'айлақ'],
        ['rusty', 'ржавый', 'тот басқан'],
        ['fraction', 'доля, малая часть', 'үлес, бөлшек'],
        ['dam', 'плотина, дамба', 'бөгет'],
        ['to forgive', 'прощать', 'кешіру'],
      ],
      questions: [
        { question: 'What did Arman and Dana see in Aralsk?', options: ['A busy port full of boats', 'A harbour with no water', 'A new fishing factory'], answer: 1,
          why: ['"There was no sea to be seen — only a dusty harbour."', '"There was no sea to be seen — only a dusty harbour."'] },
        { question: 'According to Serik, why did the sea shrink?', options: ['Water was taken for cotton fields', 'There was no rain for years', 'A dam stopped the rivers'], answer: 0,
          why: ['"So much water had been taken from the rivers for cotton fields".', '"So much water had been taken from the rivers for cotton fields".'] },
        { question: 'What does the second line on the map suggest?', options: ['The grandfather never returned', 'The grandfather hoped nature could recover', 'The sea would disappear completely'], answer: 1,
          why: ['«It also forgives» — надежда на восстановление; дед дописал это позже.', '«It also forgives» — қалпына келуге үміт; атасы мұны кейін қосқан.'] },
      ],
    },
    {
      id: 'ch6', title: 'Chapter 6. The End of the Line', cefr: 'B2',
      paragraphs: [
        'The last part of the red line went straight back to the village. There was no clue beside it, only a small drawing of a house with an open door. On the long train journey home, Arman and Dana tried to guess what it meant. Had they missed something? Was there a final treasure hidden somewhere?',
        'When they arrived, Bolat-aga was waiting at the gate with Arman\'s aunt. He listened to the whole story without interrupting, nodding at every detail. Then he went inside and came back with a thick notebook. "Your grandfather asked me to keep this," he said, "and to give it to whoever brought the map home."',
        'The notebook was full of drawings, notes and letters — in Kazakh, Russian and careful, slightly old-fashioned English — describing every place on the map, written over fifty years. On the last page there was a short message: "If you are reading this, you have walked the line. There is no treasure at the end. The treasure was the walking, and the people you met, and the person you have become. Now draw your own map."',
        'Dana laughed and cried at the same time. A week later she told her parents that she was going to change her course to geography. As for Arman, he took a fresh notebook and, on the first page, carefully drew the outline of Kazakhstan. Then, in English, he wrote at the bottom: "For the one who is curious enough to look." He did not yet know where his line would go. For the first time in his life, that felt exciting rather than frightening.',
      ],
      glossary: [
        ['to interrupt', 'перебивать', 'сөзін бөлу'],
        ['to nod', 'кивать', 'бас изеу'],
        ['old-fashioned', 'старомодный', 'ескіше'],
        ['outline', 'контур', 'контур, нобай'],
        ['frightening', 'пугающий', 'қорқынышты'],
        ['to become (became, become)', 'становиться', 'болу, айналу'],
      ],
      questions: [
        { question: 'What was drawn at the end of the red line?', options: ['A star', 'A house with an open door', 'A treasure chest'], answer: 1,
          why: ['"A small drawing of a house with an open door."', '"A small drawing of a house with an open door."'] },
        { question: 'What was the "treasure" in the end?', options: ['Money hidden in the house', 'The journey and what it taught them', 'An old map of the world'], answer: 1,
          why: ['"The treasure was the walking, and the people you met…"', '"The treasure was the walking, and the people you met…"'] },
        { question: 'How did the trip change Dana?', options: ['She decided to study geography', 'She left the family', 'She became a guide in Turkistan'], answer: 0,
          why: ['"She was going to change her course to geography."', '"She was going to change her course to geography."'] },
      ],
    },
  ],
};
