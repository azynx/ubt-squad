import type { ContentAvailability, HubLanguage, LearningAction } from "./types";
export const actionLabels: Record<LearningAction, { kk: string; ru: string }> =
  {
    learn: { kk: "Үйрену", ru: "Разобраться" },
    apply: { kk: "Қолдану", ru: "Применить" },
    transfer: { kk: "Жаңа жағдайда", ru: "Перенести" },
    recall: { kk: "Еске түсіру", ru: "Вспомнить" },
    challenge: { kk: "Сынақ", ru: "Вызов" },
  };
export const availabilityLabels: Record<
  ContentAvailability,
  { kk: string; ru: string }
> = {
  available: { kk: "Бастапқы материал бар", ru: "Есть стартовый материал" },
  partial: { kk: "Ішінара дайын", ru: "Частично доступно" },
  needs_review: { kk: "Тексерілуде", ru: "На проверке" },
  unavailable: { kk: "Дайындалып жатыр", ru: "Готовится" },
};
export const knowledgeLabels = {
  unseen: { kk: "Әлі зерттелмеген", ru: "Ещё не изучено" },
  insufficient: { kk: "Дерек жеткіліксіз", ru: "Недостаточно данных" },
  learning: { kk: "Үйренуде", ru: "В процессе" },
  unstable: { kk: "Тұрақсыз", ru: "Нестабильно" },
  proven: { kk: "Дәлелденген", ru: "Доказано" },
  review_due: { kk: "Қайталау қажет", ru: "Пора повторить" },
};
export const tr = (language: HubLanguage, kk: string, ru: string) =>
  language === "kk" ? kk : ru;
