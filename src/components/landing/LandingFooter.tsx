import React, { useEffect, useRef, useState } from 'react';
import { InstallGuide } from '../shell/InstallGuide';

const COPY = {
  kk: {
    practice: 'Жаттығу', subjects: 'Пәндер', squad: 'SQUAD',
    links: [['Пәндер мен микро-сабақтар', 'subjects'], ['Тренажер', 'trainer'], ['Пробный ҰБТ', 'unt_class'], ['Апталық сынақ тестер', 'unt_class']],
    subjectLinks: ['Қазақстан тарихы', 'Математикалық сауаттылық', 'Математика', 'Физика', 'Химия', 'Биология'],
    tariffs: 'Тарифтер', install: 'Телефонға орнату', signIn: 'Кіру', top: 'Жоғары',
    docs: 'Құжаттар', terms: 'Пайдаланушы келісімі', privacy: 'Құпиялылық саясаты',
    note: 'ҰБТ SQUAD — ҰБТ-ға дайындалуға арналған тәуелсіз оқу платформасы. Ұлттық тестілеу орталығымен және ҒЖБМ-мен байланысы жоқ. Платформадағы тапсырмалар мен сынақтар — оқу материалы, ресми ҰБТ тапсырмалары емес.',
  },
  ru: {
    practice: 'Практика', subjects: 'Предметы', squad: 'SQUAD',
    links: [['Предметы и микроуроки', 'subjects'], ['Тренажёр', 'trainer'], ['Пробный ЕНТ', 'unt_class'], ['Еженедельные пробники', 'unt_class']],
    subjectLinks: ['История Казахстана', 'Математическая грамотность', 'Математика', 'Физика', 'Химия', 'Биология'],
    tariffs: 'Тарифы', install: 'Установить на телефон', signIn: 'Войти', top: 'Наверх',
    docs: 'Документы', terms: 'Пользовательское соглашение', privacy: 'Политика конфиденциальности',
    note: 'ҰБТ SQUAD — независимая учебная платформа для подготовки к ЕНТ. Не связана с Национальным центром тестирования и МНВО. Задания и пробники на платформе — учебные материалы, а не официальные задания ЕНТ.',
  },
};

/** Landing footer: link columns, then the wordmark with an answer bubble that gets filled once. */
export function LandingFooter({ language, onStart }: { language: 'kk' | 'ru'; onStart: () => void }) {
  const c = COPY[language];
  const ref = useRef<HTMLDivElement>(null);
  const [filled, setFilled] = useState(false);
  const [install, setInstall] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setFilled(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setFilled(true); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <footer className="lp-footer lp-footer--big">
      <div className="lp-wrap">
        <nav className="lpf-cols" aria-label={language === 'kk' ? 'Сайт картасы' : 'Карта сайта'}>
          <div>
            <h2>{c.practice}</h2>
            <ul>{c.links.map(([label, tab]) => <li key={label}><a href={`/?tab=${tab}`}>{label}</a></li>)}</ul>
          </div>
          <div>
            <h2>{c.subjects}</h2>
            <ul>{c.subjectLinks.map((s) => <li key={s}><a href="/?tab=subjects">{s}</a></li>)}</ul>
          </div>
          <div>
            <h2>{c.squad}</h2>
            <ul>
              <li><a href="/?tab=subscription">{c.tariffs}</a></li>
              <li><button type="button" onClick={() => setInstall(true)}>{c.install}</button></li>
              <li><button type="button" onClick={onStart}>{c.signIn}</button></li>
              <li><a href="#landing-top">{c.top}</a></li>
            </ul>
          </div>
          <div>
            <h2>{c.docs}</h2>
            <ul>
              <li><a href={`/legal/terms.html${language === 'ru' ? '#ru' : ''}`}>{c.terms}</a></li>
              <li><a href={`/legal/privacy.html${language === 'ru' ? '#ru' : ''}`}>{c.privacy}</a></li>
              <li><a href="mailto:squadubt@gmail.com">squadubt@gmail.com</a></li>
              <li><a href="tel:+77053541276">+7 705 354 12 76</a></li>
            </ul>
          </div>
        </nav>
        <div className="lpf-mark" ref={ref} data-filled={filled || undefined} aria-hidden="true">
          <span className="lpf-bubble" />
          <span className="lpf-word">ҰБТ SQUAD</span>
        </div>
        <div className="lpf-legal">
          <p>© {new Date().getFullYear()} ҰБТ SQUAD</p>
          <p>{c.note}</p>
        </div>
      </div>
      {install && <InstallGuide onClose={() => setInstall(false)} />}
    </footer>
  );
}
