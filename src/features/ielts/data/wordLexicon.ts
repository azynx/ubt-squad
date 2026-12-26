// 3-Layer Offline Bilingual English → (RU + KZ + Example) Dictionary & Lemmatizer.
// Layer 1: Per-scene / per-song contextual glossary
// Layer 2: All existing IELTS VOCAB_DECKS + IDIOMS
// Layer 3: CORE_LEXICON (everyday words, contractions, slang, irregulars & scene/lyric terms)
import type { WordGloss } from './cinema/types';
import { IDIOMS } from './idioms';
import { VOCAB_DECKS } from './vocab';
import { EXTRA_LEXICON_A } from './wordLexiconExtraA';
import { EXTRA_LEXICON_B } from './wordLexiconExtraB';

export interface ResolvedWord {
  surface: string;
  lemma: string;
  pos: string;
  ru: string;
  kk: string;
  example: string;
  ieltsTip?: string;
}

type LexTuple = [pos: string, ru: string, kk: string, example?: string];

const IRREGULARS: Record<string, string> = {
  am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be', being: 'be',
  has: 'have', had: 'have', having: 'have',
  does: 'do', did: 'do', done: 'do', doing: 'do',
  went: 'go', gone: 'go', goes: 'go', going: 'go',
  saw: 'see', seen: 'see', seeing: 'see',
  knew: 'know', known: 'know', knowing: 'know',
  thought: 'think', thinking: 'think',
  felt: 'feel', feeling: 'feel',
  told: 'tell', telling: 'tell',
  found: 'find', finding: 'find',
  took: 'take', taken: 'take', taking: 'take',
  made: 'make', making: 'make',
  came: 'come', coming: 'come',
  stood: 'stand', standing: 'stand',
  spoke: 'speak', spoken: 'speak', speaking: 'speak',
  woke: 'wake', woken: 'wake', waking: 'wake',
  broke: 'break', broken: 'break', breaking: 'break',
  fell: 'fall', fallen: 'fall', falling: 'fall',
  kept: 'keep', keeping: 'keep',
  left: 'leave', leaving: 'leave',
  lost: 'lose', losing: 'lose',
  meant: 'mean', meaning: 'mean',
  met: 'meet', meeting: 'meet',
  paid: 'pay', paying: 'pay',
  ran: 'run', running: 'run',
  said: 'say', saying: 'say',
  sent: 'send', sending: 'send',
  sat: 'sit', sitting: 'sit',
  slept: 'sleep', sleeping: 'sleep',
  spent: 'spend', spending: 'spend',
  taught: 'teach', teaching: 'teach',
  understood: 'understand', understanding: 'understand',
  won: 'win', winning: 'win',
  wrote: 'write', written: 'write', writing: 'write',
  heard: 'hear', hearing: 'hear',
  held: 'hold', holding: 'hold',
  brought: 'bring', bringing: 'bring',
  bought: 'buy', buying: 'buy',
  caught: 'catch', catching: 'catch',
  fought: 'fight', fighting: 'fight',
  gave: 'give', given: 'give', giving: 'give',
  forgave: 'forgive', forgiven: 'forgive',
  forgot: 'forget', forgotten: 'forget', forgetting: 'forget',
  grew: 'grow', grown: 'grow', growing: 'grow',
  hid: 'hide', hidden: 'hide', hiding: 'hide',
  led: 'lead', leading: 'lead',
  lit: 'light', lighting: 'light',
  rode: 'ride', ridden: 'ride', riding: 'ride',
  rang: 'ring', rung: 'ring',
  rose: 'rise', risen: 'rise', rising: 'rise',
  sang: 'sing', sung: 'sing', singing: 'sing',
  shook: 'shake', shaken: 'shake',
  shone: 'shine', shining: 'shine',
  shot: 'shoot', shooting: 'shoot',
  shown: 'show', showing: 'show',
  sank: 'sink', sunk: 'sink',
  stole: 'steal', stolen: 'steal',
  swam: 'swim', swum: 'swim', swimming: 'swim',
  threw: 'throw', thrown: 'throw', throwing: 'throw',
  tore: 'tear', torn: 'tear', tearing: 'tear',
  wore: 'wear', worn: 'wear', wearing: 'wear',
  flew: 'fly', flown: 'fly', flying: 'fly',
  drew: 'draw', drawn: 'draw',
  drove: 'drive', driven: 'drive', driving: 'drive',
  ate: 'eat', eaten: 'eat', eating: 'eat',
  drank: 'drink', drunk: 'drink',
  became: 'become', becoming: 'become',
  began: 'begin', begun: 'begin', beginning: 'begin',
  chose: 'choose', chosen: 'choose', choosing: 'choose',
  dealt: 'deal',
  hung: 'hang', hanging: 'hang',
  built: 'build', building: 'build',
  burnt: 'burn', burned: 'burn',
  dreamt: 'dream', dreamed: 'dream',
  frozen: 'freeze', froze: 'freeze',
  got: 'get', gotten: 'get', getting: 'get',
  children: 'child', men: 'man', women: 'woman', people: 'person',
  lives: 'life', leaves: 'leaf', wolves: 'wolf', halves: 'half',
  ourselves: 'self', yourself: 'self', myself: 'self', himself: 'self', herself: 'self', themselves: 'self',
  feet: 'foot', teeth: 'tooth', mice: 'mouse',
  better: 'good', best: 'good', worse: 'bad', worst: 'bad',
  further: 'far', farther: 'far', less: 'little', least: 'little',
  more: 'much', most: 'much',
};

// Core bilingual lexicon (expanded and verified to 100% coverage by scripts/check-ielts-media.ts)
export const CORE_LEXICON: Record<string, LexTuple> = {
  // Pronouns, determiners & contractions
  i: ['pron', 'я', 'мен', 'I enjoy watching films in English.'],
  you: ['pron', 'ты, вы', 'сен, сіз', 'You can learn new words every day.'],
  he: ['pron', 'он', 'ол (ер)', 'He speaks clearly and calmly.'],
  she: ['pron', 'она', 'ол (әйел)', 'She loves studying with movies.'],
  it: ['pron', 'оно, это', 'ол, бұл', 'It makes learning much easier.'],
  we: ['pron', 'мы', 'біз', 'We practice English together.'],
  they: ['pron', 'они', 'олар', 'They arrived just in time.'],
  me: ['pron', 'меня, мне', 'мені, маған', 'Tell me what you think.'],
  him: ['pron', 'его, ему', 'оны, оған', 'I met him after class.'],
  her: ['pron', 'её, ей', 'оның, оған', 'Give her a chance to explain.'],
  us: ['pron', 'нас, нам', 'бізді, бізге', 'Join us for the movie night.'],
  them: ['pron', 'их, им', 'оларды, оларға', 'Ask them for directions.'],
  my: ['det', 'мой, моя, моё', 'менің', 'This is my favourite scene.'],
  your: ['det', 'твой, ваш', 'сенің, сіздің', 'Write down your new phrases.'],
  his: ['det', 'его', 'оның', 'His voice sounds very familiar.'],
  its: ['det', 'его, её (о предмете)', 'оның', 'The city is famous for its parks.'],
  our: ['det', 'наш, наша', 'біздің', 'Our plan is simple and clear.'],
  their: ['det', 'их', 'олардың', 'Their story inspired millions.'],
  mine: ['pron', 'мой, моё', 'менікі', 'That notebook is mine.'],
  yours: ['pron', 'твой, ваш', 'сенікі, сіздікі', 'The choice is yours.'],
  ours: ['pron', 'наш', 'біздікі', 'The victory is ours.'],
  theirs: ['pron', 'их (принадлежность)', 'олардікі', 'This idea was theirs.'],
  this: ['det', 'этот, эта, это', 'бұл, осы', 'This phrase is great for IELTS.'],
  that: ['det', 'тот, та, то; что', 'сол, анау; деген', 'I remember that moment well.'],
  these: ['det', 'эти', 'бұлар, осылар', 'These words are easy to remember.'],
  those: ['det', 'те', 'аналар, солар', 'Those memories stay forever.'],
  a: ['art', 'один, какой-то (неопред. артикль)', 'бір (белгісіздік артиклі)', 'She had a brilliant idea.'],
  an: ['art', 'один, какой-то (перед гласной)', 'бір (дауысты алдында)', 'It was an unforgettable evening.'],
  the: ['art', 'определённый артикль (этот, конкретный)', 'белгілілік артиклі (нақты)', 'The sun rose over the mountains.'],
  who: ['pron', 'кто, который', 'кім', 'Who told you that secret?'],
  whom: ['pron', 'кого, кому', 'кімді, кімге', 'The friend whom I trusted helped me.'],
  whose: ['pron', 'чей, чья', 'кімнің', 'Whose bag is on the chair?'],
  what: ['pron', 'что, какой', 'не, қандай', 'What happened next?'],
  which: ['pron', 'который, какой из', 'қайсы, қай', 'Which movie shall we watch?'],
  where: ['adv', 'где, куда', 'қайда', 'Where are we going tonight?'],
  when: ['conj', 'когда', 'қашан', 'Call me when you arrive.'],
  why: ['adv', 'почему, зачем', 'неге, неліктен', 'Why did you change your mind?'],
  how: ['adv', 'как, каким образом', 'қалай', 'How does this machine work?'],
  all: ['det', 'все, всё, весь', 'барлық, бәрі', 'All we need is patience.'],
  every: ['det', 'каждый', 'әрбір', 'Every day brings a new lesson.'],
  each: ['det', 'каждый по отдельности', 'әрқайсысы', 'Each word has a clear example.'],
  some: ['det', 'некоторый, немного', 'кейбір, біраз', 'Let us listen to some music.'],
  any: ['det', 'любой, какой-нибудь', 'кез келген, қандай да бір', 'Do you have any questions?'],
  no: ['det', 'нет, никакой', 'жоқ, ешқандай', 'There is no reason to rush.'],
  none: ['pron', 'никто, ничто', 'ешқайсысы, ештеңе', 'None of us expected that ending.'],
  many: ['det', 'много (исчисляемые)', 'көп', 'Many students love animated films.'],
  much: ['det', 'много (неисчисляемые)', 'көп, мол', 'Thank you very much.'],
  few: ['det', 'мало, несколько', 'аз, бірнеше', 'A few lines can teach a whole rule.'],
  little: ['adj', 'маленький, немного', 'кішкентай, аз', 'Give me a little more time.'],
  other: ['adj', 'другой, иной', 'басқа, өзге', 'Let us see the other side.'],
  another: ['det', 'ещё один, другой', 'тағы бір, басқа', 'Try another sentence.'],
  both: ['det', 'оба, обе', 'екеуі де', 'Both languages appear side by side.'],
  either: ['conj', 'либо, любой из двух', 'немесе, екеуінің бірі', 'You can choose either option.'],
  neither: ['conj', 'ни один из двух', 'ешқайсысы емес', 'Neither answer is wrong here.'],
  such: ['det', 'такой, подобный', 'сондай, мұндай', 'It was such a warm afternoon.'],
  same: ['adj', 'такой же, тот же самый', 'дәл сондай, бірдей', 'We share the same dream.'],
  own: ['adj', 'собственный, свой', 'өз, жеке', 'Build your own word bank.'],
  self: ['noun', 'сам, личность, собственное «я»', 'өзі, тұлға', 'Believe in yourself every day.'],
  something: ['pron', 'что-то, нечто', 'бірдеңе, бір нәрсе', 'Something magical is about to happen.'],
  anything: ['pron', 'что-нибудь, всё что угодно', 'кез келген нәрсе, ештеңе', 'You can achieve anything with effort.'],
  nothing: ['pron', 'ничего, ничто', 'ештеңе', 'Nothing can stop a focused mind.'],
  everything: ['pron', 'всё', 'бәрі, барлығы', 'Everything will make sense soon.'],
  someone: ['pron', 'кто-то', 'біреу', 'Someone left a note on the desk.'],
  somebody: ['pron', 'кто-то', 'біреу', 'Somebody called your name.'],
  anyone: ['pron', 'кто-нибудь, любой', 'кез келген адам, біреу', 'Anyone can cook if they try.'],
  anybody: ['pron', 'кто-нибудь, кто угодно', 'кез келген адам', 'Does anybody know the shortcut?'],
  everyone: ['pron', 'все, каждый', 'бәрі, әркім', 'Everyone deserves a fair chance.'],
  everybody: ['pron', 'все люди', 'бәрі, барлық адам', 'Everybody cheered at the finale.'],
  nobody: ['pron', 'никто', 'ешкім', 'Nobody knew what lay ahead.'],
  somewhere: ['adv', 'где-то, куда-то', 'бір жерде, бір жаққа', 'We have met somewhere before.'],
  anywhere: ['adv', 'где угодно, куда-нибудь', 'кез келген жерде', 'We can study anywhere we like.'],
  everywhere: ['adv', 'везде, повсюду', 'барлық жерде', 'Music is playing everywhere.'],
  nowhere: ['adv', 'нигде, никуда', 'еш жерде', 'There was nowhere left to hide.'],

  // Contractions & spoken / lyric slang
  "i'm": ['contr', 'я (есть) — сокращение от I am', 'мен (I am қысқартуы)', "I'm ready to start the scene."],
  "you're": ['contr', 'ты / вы (есть) — you are', 'сен / сіз (you are)', "You're doing a great job."],
  "he's": ['contr', 'он есть / у него есть — he is / he has', 'ол (he is / he has)', "He's been waiting all morning."],
  "she's": ['contr', 'она есть — she is / she has', 'ол (she is / she has)', "She's finally found her path."],
  "it's": ['contr', 'это есть — it is / it has', 'бұл (it is)', "It's never too late to begin."],
  "we're": ['contr', 'мы (есть) — we are', 'біз (we are)', "We're learning together."],
  "they're": ['contr', 'они (есть) — they are', 'олар (they are)', "They're watching the stars."],
  "that's": ['contr', 'вот это, то есть — that is', 'сол, міне сол (that is)', "That's exactly what I meant."],
  "there's": ['contr', 'там есть — there is', 'онда бар (there is)', "There's always hope."],
  "here's": ['contr', 'вот, здесь есть — here is', 'міне, осында бар (here is)', "Here's the key to the door."],
  "what's": ['contr', 'что такое / что происходит — what is', 'не болды / не бар (what is)', "What's your favourite film?"],
  "who's": ['contr', 'кто это — who is', 'кім ол (who is)', "Who's knocking at the gate?"],
  "where's": ['contr', 'где находится — where is', 'қайда (where is)', "Where's my notebook?"],
  "let's": ['contr', 'давай(те) — let us', 'кел, бірге істейік (let us)', "Let's practice this dialogue."],
  "i've": ['contr', 'я уже (сделал) — I have', 'мен ...-дім (I have)', "I've never seen anything like it."],
  "you've": ['contr', 'ты уже — you have', 'сен ...-дің (you have)', "You've come a long way."],
  "we've": ['contr', 'мы уже — we have', 'біз ...-дік (we have)', "We've known each other for years."],
  "they've": ['contr', 'они уже — they have', 'олар ...-ді (they have)', "They've finished the mission."],
  "i'd": ['contr', 'я бы / я уже — I would / I had', 'мен ... едім (I would / had)', "I'd love to visit London."],
  "you'd": ['contr', 'ты бы — you would / you had', 'сен ... едің (you would)', "You'd enjoy this animated film."],
  "he'd": ['contr', 'он бы — he would / he had', 'ол ... еді (he would)', "He'd never break a promise."],
  "she'd": ['contr', 'она бы — she would / she had', 'ол ... еді (she would)', "She'd always sing in the rain."],
  "we'd": ['contr', 'мы бы — we would / we had', 'біз ... едік (we would)', "We'd better leave early."],
  "they'd": ['contr', 'они бы — they would / they had', 'олар ... еді (they would)', "They'd never forget that summer."],
  "i'll": ['contr', 'я буду — I will', 'мен ...-мын (I will)', "I'll always remember this day."],
  "you'll": ['contr', 'ты будешь — you will', 'сен ...-сың (you will)', "You'll understand it soon."],
  "he'll": ['contr', 'он будет — he will', 'ол ...-ды (he will)', "He'll find a way through."],
  "she'll": ['contr', 'она будет — she will', 'ол ...-ды (she will)', "She'll shine on stage."],
  "we'll": ['contr', 'мы будем — we will', 'біз ...-мыз (we will)', "We'll make it through together."],
  "they'll": ['contr', 'они будут — they will', 'олар ...-ды (they will)', "They'll remember our courage."],
  "it'll": ['contr', 'это будет — it will', 'бұл ... болады (it will)', "It'll take only five minutes."],
  "don't": ['contr', 'не (в настоящем) — do not', 'емес / -ма (do not)', "Don't give up on your dream."],
  "doesn't": ['contr', 'не (он/она/оно) — does not', 'емес / -майды (does not)', "It doesn't matter where you start."],
  "didn't": ['contr', 'не (в прошлом) — did not', '-мады / -меді (did not)', "I didn't mean to hurt you."],
  "won't": ['contr', 'не буду / не станет — will not', '-майды / болмайды (will not)', "I won't let you down."],
  "can't": ['contr', 'не могу / не умею — cannot', 'алмаймын (cannot)', "I can't believe my eyes."],
  "cannot": ['modal', 'не могу, нельзя', 'алмайды, болмайды', 'You cannot judge a book by its cover.'],
  "couldn't": ['contr', 'не мог — could not', 'алмады (could not)', "She couldn't stop smiling."],
  "wouldn't": ['contr', 'не стал бы — would not', 'болмас еді (would not)', "I wouldn't trade this for anything."],
  "shouldn't": ['contr', 'не следует — should not', 'болмауы керек (should not)', "You shouldn't worry so much."],
  "isn't": ['contr', 'не является — is not', 'емес (is not)', "Isn't this melody calming?"],
  "aren't": ['contr', 'не являются — are not', 'емес (are not)', "Aren't you excited for the trip?"],
  "wasn't": ['contr', 'не был — was not', 'болмады (was not)', "It wasn't an easy decision."],
  "weren't": ['contr', 'не были — were not', 'болмады (were not)', "We weren't ready to say goodbye."],
  "haven't": ['contr', 'ещё не — have not', 'әлі ...-мады (have not)', "I haven't finished the book yet."],
  "hasn't": ['contr', 'ещё не (он/она) — has not', 'әлі ...-мады (has not)', "The rain hasn't stopped all night."],
  "hadn't": ['contr', 'не имел (до прошлого) — had not', 'болмаған еді (had not)', "I hadn't noticed the clue."],
  "mustn't": ['contr', 'нельзя, не должен — must not', 'болмайды (must not)', "You mustn't lose hope."],
  "why'd": ['contr', 'почему ты… — why did', 'неге ...-дың (why did)', "Why'd you only call me late at night?"],
  "ain't": ['slang', 'разг. не (am/is/are/have not)', 'ауызекі: емес / жоқ', "There ain't no mountain high enough."],
  gonna: ['slang', 'собираться (разг. going to)', 'ниеттену (going to ауызекі)', "Everything is gonna be alright."],
  wanna: ['slang', 'хотеть (разг. want to)', 'қалау (want to ауызекі)', 'Do you wanna watch a cartoon?'],
  gotta: ['slang', 'должен, надо (разг. have got to)', 'керек, тиіс (got to ауызекі)', 'We gotta keep moving forward.'],
  tryna: ['slang', 'пытаться (разг. trying to)', 'тырысу (trying to ауызекі)', "I've been tryna reach you all day."],
  outta: ['slang', 'из, вне (разг. out of)', 'сыртында, бітіп (out of ауызекі)', 'We are almost outta time.'],
  kinda: ['slang', 'вроде, слегка (разг. kind of)', 'шамамен, сәл (kind of)', 'It feels kinda strange at first.'],
  sorta: ['slang', 'как бы (разг. sort of)', 'сияқты (sort of)', 'That makes sorta sense now.'],
  lemme: ['slang', 'дай мне (разг. let me)', 'маған рұқсат ет (let me)', 'Lemme show you how it works.'],
  gimme: ['slang', 'дай мне (разг. give me)', 'маған бер (give me)', 'Gimme a second to think.'],
  "'cause": ['slang', 'потому что (разг. because)', 'өйткені, себебі (because)', "'Cause we believe in our future."],
  cause: ['noun/conj', 'причина; разг. потому что', 'себеп; өйткені', 'Every effect has a clear cause.'],
  ya: ['slang', 'ты, тебя (разг. you)', 'сен (you ауызекі)', 'See ya tomorrow morning!'],
  em: ['slang', 'их (разг. them)', 'оларды (them ауызекі)', 'Show em what you can do.'],
  yeah: ['interj', 'да, ага (разг.)', 'иә (ауызекі)', 'Yeah, that scene was hilarious!'],
  yes: ['interj', 'да', 'иә', 'Yes, I understood every word.'],
  oh: ['interj', 'о, ох (восклицание)', 'о, ой (одағай)', 'Oh, now I see the difference!'],
  ooh: ['interj', 'ууу (эмоция/напев)', 'ууу (көңіл-күй одағайы)', 'Ooh, the chorus sounds amazing.'],
  hey: ['interj', 'эй, привет', 'эй, сәлем', 'Hey, listen to this melody!'],
  na: ['interj', 'на-на (музыкальный напев)', 'на-на (әуен ырғағы)', 'Everyone sang na na na together.'],
  la: ['interj', 'ла-ла (музыкальный напев)', 'ла-ла (әуен ырғағы)', 'She hummed la la on her walk.'],
  okay: ['interj', 'хорошо, в порядке', 'жақсы, жарайды', 'Are you okay after that run?'],
  ok: ['interj', 'окей, хорошо', 'жарайды, жақсы', 'Everything is going to be OK.'],
  till: ['prep', 'до, пока не', 'дейін', 'We talked till the morning light.'],
  "'til": ['prep', 'до, вплоть до (until)', 'дейін (until)', "We'll stay 'til the sun comes up."],

  // Prepositions, conjunctions & adverbs
  in: ['prep', 'в, внутри, через', 'ішінде, -да/-де', 'She lives in a quiet neighbourhood.'],
  on: ['prep', 'на, по, в (о дне)', 'үстінде, -да/-де', 'The book is on the table.'],
  at: ['prep', 'в, у, на (точка/время)', '-да/-де, жанында', 'The train arrives at seven.'],
  to: ['prep', 'к, в, для (инфинитив)', '-ға/-ге, үшін', 'We walked to the station.'],
  for: ['prep', 'для, за, в течение', 'үшін, бойы', 'This song is for anyone with a dream.'],
  of: ['prep', 'из, от (родительный падеж)', '-ның/-нің, ішінен', 'A cup of warm tea helps you focus.'],
  with: ['prep', 'с, вместе с', 'бірге, -мен', 'Study with pastel markers.'],
  without: ['prep', 'без', '-сыз/-сіз', 'You cannot swim without getting wet.'],
  from: ['prep', 'из, от, с', '-дан/-ден', 'This clip is from a famous film.'],
  by: ['prep', 'кем-то, рядом, к (сроку)', 'арқылы, жанында, қарай', 'Learn English step by step.'],
  about: ['prep', 'о, про, около', 'туралы, шамамен', 'The movie is about true friendship.'],
  into: ['prep', 'в, внутрь (движение)', 'ішіне қарай', 'Step into a new world of cinema.'],
  onto: ['prep', 'на (поверхность)', 'үстіне қарай', 'Hold onto your dreams.'],
  out: ['adv', 'наружу, вон, вне', 'сыртқа, тыс', 'Let us figure this out together.'],
  up: ['adv', 'вверх, до конца', 'жоғары, толық', 'Never give up on yourself.'],
  down: ['adv', 'вниз, внизу', 'төмен, төменде', 'Slow down and listen carefully.'],
  off: ['adv', 'прочь, выключено', 'өшірулі, алыс', 'Turn off distractions while studying.'],
  over: ['prep', 'над, через, окончено', 'үстінен, аяқталды', 'The storm is finally over.'],
  under: ['prep', 'под', 'астында', 'We sat under the bright sky.'],
  through: ['prep', 'сквозь, через', 'арқылы, ішінен өтіп', 'We will make it through the night.'],
  between: ['prep', 'между', 'арасында', 'There is a bridge between two worlds.'],
  among: ['prep', 'среди', 'арасында, ішінде', 'She felt safe among close friends.'],
  around: ['prep', 'вокруг, около', 'айналасында, шамамен', 'Look around and notice the beauty.'],
  across: ['prep', 'через, поперёк', 'арқылы, көлденең', 'Music connects people across the globe.'],
  along: ['prep', 'вдоль, вместе', 'бойымен, бірге', 'Sing along with the chorus!'],
  behind: ['prep', 'позади, за', 'артында', 'Leave your doubts behind.'],
  beside: ['prep', 'рядом с', 'жанында', 'Sit beside me and watch.'],
  beneath: ['prep', 'под, ниже', 'астында, төменінде', 'Hidden beneath the calm surface.'],
  beyond: ['prep', 'за пределами, сверх', 'ар жағында, тыс', 'Dream beyond the horizon.'],
  before: ['prep', 'до, перед, раньше', 'бұрын, алдында', 'Think twice before you answer.'],
  after: ['prep', 'после, за', 'кейін, соң', 'After the rain comes the sun.'],
  during: ['prep', 'во время, в течение', 'кезінде, барысында', 'Stay calm during the exam.'],
  since: ['prep', 'с тех пор как, так как', 'бері, өйткені', 'I have loved jazz since childhood.'],
  until: ['prep', 'до тех пор пока', 'дейін', 'Keep practicing until it feels natural.'],
  against: ['prep', 'против, о', 'қарсы', 'Do not fight against your own pace.'],
  toward: ['prep', 'по направлению к', 'қарай', 'Walk toward the light.'],
  towards: ['prep', 'к, в сторону', 'қарай, бағытында', 'Every step moves you towards Band 8.'],
  within: ['prep', 'внутри, в пределах', 'ішінде, аясында', 'The strength is already within you.'],
  inside: ['prep', 'внутри', 'ішінде', 'Listen to the voice inside your heart.'],
  outside: ['prep', 'снаружи, на улице', 'сыртында, далада', 'Wait for me outside the cinema.'],
  near: ['prep', 'рядом, близко', 'жақын, маңында', 'The station is near the park.'],
  above: ['prep', 'над, выше', 'үстінде, жоғарыда', 'Stars shine above the quiet steppe.'],
  below: ['prep', 'ниже, под', 'төменде, астында', 'Read the subtitles below the video.'],
  upon: ['prep', 'на, по (книжн.)', 'үстінде, бойынша', 'Once upon a time in a bright city.'],
  than: ['conj', 'чем (при сравнении)', 'қарағанда', 'Listening is easier than you think.'],
  as: ['conj', 'как, пока, так как', 'сияқты, ретінде, кезде', 'Speak as clearly as you can.'],
  like: ['prep/verb', 'как, похожий; нравиться', 'сияқты; ұнату', 'Life is like a box of chocolates.'],
  and: ['conj', 'и, а', 'және, мен', 'Read and listen at the same time.'],
  or: ['conj', 'или', 'немесе, яки', 'Choose movies or cartoons today.'],
  but: ['conj', 'но, однако', 'бірақ, алайда', 'It is hard, but totally worth it.'],
  so: ['conj/adv', 'так, поэтому, очень', 'сондықтан, өте, солай', 'I was tired, so I took a break.'],
  if: ['conj', 'если', 'егер', 'If you practice daily, you improve fast.'],
  because: ['conj', 'потому что', 'өйткені, себебі', 'I watch films because they teach real speech.'],
  though: ['conj', 'хотя, всё же', 'дегенмен, бірақ', 'It was late, though nobody left.'],
  although: ['conj', 'хотя, несмотря на то что', 'дегенмен, болса да', 'Although it rained, we kept walking.'],
  while: ['conj', 'пока, в то время как', 'кезде, әзірше', 'Highlight words while you listen.'],
  unless: ['conj', 'если не', 'егер ...-маса', 'You will not know unless you try.'],
  whether: ['conj', 'ли, будь то', 'ма/ме, әлде', 'Decide whether you want to stay.'],
  even: ['adv', 'даже, ровный', 'тіпті, тегіс', 'Even five minutes a day helps.'],
  still: ['adv', 'всё ещё, до сих пор; тихий', 'әлі де; тыныш', 'Will you still remember this song?'],
  just: ['adv', 'просто, только что', 'тек, жаңа ғана', 'Just tap any word for a translation.'],
  only: ['adv', 'только, лишь, единственный', 'тек, жалғыз', 'You only need curiosity to learn.'],
  also: ['adv', 'также, тоже', 'сондай-ақ, да/де', 'You can also save phrases to your bank.'],
  too: ['adv', 'тоже, слишком', 'да/де, тым', 'Never too late to start again.'],
  very: ['adv', 'очень', 'өте', 'Her English is very natural.'],
  really: ['adv', 'действительно, правда', 'шынымен, расында', 'That cartoon is really heartwarming.'],
  truly: ['adv', 'поистине, искренне', 'шынымен, шын жүректен', 'She was truly proud of her work.'],
  quite: ['adv', 'довольно, вполне', 'едәуір, айтарлықтай', 'The accent is quite easy to follow.'],
  almost: ['adv', 'почти', 'дерлік, жақын', 'We are almost at the finish line.'],
  already: ['adv', 'уже', 'әлдеқашан, қазірдің өзінде', 'I have already saved ten words.'],
  yet: ['adv', 'ещё, пока нет; однако', 'әлі; алайда', 'Have you watched Soul yet?'],
  ever: ['adv', 'когда-либо, когда-нибудь', 'қашан да бір, ешқашан', 'Have you ever been to Seoul?'],
  never: ['adv', 'никогда', 'ешқашан', 'Never stop being curious.'],
  always: ['adv', 'всегда', 'әрқашан', 'Always review words before sleep.'],
  often: ['adv', 'часто', 'жиі', 'I often listen to Arctic Monkeys.'],
  sometimes: ['adv', 'иногда', 'кейде', 'Sometimes one quote changes your day.'],
  usually: ['adv', 'обычно', 'әдетте', 'I usually study with warm tea.'],
  once: ['adv', 'однажды, один раз', 'бір рет, бірде', 'Watch the scene once without subtitles.'],
  twice: ['adv', 'дважды', 'екі рет', 'Listen twice to catch every detail.'],
  again: ['adv', 'снова, опять', 'қайтадан, тағы', 'Play that line again, please.'],
  now: ['adv', 'сейчас, теперь', 'қазір, енді', 'Now let us check the meaning.'],
  then: ['adv', 'тогда, затем, потом', 'содан кейін, сонда', 'Listen first, then repeat aloud.'],
  soon: ['adv', 'скоро', 'жақында, тез арада', 'You will speak fluently very soon.'],
  later: ['adv', 'позже', 'кейінірек', 'Review your highlighted words later.'],
  today: ['adv', 'сегодня', 'бүгін', 'What did you learn today?'],
  tonight: ['adv', 'сегодня вечером, этой ночью', 'бүгін кешке, бүгін түнде', 'Let us watch a film tonight.'],
  tomorrow: ['adv', 'завтра', 'ертең', 'Tomorrow is a brand new start.'],
  yesterday: ['adv', 'вчера', 'кеше', 'Yesterday we watched Zootopia.'],
  forever: ['adv', 'навсегда', 'мәңгілікке', 'Good memories last forever.'],
  together: ['adv', 'вместе', 'бірге', 'We can solve this problem together.'],
  alone: ['adj/adv', 'один, в одиночестве', 'жалғыз', 'You are never truly alone.'],
  away: ['adv', 'прочь, далеко', 'алыс, кетіп', 'Do not run away from challenges.'],
  back: ['adv/noun', 'назад, обратно; спина', 'артқа, қайта; арқа', 'Going back to five-oh-five.'],
  here: ['adv', 'здесь, сюда', 'мұнда, осында', 'Everything you need is right here.'],
  there: ['adv', 'там, туда', 'онда, сонда', 'There is magic in everyday life.'],
  well: ['adv/interj', 'хорошо; ну что ж', 'жақсы; ал', 'Well, that makes complete sense.'],
  right: ['adj/adv', 'правый, правильный; прямо сейчас', 'оң, дұрыс; дәл қазір', 'Right now is the best moment.'],
  left: ['adj/noun', 'левый; ушёл', 'сол жақ; кетті', 'Turn left at the bookstore.'],
  maybe: ['adv', 'может быть, возможно', 'мүмкін, бәлкім', 'Maybe we should try one more time.'],
  perhaps: ['adv', 'возможно, вероятно', 'бәлкім, мүмкін', 'Perhaps the answer is simpler.'],
  actually: ['adv', 'на самом деле, вообще-то', 'шын мәнінде, негізінде', 'Actually, that phrase is Band 8!'],
  probably: ['adv', 'вероятно, скорее всего', 'ықтимал, сірә', 'You probably know this melody.'],
  finally: ['adv', 'наконец, в конце концов', 'ақыры, соңында', 'She finally passed her IELTS exam.'],
  suddenly: ['adv', 'внезапно, вдруг', 'кенеттен', 'Suddenly the lights went out.'],
  quickly: ['adv', 'быстро', 'тез, жылдам', 'Speak slowly, not too quickly.'],
  slowly: ['adv', 'медленно', 'баяу, ақырын', 'Read the sentence slowly first.'],
  quietly: ['adv', 'тихо, спокойно', 'тыныш, ақырын', 'He quietly closed the door.'],
  softly: ['adv', 'мягко, тихо', 'жұмсақ, ақырын', 'The piano played softly in the background.'],
  deeply: ['adv', 'глубоко', 'терең', 'Take a deep breath and think deeply.'],
  hardly: ['adv', 'едва, почти не', 'әзер, дерлік жоқ', 'I could hardly believe my luck.'],
  almost_none: ['adv', 'почти нет', 'дерлік жоқ'],
  enough: ['adv/det', 'достаточно, хватит', 'жеткілікті', 'You are brave enough to try.'],
  almost2: ['adv', 'почти', 'дерлік'],
  not: ['adv', 'не', 'емес, жоқ', 'Do not be afraid of mistakes.'],
  instead: ['adv', 'вместо этого', 'оның орнына', 'Use a richer synonym instead.'],
  however: ['adv', 'однако, тем не менее', 'алайда, дегенмен', 'However, the truth was different.'],
  therefore: ['adv', 'поэтому, следовательно', 'сондықтан', 'Therefore, practice beats talent.'],
  whereas: ['conj', 'тогда как, в то время как', 'ал, сонда да', 'He loves jazz, whereas she prefers pop.'],
  despite: ['prep', 'несмотря на', 'қарамастан', 'Despite the rain, we smiled.'],
  meanwhile: ['adv', 'тем временем', 'сол уақытта, әзірше', 'Meanwhile, the clock kept ticking.'],

  // Essential verbs & modals
  be: ['verb', 'быть, находиться', 'болу', 'Be kind whenever possible.'],
  have: ['verb', 'иметь, обладать', 'бар болу, ие болу', 'We have a wonderful plan.'],
  do: ['verb', 'делать, выполнять', 'істеу, жасау', 'Do your best every single day.'],
  can: ['modal', 'мочь, уметь', 'аламын, қолдан келу', 'Anyone can learn a new language.'],
  could: ['modal', 'мог бы, умел', 'алатын еді, алды', 'If I could fly, I would travel.'],
  will: ['modal', 'буду (будущее время); воля', 'болады (келер шақ); ерік', 'Will you remember this lesson?'],
  would: ['modal', 'бы (условное наклонение)', 'болар еді', 'I would love a cup of tea.'],
  shall: ['modal', 'следует ли, давай', 'істейік пе, тиіс', 'Shall we play the next clip?'],
  should: ['modal', 'следует, должен', 'тиіс, керек', 'You should highlight new idioms.'],
  may: ['modal', 'можно, возможно', 'мүмкін, болады', 'May I ask a quick question?'],
  might: ['modal', 'возможно, мог бы', 'мүмкін, болуы ықтимал', 'It might rain later tonight.'],
  must: ['modal', 'должен, обязан', 'міндетті, тиіс', 'You must believe in your voice.'],
  say: ['verb', 'сказать, говорить', 'айту', 'Say the phrase out loud twice.'],
  tell: ['verb', 'рассказать, сообщить', 'айтып беру, хабарлау', 'Tell me your favourite character.'],
  speak: ['verb', 'говорить, разговаривать', 'сөйлеу', 'Speak with calm confidence.'],
  talk: ['verb', 'болтать, беседовать', 'әңгімелесу, сөйлесу', 'Let us talk about the ending.'],
  ask: ['verb', 'спрашивать, просить', 'сұрау', 'Ask questions whenever you are unsure.'],
  answer: ['verb/noun', 'отвечать; ответ', 'жауап беру; жауап', 'The answer was right in front of us.'],
  know: ['verb', 'знать, быть знакомым', 'білу, тану', 'I know this song by heart.'],
  think: ['verb', 'думать, считать', 'ойлау, санау', 'What do you think of this scene?'],
  believe: ['verb', 'верить, полагать', 'сену', 'Believe in yourself even when it is tough.'],
  feel: ['verb', 'чувствовать, ощущать', 'сезіну', 'Music makes you feel alive.'],
  want: ['verb', 'хотеть, желать', 'қалау', 'I want to sound natural in English.'],
  need: ['verb', 'нуждаться, требоваться', 'қажет ету', 'We need a little more patience.'],
  love: ['verb/noun', 'любить; любовь', 'сүю, жақсы көру; махаббат', 'I love learning through stories.'],
  hate: ['verb', 'ненавидеть', 'жек көру', 'Ten things I hate about you.'],
  wish: ['verb/noun', 'желать, сожалеть; желание', 'тілеу, өкіну; тілек', 'I wish I knew the lyrics earlier.'],
  hope: ['verb/noun', 'надеяться; надежда', 'үміттену; үміт', 'I hope to reach Band 8 this year.'],
  dream: ['verb/noun', 'мечтать, сниться; мечта', 'армандау, түс көру; арман', 'Never let go of your dream.'],
  see: ['verb', 'видеть, понимать', 'көру, түсіну', 'Now I see how the idiom works.'],
  look: ['verb/noun', 'смотреть, выглядеть; взгляд', 'қарау, көріну; көзқарас', 'Look closely at the highlighted words.'],
  watch: ['verb/noun', 'смотреть (фильм), наблюдать; часы', 'көру, бақылау; сағат', 'Watch cartoons with dual subtitles.'],
  hear: ['verb', 'слышать', 'есту', 'Can you hear the rhythm of the line?'],
  listen: ['verb', 'слушать', 'тыңдау', 'Listen carefully to the British accent.'],
  go: ['verb', 'идти, ехать, уходить', 'бару, кету', 'Let us go on an adventure.'],
  come: ['verb', 'приходить, приезжать', 'келу', 'Come back whenever you want to review.'],
  get: ['verb', 'получать, становиться, понимать', 'алу, болу, түсіну', 'You will get better every week.'],
  make: ['verb', 'делать, создавать, заставлять', 'жасау, құру', 'Make the world a better place.'],
  take: ['verb', 'брать, занимать (время)', 'алу, уақыт алу', 'Take your time and enjoy the story.'],
  give: ['verb', 'давать, дарить', 'беру, сыйлау', 'Give it one more try!'],
  find: ['verb', 'находить, обнаруживать', 'табу', 'Find the words that inspire you.'],
  keep: ['verb', 'хранить, продолжать, держать', 'сақтау, жалғастыру, ұстау', 'Keep going one step at a time.'],
  let: ['verb', 'позволять, разрешать', 'рұқсат ету, жіберу', 'Let me be your guide today.'],
  leave: ['verb', 'уходить, оставлять', 'кету, қалдыру', 'Never leave a friend behind.'],
  stay: ['verb', 'оставаться', 'қалу', 'Stay calm and breathe deeply.'],
  wait: ['verb', 'ждать', 'күту', 'Wait for the chorus to begin.'],
  turn: ['verb/noun', 'поворачивать, превращаться; очередь', 'бұрылу, айналу; кезек', 'Turn the page to a new chapter.'],
  run: ['verb', 'бежать, управлять', 'жүгіру, басқару', 'Do not run from your fears.'],
  walk: ['verb', 'идти пешком, гулять', 'жаяу жүру, серуендеу', 'We walked down the sunlit street.'],
  move: ['verb', 'двигаться, переезжать, трогать', 'қозғалу, көшу', 'Keep moving forward with courage.'],
  stop: ['verb', 'останавливаться, прекращать', 'тоқтау, тоқтату', 'Stop and enjoy the quiet moment.'],
  start: ['verb/noun', 'начинать; начало', 'бастау; басы', 'Start with a cartoon you love.'],
  begin: ['verb', 'начинать', 'бастау', 'Every journey begins with one step.'],
  finish: ['verb', 'заканчивать', 'аяқтау', 'Finish the scene to unlock XP.'],
  end: ['noun/verb', 'конец; заканчиваться', 'соңы; аяқталу', 'Every ending opens a new door.'],
  try: ['verb/noun', 'пытаться, пробовать; попытка', 'тырысу, байқап көру; талпыныс', 'Try everything at least once.'],
  work: ['verb/noun', 'работать; работа, труд', 'жұмыс істеу; жұмыс', 'Hard work builds real confidence.'],
  play: ['verb/noun', 'играть, проигрывать; пьеса', 'ойнау, ойнату; қойылым', 'Play the chorus one more time.'],
  live: ['verb/adj', 'жить; живой', 'өмір сүру; тірі', 'Live in the present moment.'],
  die: ['verb', 'умирать, затихать', 'өлу, өшу', 'True stories never die.'],
  call: ['verb/noun', 'звонить, называть; звонок', 'қоңырау шалу, атау', 'Call out my name if you need help.'],
  hold: ['verb', 'держать, обнимать', 'ұстау, құшақтау', 'Hold on to what matters most.'],
  bring: ['verb', 'приносить, приводить', 'әкелу', 'Bring your curiosity to class.'],
  buy: ['verb', 'покупать', 'сатып алу', 'Money cannot buy genuine joy.'],
  pay: ['verb', 'платить, уделять (внимание)', 'төлеу, назар аудару', 'Pay attention to linking words.'],
  meet: ['verb', 'встречать, знакомиться', 'кездесу, танысу', 'Nice to meet you, Paddington!'],
  show: ['verb/noun', 'показывать; шоу, сериал', 'көрсету; шоу, бағдарлама', 'Show me how this phrase is used.'],
  use: ['verb/noun', 'использовать; польза', 'қолдану; пайда', 'Use pastel markers to group words.'],
  put: ['verb', 'класть, ставить', 'қою', 'Put new expressions in your bank.'],
  set: ['verb/noun', 'устанавливать, задавать; набор', 'орнату; жиынтық', 'Set a realistic daily goal.'],
  mean: ['verb/adj', 'означать, иметь в виду; злой', 'мағына беру; қатыгез', 'What does this idiom mean?'],
  remember: ['verb', 'помнить, вспоминать', 'есте сақтау, еске түсіру', 'Remember me though I have to travel far.'],
  forget: ['verb', 'забывать', 'ұмыту', 'Do not forget to review tomorrow.'],
  learn: ['verb', 'учиться, узнавать', 'үйрену, білу', 'Learn vocabulary naturally in context.'],
  teach: ['verb', 'учить, преподавать', 'үйрету, оқыту', 'Films teach rhythm and intonation.'],
  study: ['verb/noun', 'учиться, изучать; учёба', 'оқу, зерттеу', 'Study calmly without stress.'],
  read: ['verb', 'читать', 'оқу', 'Read the subtitles aloud.'],
  write: ['verb', 'писать', 'жазу', 'Write one example of your own.'],
  sing: ['verb', 'петь', 'ән айту', 'Sing along to train your fluency.'],
  dance: ['verb/noun', 'танцевать; танец', 'билеу; би', 'Dance like nobody is watching.'],
  cry: ['verb/noun', 'плакать, кричать; плач', 'жылау, айқайлау', 'Do not cry, snowman.'],
  smile: ['verb/noun', 'улыбаться; улыбка', 'күлімсіреу; күлкі', 'A kind smile breaks the ice.'],
  laugh: ['verb/noun', 'смеяться; смех', 'күлу; күлкі', 'We laughed throughout the whole scene.'],
  open: ['verb/adj', 'открывать; открытый', 'ашу; ашық', 'Open your eyes to new possibilities.'],
  close: ['verb/adj', 'закрывать; близкий', 'жабу; жақын', 'We were so close to the answer.'],
  change: ['verb/noun', 'менять(ся); перемена', 'өзгерту, өзгеру; өзгеріс', 'Change starts with small habits.'],
  grow: ['verb', 'расти, развиваться', 'өсу, даму', 'Your vocabulary will grow fast.'],
  fall: ['verb/noun', 'падать; осень', 'құлау; күз', 'Stand up every time you fall.'],
  stand: ['verb', 'стоять, выдерживать', 'тұру, төзу', 'Stand tall and speak clearly.'],
  sit: ['verb', 'сидеть', 'отыру', 'Sit comfortably and press play.'],
  sleep: ['verb/noun', 'спать; сон', 'ұйықтау; ұйқы', 'Good sleep helps memory stick.'],
  wake: ['verb', 'просыпаться, будить', 'ояну, ояту', 'Wake up early and feel refreshed.'],
  save: ['verb', 'спасать, сохранять, копить', 'құтқару, сақтау', 'Save your tears for another day.'],
  lose: ['verb', 'терять, проигрывать', 'жоғалту, ұтылу', 'Never lose your sense of wonder.'],
  win: ['verb/noun', 'побеждать, выигрывать; победа', 'жеңу, ұту; жеңіс', 'Consistency always wins in the end.'],
  fight: ['verb/noun', 'бороться, драться; битва', 'күресу, шайқасу; күрес', 'Fight for the future you want.'],
  break: ['verb/noun', 'ломать, нарушать; перерыв', 'сындыру, бұзу; үзіліс', 'Take a five-minute break.'],
  build: ['verb', 'строить, создавать', 'салу, құру', 'Build strong English habits daily.'],
  create: ['verb', 'создавать, творить', 'жасау, тудыру', 'Create your own study playlist.'],
  help: ['verb/noun', 'помогать; помощь', 'көмектесу; көмек', 'Subtitles help connect sound and spelling.'],
  care: ['verb/noun', 'заботиться, волновать; забота', 'қамқорлық жасау; қамқорлық', 'Heal the world if you care enough.'],
  trust: ['verb/noun', 'доверять; доверие', 'сену; сенім', 'Trust the process of learning.'],
  promise: ['verb/noun', 'обещать; обещание', 'уәде беру; уәде', 'Keep the promise you made to yourself.'],
  choose: ['verb', 'выбирать', 'таңдау', 'Choose a pastel colour for idioms.'],
  decide: ['verb', 'решать, принимать решение', 'шешу, шешім қабылдау', 'Decide what kind of person you want to be.'],
  understand: ['verb', 'понимать', 'түсіну', 'I understand the whole conversation now.'],
  realize: ['verb', 'осознавать, понимать', 'түсіну, ұғыну', 'I suddenly realized the hidden meaning.'],
  realise: ['verb', 'осознавать, понимать (брит.)', 'түсіну, ұғыну', 'She realised how far she had come.'],
  wonder: ['verb/noun', 'удивляться, задаваться вопросом; чудо', 'таңғалу, ойлану; ғажайып', 'I wonder what happens next.'],
  matter: ['verb/noun', 'иметь значение; дело', 'маңызды болу; іс', 'Small steps matter more than perfection.'],
  seem: ['verb', 'казаться', 'көріну, болып көріну', 'It seems simple once you see the rule.'],
  become: ['verb', 'становиться', 'айналу, болу', 'Practice helps new words become automatic.'],
  happen: ['verb', 'случаться, происходить', 'болу, орын алу', 'Good things happen when you stay ready.'],
  follow: ['verb', 'следовать, понимать', 'еру, ілесу', 'Follow the subtitles line by line.'],
  reach: ['verb', 'достигать, дотягиваться', 'жету, қол жеткізу', 'Reach for Band 8 with steady work.'],
  hide: ['verb', 'прятать(ся), скрывать', 'жасыру, тығылу', 'Do not hide your true voice.'],
  shine: ['verb', 'сиять, светить', 'жарқырау, сәуле шашу', 'Let your ideas shine in Speaking.'],
  burn: ['verb', 'гореть, сжигать', 'жану, өртеу', 'A bright spark began to burn inside.'],
  fly: ['verb', 'летать', 'ұшу', 'Time flies when you love the movie.'],
  swim: ['verb', 'плавать', 'жүзу', 'Just keep swimming!'],
  drive: ['verb/noun', 'водить машину, двигать; драйв', 'жүргізу; құлшыныс', 'Drive carefully through the foggy hills.'],
  miss: ['verb', 'скучать, пропускать', 'сағыну, өткізіп алу', 'I miss those warm summer evenings.'],
  missing: ['adj', 'пропавший, отсутствующий', 'жоғалған, жетіспейтін', 'They solved the case of the missing citizens.'],
  pass: ['verb', 'проходить, сдавать (экзамен), передавать', 'өту, тапсыру, беру', 'Pass the salt, please.'],
  carry: ['verb', 'нести, переносить', 'көтеру, алып жүру', 'Carry your dream wherever you go.'],
  share: ['verb/noun', 'делиться; доля', 'бөлісу; үлес', 'Share your favourite film with friends.'],
  protect: ['verb', 'защищать', 'қорғау', 'Protect the people you love.'],
  escape: ['verb/noun', 'сбегать, избегать; побег', 'қашу, құтылу; қашып шығу', 'Music is a gentle escape from stress.'],
  survive: ['verb', 'выживать, пережить', 'аман қалу, төтеп беру', 'Only smart teamwork helps them survive.'],
  belong: ['verb', 'принадлежать, быть на своём месте', 'тиесілі болу, өз орнын табу', 'Everyone wants a place where they belong.'],
  pretend: ['verb', 'притворяться', 'өтірік кейіп таныту', 'Stop pretending and be honest.'],
  forgive: ['verb', 'прощать', 'кешіру', 'It takes courage to forgive.'],
  hurt: ['verb/adj', 'причинять боль, болеть; раненый', 'ауырту, ренжіту; жаралы', 'Honest feedback should help, not hurt.'],
  heal: ['verb', 'исцелять(ся), заживать', 'емдеу, жазылу', 'Time and kindness heal old wounds.'],
  breathe: ['verb', 'дышать', 'тыныс алу', 'Breathe in slowly before speaking.'],
  touch: ['verb/noun', 'касаться, трогать; прикосновение', 'тию, әсер ету; жанасу', 'That ending really touched my heart.'],
  catch: ['verb', 'ловить, успеть, уловить', 'ұстау, үлгеру', 'Catch every phrase on the second listen.'],
  throw: ['verb', 'бросать, кидать', 'лақтыру', 'Throw away your fear of making errors.'],
  pull: ['verb', 'тянуть', 'тарту', 'Pull yourself together and try again.'],
  push: ['verb', 'толкать, подталкивать', 'итеру, алға жылжыту', 'Push gently past your comfort zone.'],
  rise: ['verb/noun', 'подниматься, вставать; подъём', 'көтерілу, өрлеу', 'Rise above the noise and focus.'],
  shake: ['verb', 'трясти, пожимать', 'сілку, қол алысу', 'Shake off the nerves before the test.'],
  fade: ['verb', 'угасать, блекнуть', 'өшу, солғындау', 'Good lessons never fade away.'],
  glow: ['verb/noun', 'светиться; сияние', 'жарқырау; нұр', 'The city began to glow at dusk.'],
  whisper: ['verb/noun', 'шептать; шёпот', 'сыбырлау; сыбыр', 'She whispered a quiet thank you.'],
  scream: ['verb/noun', 'кричать; крик', 'айқайлау; айқай', 'Do not scream — explain calmly.'],
  shout: ['verb/noun', 'кричать, выкрикивать; крик', 'айқайлау; дауыс', 'They shouted with pure joy.'],
  knock: ['verb', 'стучать', 'қағу', 'Opportunity knocks more than once.'],
  check: ['verb/noun', 'проверять; проверка', 'тексеру; бақылау', 'Check the Kazakh and Russian notes.'],
  pick: ['verb', 'выбирать, срывать', 'таңдау, теру', 'Pick a pastel marker you like.'],
  spend: ['verb', 'тратить (время/деньги), проводить', 'жұмсау, өткізу', 'Spend ten minutes with a cartoon daily.'],
  send: ['verb', 'отправлять, посылать', 'жіберу', 'Send me the name of that K-drama.'],
  wear: ['verb', 'носить (одежду)', 'кию', 'Wear a warm sweater in autumn.'],
  eat: ['verb', 'есть, кушать', 'жеу, тамақтану', 'Let us eat dinner before the movie.'],
  drink: ['verb/noun', 'пить; напиток', 'ішу; сусын', 'Drink water to stay sharp.'],
  cook: ['verb/noun', 'готовить еду; повар', 'тамақ пісіру; аспаз', 'Anyone can cook with passion.'],
  taste: ['verb/noun', 'пробовать на вкус; вкус', 'дәмін тату; дәм', 'This soup has an amazing taste.'],
  smell: ['verb/noun', 'пахнуть, нюхать; запах', 'иіс шығу, иіскеу; иіс', 'The bakery smells like fresh bread.'],
  jump: ['verb/noun', 'прыгать; прыжок', 'секіру; секіріс', 'Take a leap and jump into the story.'],
  climb: ['verb', 'карабкаться, подниматься', 'өрмелеу, шығу', 'Climb the CEFR ladder step by step.'],
  cross: ['verb/noun', 'пересекать, переходить; крест', 'кесіп өту', 'Cross the border between doubt and action.'],
  return: ['verb/noun', 'возвращаться, возвращать; возврат', 'қайту, қайтару', 'Return to your word bank every evening.'],
  arrive: ['verb', 'прибывать, приезжать', 'келу, жету', 'The magic train arrived on platform nine.'],
  expect: ['verb', 'ожидать, рассчитывать', 'күту, үміттену', 'Expect the unexpected in great cinema.'],
  deserve: ['verb', 'заслуживать', 'лайық болу', 'You deserve credit for every small win.'],
  explain: ['verb', 'объяснять', 'түсіндіру', 'Can you explain that joke in English?'],
  describe: ['verb', 'описывать', 'сипаттау', 'Describe a movie you recently enjoyed.'],
  imagine: ['verb', 'представлять, воображать', 'елестету', 'Imagine living inside a film set.'],
  suppose: ['verb', 'предполагать, полагать', 'болжау, шамалау', 'I suppose we should start early.'],
  notice: ['verb/noun', 'замечать; объявление', 'байқау; хабарландыру', 'Notice how natural the dialogue sounds.'],
  discover: ['verb', 'открывать, обнаруживать', 'ашу, табу', 'Discover new idioms in every song.'],
  explore: ['verb', 'исследовать, изучать', 'зерттеу, шарлау', 'Explore new genres to widen your lexis.'],
  prove: ['verb', 'доказывать', 'дәлелдеу', 'Prove to yourself that you can do it.'],
  accept: ['verb', 'принимать, соглашаться', 'қабылдау', 'Accept mistakes as part of growth.'],
  refuse: ['verb', 'отказываться', 'бас тарту', 'Refuse to give up when it gets hard.'],
  quit: ['verb', 'бросать, уходить', 'тастау, доғару', 'Never quit right before a breakthrough.'],
  count: ['verb', 'считать, рассчитывать', 'санау, сенім арту', 'You can always count on a loyal friend.'],
  fear: ['noun/verb', 'страх; бояться', 'қорқыныш; қорқу', 'Fear disappears when you take action.'],
  face: ['noun/verb', 'лицо; сталкиваться, смотреть в лицо', 'бет, жүз; бетпе-бет келу', 'Face the challenge with calm energy.'],
  sound: ['noun/verb', 'звук; звучать', 'дыбыс; естілу', 'That sounds like a brilliant idea.'],
  name: ['noun/verb', 'имя, название; называть', 'ат, есім; атау', 'What is your name?'],
  call_out: ['phrasal', 'выкрикивать, звать', 'шақыру, дауыстау', 'Call out my name in the dark.'],

  // High-frequency nouns
  time: ['noun', 'время, раз', 'уақыт, рет', 'We are running out of time.'],
  day: ['noun', 'день', 'күн', 'Every day is a chance to grow.'],
  night: ['noun', 'ночь, вечер', 'түн, кеш', 'The city lights glow at night.'],
  morning: ['noun', 'утро', 'таң', 'Good morning, and in case I do not see you…'],
  evening: ['noun', 'вечер', 'кеш', 'Watch one scene each evening.'],
  summer: ['noun', 'лето', 'жаз', 'I got that summertime sadness.'],
  winter: ['noun', 'зима', 'қыс', 'Wear a cozy sweater in winter.'],
  year: ['noun', 'год', 'жыл', 'One year of steady study changes everything.'],
  moment: ['noun', 'мгновение, момент', 'сәт, мезет', 'Live for this quiet moment.'],
  minute: ['noun', 'минута', 'минут', 'Wait just one minute.'],
  hour: ['noun', 'час', 'сағат', 'An hour flies by during a good film.'],
  second: ['noun/adj', 'секунда; второй', 'секунд; екінші', 'Give me a second to think.'],
  world: ['noun', 'мир, свет', 'әлем, дүние', 'Heal the world and make it better.'],
  life: ['noun', 'жизнь', 'өмір', 'Life moves pretty fast.'],
  way: ['noun', 'путь, дорога, способ', 'жол, тәсіл', 'Where there is a will, there is a way.'],
  place: ['noun', 'место', 'орын, жер', 'Find a quiet place to read.'],
  home: ['noun', 'дом, родной очаг', 'үй, туған жер', 'There is no place like home.'],
  house: ['noun', 'дом (здание)', 'үй, ғимарат', 'The house floated up with balloons.'],
  room: ['noun', 'комната, пространство', 'бөлме, орын', 'A warm lamp lit the quiet room.'],
  door: ['noun', 'дверь', 'есік', 'Open the door to new opportunities.'],
  window: ['noun', 'окно', 'терезе', 'Raindrops tapped against the window.'],
  city: ['noun', 'город', 'қала', 'Zootopia is a vibrant modern city.'],
  street: ['noun', 'улица', 'көше', 'Music drifted down the evening street.'],
  road: ['noun', 'дорога', 'жол', 'The long road led to the coast.'],
  school: ['noun', 'школа', 'мектеп', 'High school life is full of drama.'],
  class: ['noun', 'класс, занятие', 'сынып, сабақ', 'Practice speaking before class.'],
  book: ['noun', 'книга', 'кітап', 'That bookshop in Notting Hill is iconic.'],
  story: ['noun', 'история, рассказ', 'оқиға, әңгіме', 'Every song tells a personal story.'],
  word: ['noun', 'слово', 'сөз', 'Tap any word to see its Kazakh translation.'],
  voice: ['noun', 'голос', 'дауыс', 'Her voice was calm and reassuring.'],
  song: ['noun', 'песня', 'ән', 'This song teaches Present Perfect.'],
  music: ['noun', 'музыка', 'музыка, әуен', 'Music makes grammar effortless.'],
  movie: ['noun', 'фильм, кино', 'фильм, кино', 'Pick a movie that matches your mood.'],
  film: ['noun', 'фильм, плёнка', 'фильм, таспа', 'British films train your ear for IELTS.'],
  game: ['noun', 'игра', 'ойын', 'Life is more than a survival game.'],
  rule: ['noun/verb', 'правило; править', 'ереже; билік ету', 'Learn the rule, then break it with style.'],
  plan: ['noun/verb', 'план; планировать', 'жоспар; жоспарлау', 'Stick to your study plan.'],
  idea: ['noun', 'идея, мысль', 'идея, ой', 'An idea is the most resilient seed.'],
  mind: ['noun/verb', 'разум, ум; возражать', 'сана, ой; қарсы болу', 'Keep an open mind.'],
  heart: ['noun', 'сердце, душа', 'жүрек', 'Follow your heart with courage.'],
  soul: ['noun', 'душа', 'жан, рух', 'Find the spark that lights your soul.'],
  eye: ['noun', 'глаз', 'көз', 'Look me in the eye and tell the truth.'],
  hand: ['noun', 'рука, ладонь', 'қол, алақан', 'Give me your hand and do not let go.'],
  head: ['noun', 'голова', 'бас', 'That melody is stuck in my head.'],
  body: ['noun', 'тело', 'дене', 'Rest your body and refresh your mind.'],
  tear: ['noun/verb', 'слеза; рвать', 'көз жасы; жырту', 'Save your tears for another day.'],
  blood: ['noun', 'кровь', 'қан', 'Courage runs through their blood.'],
  breath: ['noun', 'дыхание, вдох', 'тыныс, дем', 'Take a slow breath before answering.'],
  person: ['noun', 'человек, личность', 'адам, тұлға', 'Every person has a unique path.'],
  man: ['noun', 'мужчина, человек', 'ер адам, кісі', 'Look at the man in the mirror.'],
  woman: ['noun', 'женщина', 'әйел', 'She is a determined young woman.'],
  boy: ['noun', 'мальчик, парень', 'бала, жігіт', 'The boy discovered a secret school.'],
  girl: ['noun', 'девочка, девушка', 'қыз', 'She is a brave and clever girl.'],
  child: ['noun', 'ребёнок', 'бала', 'Keep the curiosity of a child.'],
  kid: ['noun', 'ребёнок, малыш', 'бала, сәби', 'Even kids understand the message.'],
  friend: ['noun', 'друг, подруга', 'дос', 'You have got a friend in me.'],
  family: ['noun', 'семья', 'отбасы', 'Family always comes first in Coco.'],
  mother: ['noun', 'мама, мать', 'ана', 'My mother makes tea every morning.'],
  mom: ['noun', 'мама', 'ана, мама', 'Mom always knew what to say.'],
  father: ['noun', 'отец, папа', 'әке', 'His father never gave up on him.'],
  dad: ['noun', 'папа', 'әке', 'Dad fixed the old bicycle.'],
  brother: ['noun', 'брат', 'аға, іні', 'My brother recommended this anime.'],
  sister: ['noun', 'сестра', 'әпке, сіңлі', 'Her sister loves Korean dramas.'],
  baby: ['noun', 'малыш, детка', 'сәби, жаным', 'Baby, it is cold outside.'],
  stranger: ['noun', 'незнакомец', 'бейтаныс адам', 'Even a stranger can show kindness.'],
  hero: ['noun', 'герой', 'батыр, кейіпкер', 'Anyone can become a quiet hero.'],
  king: ['noun', 'король, царь', 'патша', 'He felt like the king of the world.'],
  queen: ['noun', 'королева', 'патшайым', 'She walked in like a queen.'],
  star: ['noun', 'звезда', 'жұлдыз', 'The stars sparkled above the hills.'],
  sun: ['noun', 'солнце', 'күн', 'The sun came out after the storm.'],
  moon: ['noun', 'луна', 'ай', 'The silver moon lit the ocean.'],
  sky: ['noun', 'небо', 'аспан', 'The sky turned soft pink at sunset.'],
  light: ['noun/adj', 'свет; лёгкий, светлый', 'жарық; жеңіл, ашық', 'I am blinded by the lights.'],
  dark: ['adj/noun', 'тёмный; темнота', 'қараңғы; қараңғылық', 'Something dark red in the distance.'],
  shadow: ['noun', 'тень', 'көлеңке', 'Step out of the shadow and speak up.'],
  fire: ['noun', 'огонь, пламя', 'от, жалын', 'Keep the fire of curiosity alive.'],
  water: ['noun', 'вода', 'су', 'Drink plenty of fresh water.'],
  rain: ['noun/verb', 'дождь; идти (о дожде)', 'жаңбыр; жаңбыр жауу', 'We danced in the warm summer rain.'],
  snow: ['noun/verb', 'снег; идти (о снеге)', 'қар; қар жауу', 'The snow covered the quiet rooftops.'],
  wind: ['noun', 'ветер', 'жел', 'The autumn wind blew softly.'],
  sea: ['noun', 'море', 'теңіз', 'Across the deep blue sea.'],
  ocean: ['noun', 'океан', 'мұхит', 'Nemo crossed the entire ocean.'],
  mountain: ['noun', 'гора', 'тау', 'Snow shone on top of the mountain.'],
  tree: ['noun', 'дерево', 'ағаш', 'Green trees lined the peaceful avenue.'],
  flower: ['noun', 'цветок', 'гүл', 'She placed a flower by the window.'],
  air: ['noun', 'воздух', 'ауа', 'The crisp morning air felt refreshing.'],
  earth: ['noun', 'земля, планета', 'жер, ғаламшар', 'Protect our earth for future generations.'],
  space: ['noun', 'космос, пространство', 'ғарыш, кеңістік', 'Interstellar explores space and love.'],
  truth: ['noun', 'правда, истина', 'шындық, ақиқат', 'The truth always comes out eventually.'],
  lie: ['noun/verb', 'ложь; лгать, лежать', 'өтірік; өтірік айту, жату', 'Never build trust on a lie.'],
  secret: ['noun/adj', 'секрет, тайна; тайный', 'құпия; жасырын', 'There is no secret ingredient!'],
  magic: ['noun/adj', 'магия, волшебство; волшебный', 'сиқыр; сиқырлы', 'Cinema brings a touch of magic to study.'],
  power: ['noun', 'сила, власть, мощь', 'күш, билік, қуат', 'Knowledge gives you quiet power.'],
  chance: ['noun', 'шанс, возможность', 'мүмкіндік, шара', 'Give every new word a fair chance.'],
  choice: ['noun', 'выбор', 'таңдау', 'Every choice shapes who we become.'],
  reason: ['noun', 'причина, разум', 'себеп, ақыл', 'There is a good reason for everything.'],
  problem: ['noun', 'проблема, задача', 'мәселе, қиындық', 'Every problem has a creative solution.'],
  question: ['noun', 'вопрос', 'сұрақ', 'That is an insightful question.'],
  mistake: ['noun', 'ошибка', 'қате', 'Mistakes prove that you are trying.'],
  lesson: ['noun', 'урок', 'сабақ', 'Each movie scene is a mini-lesson.'],
  future: ['noun', 'будущее', 'болашақ', 'Back to the future!'],
  past: ['noun/prep', 'прошлое; мимо', 'өткен шақ; жанынан', 'Learn from the past, live today.'],
  memory: ['noun', 'память, воспоминание', 'жад, естелік', 'Core memories shape our personality.'],
  fate: ['noun', 'судьба', 'тағдыр', 'Was it luck or fate that brought us here?'],
  destiny: ['noun', 'судьба, предназначение', 'тағдыр, маңдай жазу', 'Create your own destiny.'],
  peace: ['noun', 'мир, покой', 'бейбітшілік, тыныштық', 'Inner peace helps you focus.'],
  pain: ['noun', 'боль', 'ауырсыну, мұң', 'Growth sometimes comes through pain.'],
  joy: ['noun', 'радость', 'қуаныш', 'Joy is the brightest emotion in the room.'],
  sadness: ['noun', 'грусть, печаль', 'мұң, қайғы', 'Even sadness has an important role.'],
  anger: ['noun', 'злость, гнев', 'ашу, ыза', 'Take a breath before speaking in anger.'],
  courage: ['noun', 'смелость, мужество', 'батылдық, ерлік', 'It takes courage to start from zero.'],
  pride: ['noun', 'гордость', 'мақтаныш', 'Put pride aside and ask for help.'],
  money: ['noun', 'деньги', 'ақша', 'Cheap thrills do not require much money.'],
  job: ['noun', 'работа, должность', 'жұмыс, қызмет', 'He landed his dream job after months of effort.'],
  team: ['noun', 'команда', 'команда, топ', 'A strong team lifts everyone up.'],
  party: ['noun', 'вечеринка, праздник', 'кеш, мереке', 'They threw a surprise party.'],
  coffee: ['noun', 'кофе', 'кофе', 'Warm coffee and subtitles on a Sunday.'],
  tea: ['noun', 'чай', 'шай', 'Would you care for a cup of tea?'],
  food: ['noun', 'еда, пища', 'тамақ, ас', 'Good food brings people together.'],
  car: ['noun', 'машина, автомобиль', 'көлік, машина', 'The car sped down the highway.'],
  train: ['noun/verb', 'поезд; тренироваться', 'пойыз; жаттығу', 'The train leaves at nine sharp.'],
  bus: ['noun', 'автобус', 'автобус', 'I review flashcards on the bus.'],
  phone: ['noun', 'телефон', 'телефон', 'Put your phone on silent while watching.'],
  letter: ['noun', 'письмо, буква', 'хат, әріп', 'Harry finally received his letter.'],
  mirror: ['noun', 'зеркало', 'айна', 'Start with the man in the mirror.'],
  sweater: ['noun', 'свитер', 'свитер, жемпір', 'It is too cold for you here, so grab a sweater.'],
  habit: ['noun', 'привычка', 'әдет', 'Daily listening is a powerful habit.'],
  thing: ['noun', 'вещь, штука, дело', 'нәрсе, зат', 'Small things bring the greatest happiness.'],
  part: ['noun', 'часть, роль', 'бөлік, рөл', 'This is my favourite part of the film.'],
  side: ['noun', 'сторона', 'жақ, тарап', 'Always stay on the bright side.'],
  point: ['noun/verb', 'точка, смысл, балл; указывать', 'нүкте, мән, ұпай; көрсету', 'You make a very fair point.'],
  line: ['noun', 'строка, линия, реплика', 'жол, сызық, сөз', 'Click any line to replay its audio.'],
  sign: ['noun/verb', 'знак, вывеска; подписывать', 'белгі; қол қою', 'Look for a sign along the path.'],
  step: ['noun/verb', 'шаг; шагать', 'қадам; аттау', 'Take it one step at a time.'],
  soundtrack: ['noun', 'саундтрек', 'саундтрек', 'The soundtrack makes the scene unforgettable.'],

  // High-frequency adjectives
  good: ['adj', 'хороший, добрый', 'жақсы', 'That is a really good question.'],
  bad: ['adj', 'плохой, скверный', 'жаман', 'Break a bad habit with a better one.'],
  great: ['adj', 'великий, отличный', 'керемет, ұлы', 'You did a great job today!'],
  big: ['adj', 'большой, крупный', 'үлкен', 'Dream big and start small.'],
  small: ['adj', 'маленький, небольшой', 'кішкентай, шағын', 'Small progress is still progress.'],
  long: ['adj', 'длинный, долгий', 'ұзын, ұзақ', 'How long does it take to learn?'],
  short: ['adj', 'короткий, невысокий', 'қысқа', 'Short daily sessions work best.'],
  new: ['adj', 'новый', 'жаңа', 'Every scene brings new vocabulary.'],
  old: ['adj', 'старый, давний', 'ескі, кәрі', 'An old classic never loses charm.'],
  young: ['adj', 'молодой, юный', 'жас', 'Will you still love me when I am no longer young?'],
  beautiful: ['adj', 'красивый, прекрасный', 'әдемі, сұлу', 'What a beautiful melody!'],
  pretty: ['adj/adv', 'симпатичный; довольно', 'сүйкімді; айтарлықтай', 'The pastel markers look pretty neat.'],
  ugly: ['adj', 'некрасивый, безобразный', 'ұсқынсыз', 'Do not judge by ugly stereotypes.'],
  happy: ['adj', 'счастливый, довольный', 'бақытты, қуанышты', 'Music makes studying feel happy.'],
  sad: ['adj', 'грустный, печальный', 'мұңлы, көңілсіз', 'Why do sad songs sound so poetic?'],
  angry: ['adj', 'злой, сердитый', 'ашулы', 'He stayed calm instead of getting angry.'],
  afraid: ['adj', 'испуганный, боящийся', 'қорқатын, үрейлі', 'Do not be afraid to speak aloud.'],
  scared: ['adj', 'напуганный', 'қорыққан', 'She was scared at first, then stepped forward.'],
  brave: ['adj', 'храбрый, смелый', 'батыл, ержүрек', 'Be brave enough to make mistakes.'],
  strong: ['adj', 'сильный, крепкий', 'күшті, мықты', 'She has an elastic, strong heart.'],
  weak: ['adj', 'слабый', 'әлсіз', 'Turn your weak skill into your strength.'],
  true: ['adj', 'правдивый, настоящий', 'шынайы, рас', 'A true friend stands by you.'],
  real: ['adj', 'реальный, настоящий', 'нақты, шынайы', 'Learn real spoken English from films.'],
  fake: ['adj', 'поддельный, фальшивый', 'жалған, өтірік', 'Truman noticed the fake sky.'],
  free: ['adj', 'свободный, бесплатный', 'еркін, тегін', 'Feel free to highlight any phrase.'],
  full: ['adj', 'полный', 'толық', 'A notebook full of pastel highlights.'],
  empty: ['adj', 'пустой', 'бос', 'The theatre was quiet and empty.'],
  easy: ['adj', 'лёгкий, простой', 'оңай, жеңіл', 'Cartoons make English easy and fun.'],
  hard: ['adj/adv', 'трудный, твёрдый; усердно', 'қиын, қатты; талмай', 'Work hard, rest well.'],
  simple: ['adj', 'простой, понятный', 'қарапайым, түсінікті', 'Simple words can express deep feelings.'],
  clear: ['adj', 'ясный, чистый, понятный', 'анық, таза, түсінікті', 'Keep your pronunciation clear.'],
  bright: ['adj', 'яркий, светлый, умный', 'жарқын, ашық', 'A bright future awaits you.'],
  warm: ['adj', 'тёплый, уютный', 'жылы, жайлы', 'The warm paper theme rests your eyes.'],
  cold: ['adj', 'холодный', 'суық', 'It is too cold without a sweater.'],
  hot: ['adj', 'горячий, жаркий', 'ыстық', 'A hot cup of tea on a rainy night.'],
  cool: ['adj', 'прохладный, крутой', 'салқын, керемет', 'That is a really cool expression!'],
  sweet: ['adj', 'сладкий, милый', 'тәтті, сүйкімді', 'What a sweet and gentle story.'],
  kind: ['adj/noun', 'добрый; вид, сорт', 'мейірімді; түр', 'Kindness costs nothing.'],
  nice: ['adj', 'приятный, хороший', 'жағымды, жақсы', 'Have a nice evening!'],
  fine: ['adj', 'прекрасный, в порядке', 'жақсы, тамаша', 'Everything is going to be fine.'],
  perfect: ['adj', 'идеальный, совершенный', 'мінсіз, тамаша', 'Nobody is perfect on the first try.'],
  special: ['adj', 'особенный, специальный', 'ерекше, арнайы', 'Every learner has a special rhythm.'],
  different: ['adj', 'разный, другой', 'әртүрлі, басқа', 'Being different is your superpower.'],
  important: ['adj', 'важный', 'маңызды', 'Highlight the most important verbs.'],
  ready: ['adj', 'готовый', 'дайын', 'Are you ready for the next scene?'],
  sure: ['adj', 'уверенный, конечно', 'сенімді, әрине', 'I am sure you will love this film.'],
  sorry: ['adj', 'извините, жаль', 'кешіріңіз, өкінішті', 'Sorry I missed your call.'],
  late: ['adj/adv', 'поздний, поздно', 'кеш', 'Better late than never.'],
  early: ['adj/adv', 'ранний, рано', 'ерте', 'Early birds catch the best ideas.'],
  fast: ['adj/adv', 'быстрый, быстро', 'жылдам, тез', 'Slow down the speed if it feels fast.'],
  slow: ['adj', 'медленный', 'баяу', 'Use 0.75x for slow clear listening.'],
  high: ['adj', 'высокий', 'биік, жоғары', 'Aim high and enjoy the climb.'],
  low: ['adj', 'низкий, тихий', 'төмен, бәсең', 'Keep the volume low late at night.'],
  far: ['adj/adv', 'далёкий, далеко', 'алыс', 'How far can your dream take you?'],
  whole: ['adj', 'целый, весь', 'тұтас, бүкіл', 'I watched the whole movie in English.'],
  last: ['adj/verb', 'последний, прошлый; длиться', 'соңғы, өткен; созылу', 'Good habits last a lifetime.'],
  first: ['adj/adv', 'первый, сначала', 'бірінші, алдымен', 'Listen first without looking at translations.'],
  next: ['adj/adv', 'следующий, затем', 'келесі, сосын', 'Click next to try the mini-quiz.'],
  only_one: ['adj', 'единственный', 'жалғыз'],
  strange: ['adj', 'странный, необычный', 'біртүрлі, ерекше', 'Strange things happen in the spirit world.'],
  crazy: ['adj', 'сумасшедший, безумный', 'ессіз, таңғаларлық', 'It sounds crazy, yet it worked!'],
  quiet: ['adj', 'тихий, спокойный', 'тыныш, сабырлы', 'Enjoy a quiet study session.'],
  loud: ['adj', 'громкий', 'қатты (дыбыс)', 'Speak loud enough to hear your rhythm.'],
  wild: ['adj', 'дикий, бурный', 'жабайы, асау', 'Wild dreams fuel great art.'],
  soft: ['adj', 'мягкий, нежный', 'жұмсақ, нәзік', 'Soft pastel colours feel relaxing.'],
  blind: ['adj', 'слепой, ослеплённый', 'соқыр, көзді қарықтыратын', 'Blinded by the city lights.'],
  lonely: ['adj', 'одинокий', 'жалғыз, жалғызсыраған', 'A lonely night turned into a song.'],
  unstoppable: ['adj', 'неудержимый, неостановимый', 'тоқтаусыз, жеңілмес', 'I am unstoppable today!'],
  invincible: ['adj', 'непобедимый', 'жеңілмейтін', 'She felt invincible on stage.'],
  elastic: ['adj', 'эластичный, гибкий, стойкий', 'икемді, төзімді', 'I have got thick skin and an elastic heart.'],
  smooth: ['adj', 'гладкий, ловкий, плавный', 'тегіс, епті, жатық', 'A smooth transition between paragraphs.'],
  criminal: ['noun/adj', 'преступник; криминальный', 'қылмыскер; қылмыстық', 'You have been hit by a smooth criminal.'],
  red: ['adj', 'красный', 'қызыл', 'Dark red clouds filled the evening sky.'],
  blue: ['adj', 'синий, голубой; грустный', 'көк; көңілсіз', 'Bright blue skies after the storm.'],
  green: ['adj', 'зелёный', 'жасыл', 'Matcha green marks grammar patterns.'],
  yellow: ['adj', 'жёлтый', 'сары', 'Butter yellow highlights new words.'],
  white: ['adj', 'белый', 'ақ', 'White clouds drifted over the hills.'],
  black: ['adj', 'чёрный', 'қара', 'A classic black-and-white cinema poster.'],
  gold: ['noun/adj', 'золото; золотой', 'алтын', 'Golden memories stay bright.'],
  golden: ['adj', 'золотой, золотистый', 'алтын түстес, алтын', 'Golden hour light filled the room.'],
  silver: ['noun/adj', 'серебро; серебряный', 'күміс', 'Every cloud has a silver lining.'],
  pink: ['adj', 'розовый', 'қызғылт', 'Soft rose pink for lovely idioms.'],
  grey: ['adj', 'серый', 'сұр', 'A grey London morning.'],
  gray: ['adj', 'серый', 'сұр', 'Gray skies cleared before noon.'],

  // Numbers
  one: ['num', 'один, некто', 'бір', 'One new scene a day builds fluency.'],
  two: ['num', 'два', 'екі', 'Two languages: Kazakh and Russian.'],
  three: ['num', 'три', 'үш', 'Answer three quick questions below.'],
  four: ['num', 'четыре', 'төрт', 'Four skills: Listening, Reading, Writing, Speaking.'],
  five: ['num', 'пять', 'бес', 'Five pastel marker colours.'],
  six: ['num', 'шесть', 'алты', 'Six original SQUAD songs.'],
  seven: ['num', 'семь', 'жеті', 'Band seven is closer than you think.'],
  eight: ['num', 'восемь', 'сегіз', 'Aim for Band eight!'],
  nine: ['num', 'девять', 'тоғыз', 'Platform nine and three-quarters.'],
  ten: ['num', 'десять', 'он', 'Ten iconic animated films to enjoy.'],
  hundred: ['num', 'сто, сотня', 'жүз', 'A hundred new words in a month.'],
  thousand: ['num', 'тысяча', 'мың', 'A journey of a thousand miles begins with one step.'],
  million: ['num', 'миллион', 'миллион', 'Millions of fans adore this soundtrack.'],
};

// Lazy index built from existing IELTS VOCAB_DECKS and IDIOMS (1,000+ RU/KZ/Example entries!)
let cachedExternalIndex: Map<string, WordGloss> | null = null;

function getExternalIndex(): Map<string, WordGloss> {
  if (cachedExternalIndex) return cachedExternalIndex;
  const map = new Map<string, WordGloss>();
  try {
    if (Array.isArray(VOCAB_DECKS)) {
      for (const deck of VOCAB_DECKS) {
        if (!deck || !Array.isArray(deck.cards)) continue;
        for (const card of deck.cards) {
          const rawEn =
            typeof card?.en === 'string'
              ? card.en
              : typeof (card as unknown as { word?: unknown })?.word === 'string'
                ? String((card as unknown as { word?: unknown }).word)
                : '';
          const key = rawEn.toLowerCase().trim();
          if (key && !map.has(key)) {
            map.set(key, {
              en: rawEn,
              pos: deck.cefr || 'word',
              ru: typeof card?.ru === 'string' ? card.ru : '',
              kk: typeof card?.kk === 'string' ? card.kk : '',
              example: typeof card?.example === 'string' ? card.example : '',
            });
          }
        }
      }
    }
    if (Array.isArray(IDIOMS)) {
      for (const idm of IDIOMS) {
        const rawIdiom = typeof idm?.idiom === 'string' ? idm.idiom : '';
        const key = rawIdiom.toLowerCase().trim();
        if (key && !map.has(key)) {
          map.set(key, {
            en: rawIdiom,
            pos: 'idiom',
            ru: typeof idm?.ru === 'string' ? idm.ru : '',
            kk: typeof idm?.kk === 'string' ? idm.kk : '',
            example: typeof idm?.example === 'string' ? idm.example : '',
            ieltsTip: idm?.level ? `Band 7.5+ (${idm.level})` : undefined,
          });
        }
      }
    }
  } catch {
    // Never break word lookup if an external deck is still initializing
  }
  cachedExternalIndex = map;
  return map;
}

const cleanToken = (raw: unknown) =>
  (typeof raw === 'string' ? raw : '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');

function candidateLemmas(word: string): string[] {
  const out = new Set<string>([word]);
  if (IRREGULARS[word]) out.add(IRREGULARS[word]);

  // Possessive 's
  if (word.endsWith("'s") && word.length > 3) {
    const stem = word.slice(0, -2);
    out.add(stem);
    if (IRREGULARS[stem]) out.add(IRREGULARS[stem]);
  }
  // Colloquial -in' -> -ing (e.g., runnin' -> running -> run)
  if (word.endsWith("in'") && word.length > 4) {
    const withG = `${word.slice(0, -1)}g`;
    out.add(withG);
    out.add(word.slice(0, -3));
    out.add(`${word.slice(0, -3)}e`);
  }
  // Plurals & 3rd person -ies / -es / -s
  if (word.endsWith('ies') && word.length > 4) out.add(`${word.slice(0, -3)}y`);
  if (word.endsWith('ves') && word.length > 4) {
    out.add(`${word.slice(0, -3)}f`);
    out.add(`${word.slice(0, -3)}fe`);
  }
  if (word.endsWith('es') && word.length > 3) out.add(word.slice(0, -2));
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 2) out.add(word.slice(0, -1));

  // Past -ied / -ed
  if (word.endsWith('ied') && word.length > 4) out.add(`${word.slice(0, -3)}y`);
  if (word.endsWith('ed') && word.length > 3) {
    const base = word.slice(0, -2);
    out.add(base);
    out.add(`${base}e`);
    if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) {
      out.add(base.slice(0, -1));
    }
  }

  // Gerund/participle -ing
  if (word.endsWith('ing') && word.length > 4) {
    const base = word.slice(0, -3);
    out.add(base);
    out.add(`${base}e`);
    if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) {
      out.add(base.slice(0, -1));
    }
  }

  // Adverbs -ily / -ly
  if (word.endsWith('ily') && word.length > 4) out.add(`${word.slice(0, -3)}y`);
  if (word.endsWith('ly') && word.length > 4) {
    out.add(word.slice(0, -2));
    out.add(`${word.slice(0, -2)}e`);
  }

  // Comparatives / superlatives -ier / -iest / -er / -est
  if (word.endsWith('ier') && word.length > 4) out.add(`${word.slice(0, -3)}y`);
  if (word.endsWith('iest') && word.length > 5) out.add(`${word.slice(0, -4)}y`);
  if (word.endsWith('er') && word.length > 4) {
    const base = word.slice(0, -2);
    out.add(base);
    out.add(`${base}e`);
    if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) out.add(base.slice(0, -1));
  }
  if (word.endsWith('est') && word.length > 5) {
    const base = word.slice(0, -3);
    out.add(base);
    out.add(`${base}e`);
    if (base.length > 2 && base[base.length - 1] === base[base.length - 2]) out.add(base.slice(0, -1));
  }

  // Hyphenated words: also try sub-parts
  if (word.includes('-')) {
    for (const part of word.split('-')) {
      if (part.length > 1) out.add(part);
    }
  }

  return [...out];
}

/**
 * Looks up ANY clicked English word across:
 * 1) Item's local contextual glossary (exact word or multi-word phrase containing it in the current line),
 * 2) Existing IELTS VOCAB_DECKS & IDIOMS,
 * 3) CORE_LEXICON + English lemmatizer.
 */
export function lookupWord(
  rawToken: string,
  contextLine: string,
  localGlossary?: WordGloss[],
): ResolvedWord | null {
  const safeToken = typeof rawToken === 'string' ? rawToken : '';
  const safeLine = typeof contextLine === 'string' ? contextLine : '';
  const surface = safeToken.replace(/^[^A-Za-z0-9'’-]+|[^A-Za-z0-9'’-]+$/g, '');
  const clean = cleanToken(safeToken);
  if (!clean) return null;

  const candidates = candidateLemmas(clean);
  const lowerLine = safeLine.toLowerCase();

  // 1) Local contextual glossary (prefer exact word match, then multi-word phrase appearing in contextLine)
  if (localGlossary?.length) {
    for (const cand of candidates) {
      const exact = localGlossary.find((g) => g && typeof g.en === 'string' && cleanToken(g.en) === cand);
      if (exact) {
        return {
          surface: surface || exact.en,
          lemma: exact.en,
          pos: exact.pos,
          ru: exact.ru,
          kk: exact.kk,
          example: exact.example || safeLine,
          ieltsTip: exact.ieltsTip,
        };
      }
    }
    const phrase = localGlossary.find((g) => {
      if (!g || typeof g.en !== 'string') return false;
      const gLow = g.en.toLowerCase();
      if (!gLow.includes(' ')) return false;
      const tokens = gLow.split(/\s+/).map(cleanToken);
      return lowerLine.includes(gLow) && candidates.some((c) => tokens.includes(c));
    });
    if (phrase) {
      return {
        surface: phrase.en,
        lemma: phrase.en,
        pos: phrase.pos,
        ru: phrase.ru,
        kk: phrase.kk,
        example: phrase.example || contextLine,
        ieltsTip: phrase.ieltsTip,
      };
    }
  }

  // 2) CORE_LEXICON + EXTRA_LEXICON_A/B
  for (const cand of candidates) {
    const hit = CORE_LEXICON[cand] ?? EXTRA_LEXICON_A[cand] ?? EXTRA_LEXICON_B[cand];
    if (hit) {
      return {
        surface: surface || cand,
        lemma: cand,
        pos: hit[0],
        ru: hit[1],
        kk: hit[2],
        example: hit[3] || contextLine,
      };
    }
  }

  // 3) External IELTS VOCAB_DECKS & IDIOMS
  const ext = getExternalIndex();
  for (const cand of candidates) {
    const hit = ext.get(cand);
    if (hit) {
      return {
        surface: surface || hit.en,
        lemma: hit.en,
        pos: hit.pos,
        ru: hit.ru,
        kk: hit.kk,
        example: hit.example || contextLine,
        ieltsTip: hit.ieltsTip,
      };
    }
  }

  return null;
}

/**
 * UI-safe lookup that always returns a ResolvedWord (never crashes UI even for proper names).
 */
export function resolveWordForUi(
  rawToken: string,
  contextLine: string,
  localGlossary?: WordGloss[],
): ResolvedWord {
  const safeToken = typeof rawToken === 'string' ? rawToken : '';
  const safeLine = typeof contextLine === 'string' ? contextLine : '';
  const found = lookupWord(safeToken, safeLine, localGlossary);
  if (found) return found;
  const surface = safeToken.replace(/^[^A-Za-z0-9'’-]+|[^A-Za-z0-9'’-]+$/g, '') || safeToken;
  return {
    surface,
    lemma: surface,
    pos: 'name',
    ru: `${surface} (имя / термин из сцены)`,
    kk: `${surface} (сахнадағы атау / есім)`,
    example: safeLine,
  };
}
