// One place for everything commercial about the IELTS course.

/** One-time price in tenge. Change it here; every screen reads this value. */
export const IELTS_PRICE_KZT = 1990;

/** Payment goes the same way as the other author courses: Kaspi transfer, receipt in WhatsApp. */
export const IELTS_KASPI_DISPLAY = '+7 778 782 7809';
export const IELTS_KASPI_COPY = '87787827809';
export const IELTS_WHATSAPP = '77787827809';

/** AI examiner checks a signed-in learner gets before buying (enforced on the server). */
export const IELTS_FREE_AI_CHECKS = 2;

export const formatPrice = (value: number) => `${value.toLocaleString('ru-RU').replace(/ /g, ' ')} ₸`;
