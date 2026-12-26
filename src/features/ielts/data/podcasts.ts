// «SQUAD Radio»: short podcast episodes written for this course and voiced with Kokoro
// (Apache-2.0): Emma (bf_emma) and George (bm_george). Audio: /ielts/podcast/<id>/<n>.mp3.
import type { Bi, Cefr } from '../types';

export interface PodcastLine { who: 'emma' | 'george'; text: string }
export interface PodcastEpisode {
  id: string;
  cefr: Cefr;
  title: string;
  about: Bi;
  lines: PodcastLine[];
  words: Array<[en: string, ru: string, kk: string]>;
  questions: Array<{ question: string; options: string[]; answer: number; why: Bi }>;
}

const W = (ru: string, kk: string) => [ru, kk] as const;

export const PODCASTS: PodcastEpisode[] = [
  {
    id: 'ep1-weekend', cefr: 'A2', title: 'Episode 1. How Was Your Weekend?',
    about: W('Small talk о выходных: Past Simple, Present Perfect, планы.', 'Демалыс туралы small talk: Past Simple, Present Perfect, жоспарлар.'),
    lines: [
      { who: 'emma', text: 'Hello and welcome to SQUAD Radio, the podcast for people who are learning English. I\'m Emma.' },
      { who: 'george', text: 'And I\'m George. Today we\'re talking about weekends. So, Emma, how was your weekend?' },
      { who: 'emma', text: 'It was lovely, thanks. On Saturday I went hiking in the mountains with two friends. The weather was perfect: sunny but not too hot.' },
      { who: 'george', text: 'That sounds great. How long did you walk for?' },
      { who: 'emma', text: 'About five hours. We were really tired at the end, but the view from the top was amazing. What about you?' },
      { who: 'george', text: 'Mine was much quieter. I stayed at home and finally finished a book I started in the summer.' },
      { who: 'emma', text: 'Oh, which book?' },
      { who: 'george', text: 'It\'s a detective story. A young journalist finds out that her boss is lying, and she has to decide what to do. I couldn\'t stop reading.' },
      { who: 'emma', text: 'I\'ve never read a detective story in English. Is it difficult?' },
      { who: 'george', text: 'Not really. The sentences are short, and if you don\'t know a word, you can usually guess it.' },
      { who: 'emma', text: 'Good tip! Now, for our listeners: here is a useful phrase for small talk. When someone asks "How was your weekend?", don\'t just say "Fine". Add one detail.' },
      { who: 'george', text: 'For example: "It was great, thanks. I went to the cinema with my sister." Then ask the question back: "What about you?"' },
      { who: 'emma', text: 'Exactly. And next weekend, George, are you doing anything special?' },
      { who: 'george', text: 'Yes, I\'m meeting my cousins on Sunday. We\'re going to cook a big family lunch. Maybe it\'ll be a disaster!' },
      { who: 'emma', text: 'I\'m sure it will be delicious. That\'s all for today. Thanks for listening to SQUAD Radio!' },
      { who: 'george', text: 'See you next time. Bye!' },
    ],
    words: [
      ['go hiking', 'ходить в поход', 'жаяу саяхатқа шығу'], ['perfect', 'идеальный', 'тамаша, мінсіз'], ['the view', 'вид', 'көрініс'], ['amazing', 'потрясающий', 'таңғаларлық'],
      ['quiet', 'спокойный, тихий', 'тыныш'], ['finally', 'наконец', 'ақыры'], ['find out', 'узнать', 'білу, анықтау'], ['lie', 'лгать', 'өтірік айту'],
      ['guess', 'догадываться', 'болжау'], ['disaster', 'катастрофа, провал', 'апат, сәтсіздік'],
    ],
    questions: [
      { question: 'What did Emma do on Saturday?', options: ['She went to the cinema', 'She went hiking', 'She read a book'], answer: 1, why: W('«On Saturday I went hiking in the mountains».', '«On Saturday I went hiking in the mountains».') },
      { question: 'How long did Emma walk?', options: ['About two hours', 'About five hours', 'All day'], answer: 1, why: W('«About five hours».', '«About five hours».') },
      { question: 'What kind of book did George finish?', options: ['A love story', 'A detective story', 'A history book'], answer: 1, why: W('«It\'s a detective story».', '«It\'s a detective story».') },
      { question: 'What is the tip for small talk?', options: ['Say only "Fine"', 'Add one detail and ask back', 'Talk about the weather'], answer: 1, why: W('«Add one detail… Then ask the question back».', '«Add one detail… Then ask the question back».') },
      { question: 'What is George doing next Sunday?', options: ['Meeting his cousins', 'Going hiking', 'Working'], answer: 0, why: W('«I\'m meeting my cousins on Sunday» — договорённость, Present Continuous.', '«I\'m meeting my cousins on Sunday» — келісім, Present Continuous.') },
    ],
  },
  {
    id: 'ep2-phone', cefr: 'A2', title: 'Episode 2. Learning English with Your Phone',
    about: W('Советы и технологии: should, приложения, фразовые глаголы.', 'Кеңестер мен технология: should, қосымшалар, фразалық етістіктер.'),
    lines: [
      { who: 'george', text: 'Welcome back to SQUAD Radio. I\'m George, and I\'m here with Emma.' },
      { who: 'emma', text: 'Hi everyone! Today\'s topic: how to learn English with the phone in your pocket.' },
      { who: 'george', text: 'Most of us spend hours on our phones every day. So why not use some of that time to learn?' },
      { who: 'emma', text: 'Tip number one: change the language of your phone to English. At first it\'s a bit strange, but after a week you know words like settings, download and turn off.' },
      { who: 'george', text: 'I did that two years ago, and I learned a lot of words without trying.' },
      { who: 'emma', text: 'Tip number two: listen to podcasts on the bus. You should choose something at your level, not too fast and not too slow.' },
      { who: 'george', text: 'Like this one! Tip number three: write short messages in English. You can text a friend who is also learning.' },
      { who: 'emma', text: 'Don\'t worry about mistakes. If you make a mistake, your friend will help you, and you\'ll remember the correct form better.' },
      { who: 'george', text: 'And tip number four, the most important: turn off notifications when you study. They\'re the biggest enemy of concentration.' },
      { who: 'emma', text: 'True. If my phone beeps every minute, I can\'t focus on anything.' },
      { who: 'george', text: 'So, a small challenge for this week: try one of these tips every day, and don\'t give up after two days!' },
      { who: 'emma', text: 'Good luck, and thanks for listening. Bye for now!' },
    ],
    words: [
      ['pocket', 'карман', 'қалта'], ['spend time', 'проводить время', 'уақыт өткізу'], ['settings', 'настройки', 'баптаулар'], ['download', 'скачивать', 'жүктеп алу'],
      ['turn off', 'выключать', 'өшіру'], ['level', 'уровень', 'деңгей'], ['text (a friend)', 'писать сообщение', 'хабарлама жазу'], ['notification', 'уведомление', 'хабарландыру'],
      ['focus on', 'сосредоточиться на', 'назар аудару'], ['give up', 'сдаваться, бросать', 'бас тарту, тастау'],
    ],
    questions: [
      { question: 'What is tip number one?', options: ['Download a dictionary', 'Change the phone language to English', 'Buy a new phone'], answer: 1, why: W('«change the language of your phone to English».', '«change the language of your phone to English».') },
      { question: 'When did George change his phone language?', options: ['Last week', 'Two years ago', 'Yesterday'], answer: 1, why: W('«I did that two years ago».', '«I did that two years ago».') },
      { question: 'What kind of podcast should you choose?', options: ['The fastest one', 'One at your level', 'Only BBC'], answer: 1, why: W('«something at your level».', '«something at your level».') },
      { question: 'What is "the biggest enemy of concentration"?', options: ['Podcasts', 'Notifications', 'Mistakes'], answer: 1, why: W('«turn off notifications… the biggest enemy of concentration».', '«turn off notifications… the biggest enemy of concentration».') },
      { question: 'What does "don\'t give up" mean?', options: ['Don\'t stop trying', 'Don\'t start', 'Don\'t listen'], answer: 0, why: W('Give up = сдаться, бросить.', 'Give up = бас тарту.') },
    ],
  },
];
