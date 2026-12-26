import React, { useState } from 'react';
import {
  Lock,
  ArrowRight,
  Mail,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { useApp, normalizeEmail } from '../context/AppContext';
import { inAppBrowserName } from '../lib/inAppBrowser';
import { useShellLanguage } from './shell/navigation';
import { getFriendlyAuthErrorMessage, AuthStage, AuthStageError } from '../lib/firebase';
import { AuthArt } from '../features/auth/AuthArt';
import { HERO_SETUP_PENDING } from '../features/auth/HeroSetup';
import { DEFAULT_ANIME_AVATAR } from '../features/avatars/animeAvatars';
import '../features/auth/auth.css';

const GoogleMark = () => (
  <svg className="w-5 h-5" aria-hidden="true" viewBox="0 0 24 24">
    <path
      fill="#EA4335"
      d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.1 8.9 5 12 5z"
    />
    <path
      fill="#4285F4"
      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
    />
    <path
      fill="#FBBC05"
      d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.4s.2-1.7.4-2.4L1.6 7.1C.6 9.1 0 10.5 0 12s.6 2.9 1.6 4.9l3.7-2.2z"
    />
    <path
      fill="#34A853"
      d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5L1.6 16.2C3.5 20.1 7.4 23 12 23z"
    />
  </svg>
);

const FacebookMark = () => (
  <svg className="w-5 h-5" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.326v21.348C0 23.403.597 24 1.326 24h11.495v-9.294H9.691v-3.622h3.13V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.403 24 24 23.403 24 22.674V1.326C24 .597 23.403 0 22.675 0z" />
  </svg>
);

export const AuthModal: React.FC<{initialMode?:'login'|'register'}> = ({initialMode='login'}) => {
  const {
    currentGroup,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    loginWithFacebook,
    resetPassword,
    retryProfileSetup,
    profileSetupError,
    isAuthenticated
  } = useApp();
  const [language] = useShellLanguage();
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [inApp] = useState(() => inAppBrowserName());
  const [linkCopied, setLinkCopied] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(DEFAULT_ANIME_AVATAR);
  const [inviteCode, setInviteCode] = useState(currentGroup?.inviteCode || 'KOKTUMA-26');
  const [invitedFromCode, setInvitedFromCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [stageError, setStageError] = useState<{
    stage: AuthStage;
    isAuthAccountCreated: boolean;
    message: string;
  } | null>(null);

  const avatars = ['🐺', '🦅', '🦁', '🐆', '🐎', '⚡', '🚀', '🎯', '👑', '🎓'];

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const codeParam = urlParams.get('join') || urlParams.get('code') || localStorage.getItem('ubt_pending_invite_code');
      if (codeParam) {
        const clean = codeParam.trim().toUpperCase();
        setInviteCode(clean);
        setInvitedFromCode(clean);
        setMode('register');
        localStorage.setItem('ubt_pending_invite_code', clean);
      }
    }
  }, []);

  const hasPendingProfileError = !!(stageError?.isAuthAccountCreated || profileSetupError);

  if (isAuthenticated && !hasPendingProfileError) {
    return null;
  }

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register' && !agreed) {
      setErrorMessage(t('Тіркелу үшін Пайдаланушы келісімі мен Құпиялылық саясатына келісуің керек', 'Для регистрации нужно согласиться с Пользовательским соглашением и Политикой конфиденциальности'));
      return;
    }
    setErrorMessage('');
    setSuccessMessage('');
    setStageError(null);
    setLoading(true);

    const cleanEmail = normalizeEmail(email);

    try {
      if (mode === 'login') {
        // Never trim or mutate password
        if (!cleanEmail || !password) {
          throw new AuthStageError('firebase', 'Email мен құпиясөзді толық енгізіңіз', {
            code: 'auth/invalid-credential',
            isAuthAccountCreated: false
          });
        }
        await loginWithEmail(cleanEmail, password);
      } else if (mode === 'register') {
        // Never trim or mutate password
        if (!cleanEmail || !password) {
          throw new AuthStageError('firebase', 'Email мен құпиясөзді толық енгізіңіз', {
            code: 'auth/invalid-credential',
            isAuthAccountCreated: false
          });
        }
        if (password.length < 6) {
          throw new AuthStageError('firebase', 'Құпиясөз кемінде 6 таңбадан тұруы керек', {
            code: 'auth/weak-password',
            isAuthAccountCreated: false
          });
        }
        // The hero name and avatar are chosen right after this, in HeroSetup.
        sessionStorage.setItem(HERO_SETUP_PENDING, '1');
        await registerWithEmail(cleanEmail, password, displayName.trim() || cleanEmail.split('@')[0], selectedAvatar, inviteCode.trim());
      } else if (mode === 'forgot') {
        if (!cleanEmail) {
          throw new AuthStageError('firebase', 'Email поштаңызды жазыңыз', {
            code: 'auth/invalid-email',
            isAuthAccountCreated: false
          });
        }
        await resetPassword(cleanEmail);
        setSuccessMessage(t('Құпиясөзді қалпына келтіру сілтемесі email-ге жіберілді!', 'Ссылка для восстановления пароля отправлена на email!'));
      }
    } catch (err: unknown) {
      sessionStorage.removeItem(HERO_SETUP_PENDING);
      const friendly = getFriendlyAuthErrorMessage(err);
      // Smooth UX: if user tried to register an existing email, auto-switch to Login tab
      if (mode === 'register' && /email-already-in-use/i.test(friendly.code)) {
        setMode('login');
      }
      setStageError(friendly);
      setErrorMessage(friendly.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRetryProfileSetup = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      await retryProfileSetup();
      setStageError(null);
      setSuccessMessage(t('Профиль сәтті бапталды! Қош келдің.', 'Профиль настроен! Добро пожаловать.'));
    } catch (err: unknown) {
      const friendly = getFriendlyAuthErrorMessage(err);
      setStageError(friendly);
      setErrorMessage(friendly.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setStageError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: unknown) {
      const friendly = getFriendlyAuthErrorMessage(err);
      setStageError(friendly);
      setErrorMessage(friendly.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookSignIn = async () => {
    setErrorMessage('');
    setStageError(null);
    setLoading(true);
    try {
      await loginWithFacebook();
    } catch (err: unknown) {
      const friendly = getFriendlyAuthErrorMessage(err);
      setStageError(friendly);
      setErrorMessage(friendly.message);
    } finally {
      setLoading(false);
    }
  };

  const copyOpenInSafariLink = () => {
    try {
      navigator.clipboard?.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {}
  };

  return (
    <div className="ax">
      <AuthArt registering={mode === 'register'} />
      <div className="ax-panel">
      <div className="ax-card space-y-4">
        <div className="relative">
          <h2 className="ax-title">{mode === 'register' ? t('Жаңа батыр, қош келдің!', 'Добро пожаловать, новый герой!') : mode === 'forgot' ? t('Құпиясөзді қалпына келтір', 'Восстанови пароль') : t('Қайта оралдың, батыр!', 'С возвращением, герой!')}</h2>
          <p className="ax-sub">{mode === 'register' ? t('Аккаунт аш, поштаңды раста, сосын аватар мен атыңды таңдайсың.', 'Создай аккаунт, подтверди почту, потом выбери аватар и имя.') : t('Сквадың сені күтіп тұр. Жолыңды жалғастыр.', 'Твой сквад ждёт. Продолжай путь.')}</p>

          {invitedFromCode && (
            <div className="mt-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm font-bold flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{t(`Досың сені «${invitedFromCode}» сквадына шақырды! Тіркеліп, бірге оқуды баста.`, `Друг пригласил тебя в сквад «${invitedFromCode}»! Зарегистрируйся и учитесь вместе.`)}</span>
            </div>
          )}
        </div>

        {mode !== 'forgot' && inApp && (
          <div className="p-3.5 rounded-2xl bg-sky-500/15 border border-sky-400/35 text-sky-100 space-y-2">
            <p className="text-xs font-bold leading-snug">
              {t(
                `Сен ${inApp} ішіндегі браузерде отырсың — мұнда Google/Facebook терезесі бұғатталады. Төменде пошта (Gmail / iCloud) арқылы 10 секундта кір немесе Safari/Chrome-да аш:`,
                `Ты открыл сайт внутри ${inApp} — встроенный браузер блокирует Google/Facebook. Войди по почте (Gmail / iCloud) ниже за 10 сек или открой в Safari/Chrome:`,
              )}
            </p>
            <button
              type="button"
              onClick={copyOpenInSafariLink}
              className="w-full py-2 px-3 rounded-xl bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/40 text-xs font-extrabold text-white transition-colors"
            >
              {linkCopied
                ? t('✓ Сілтеме көшірілді! Енді Safari-ге қой', '✓ Ссылка скопирована! Вставь её в Safari')
                : t('📋 Сілтемені көшіру (Safari-де ашу)', '📋 Скопировать ссылку (открыть в Safari)')}
            </button>
          </div>
        )}

        {mode !== 'forgot' && !inApp && (
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full min-h-[50px] px-4 bg-white text-slate-900 hover:bg-slate-100 rounded-2xl text-base font-extrabold flex items-center justify-center gap-3 shadow-lg transition-colors active:scale-[0.98] disabled:opacity-50"
            >
              <GoogleMark />
              {t('Google арқылы жалғастыру', 'Продолжить через Google')}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleFacebookSignIn}
              className="w-full min-h-[50px] px-4 bg-[#1877F2] text-white hover:bg-[#166FE5] rounded-2xl text-base font-extrabold flex items-center justify-center gap-3 shadow-lg transition-colors active:scale-[0.98] disabled:opacity-50"
            >
              <FacebookMark />
              {t('Facebook арқылы кіру', 'Войти через Facebook')}
            </button>
            <p className="text-xs text-slate-400 text-center leading-snug">
              {t('Бір батырма — аккаунт автоматты ашылады. Немесе төменде кез келген поштамен (Gmail, iCloud, Mail.ru) кір.', 'Одна кнопка — аккаунт создастся сам. Или войди ниже через любую почту (Gmail, iCloud, Mail.ru).')}
            </p>
            <div className="flex items-center gap-3" aria-hidden="true">
              <div className="flex-1 border-t border-slate-700/70" />
              <span className="text-xs text-slate-500 shrink-0">{t('немесе пошта арқылы (Gmail / iCloud)', 'или по почте (Gmail / iCloud)')}</span>
              <div className="flex-1 border-t border-slate-700/70" />
            </div>
          </div>
        )}

        {/* Mode Selector */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-800 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage('');
              setSuccessMessage('');
              setStageError(null);
            }}
            className={`py-2.5 text-sm font-bold rounded-xl transition-all ${
              mode === 'login' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('Кіру', 'Вход')}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage('');
              setSuccessMessage('');
              setStageError(null);
            }}
            className={`py-2.5 text-sm font-bold rounded-xl transition-all ${
              mode === 'register' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t('Тіркелу', 'Регистрация')}
          </button>
        </div>

        {/* Distinct Status: AUTH ACCOUNT CREATED vs PROFILE SETUP FAILED */}
        {hasPendingProfileError && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/40 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm uppercase tracking-wide">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('Аккаунт ашылды', 'Аккаунт создан')}</span>
            </div>
            <p className="text-sm text-amber-200/90 leading-relaxed">
              {stageError?.message || profileSetupError || t('Аккаунт ашылды, бірақ профиль сақталмады.', 'Аккаунт создан, но профиль не сохранился.')}
            </p>
            <button
              type="button"
              onClick={handleRetryProfileSetup}
              disabled={loading}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  {t('Бапталуда...', 'Настраиваем...')}
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  {t('Профильді қайта баптау', 'Настроить профиль заново')}
                </>
              )}
            </button>
          </div>
        )}

        {/* Error / Success alert */}
        {errorMessage && !hasPendingProfileError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-sm text-rose-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-2.5 text-sm text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <details className="ax-invite">
                <summary>{t('Шақыру коды бар ма?', 'Есть код приглашения?')}</summary>
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">
                  {t('Сквадқа шақыру коды', 'Код приглашения в сквад')}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    placeholder="KOKTUMA-26"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    autoComplete="off"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 font-mono text-sm font-bold text-amber-400 uppercase placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {t('Достарыңның тобына автоматты қосыласың', 'Ты автоматически попадёшь в группу друзей')} ({t('мысалы', 'например')}: {currentGroup?.inviteCode || 'KOKTUMA-26'})
                </p>
              </div>
              </details>
            </>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1">
              {t('Email пошта', 'Email')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com / @icloud.com"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="email"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-semibold text-slate-300">
                  {t('Құпиясөз', 'Пароль')}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setErrorMessage('');
                      setStageError(null);
                    }}
                    className="text-xs text-amber-400 hover:underline"
                  >
                    {t('Құпиясөзді ұмыттың ба?', 'Забыл пароль?')}
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'register' && (
            <label className="flex items-start gap-2.5 text-xs leading-snug text-slate-300 cursor-pointer">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required className="mt-0.5 w-4 h-4 accent-amber-500 shrink-0" />
              <span>
                {language === 'ru' ? (
                  <>Я прочитал(а) и принимаю <a href="/legal/terms.html" target="_blank" rel="noreferrer" className="underline text-amber-300">Пользовательское соглашение</a> и согласен(на) на обработку персональных данных по <a href="/legal/privacy.html" target="_blank" rel="noreferrer" className="underline text-amber-300">Политике конфиденциальности</a>. Если мне нет 18 лет, у меня есть согласие родителей (законного представителя).</>
                ) : (
                  <><a href="/legal/terms.html" target="_blank" rel="noreferrer" className="underline text-amber-300">Пайдаланушы келісімін</a> оқыдым және қабылдаймын, дербес деректерімді <a href="/legal/privacy.html" target="_blank" rel="noreferrer" className="underline text-amber-300">Құпиялылық саясатына</a> сәйкес өңдеуге келісемін. 18-ге толмасам, ата-анамның (заңды өкілімнің) келісімі бар.</>
                )}
              </span>
            </label>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                {t('Жүктелуде...', 'Загрузка...')}
              </>
            ) : mode === 'login' ? (
              <>
                {t('Штабқа кіру', 'Войти')} <ArrowRight className="w-4 h-4" />
              </>
            ) : mode === 'register' ? (
              <>
                {t('Аккаунт ашу', 'Создать аккаунт')} <Sparkles className="w-4 h-4" />
              </>
            ) : (
              <>{t('Сілтеме жіберу', 'Отправить ссылку')}</>
            )}
          </button>
        </form>

        {mode !== 'forgot' && (
          <div className="pt-2">
            <p className="text-[11px] leading-snug text-slate-400 text-center mt-2">
              {language === 'ru' ? (
                <>Продолжая, ты принимаешь <a href="/legal/terms.html" target="_blank" rel="noreferrer" className="underline text-slate-300">Пользовательское соглашение</a> и <a href="/legal/privacy.html" target="_blank" rel="noreferrer" className="underline text-slate-300">Политику конфиденциальности</a>.</>
              ) : (
                <>Жалғастыру арқылы <a href="/legal/terms.html" target="_blank" rel="noreferrer" className="underline text-slate-300">Пайдаланушы келісімі</a> мен <a href="/legal/privacy.html" target="_blank" rel="noreferrer" className="underline text-slate-300">Құпиялылық саясатын</a> қабылдайсың.</>
              )}
            </p>
          </div>
        )}

        {mode === 'forgot' && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMessage('');
                setSuccessMessage('');
                setStageError(null);
              }}
              className="text-sm text-slate-400 hover:text-white"
            >
              {t('← Кіру бөліміне қайту', '← Назад ко входу')}
            </button>
          </div>
        )}

        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center gap-2.5 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{t('Әр оқушының деректері Firebase Authentication арқылы шифрланып, қауіпсіз сақталады.', 'Данные каждого ученика хранятся зашифрованно и безопасно в Firebase Authentication.')}</span>
        </div>
      </div>
      </div>
    </div>
  );
};
