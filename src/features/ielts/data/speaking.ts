// Speaking simulator topics in the format of the three interview parts.
import type { SpeakingTopic } from '../types';
import { SPEAKING_MORE } from './writingSpeakingMore';

export const SPEAKING_TOPICS: SpeakingTopic[] = [
  {
    id: 'sp-p1-hometown', part: 1, free: true,
    title: ['Родной город', 'Туған қала'],
    questions: [
      'Where are you from?',
      'What do you like most about your hometown?',
      'Has your hometown changed much in recent years?',
      'Would you like to live there in the future?',
    ],
    sample:
      "I'm from Taraz, a city in the south of Kazakhstan. What I like most is the atmosphere: it's much calmer than Almaty, and people have time to stop and talk. It has changed quite a lot recently, though. A few new parks and shopping centres have opened, so there's more to do at the weekend than when I was a child.",
    phrases: ["I'm originally from…", 'What I like most is…', 'It has changed quite a lot…', "To be honest, I'd rather…"],
  },
  {
    id: 'sp-p1-studies', part: 1,
    title: ['Учёба', 'Оқу'],
    questions: [
      'Do you work or are you a student?',
      'Which subject do you enjoy most?',
      'Why did you choose that subject?',
      'What would you like to do after you finish your studies?',
    ],
    sample:
      "I'm a student in my final year at school. The subject I enjoy most is history, mainly because it explains why the world looks the way it does today. After I finish, I'm hoping to study international relations abroad, so at the moment most of my free time goes on preparing for exams.",
    phrases: ["I'm in my final year…", 'mainly because…', "I'm hoping to…", 'at the moment…'],
  },
  {
    id: 'sp-p1-free-time', part: 1,
    title: ['Свободное время', 'Бос уақыт'],
    questions: [
      'What do you usually do in your free time?',
      'Do you prefer spending time alone or with friends?',
      'Has the way you spend your free time changed since you were a child?',
      'Is there a hobby you would like to try?',
    ],
    sample:
      "I'm really into football, so I usually play with my friends twice a week. I'd say I prefer company to being alone, although I do need a quiet evening with a book now and then. When I was younger I spent far more time outdoors; these days, to be honest, my phone takes up a lot of my free time.",
    phrases: ["I'm really into…", "I'd say…", 'now and then', 'these days…'],
  },
  {
    id: 'sp-p2-person', part: 2, free: true,
    title: ['Человек, который на тебя повлиял', 'Саған әсер еткен адам'],
    questions: ['Describe a person who has influenced you.'],
    cue: ['who this person is', 'how you know them', 'what they have done', 'and explain why they have influenced you'],
    sample:
      "I'd like to talk about my grandfather, who has probably influenced me more than anyone else. He worked as a maths teacher in a village school for almost forty years. When I was a child, I used to spend every summer at his house, and he would give me small puzzles to solve before breakfast. At the time I found it annoying, but looking back, those puzzles taught me to enjoy difficult problems instead of being afraid of them. What I admire most is his patience: he never raised his voice, even with the weakest pupils. He's the reason I decided to study engineering, and whenever I feel like giving up, I remember how calmly he dealt with every difficulty.",
    phrases: ["I'd like to talk about…", 'I used to…', 'Looking back, …', 'What I admire most is…'],
  },
  {
    id: 'sp-p2-place', part: 2,
    title: ['Место, которое хочешь посетить', 'Барғың келетін жер'],
    questions: ['Describe a place you would like to visit.'],
    cue: ['where it is', 'how you learned about it', 'what you would do there', 'and explain why you would like to visit it'],
    sample:
      "I'd like to talk about Kyoto, a city in Japan that I've wanted to visit for years. I first learned about it from a documentary about traditional gardens, and I was struck by how peaceful everything looked. If I had the chance to go, I would spend the mornings walking around the old temples and the afternoons trying local food in small family restaurants. I would also love to see the city in autumn, when the leaves turn red. The main reason I want to go is the contrast with my own life: I live in a busy, noisy city, and Kyoto seems to be a place where modern life and old traditions exist side by side.",
    phrases: ["I've wanted to… for years", 'I was struck by…', 'If I had the chance, I would…', 'The main reason is…'],
  },
  {
    id: 'sp-p2-skill', part: 2,
    title: ['Навык, который было трудно освоить', 'Меңгеру қиын болған дағды'],
    questions: ['Describe a skill that was difficult for you to learn.'],
    cue: ['what the skill is', 'when you learned it', 'what made it difficult', 'and explain how you felt when you finally learned it'],
    sample:
      "I'd like to describe learning to swim, which I only managed at the age of fourteen. Most of my friends had learned as small children, so I was embarrassed to be a beginner. What made it difficult was fear rather than technique: every time my face went under the water, I panicked. My coach was very patient and made me practise breathing for two weeks before I swam a single metre. The day I finally crossed the pool without stopping, I felt enormous relief and, honestly, quite proud. It taught me that being late to learn something doesn't mean you can't do it.",
    phrases: ['which I only managed…', 'What made it difficult was…', 'The day I finally…', 'It taught me that…'],
  },
  {
    id: 'sp-p3-education', part: 3,
    title: ['Образование и технологии', 'Білім және технология'],
    questions: [
      'How has technology changed the way people learn?',
      'Do you think teachers will be replaced by computers in the future?',
      'Should schools focus more on practical skills than on academic subjects?',
    ],
    sample:
      "I think the biggest change is access. A student in a small town can now watch lectures from the best universities, which was unthinkable twenty years ago. As a result, learning no longer depends so much on where you live. Having said that, technology has also made it harder to concentrate, because the same device that shows a lecture also shows messages and videos. So I'd say it has made learning easier to start but more difficult to finish.",
    phrases: ['The biggest change is…', 'As a result, …', 'Having said that, …', "So I'd say…"],
  },
  {
    id: 'sp-p3-cities', part: 3,
    title: ['Города и общество', 'Қалалар және қоғам'],
    questions: [
      'Why do so many people move to big cities?',
      'What problems does rapid urban growth cause?',
      'How might cities change in the next fifty years?',
    ],
    sample:
      "I think the main reason is job opportunities. Cities simply offer more careers and higher salaries than small towns. In Kazakhstan, for instance, many young people move to Almaty or Astana as soon as they finish school. Having said that, the trend may be slowing down: some people are now returning to smaller towns because they can work online and housing is far cheaper there.",
    phrases: ['The main reason is…', 'for instance, …', 'the trend may be…', 'It depends on…'],
  },
  ...SPEAKING_MORE,
];
