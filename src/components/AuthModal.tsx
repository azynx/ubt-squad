import React, { useState } from 'react';
import {
  Lock,
  ArrowRight,
  Mail,
  User,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { useApp, normalizeEmail } from '../context/AppContext';
import { inAppBrowserName } from '../lib/inAppBrowser';
import { getFriendlyAuthErrorMessage, AuthStage, AuthStageError } from '../lib/firebase';
import { BrandGlyph } from './shell/BrandMark';

export const AuthModal: React.FC<{initialMode?:'login'|'register'}> = ({initialMode='login'}) => {
  const {
    currentGroup,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    resetPassword,
    retryProfileSetup,
    profileSetupError,
    isAuthenticated
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [inApp] = useState(() => inAppBrowserName());
  const [linkCopied, setLinkCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('🐺');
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
        if (!displayName.trim()) {
          throw new Error('Есіміңізді жазыңыз');
        }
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
        await registerWithEmail(cleanEmail, password, displayName.trim(), selectedAvatar, inviteCode.trim());
      } else if (mode === 'forgot') {
        if (!cleanEmail) {
          throw new AuthStageError('firebase', 'Email поштаңызды жазыңыз', {
            code: 'auth/invalid-email',
            isAuthAccountCreated: false
          });
        }
        await resetPassword(cleanEmail);
        setSuccessMessage('Құпиясөзді қалпына келтіру сілтемесі email-ге жіберілді!');
      }
    } catch (err: unknown) {
      const friendly = getFriendlyAuthErrorMessage(err);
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
      setSuccessMessage('Профиль сәтті бапталды! Штабқа қош келдіңіз.');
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
      setErrorMessage(friendly.message.includes('popup-closed-by-user') ? 'Кіру терезесі жабылды' : friendly.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        {/* Glow accent */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center space-y-2 relative">
          <BrandGlyph size={48} className="mx-auto text-slate-100" />
          <h2 className="b-display text-2xl text-white">ҰБТ SQUAD</h2>
          <p className="text-sm text-slate-400 max-w-xs mx-auto">
            Достардың жеке ҰБТ дайындық штабы. Әр оқушының өз қауіпсіз аккаунты мен прогресі сақталады.
          </p>

          {invitedFromCode && (
            <div className="mt-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm font-bold flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Досыңыз сізді «{invitedFromCode}» сквадына шақырды! Тіркеліп, бірге оқуды бастаңыз.</span>
            </div>
          )}
        </div>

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
            Кіру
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
            Тіркелу
          </button>
        </div>

        {/* Distinct Status: AUTH ACCOUNT CREATED vs PROFILE SETUP FAILED */}
        {hasPendingProfileError && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/40 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm uppercase tracking-wide">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>AUTH ACCOUNT CREATED</span>
            </div>
            <p className="text-sm text-amber-200/90 leading-relaxed">
              {stageError?.message || profileSetupError || 'Аккаунт Firebase жүйесінде ашылды, бірақ оқушы профилін сақтау кезінде кідіріс болды [auth:profile].'}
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
                  Бапталуда...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Профильді қайта баптау (Retry)
                </>
              )}
            </button>
          </div>
        )}

        {/* Error / Success alert */}
        {inApp && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-sm text-amber-200 space-y-2">
            <p>
              {inApp} ішінде Google арқылы кіру жұмыс істемейді. Пошта арқылы кір немесе сілтемені Safari не Chrome-да аш.
            </p>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(location.href);
                setLinkCopied(true);
              }}
              className="min-h-11 px-3 rounded-lg bg-amber-500 text-slate-950 font-bold"
            >
              {linkCopied ? 'Көшірілді' : 'Сілтемені көшіру'}
            </button>
          </div>
        )}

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
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">
                  Сіздің есіміңіз (Лақап атыңыз)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Мысалы: Батырхан, Айсұлу"
                    autoCorrect="off"
                    spellCheck={false}
                    autoComplete="name"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1.5">
                  Аватар таңдаңыз
                </label>
                <div className="grid grid-cols-5 gap-2 p-2 bg-slate-800/50 rounded-xl border border-slate-700/60">
                  {avatars.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setSelectedAvatar(av)}
                      className={`text-xl p-2 rounded-lg transition-transform hover:scale-110 flex items-center justify-center ${
                        selectedAvatar === av ? 'bg-amber-500/20 border-2 border-amber-500' : 'bg-slate-800/80'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">
                  Сквад шақыру коды (Қосылу үшін)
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
                  Достарыңыздың тобына автоматты қосыласыз (мысалы: {currentGroup?.inviteCode || 'KOKTUMA-26'})
                </p>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1">
              Email пошта
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ubt-squad@example.kz"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="email"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-semibold text-slate-300">
                  Құпиясөз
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
                    Құпиясөзді ұмыттыңыз ба?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-95 disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Жүктелуде...
              </>
            ) : mode === 'login' ? (
              <>
                Штабқа кіру <ArrowRight className="w-4 h-4" />
              </>
            ) : mode === 'register' ? (
              <>
                Аккаунт ашу және қосылу <Sparkles className="w-4 h-4" />
              </>
            ) : (
              <>Сілтеме жіберу</>
            )}
          </button>
        </form>

        {mode !== 'forgot' && (
          <div className="space-y-3 pt-2">
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-800 w-full" />
              <span className="bg-slate-900 px-3 text-xs text-slate-500 shrink-0">
                немесе
              </span>
            </div>

            {/* Google Sign In */}
            <button
              type="button"
              disabled={loading || !!inApp}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-3 transition-colors active:scale-95 disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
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
              Google арқылы кіру
            </button>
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
              ← Кіру бөліміне қайту
            </button>
          </div>
        )}

        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-center gap-2.5 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Firebase Authentication арқылы әрбір оқушының мәліметтері шифрланып, қауіпсіз сақталады.</span>
        </div>
      </div>
    </div>
  );
};
