import React from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { usePro } from '../unt/gate';
import {
  LEGENDS_CATALOG,
  computeAvailablePacks,
  loadLegendStore,
} from './legendsData';
import { LegendCardView } from './LegendCardView';

export const ProfileLegendShowcase: React.FC = () => {
  const { currentUser, setActiveTab } = useApp();
  const [language] = useShellLanguage();
  const { pro } = usePro();
  const tr = (kk: string, ru: string) => (language === 'kk' ? kk : ru);

  const store = loadLegendStore(currentUser?.id);
  const todayStr = new Date().toISOString().slice(0, 10);
  const unclaimed = computeAvailablePacks({
    store,
    todayStr,
    streak: currentUser?.streak || 0,
    totalQuestions: currentUser?.totalQuestions || 0,
    pro,
  });

  const pinnedIds =
    Array.isArray((currentUser as any)?.legendShowcase) && (currentUser as any).legendShowcase.length > 0
      ? ((currentUser as any).legendShowcase as string[])
      : store.showcaseIds;

  const showcaseCards = pinnedIds
    .map((id) => LEGENDS_CATALOG.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .slice(0, 3);

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-slate-950 via-[#150e2b] to-slate-900 border border-violet-500/35 shadow-xl text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
            <Sparkles size={13} /> {tr('ЛЕГЕНДАЛАР ВИТРИНАСЫ', 'ВИТРИНА ЛЕГЕНД ПРОФИЛЯ')}
          </div>
          <h3 className="text-lg sm:text-xl font-black m-0 mt-0.5">
            {tr('Сенің топ-3 тарихи және ғылым аңыздарың', 'Твой звёздный состав легенд')}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('legends_gacha')}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs sm:text-sm cursor-pointer hover:brightness-110 transition"
        >
          {unclaimed.length > 0
            ? tr(`🃏 ${unclaimed.length} тегін пак ашу`, `🃏 Открыть паки (${unclaimed.length})`)
            : tr('🃏 Коллекцияға өту', '🃏 Открыть коллекцию')}
        </button>
      </div>

      {showcaseCards.length > 0 ? (
        <div className="flex flex-wrap justify-center sm:justify-start gap-3">
          {showcaseCards.map((card) => {
            const owned = store.owned[card.id];
            return (
              <LegendCardView
                key={card.id}
                card={card}
                lang={language}
                size="sm"
                stars={owned?.stars || 1}
                copies={owned?.copies || 1}
                pinned
                onClick={() => setActiveTab('legends_gacha')}
              />
            );
          })}
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-slate-900/75 border border-dashed border-amber-400/45 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-300 m-0">
            {tr(
              'Сенде 2 бастаушы + 1 күнделікті тегін бустер-пак дайын тұр! Қасым хан, Әл-Фараби немесе Эйнштейн картасын шығарып ал!',
              'Тебя ждут бесплатные стартовые бустер-паки! Выбей Касым хана, Аль-Фараби, Томирис или Эйнштейна и поставь на витрину!',
            )}
          </p>
        </div>
      )}
    </div>
  );
};
