import type { SubjectContent, TopicContent } from '../types';
import { videos } from './lessons/videos';
import { electricity } from './lessons/electricity';
import { mechanicsMolecular } from './lessons/mechanics-molecular';
import { wavesModern } from './lessons/waves-modern';

// Reference subject for the content format. Topics are keyed by the official topic id
// from src/curriculum/specifications/2026/physics.json.
const withVideos = (topics: Record<string, TopicContent>) =>
  Object.fromEntries(Object.entries(topics).map(([id, t]) => [id, videos[id] ? { ...t, videos: videos[id] } : t]));

export const content: SubjectContent = {
  subjectId: 'physics',
  textbooks: [
    { title: 'Физика. Оқулық', grade: '7', authors: 'У. Тоқбергенова, Б. Кронгарт', publisher: 'Мектеп', year: '2017' },
    { title: 'Физика. Оқулық', grade: '7', authors: 'Р. Башарұлы', publisher: 'Атамұра', year: '2017' },
    { title: 'Физика. Оқулық', grade: '8', authors: 'Р. Башарұлы, Ш. Шүйіншина, К. Сейфоллина', publisher: 'Атамұра', year: '2018' },
    { title: 'Физика. Оқулық', grade: '8', authors: 'Б. Кронгарт, Ш. Насохова', publisher: 'Мектеп', year: '2018' },
    { title: 'Физика. Оқулық + CD', grade: '8', authors: 'Н. Закирова, Р. Аширов', publisher: 'Арман-ПВ', year: '2018' },
    { title: 'Физика. Оқулық', grade: '9', authors: 'Р. Башарұлы, Ш. Шүйіншина, К. Сейфоллина', publisher: 'Атамұра', year: '2019' },
    { title: 'Физика. Оқулық', grade: '9', authors: 'Д. Қазақбаева, Ш. Насохова, Н. Бекбасар', publisher: 'Мектеп', year: '2019' },
    { title: 'Физика. Оқулық + CD', grade: '9', authors: 'Н. Закирова, Р. Аширов', publisher: 'Арман-ПВ', year: '2019' },
    { title: 'Физика. Оқулық. 1, 2-бөлім (ЖМБ)', grade: '10', authors: 'Б. Кронгарт, Д. Қазақбаева, О. Иманбеков, Т. Қыстаубаев', publisher: 'Мектеп', year: '2019' },
    { title: 'Физика. Оқулық + CD (ЖМБ)', grade: '10', authors: 'Н. Закирова, Р. Аширов', publisher: 'Арман-ПВ', year: '2019' },
    { title: 'Физика. Оқулық. 1, 2-бөлім (ЖМБ)', grade: '11', authors: 'С. Тұяқбаев, Ш. Насохова, Б. Кронгарт, М. Абишев', publisher: 'Мектеп', year: '2020' },
    { title: 'Физика. Оқулық. 1, 2-бөлім (ЖМБ)', grade: '11', authors: 'Р. Башарұлы, Қ. Шүнкеев, Л. Мясникова, Н. Жантурина, А. Бармина, З. Аймағанбетова', publisher: 'Атамұра', year: '2020' },
    { title: 'Физика. Оқулық + CD (ЖМБ)', grade: '11', authors: 'Н. Закирова, Р. Аширов', publisher: 'Арман-ПВ', year: '2020' },
  ],
  textbookListUrl: 'https://testcenter.kz/wp-content/uploads/2025/06/Физика-1.pdf',
  topics: withVideos({
    'physics@2026/topic/01': {
      sources: ['ҰБТ спецификациясы 2026, Физика: 01 Механика → Кинематика'],
      blocks: [
        {
          id: 'kin-basics',
          title: 'Механикалық қозғалыс',
          goal: 'Қозғалыс, санақ жүйесі, жол және орын ауыстыру',
          steps: [
            { kind: 'card', title: 'Қозғалыс дегеніміз не?', text: 'Механикалық қозғалыс — дененің басқа денелерге қатысты орнының уақыт өте келе өзгеруі.', visual: { kind: 'anim', preset: 'motion', caption: 'Орны өзгерді — дене қозғалды' } },
            { kind: 'card', title: 'Санақ жүйесі', text: 'Қозғалысты сипаттау үшін санақ денесі, онымен байланысқан координаталар жүйесі және уақытты өлшейтін құрал керек.', visual: { kind: 'icons', items: [{ icon: '🏠', label: 'санақ денесі' }, { icon: '📏', label: 'координаталар' }, { icon: '⏱️', label: 'сағат' }] } },
            { kind: 'truefalse', statement: 'Поездағы жолаушы вагонға қатысты тыныштықта, ал жерге қатысты қозғалыста болуы мүмкін.', answer: true, explain: 'Қозғалыс салыстырмалы: нәтиже санақ денесін таңдауға байланысты.' },
            { kind: 'card', title: 'Жол мен орын ауыстыру', text: 'Жол — траекторияның ұзындығы (скаляр). Орын ауыстыру — бастапқы нүктеден соңғы нүктеге жүргізілген бағытталған кесінді (вектор).', visual: { kind: 'table', rows: [['Жол', 'скаляр, тек оң'], ['Орын ауыстыру', 'вектор, бағыты бар']] } },
            { kind: 'choice', prompt: 'Бала стадионның 400 метрлік жолымен бір толық айналып, бастаған жеріне қайтып келді. Оның орын ауыстыруы неге тең?', options: ['0 м', '200 м', '400 м', '800 м'], answer: 0, explain: 'Бастапқы және соңғы нүкте бір жерде, сондықтан орын ауыстыру нөлге тең; жол 400 м.' },
            { kind: 'match', prompt: 'Ұғымды анықтамасымен сәйкестендір', pairs: [['Траектория', 'дене қозғалғанда сызатын сызық'], ['Материялық нүкте', 'өлшемдері ескерілмейтін дене'], ['Санақ денесі', 'қозғалыс соған қатысты қарастырылатын дене']] },
          ],
        },
        {
          id: 'kin-uniform',
          title: 'Бірқалыпты қозғалыс',
          goal: 'Жылдамдық v = s / t және бірліктерді аудару',
          steps: [
            { kind: 'card', title: 'Бірқалыпты түзусызықты қозғалыс', text: 'Дене кез келген тең уақыт аралықтарында тең орын ауыстырса, қозғалыс бірқалыпты деп аталады.', visual: { kind: 'formula', text: 'v = s / t', caption: 'жылдамдық = жол ÷ уақыт' } },
            { kind: 'card', title: 'Бірліктер', text: 'ХБЖ-да жылдамдық м/с-пен өлшенеді. км/сағ-ты м/с-қа аудару үшін 3,6-ға бөлеміз.', visual: { kind: 'formula', text: '72 км/сағ = 72 ÷ 3,6 = 20 м/с' } },
            { kind: 'choice', prompt: '54 км/сағ неше м/с болады?', options: ['15 м/с', '54 м/с', '19,4 м/с', '150 м/с'], answer: 0, explain: '54 ÷ 3,6 = 15 м/с.' },
            { kind: 'fill', sentence: 'Велосипедші 10 с ішінде 50 м жүрсе, оның жылдамдығы ___ м/с.', answer: '5', options: ['5', '50', '500', '0,2'] },
            { kind: 'card', title: 'Қозғалыс теңдеуі', text: 'Бірқалыпты қозғалыста координата уақытқа сызықты тәуелді.', visual: { kind: 'formula', text: 'x = x₀ + v·t' } },
            { kind: 'choice', prompt: 'Дененің қозғалыс теңдеуі x = 4 + 2t (м). 3 с кейін оның координатасы қандай?', options: ['10 м', '6 м', '18 м', '9 м'], answer: 0, explain: 'x = 4 + 2·3 = 10 м.' },
          ],
        },
        {
          id: 'kin-accelerated',
          title: 'Үдемелі қозғалыс',
          goal: 'Үдеу, жылдамдық және жол формулалары',
          steps: [
            { kind: 'card', title: 'Үдеу', text: 'Үдеу — жылдамдықтың өзгеру шапшаңдығы. Бірлігі — м/с².', visual: { kind: 'formula', text: 'a = (v − v₀) / t' } },
            { kind: 'choice', prompt: 'Автомобиль жылдамдығын 5 с ішінде 10 м/с-тан 20 м/с-қа дейін арттырды. Үдеуі қандай?', options: ['2 м/с²', '4 м/с²', '6 м/с²', '0,5 м/с²'], answer: 0, explain: 'a = (20 − 10) / 5 = 2 м/с².' },
            { kind: 'card', title: 'Жылдамдық пен жол', text: 'Бірқалыпты үдемелі қозғалыстағы жылдамдық пен жол формулалары.', visual: { kind: 'table', rows: [['Жылдамдық', 'v = v₀ + a·t'], ['Жол', 's = v₀·t + a·t² / 2'], ['Уақытсыз', 'v² − v₀² = 2·a·s']] } },
            { kind: 'card', title: 'Еркін түсу', text: 'Ауаның кедергісі ескерілмесе, барлық дене Жерге бірдей g үдеумен түседі.', visual: { kind: 'anim', preset: 'fall', caption: 'g ≈ 9,8 м/с² (есепте жиі 10 м/с²)' } },
            { kind: 'choice', prompt: 'Тыныштықтан еркін түскен дене 2 с ішінде қанша жол жүреді? (g = 10 м/с²)', options: ['20 м', '10 м', '40 м', '5 м'], answer: 0, explain: 's = g·t² / 2 = 10·4 / 2 = 20 м.' },
            { kind: 'order', prompt: 'Есепті шығару ретін құр: «v₀ = 0, a = 3 м/с², t = 4 с, s = ?»', items: ['Берілгенін жазу', 'Формуланы таңдау: s = v₀t + at²/2', 'Сандарды қою: 0 + 3·16/2', 'Жауабы: s = 24 м'] },
          ],
        },
        {
          id: 'kin-circle',
          title: 'Шеңбер бойымен қозғалыс',
          goal: 'Период, жиілік, центрге тартқыш үдеу',
          steps: [
            { kind: 'card', title: 'Период және жиілік', text: 'Период T — бір толық айналым уақыты. Жиілік ν — 1 секундтағы айналым саны.', visual: { kind: 'anim', preset: 'circle', caption: 'ν = 1 / T' } },
            { kind: 'choice', prompt: 'Дөңгелек 2 с ішінде 10 айналым жасайды. Айналу периоды қандай?', options: ['0,2 с', '5 с', '20 с', '2 с'], answer: 0, explain: 'T = t / N = 2 / 10 = 0,2 с.' },
            { kind: 'card', title: 'Сызықтық жылдамдық', text: 'Бір айналымда нүкте шеңбер ұзындығына тең жол жүреді.', visual: { kind: 'formula', text: 'v = 2πR / T' } },
            { kind: 'card', title: 'Центрге тартқыш үдеу', text: 'Жылдамдық модулі тұрақты болса да, бағыты өзгереді, сондықтан үдеу бар. Ол шеңбердің центріне бағытталған.', visual: { kind: 'formula', text: 'a = v² / R' } },
            { kind: 'choice', prompt: 'Радиусы 2 м шеңбер бойымен 4 м/с жылдамдықпен қозғалған дененің центрге тартқыш үдеуі:', options: ['8 м/с²', '2 м/с²', '16 м/с²', '32 м/с²'], answer: 0, explain: 'a = v² / R = 16 / 2 = 8 м/с².' },
            { kind: 'truefalse', statement: 'Шеңбер бойымен бірқалыпты қозғалыста үдеу нөлге тең.', answer: false, explain: 'Жылдамдықтың бағыты үнемі өзгереді, сондықтан центрге тартқыш үдеу бар.' },
          ],
        },
      ],
    },
    ...mechanicsMolecular,
    ...electricity,
    ...wavesModern,
  }),
};
