import type { EnglishScene, EnglishOption } from '../../../types/englishStory';
const option = (id: string, label: string, response: string): EnglishOption => ({ id, label, response });
export const ENGLISH_EP00: EnglishScene[] = [
  { id: 'en00_wake', title: 'Чужое утро', caption: 'Где-то в Америке', background: 'city-day', mood: 'wake', characters: ['ali-confused'], steps: [
    { id: 'bench', kind: 'inspect', narration: 'Дома было тепло. Ты закрыл глаза всего на минуту. Теперь под ладонью — холодная скамейка. Тебе семь лет. И ты здесь один.', options: [option('look', 'Осмотреть улицу', 'Незнакомые дома. Незнакомые звуки. Это не твоя улица.')] },
    { id: 'sign', kind: 'inspect', narration: 'На вывеске знакомые буквы, но вместе они ничего тебе не говорят.', line: 'Good morning. Welcome!', options: [option('sign', 'Посмотреть на вывеску', 'Ты пытаешься прочитать. Слова пока не складываются в смысл.')] },
  ]},
  { id: 'en00_crowd', title: 'Слишком много людей', caption: 'Каждый куда-то спешит', background: 'city-day', mood: 'city', characters: ['ali-scared'], steps: [
    { id: 'listen', kind: 'inspect', narration: 'Голоса проходят мимо, словно вода. Ты ловишь отдельные звуки, но не понимаешь ни одного предложения.', line: 'Excuse me. Have a nice day!', options: [option('listen', 'Прислушаться', 'Кто-то улыбается, кто-то смотрит в телефон. Никто не замечает, что ты потерялся.')] },
    { id: 'wave', kind: 'gesture', narration: 'Ты поднимаешь руку, чтобы остановить прохожего.', options: [option('wave', 'Помахать рукой', 'Он отвечает коротким жестом и идёт дальше.'), option('quiet', 'Опустить руку', 'В толпе становится ещё труднее решиться. Ты возвращаешься к скамейке.')] },
  ]},
  { id: 'en00_food', title: 'Не получается сказать', caption: 'Запах тёплого хлеба', background: 'city-day', mood: 'city', characters: ['ali-scared'], steps: [
    { id: 'ask', kind: 'gesture', narration: 'Живот урчит. У киоска пахнет хлебом. Как попросить немного еды?', prop: 'food', options: [option('point', 'Указать на еду', 'Продавец что-то спрашивает. Ты не понимаешь и отступаешь.'), option('speak', '«Можно хлеб?..»', 'Слова на твоём языке теряются в шуме улицы. Продавец не понял.')] },
  ]},
  { id: 'en00_evening', title: 'Когда город стихает', caption: 'Свет в чужих окнах', background: 'city-evening', mood: 'evening', characters: ['ali-crying'], steps: [
    { id: 'hold', kind: 'inspect', narration: 'В окнах загорается свет. Где-то накрывают на ужин. Ты прижимаешь к себе рюкзак. Очень хочется домой.', options: [option('hold', 'Обнять рюкзак', 'Ты вспоминаешь голос мамы. Делаешь медленный вдох. И ещё один.')] },
  ]},
  { id: 'en00_sarah', title: 'Кто-то остановился', caption: 'Она не торопит тебя', background: 'city-evening', mood: 'sarah', characters: ['ali-scared', 'sarah-concerned'], steps: [
    { id: 'hey', kind: 'response', narration: 'Женщина замечает тебя и садится на корточки неподалёку. Её голос тихий. Вопроса ты почти не понимаешь.', line: 'Hey... are you okay?', voice: 'hey', speaker: 'Sarah', options: [option('look', 'Посмотреть на неё', 'Она остаётся на расстоянии и ждёт твоего ответа.'), option('back', 'Прижать рюкзак к себе', 'Она замечает твой страх и даёт тебе больше места.')] },
    { id: 'parents', kind: 'gesture', narration: 'Она оглядывается, словно ищет рядом кого-то из взрослых.', line: 'Where are your parents?', voice: 'parents', speaker: 'Sarah', options: [option('shrug', 'Показать: «Не знаю»', 'Ты разводишь руками. Она перестаёт говорить длинными фразами.')] },
  ]},
  { id: 'en00_bridge', title: 'Два знакомых слова', caption: 'Первый мост', background: 'bench', mood: 'bridge', characters: ['ali-surprised', 'sarah-gentle'], steps: [
    { id: 'mom', kind: 'response', narration: 'Она осторожно произносит короткое слово. В нём вдруг слышится что-то родное.', line: 'Mom?', voice: 'mom', speaker: 'Sarah', words: ['mom'], options: [option('mama', '«Мама!»', 'Ты оживляешься. Mom — мама. Она поняла, кого ты ищешь.')] },
    { id: 'dad', kind: 'response', narration: 'Она пробует ещё одно слово.', line: 'Dad?', voice: 'dad', speaker: 'Sarah', words: ['dad'], options: [option('papa', '«Папа…»', 'Dad — папа. Ты показываешь на улицу и качаешь головой: их здесь нет.')] },
  ]},
  { id: 'en00_name', title: 'Теперь у вас есть имена', caption: 'Sarah и Ali', background: 'bench', mood: 'sarah', characters: ['ali-surprised', 'sarah-gentle'], steps: [
    { id: 'sarah', kind: 'inspect', narration: 'Она показывает на себя. Не на улицу и не на рюкзак. На себя.', line: "I'm Sarah.", voice: 'sarah', speaker: 'Sarah', options: [option('sarah', '«Sarah…»', 'Она улыбается. Ты запомнил её имя.')] },
    { id: 'name', kind: 'build', narration: 'Теперь она показывает на тебя. Ты начинаешь понимать вопрос.', line: "What's your name?", voice: 'name', speaker: 'Sarah', words: ['name'], options: [option('ali', 'Ali', '«Ali…» — говоришь ты. Она повторяет твоё имя очень бережно. Name — имя.')] },
  ]},
  { id: 'en00_water', title: 'Маленькие понятные вещи', caption: 'Жесты становятся словами', background: 'bench', mood: 'sarah', characters: ['ali-relieved', 'sarah-gentle'], steps: [
    { id: 'water', kind: 'inspect', narration: 'Sarah показывает бутылку, прежде чем передать её тебе.', line: 'Water?', voice: 'water', speaker: 'Sarah', prop: 'water', words: ['water'], options: [option('water', 'Коснуться бутылки', 'Прохладная вода. Water. Теперь это слово связано с настоящей вещью.')] },
    { id: 'yes', kind: 'build', narration: 'Ты хочешь пить. Кивок можно превратить в короткий ответ.', line: 'Yes?', words: ['yes'], options: [option('yes', 'Yes · кивнуть', 'Yes — да. Sarah передаёт тебе воду.')] },
    { id: 'hungry', kind: 'gesture', narration: 'Она показывает на еду, а затем на живот. Ты вспоминаешь запах хлеба.', line: 'Are you hungry?', voice: 'hungry', speaker: 'Sarah', prop: 'food', words: ['hungry'], options: [option('hungry', 'Кивнуть и показать на живот', 'Hungry — голодный. Она предлагает тебе перекус.')] },
    { id: 'no', kind: 'response', narration: 'Sarah предлагает ещё. Пока достаточно. Ты мягко качаешь головой.', line: 'No?', words: ['no'], options: [option('no', 'No · покачать головой', 'No — нет. Она уважает твой ответ и убирает вторую порцию.')] },
  ]},
  { id: 'en00_help', title: 'Ты больше не один', caption: 'Помощь рядом', background: 'car', mood: 'safe', characters: ['ali-relieved', 'sarah-protective', 'helper-supportive'], steps: [
    { id: 'help', kind: 'response', narration: 'Sarah вызывает службу помощи. Сотрудник представляется, показывает служебную карточку и спокойно объясняет, что будет дальше. Sarah остаётся рядом.', line: "Hello, Ali. I'm here to help. Sarah can stay with you.", voice: 'helper', speaker: 'Helper', words: ['help'], options: [option('wait', 'Сначала послушать объяснение', 'Они не торопят тебя. Помощь — help — значит, теперь искать родителей ты будешь не один.')] },
    { id: 'come', kind: 'gesture', narration: 'Вы поедете вместе с сотрудником в безопасное место. Он поможет связаться с твоей семьёй.', line: 'Come with me.', voice: 'come', speaker: 'Sarah', words: ['come'], options: [option('come', 'Пойти вместе', 'Come — идти сюда, вместе. Sarah идёт рядом.'), option('hesitate', 'Немного помедлить', 'Sarah ждёт. Сотрудник ещё раз показывает, кто поедет с вами. Когда ты готов, вы идёте вместе.')] },
    { id: 'okay', kind: 'response', narration: 'Ты всё ещё волнуешься. Sarah замечает это.', line: "It's okay.", voice: 'okay', speaker: 'Sarah', words: ['okay'], options: [option('okay', '«Okay…»', 'Okay — всё хорошо. Страх ещё рядом, но теперь рядом и помощь.')] },
  ]},
  { id: 'en00_home', title: 'Свет в комнате', caption: 'Временный безопасный дом', background: 'room', mood: 'safe', characters: ['ali-relieved', 'sarah-reassuring'], steps: [
    { id: 'safe', kind: 'inspect', narration: 'Сотрудники помогают найти твою семью. Пока у тебя есть тёплая комната, еда и взрослые, которые знают, что ты здесь.', line: "You're safe.", voice: 'safe', speaker: 'Sarah', options: [option('room', 'Осмотреть комнату', 'Ты впервые за весь день позволяешь себе выдохнуть.')] },
    { id: 'home', kind: 'inspect', narration: 'Из кармана рюкзака выпадает записка, которой раньше не было. На ней одно слово. Под ним — маленький рисунок твоего окна дома.', line: 'HOME', prop: 'home', words: ['home'], options: [option('home', 'Развернуть записку HOME', 'Home — дом. Но кто оставил эту записку ещё до того, как ты проснулся здесь?')] },
  ]},
];
