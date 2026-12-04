// Interactive Platform Guide ("Гид · Куда нажать?") + SQUAD OMNI AI Navigator Spotlight + 1-Click PDF Manual!
import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Crown,
  Download,
  Flame,
  GraduationCap,
  Languages,
  Radio,
  Sparkles,
  Swords,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { exportPlatformGuidePdf } from './exportPlatformGuidePdf';
import './guide.css';

export const PlatformGuideMain: React.FC = () => {
  const { setActiveTab } = useApp();
  const [language] = useShellLanguage();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const cards = [
    {
      no: '01',
      icon: BookOpen,
      title: t('16 Мектеп пәні (5–11 сынып · 566 §)', 'Все 16 предметов (5–11 класс · 566 §)'),
      where: t('Мәзір → «Курстар және 16 пән» немесе «Пәндер · Оқулықтар»', 'Меню → «Курсы и 16 предметов» или «Пәндер · Учебники 5–11»'),
      desc: t(
        'Тарих, Математика, Физика, Биология, Химия, География, Информатика, Құқық және тілдер бойынша толық конспектілер, 6 883 факт және PDF-кітаптар.',
        'Полные учебники и конспекты по всем 16 предметам ЕНТ, 6 883 экзаменационных факта, карточки и выгрузка глав в PDF.',
      ),
      tab: 'courses',
      cta: t('16 пәнді ашу', 'Открыть 16 предметов'),
    },
    {
      no: '02',
      icon: Flame,
      title: t('🔥 Сабақ тапсыру (СТ) · РЕКС', '🔥 Сдача темы (СТ) · РЕКС'),
      where: t('Мәзір → «🔥 Сабақ тапсыру · РЕКС» немесе пән ішіндегі «СТ Тапсыру»', 'Меню → «🔥 Сдача темы · РЕКС» или кнопка «Сдать СТ» на любом предмете'),
      desc: t(
        'Нағыз қоңырауда сабақ тапсыру! Рекс сұрақты қазақша қояды, жауабыңды тікелей тыңдап, күлкілі куратор стилінде тексереді. Өз базаңды жүктеуге болады. Free: 3 мин · VIP: 5 мин / 5 сағат.',
        'Настоящий голосовой звонок для сдачи темы! Рекс задаёт вопросы на казахском по 16 предметам или твоей базе и живо проверяет ответы. Free: 3 мин · VIP: 5 мин / 5 ч.',
      ),
      tab: 'st_curator',
      cta: t('Қоңырау шалып көру', 'Позвонить Рексу'),
    },
    {
      no: '03',
      icon: GraduationCap,
      title: t('Пробный ҰБТ (140 балл) және Қателер банкі', 'Пробный ЕНТ (140 баллов) и Банк ошибок'),
      where: t('Мәзір → «ҰБТ және Тренажер» блогы', 'Меню → блок «ЕНТ и Тренажёры»'),
      desc: t(
        'Нақты 120 сұрақ, 240 минут таймер, күрделі №101–№110 нұсқалар, Блиц-тренажер және барлық қателеріңді жинайтын Қателер банкі.',
        'Реальный пробник 120 вопросов / 140 баллов, сложные варианты №101–№110, Блиц-тренажёр и автоматический Банк ошибок.',
      ),
      tab: 'unt_class',
      cta: t('Пробный ҰБТ ашу', 'Открыть ЕНТ'),
    },
    {
      no: '04',
      icon: Languages,
      title: t('IELTS IMAX & Vinyl · SAT · Python', 'IELTS IMAX & Vinyl · SAT · Python'),
      where: t('Мәзір → «Тілдер, IT және Авторлық» блогы', 'Меню → блок «Языки, IT и Авторские»'),
      desc: t(
        'IELTS-та 16 толық HD фильм + Google Аудармашы (KZ/RU) + 50 толық винил ән (.LRC). Python 8 әлем, Digital SAT және авторлық тарих курстары.',
        'В IELTS: 16 полных HD-фильмов с субтитрами, живой Google Переводчик (KZ/RU), 50 винил-песен (.LRC). Плюс Python 0→ИИ, Digital SAT и курсы Али и Алинура.',
      ),
      tab: 'ielts_course',
      cta: t('IELTS IMAX ашу', 'Открыть IELTS'),
    },
    {
      no: '05',
      icon: Radio,
      title: t('AI Радио 3D · Аңыздар Пагы 🃏 · VIP', 'AI Радио 3D · Паки Легенд 🃏 · VIP'),
      where: t('Мәзір → «VIP · Медиа және Жинақ» блогы', 'Меню → блок «VIP · Медиа и Коллекции»'),
      desc: t(
        'Эфирге дауыспен шығатын 3D AI-подкаст, 23 голографиялық Легенда картасы (Абай, Әл-Фараби, OVR 100 Алтын Негізін Қалаушы) және 3v3 Арена.',
        '3D AI-Радио с выходом в эфир голосом, голографические карты Легенд (включая лимитную OVR 100!) и VIP-статус.',
      ),
      tab: 'legends_gacha',
      cta: t('Аңыздарды ашу', 'Открыть Легенды'),
    },
    {
      no: '06',
      icon: Swords,
      title: t('Кландар, Бірге оқу және 2D Мектеп', 'Кланы, Учиться вместе и Школа 2D'),
      where: t('Мәзір → «SQUAD» блогы + Профиль → «Безендіру» (❄️ Жаңа жыл 3D)', 'Меню → блок «SQUAD» + иконка ❄️ в шапке для 3D Новогодней темы'),
      desc: t(
        'Достарыңмен бірге видео-қоңырауда дайындал, 2D мектеп паркінде ойна, кландар лигасында көтеріл және қар жауатын Жаңа жыл 3D тақырыбын қос!',
        'Учись с друзьями по видеосвязи, играй в 2D Школе-парке, соревнуйся в лиге кланов и включай анимированную 3D Новогоднюю тему!',
      ),
      tab: 'clans',
      cta: t('Кландарға өту', 'Перейти в Кланы'),
    },
  ];

  return (
    <div className="pg-root">
      <header className="pg-hero">
        <div>
          <span className="pg-kicker">
            <Compass size={14} aria-hidden="true" />
            {t('ПЛАТФОРМА КАРТАСЫ · ҚАЙДА БАСУ КЕРЕК?', 'НАВИГАТОР ПО ПЛАТФОРМЕ · КУДА НАЖАТЬ?')}
          </span>
          <h1>{t('ҰБТ SQUAD кәсіби гиді және PDF-нұсқаулық', 'Профессиональный Гид по ҰБТ SQUAD + PDF')}</h1>
          <p>
            {t(
              'Платформада 25+ қуатты бөлім бар. Адаспау үшін бәрін 6 түсінікті қадамға бөлдік — ал егер іздегің келмесе, SQUAD OMNI ЖИ-навигаторына жазсаң өзі ашады!',
              'На платформе 25+ мощных инструментов. Чтобы ты никогда не терялся, здесь собрана точная карта «куда нажать» — плюс можно скачать красивую PDF-инструкцию A4.',
            )}
          </p>
        </div>

        <button
          type="button"
          className="bd-gold-btn"
          onClick={() => exportPlatformGuidePdf(language)}
        >
          <Download size={16} />
          <span>{t('📥 PDF-нұсқаулықты жүктеу (A4)', '📥 Скачать PDF-инструкцию (A4)')}</span>
        </button>
      </header>

      {/* Spotlight: AI Navigator SQUAD OMNI */}
      <section className="pg-omni-spotlight" aria-label="ИИ-Навигатор SQUAD OMNI">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
          <div style={{ maxWidth: 640 }}>
            <span className="pg-kicker" style={{ color: '#7cd4ff' }}>
              <Sparkles size={14} />
              {t('ҚАЙДА БАСАРЫҢДЫ БІЛМЕЙСІҢ БЕ? ЖИ ӨЗІ ТАУЫП БЕРЕДІ!', 'НЕ ЗНАЕШЬ, КУДА НАЖАТЬ? ИИ НАЙДЁТ И ОТКРОЕТ ЗА ТЕБЯ!')}
            </span>
            <h2 style={{ margin: '6px 0', fontSize: 22, fontWeight: 900 }}>
              SQUAD OMNI ✦ — {t('Платформаның тірі ЖИ-навигаторы', 'Твой живой ИИ-автопилот по всей платформе')}
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: '#c6dbf5', lineHeight: 1.5 }}>
              {t(
                'Сол жақ мәзірдегі «SQUAD OMNI ✦» немесе төменгі оң бұрыштағы қалқымалы «OMNI» батырмасын бас. Не керек екенін жаз немесе дауыспен айт — ЖИ есепті фотодан шешіп береді не керек бөлімді өзі ашады:',
                'Нажми «SQUAD OMNI · ИИ-Поиск ✦» в самом верху меню или плавающую кнопку OMNI внизу справа. Просто напиши задачу или скажи, что ищешь — ИИ сам откроет нужный экран или решит задачу по фото:',
              )}
            </p>
          </div>

          <button
            type="button"
            className="bd-gold-btn"
            style={{ background: 'linear-gradient(135deg, #7cd4ff, #ffe074)' }}
            onClick={() => setActiveTab('omni')}
          >
            <Sparkles size={16} />
            <span>{t('SQUAD OMNI ✦ ашу', 'Запустить SQUAD OMNI ✦')}</span>
          </button>
        </div>

        <div className="pg-cmd-chips">
          {[
            { label: t('«Тарихтан СТ тапсырғым келеді»', '«Хочу сдать СТ по истории»'), tab: 'st_curator' },
            { label: t('«16 пән конспектісін аш»', '«Открой конспекты 16 предметов»'), tab: 'courses' },
            { label: t('«IELTS толық фильмдерін көрсет»', '«Покажи полные фильмы IELTS»'), tab: 'ielts_course' },
            { label: t('«Пробный ҰБТ-ны қос»', '«Включи пробный ЕНТ 140 баллов»'), tab: 'unt_class' },
            { label: t('«Фотодан есеп шеш» (OMNI)', '«Реши задачу по фото» (OMNI)'), tab: 'omni' },
          ].map((c) => (
            <button key={c.label} type="button" className="pg-cmd-chip" onClick={() => setActiveTab(c.tab)}>
              {c.label} →
            </button>
          ))}
        </div>
      </section>

      {/* 6 Step Map Cards */}
      <section className="pg-grid" aria-label="Карта разделов">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <article key={c.no} className="pg-card">
              <div style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="pg-step-num">{c.no}</span>
                  <Icon size={20} style={{ color: 'var(--b-yellow-fg, #f3c969)' }} aria-hidden="true" />
                </div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{c.title}</h3>
                <div className="pg-where">👉 {c.where}</div>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--b-text-2)', lineHeight: 1.5 }}>{c.desc}</p>
              </div>
              <button
                type="button"
                className="b-btn b-btn--sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => setActiveTab(c.tab)}
              >
                <span>{c.cta}</span>
                <ArrowRight size={15} />
              </button>
            </article>
          );
        })}
      </section>

      {/* Free vs VIP Comparison Matrix */}
      <section className="pg-card" style={{ gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Crown size={20} color="#f3c969" />
            {t('Тегін (Free) vs VIP (Pro) — айырмашылығы', 'Сравнение Free vs VIP (Pro)')}
          </h2>
          <button type="button" className="bd-gold-btn" onClick={() => setActiveTab('subscription')}>
            <Crown size={15} />
            <span>{t('VIP тарифтерді көру', 'Смотреть VIP тарифы')}</span>
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="pg-vip-table">
            <thead>
              <tr>
                <th>{t('Функция', 'Функция')}</th>
                <th>{t('Тегін (Free)', 'Бесплатно (Free)')}</th>
                <th>VIP / Pro 👑</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>🔥 СТ Куратор (Али)</strong></td>
                <td>{t('3 минут тест-драйв (аптасына 1 рет)', '3 минуты тест-драйв (1 раз в неделю)')}</td>
                <td><strong>{t('5 минут әр 5 сағат сайын + басқа курстан база жүктеу!', '5 минут каждые 5 часов + загрузка баз любых курсов!')}</strong></td>
              </tr>
              <tr>
                <td><strong>📚 16 Пән (5–11 сынып · 566 §)</strong></td>
                <td>{t('Конспектілер + күніне 3 тест', 'Конспекты + 3 теста в день')}</td>
                <td><strong>{t('Шексіз тесттер, PDF-кітаптар және СТ', 'Безлимит тестов, PDF-книг и сдача СТ')}</strong></td>
              </tr>
              <tr>
                <td><strong>✦ SQUAD OMNI ЖИ</strong></td>
                <td>{t('Күніне 3 разбор + Автопилот', '3 разбора в день + Автопилот')}</td>
                <td><strong>{t('Шексіз Deep ✦ + фото-есептер', 'Приоритет Deep ✦ + фото-решатель')}</strong></td>
              </tr>
              <tr>
                <td><strong>🎙️ AI Радио 3D & Легенды 🃏</strong></td>
                <td>{t('1 сынақ эфир + күнделікті пак', '1 пробный эфир + базовые паки')}</td>
                <td><strong>{t('Күніне 3 эфир + Мифтік VIP паки (3%)', '3 эфира/день + Мифик паки (3% Galactic)')}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
