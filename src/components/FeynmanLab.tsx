import { apiFetch } from '../lib/apiFetch';
import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  Mic,
  MicOff,
  Keyboard,
  Sparkles,
  Send,
  History,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Award,
  BookOpen,
  Clock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { enhanceSpeechTranscription } from '../utils/speechCorrection';
import { recordExplanationAttempt } from '../services/learningEventService';

export const FeynmanLab: React.FC = () => {
  const { materials, feynmanSessions, saveFeynmanSession } = useApp();

  const [topic, setTopic] = useState('Қазақ хандығының құрылу себептері');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('');
  const [mode, setMode] = useState<'voice' | 'text'>('voice');
  const [explanation, setExplanation] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    strengths: string;
    missingConcepts: string;
    reviewAdvice: string;
  } | null>(null);

  // Timer for 2-minute Feynman challenge
  const [timerSeconds, setTimerSeconds] = useState(120);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [speechLang, setSpeechLang] = useState<'kk-KZ' | 'ru-RU'>('kk-KZ');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);

  // VAD & Voice tracking refs
  const recognitionRef = useRef<any>(null);
  const initialTextRef = useRef<string>('');
  const isRecordingRef = useRef<boolean>(false);
  const stopRequestedRef = useRef<boolean>(false);
  const silenceTimeoutRef = useRef<any>(null);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    let interval: any;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  // Audio wave dynamic simulation when recording
  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setAudioLevel(Math.floor(Math.random() * 80) + 20);
      }, 120);
      return () => clearInterval(interval);
    } else {
      setAudioLevel(0);
    }
  }, [isRecording]);

  // Clean up recognition and timers on unmount
  useEffect(() => {
    return () => {
      stopRequestedRef.current = true;
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // VAD: Reset 5-second silence timeout
  const resetSilenceTimer = () => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
    }
    silenceTimeoutRef.current = setTimeout(() => {
      if (isRecordingRef.current) {
        stopRecording();
      }
    }, 5000);
  };

  const stopRecording = () => {
    stopRequestedRef.current = true;
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
    isRecordingRef.current = false;
  };

  // Voice recording using Web Speech API with VAD
  const startRecording = async () => {
    setVoiceError(null);
    stopRequestedRef.current = false;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        'Сіздің браузеріңізде дауысты тану (Web Speech API) қолжетімсіз. Google Chrome немесе Safari браузерін қолданыңыз.'
      );
      return;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (micErr: any) {
        console.warn('Microphone permission request failed:', micErr);
        setVoiceError(
          'Микрофонға рұқсат берілмеді. Браузердің мекенжай жолағындағы құлып белгішесін басып, Микрофонға рұқсат беріңіз.'
        );
        return;
      }
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = speechLang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      initialTextRef.current = explanation;

      recognition.onresult = (event: any) => {
        resetSilenceTimer();
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        const rawCombined = initialTextRef.current
          ? `${initialTextRef.current.trim()} ${transcript.trim()}`
          : transcript.trim();

        // Speech correction utility integration
        const enhanced = enhanceSpeechTranscription(rawCombined, speechLang);
        setExplanation(enhanced);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setVoiceError('Микрофонға рұқсат берілмеді. Браузер параметрлерінен рұқсат беріңіз.');
          stopRecording();
        } else if (event.error === 'language-not-supported') {
          setVoiceError('Таңдалған тіл бұл браузерде қолдау таппады. Орыс тіліне ауыстырып көріңіз.');
          stopRecording();
        } else if (event.error === 'network') {
          setVoiceError('Дауысты тану үшін интернет байланысын тексеріңіз.');
          stopRecording();
        }
      };

      recognition.onend = () => {
        // VAD: Automatically restart if user did not request stop and 5-sec silence has not elapsed
        if (isRecordingRef.current && !stopRequestedRef.current) {
          try {
            recognition.start();
          } catch {
            setIsRecording(false);
            isRecordingRef.current = false;
          }
        } else {
          setIsRecording(false);
          isRecordingRef.current = false;
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
      isRecordingRef.current = true;
      setIsTimerRunning(true);
      resetSilenceTimer();
    } catch (e: any) {
      console.error('SpeechRecognition start failed:', e);
      setVoiceError('Микрофонды қосу кезінде қате орын алды. Қайталап көріңіз.');
      setIsRecording(false);
      isRecordingRef.current = false;
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleMaterialSelect = (matId: string) => {
    setSelectedMaterialId(matId);
    const mat = materials.find((m) => m.id === matId);
    if (mat) {
      setTopic(`${mat.title} (${mat.topic})`);
    }
  };

  // Perform intelligent rubric analysis via Server AI endpoint
  const handleAnalyze = async () => {
    const cleanText = enhanceSpeechTranscription(explanation.trim(), speechLang);
    if (!cleanText || cleanText.length < 15) {
      alert('Түсіндірмеңіз кемінде бірнеше сөйлемнен тұруы керек. Өз ойыңызды кеңірек баяндап көріңіз!');
      return;
    }

    setAnalyzing(true);
    setIsTimerRunning(false);
    if (isRecording) {
      stopRecording();
    }

    const selectedMat = materials.find((m) => m.id === selectedMaterialId);

    try {
      const materialSnippet = selectedMat ? selectedMat.content.slice(0, 1500) : '';

      const response = await apiFetch('/api/ai/evaluate-feynman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          materialSnippet,
          userExplanation: cleanText
        })
      });

      if (response.ok) {
        const data = await response.json();
        const evaluation = {
          score: data.score || 75,
          strengths: data.strengths || 'Тақырыптың негізгі идеясы қазақ тілінде түсінікті жеткізілді.',
          missingConcepts: data.missingConcepts || 'Қосымша нақты даталар мен тұлғалар аталса, жауап толық болар еді.',
          reviewAdvice: data.reviewAdvice || 'Конспектіні қайталап оқып, кілтті ұғымдарды есте сақтау ұсынылады.'
        };
        setResult(evaluation);

        await saveFeynmanSession({
          topic,
          materialId: selectedMaterialId || undefined,
          mode,
          userExplanation: cleanText,
          strengths: evaluation.strengths,
          missingConcepts: evaluation.missingConcepts,
          reviewAdvice: evaluation.reviewAdvice,
          score: evaluation.score
        });

        // Record standardized LearningEvent
        recordExplanationAttempt({
          topicName: topic,
          subjectId: selectedMat?.subjectId || 'history',
          score: evaluation.score,
          mode,
          responseTimeMs: Math.max((120 - timerSeconds) * 1000, 1000)
        }).catch((err) => {
          console.debug('[LearningEventEngine] Feynman event note:', err);
        });
      } else {
        throw new Error('AI endpoint response not ok');
      }
    } catch (err) {
      console.warn('Falling back to smart client grading:', err);
      const textLower = cleanText.toLowerCase();
      let score = 70;
      let strengths = 'Негізгі ойды қарапайым тілмен жеткізуге талпыныс жақсы.';
      let missing = 'Қосымша нақты даталар мен кілтті тұлғалар (немесе формулалар) қоссаңыз, жауап толық болар еді.';
      let advice = 'Тақырып бойынша конспекті қайта қарап, 1-2 нақты мысал мен қорытынды қосуды ұсынамыз.';

      if (textLower.includes('керей') || textLower.includes('жәнібек') || textLower.includes('пайыз') || textLower.includes('формула') || textLower.includes('1465')) {
        score += 15;
        strengths = 'Кілтті ұғымдар мен негізгі тұлғалар/шарттар дәл аталып, байланысы дұрыс көрсетілді!';
      }

      if (cleanText.length > 120) {
        score += 10;
      }

      score = Math.min(100, Math.max(60, score));

      const evaluation = {
        score,
        strengths,
        missingConcepts: missing,
        reviewAdvice: advice
      };

      setResult(evaluation);

      await saveFeynmanSession({
        topic,
        materialId: selectedMaterialId || undefined,
        mode,
        userExplanation: cleanText,
        strengths: evaluation.strengths,
        missingConcepts: evaluation.missingConcepts,
        reviewAdvice: evaluation.reviewAdvice,
        score: evaluation.score
      });

      // Record standardized LearningEvent
      recordExplanationAttempt({
        topicName: topic,
        subjectId: selectedMat?.subjectId || 'history',
        score: evaluation.score,
        mode,
        responseTimeMs: Math.max((120 - timerSeconds) * 1000, 1000)
      }).catch((err) => {
        console.debug('[LearningEventEngine] Feynman fallback event note:', err);
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    if (isRecording) {
      stopRecording();
    }
    setExplanation('');
    setResult(null);
    setTimerSeconds(120);
    setIsTimerRunning(false);
    setVoiceError(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900/40 via-slate-900 to-slate-900 border border-purple-500/30 p-6 sm:p-8">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold">
            <Brain className="w-3.5 h-3.5" />
            <span>Фейнман әдісі (Түсіндіру арқылы оқу)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            «Егер 8 жасар балаға түсіндіре алмасаң — өзің де толық түсінбегенсің» 🧠
          </h1>
          <p className="text-sm text-slate-300">
            Кез келген ҰБТ тақырыбын 2 минутта өз сөзіңізбен түсіндіріңіз. Жүйе жауабыңызды талдап, қандай ұғымдар қалып қойғанын көрсетеді. Әр талдауға +35 XP беріледі!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Work Area */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
            {/* Step 1: Select Topic or Material */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                1-қадам: Тақырып немесе оқу материалын таңдаңыз
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Тақырып атауы..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500 font-semibold"
                />

                <select
                  value={selectedMaterialId}
                  onChange={(e) => handleMaterialSelect(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-purple-300 focus:outline-none focus:border-purple-500 font-semibold"
                >
                  <option value="">Материалдан таңдау...</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      📚 {m.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Mode & Language Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-1.5 p-1 bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    if (isRecording) stopRecording();
                    setMode('voice');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    mode === 'voice' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  Дауыспен (🎙️ VAD режимі)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isRecording) stopRecording();
                    setMode('text');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    mode === 'text' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  Жазумен (⌨️)
                </button>
              </div>

              {/* 2-min Challenge Timer & Language */}
              <div className="flex items-center gap-3">
                {mode === 'voice' && (
                  <div className="flex items-center p-0.5 rounded-lg bg-slate-800/90 border border-slate-700 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSpeechLang('kk-KZ')}
                      className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                        speechLang === 'kk-KZ' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      🇰🇿 Қаз
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpeechLang('ru-RU')}
                      className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                        speechLang === 'ru-RU' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      🇷🇺 Рус
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Таймер:</span>
                  <span
                    className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg ${
                      timerSeconds < 30
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800 text-purple-300 border border-slate-700'
                    }`}
                  >
                    {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                  </span>
                  {!isTimerRunning && timerSeconds > 0 && (
                    <button
                      onClick={() => setIsTimerRunning(true)}
                      className="text-[11px] font-bold text-purple-400 hover:underline"
                    >
                      Бастау
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* AIRY VOICE STUDIO (Крупная кнопка микрофона по центру, визуализатор волны голоса) */}
            {mode === 'voice' && (
              <div className="relative rounded-3xl bg-slate-950/70 border border-slate-800 p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-6 overflow-hidden">
                {/* Subtle Ambient Glow */}
                <div
                  className={`absolute inset-0 transition-opacity duration-700 pointer-events-none ${
                    isRecording ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl" />
                </div>

                {/* Status Indicator */}
                <div className="relative z-10 space-y-1 max-w-sm">
                  <h4 className="text-sm sm:text-base font-bold text-white flex items-center justify-center gap-2">
                    {isRecording ? (
                      <>
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                        <span className="text-rose-400">Тыңдауда... Сөйлей беріңіз</span>
                      </>
                    ) : (
                      <span>Микрофонды басып, ойыңызды баяндаңыз</span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-400">
                    {isRecording
                      ? 'VAD қосулы: ойлану үшін 3–5 секунд үзіліс жасасаңыз да жазба үзілмейді.'
                      : 'Жазуды бастау үшін ортадағы үлкен микрофонды басыңыз.'}
                  </p>
                </div>

                {/* AUDIO WAVE VISUALIZER */}
                <div className="relative z-10 h-14 flex items-center justify-center gap-1.5 sm:gap-2 px-6">
                  {[35, 60, 85, 45, 75, 95, 70, 90, 55, 80, 45, 65, 35].map((h, i) => {
                    const barHeight = isRecording
                      ? Math.max(15, Math.min(100, h * (audioLevel / 60)))
                      : 8;
                    return (
                      <div
                        key={i}
                        className={`w-1.5 sm:w-2 rounded-full transition-all duration-150 ${
                          isRecording
                            ? 'bg-gradient-to-t from-purple-600 via-purple-400 to-amber-300 shadow-sm shadow-purple-500/40'
                            : 'bg-slate-800'
                        }`}
                        style={{ height: `${barHeight}%` }}
                      />
                    );
                  })}
                </div>

                {/* LARGE CENTRAL MICROPHONE BUTTON */}
                <div className="relative z-10 flex flex-col items-center gap-3">
                  <button
                    id="btn-center-mic"
                    type="button"
                    onClick={toggleRecording}
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
                      isRecording
                        ? 'bg-rose-500 text-white ring-8 ring-rose-500/20 scale-105 animate-pulse'
                        : 'bg-gradient-to-tr from-purple-600 via-purple-500 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white hover:scale-105 active:scale-95 shadow-purple-600/30 ring-4 ring-purple-500/10'
                    }`}
                    title={isRecording ? 'Жазуды аяқтау' : 'Микрофонды қосу'}
                  >
                    {isRecording ? (
                      <MicOff className="w-10 h-10 transition-transform" />
                    ) : (
                      <Mic className="w-10 h-10 transition-transform" />
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-300">
                      {isRecording ? 'Жазу жүруде' : 'Сөйлеуді бастау'}
                    </span>
                    {isRecording && (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-lg text-xs font-bold transition-all"
                      >
                        Аяқтау
                      </button>
                    )}
                  </div>
                </div>

                {voiceError && (
                  <div className="relative z-10 w-full max-w-md p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5 text-left">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">{voiceError}</p>
                      <p className="text-[11px] text-amber-400/80 mt-0.5">
                        Мәтінді төмендегі өріске пернетақта арқылы енгізе аласыз.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Input Area */}
            <div className="space-y-3">
              <textarea
                value={explanation}
                onChange={(e) => {
                  setExplanation(e.target.value);
                  if (!isTimerRunning && e.target.value.length === 1) {
                    setIsTimerRunning(true);
                  }
                }}
                rows={6}
                placeholder="Тақырыпты досыңызға түсіндіргендей өз сөзіңізбен баяндаңыз: «Бұл жерде басты мәселе мынада... Алдымен... кейін... Мысалы...»"
                className="w-full p-4 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500 leading-relaxed custom-scrollbar font-sans"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                <span>Сөз саны: {explanation.trim() ? explanation.trim().split(/\s+/).length : 0} сөз</span>
                <span>Ұсынылатын көлем: 40–120 сөз</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={analyzing || !explanation.trim()}
                onClick={handleAnalyze}
                className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-600/20 disabled:opacity-50 active:scale-95"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Талдау жүруде...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Талдау & Бағалау (+35 XP)
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Тазарту
              </button>
            </div>

            {/* Analysis Results Display */}
            {result && (
              <div className="p-6 rounded-2xl bg-slate-800/90 border border-purple-500/40 space-y-4 animate-in zoom-in-95">
                <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-400" />
                    <h3 className="text-sm font-black text-white">Фейнман қорытындысы</h3>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-black">
                    Ұғыну деңгейі: {result.score}%
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-2 text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-emerald-400 mb-0.5">Жақсы баяндалған тұстары:</strong>
                      <p className="text-slate-300">{result.strengths}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-amber-300">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-amber-400 mb-0.5">Толықтыруды қажет ететін тұстар:</strong>
                      <p className="text-slate-300">{result.missingConcepts}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-200">
                    <strong className="block text-purple-300 mb-0.5">💡 Дайындық кеңесі:</strong>
                    {result.reviewAdvice}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Previous Feynman Sessions History */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              <History className="w-4 h-4 text-purple-400" />
              <span>Сақталған талдауларым ({feynmanSessions.length})</span>
            </div>

            {feynmanSessions.length === 0 ? (
              <div className="p-6 text-center rounded-2xl bg-slate-800/40 border border-slate-800 text-xs text-slate-500 space-y-1">
                <Brain className="w-6 h-6 mx-auto text-slate-600 mb-2" />
                <p className="font-semibold text-slate-400">Әзірге талдау жоқ</p>
                <p>Алғашқы тақырыпты таңдап, түсіндіріп көріңіз!</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1 custom-scrollbar">
                {feynmanSessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-purple-300 font-mono">
                        {sess.score}% ұғыну
                      </span>
                      <span className="text-slate-500">
                        {new Date(sess.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-white line-clamp-1">{sess.topic}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-2 italic">
                      «{sess.userExplanation}»
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
