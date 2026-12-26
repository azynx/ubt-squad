import React, { useState } from 'react';
import { Crown, Sparkles, CheckCircle2, Copy, Check, MessageCircle, ShieldCheck, HeartHandshake, X, Globe2, BookOpen, Brain, Zap } from 'lucide-react';

interface AlinurDjtPaywallProps {
  userEmail?: string;
  onRefreshAccess?: () => void;
  onClose?: () => void;
}

export const AlinurDjtPaywall: React.FC<AlinurDjtPaywallProps> = ({ userEmail, onRefreshAccess, onClose }) => {
  const [copied, setCopied] = useState(false);

  const kaspiNumber = '+7 778 782 7809';
  const adminContact = 'dalelhanali517@gmail.com';
  const whatsappUrl = `https://wa.me/77787827809?text=${encodeURIComponent(
    `Сәлеметсіз бе, Али! Мен ҰБТ SQUAD қолданбасындағы "Алинұр ДЖТ курсына" қатысу үшін 599 ₸ төлем жасадым. Менің поштам: ${userEmail || 'аккаунтым'}`
  )}`;

  const handleCopy = () => {
    navigator.clipboard.writeText('87787827809');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 relative">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-6 z-20 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title="Жабу"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Hero Card */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-amber-500/30 p-6 sm:p-10 shadow-2xl shadow-amber-500/10 text-center">
        <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 transform -translate-x-8 translate-y-8 w-64 h-64 bg-yellow-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-5">
          <Globe2 className="w-4 h-4 text-amber-400" />
          <span>Премиум курс • ҰБТ Дүниежүзі тарихы (ДЖТ)</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          «Алинұр <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-200">ДЖТ курсы</span>»
        </h1>

        <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
          Дүниежүзі тарихын басынан соңына дейін түсінікті хронологиялық кезеңдермен, Duolingo стиліндегі интерактивті деңгейлермен және флэш-карталармен жеңіл меңгеріңіз.
        </p>

        {/* Course Features Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left mb-8">
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-amber-400 font-bold flex items-center gap-2 mb-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>4 Хронологиялық кезең</span>
            </div>
            <p className="text-xs text-slate-400">
              Ежелгі дүние, Орта ғасырлар, Жаңа заман және Қазіргі заман тарихы ретімен жіктелген.
            </p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-amber-400 font-bold flex items-center gap-2 mb-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Duolingo жүйесі & Деңгейлер</span>
            </div>
            <p className="text-xs text-slate-400">
              Әр тақырып қадам-қадаммен ашылады: жұлдыздар, XP ұпайлары және жүрекшелер жүйесі.
            </p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-amber-400 font-bold flex items-center gap-2 mb-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>ҰБТ сұрақтары & Тұзақтар</span>
            </div>
            <p className="text-xs text-slate-400">
              Әр сұрақтың ресми түсініктемесі және тестілеуде жиі шатастыратын тұзақтар талданған.
            </p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-amber-400 font-bold flex items-center gap-2 mb-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>🃏 Интерактивті флэш-карталар</span>
            </div>
            <p className="text-xs text-slate-400">
              Маңызды даталар, тарихи тұлғалар, бітім шарттарын есте сақтау тренажеры.
            </p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-amber-400 font-bold flex items-center gap-2 mb-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>📜 Түйінді конспекттер</span>
            </div>
            <p className="text-xs text-slate-400">
              Артық сөзсіз тек ҰБТ-ға қажетті фактілер, кестелер мен басты оқиғалар жинағы.
            </p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4">
            <div className="text-amber-400 font-bold flex items-center gap-2 mb-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>🔥 Өмірлік қолжетімділік</span>
            </div>
            <p className="text-xs text-slate-400">
              Бір реттік символикалық төлеммен курсқа шектеусіз мерзімге толық кіру құқығы.
            </p>
          </div>
        </div>

        {/* Pricing / Payment Box */}
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/20 to-amber-500/10 border border-amber-500/40 rounded-3xl p-6 sm:p-8 max-w-xl mx-auto shadow-inner">
          <div className="inline-flex items-center gap-2 text-amber-300 font-semibold text-sm mb-2">
            <HeartHandshake className="w-5 h-5 text-amber-400" />
            <span>Символикалық қолдау (Төлем)</span>
          </div>

          <div className="text-3xl sm:text-4xl font-extrabold text-white mb-2">
            599 ₸ <span className="text-base font-normal text-slate-300">/ өмірлік қолжетімділік</span>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 mb-6">
            Сервер мен оқу материалдарын қолдау үшін жасалатын бір реттік төлем. Төлем жасаған соң Kaspi чегін WhatsApp арқылы админге жіберіңіз — рұқсат дереу беріледі.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
            <button
              onClick={handleCopy}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold border border-slate-600 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
              <span>{copied ? 'Көшірілді!' : `Kaspi: ${kaspiNumber}`}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp арқылы растау</span>
            </a>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Курс кураторының поштасы: {adminContact}</span>
          </div>
        </div>

        {onRefreshAccess && (
          <div className="mt-6">
            <button
              onClick={onRefreshAccess}
              className="text-xs text-amber-400 hover:text-amber-300 underline font-medium transition-colors"
            >
              Төлем жасадым, қолжетімділікті тексеру
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
