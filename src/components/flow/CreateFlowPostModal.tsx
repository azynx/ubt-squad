import React, { useState, useRef } from 'react';
import {
  X,
  Plus,
  HelpCircle,
  Calculator,
  CheckSquare,
  Globe,
  Users,
  Lock,
  Sparkles,
  Music,
  CheckCircle2,
  AlertTriangle,
  Search,
  MessageSquare,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import { FlowPost, FlowVisibility, FlowPostType } from '../../types/flow';
import { createFlowPost } from '../../services/flowService';
import { SQUAD_SOUNDS_CATALOG } from '../../services/musicService';
import { useApp } from '../../context/AppContext';

interface CreateFlowPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated: (post: FlowPost) => void;
}

export const CreateFlowPostModal: React.FC<CreateFlowPostModalProps> = ({
  isOpen,
  onClose,
  onPostCreated
}) => {
  const { currentUser, currentGroup, addXpNotification, triggerCelebration } = useApp();
  const planLines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean).slice(0, 7);

  const [postType, setPostType] = useState<
    'test' | 'problem' | 'true_false' | 'find_mistake' | 'ask' | 'thought' | 'plan' | 'topic'
  >('test');
  const [planText, setPlanText] = useState('');

  const [subjectId, setSubjectId] = useState<'math' | 'history' | 'djt' | 'general'>('math');
  const [topicName, setTopicName] = useState('');
  const [questionText, setQuestionText] = useState('');

  // 4 options for 'test' or 'find_mistake'
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState<'A' | 'B' | 'C' | 'D'>('A');

  // For 'problem'
  const [problemSolution, setProblemSolution] = useState('');

  // For 'true_false'
  const [trueFalseCorrect, setTrueFalseCorrect] = useState<'A' | 'B'>('A'); // A = Дұрыс, B = Қате

  // Music Selection (SQUAD SOUNDS ONLY)
  const [selectedMusicId, setSelectedMusicId] = useState<string>('squad_lofi_focus');

  const [explanation, setExplanation] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [visibility, setVisibility] = useState<FlowVisibility>('public');

  // Optional image attachment (diagram / math illustration)
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Тек сурет файлдары рұқсат етілген.');
      return;
    }

    setIsUploadingImage(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 1000;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setImageUrl(dataUrl);
        }
        setIsUploadingImage(false);
      };
      img.onerror = () => {
        setIsUploadingImage(false);
        setErrorMsg('Суретті оқу мүмкін болмады.');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const subjectNames: Record<string, string> = {
    math: 'Математикалық сауаттылық',
    history: 'Қазақстан тарихы',
    djt: 'Дүниежүзі тарихы',
    general: 'Жалпы логика & Сауаттылық'
  };

  const planSteps = planLines(planText);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!questionText.trim()) {
      setErrorMsg('Мәтінді толық жазыңыз.');
      return;
    }

    if (postType === 'test') {
      if (!optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim()) {
        setErrorMsg('Тестке 4 нұсқаны толық жазыңыз (A, B, C, D).');
        return;
      }
    } else if (postType === 'problem') {
      if (!problemSolution.trim()) {
        setErrorMsg('Есептің толық шешу жолын жазыңыз.');
        return;
      }
    } else if (postType === 'find_mistake') {
      if (!optionA.trim() || !optionB.trim()) {
        setErrorMsg('Кем дегенде 2 нұсқа (қадам) жазыңыз.');
        return;
      }
    } else if (postType === 'plan' && planSteps.length < 2) {
      setErrorMsg('Жоспарға кемінде 2 қадам жазыңыз: әр қадам жаңа жолдан.');
      return;
    }

    setSubmitting(true);
    try {
      const parsedTags = tagsInput
        .split(/[,\s]+/)
        .filter((t) => t.trim().length > 0)
        .map((t) => (t.startsWith('#') ? t : `#${t}`));

      const defaultTag =
        subjectId === 'math' ? '#матсауат' : subjectId === 'history' ? '#тарих' : '#ент2026';
      if (!parsedTags.includes(defaultTag)) {
        parsedTags.unshift(defaultTag);
      }

      let finalOptions: { id: 'A' | 'B' | 'C' | 'D'; text: string }[] = [];
      let finalCorrect: 'A' | 'B' | 'C' | 'D' | string = correctAnswer;

      if (postType === 'test') {
        finalOptions = [
          { id: 'A', text: optionA.trim() },
          { id: 'B', text: optionB.trim() },
          { id: 'C', text: optionC.trim() },
          { id: 'D', text: optionD.trim() }
        ];
        finalCorrect = correctAnswer;
      } else if (postType === 'true_false') {
        finalOptions = [
          { id: 'A', text: 'Дұрыс' },
          { id: 'B', text: 'Қате' }
        ];
        finalCorrect = trueFalseCorrect;
      } else if (postType === 'find_mistake') {
        finalOptions = [
          { id: 'A', text: optionA.trim() || '1-қадам' },
          { id: 'B', text: optionB.trim() || '2-қадам' },
          { id: 'C', text: optionC.trim() || '3-қадам' },
          { id: 'D', text: optionD.trim() || 'Қате жоқ' }
        ];
        finalCorrect = correctAnswer;
      } else if (postType === 'problem') {
        finalOptions = [
          { id: 'A', text: 'Шешімін қарау' },
          { id: 'B', text: 'Талқылау' }
        ];
        finalCorrect = 'A';
      } else if (postType === 'ask' || postType === 'thought' || postType === 'plan' || postType === 'topic') {
        finalOptions = [];
        finalCorrect = '';
      }

      const cleanUsername = currentUser.username
        ? `@${currentUser.username.replace('@', '')}`
        : `@${currentUser.name.toLowerCase().replace(/[^a-z0-9_]/g, '')}`;

      const result = await createFlowPost({
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorUsername: cleanUsername,
        authorAvatar: currentUser.avatar || '🐺',
        authorBio: currentUser.bio?.trim() || currentUser.statusText?.trim() || null,
        type: postType,
        subjectId,
        subjectName: subjectNames[subjectId],
        topicId: topicName.trim().toLowerCase().replace(/\s+/g, '_') || 'general',
        topicName: topicName.trim() || 'Жалпы тақырып',
        questionText: questionText.trim(),
        options: finalOptions,
        correctAnswer: finalCorrect,
        explanation: explanation.trim() || 'Түсіндірме қосылмаған.',
        problemSolution: problemSolution.trim() || null,
        planItems: postType === 'plan' ? planSteps : null,
        musicTrackId: selectedMusicId || 'squad_lofi_focus',
        imageUrl: imageUrl && imageUrl.trim() ? imageUrl.trim() : null,
        tags: parsedTags,
        visibility,
        squadId: currentGroup?.id || null,
        squadName: currentGroup?.name || null
      });

      if (!result.success || !result.post) {
        setErrorMsg(result.error || 'Жариялау қатесі орын алды.');
        setSubmitting(false);
        return;
      }

      if (triggerCelebration) triggerCelebration();
      if (addXpNotification) {
        addXpNotification(15, 'Жаңа Flow жазбасы жарияланды! +15 XP');
      }

      onPostCreated(result.post);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Жариялау кезінде күтпеген қате шықты.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/95">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Plus className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Жаңа Flow жариялау</h3>
              <p className="text-[10px] text-slate-400 font-medium">Қауіпсіз білім беру контенті</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-4 overflow-y-auto space-y-4 custom-scrollbar flex-1">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Не жариялаймыз? (5 Safe Types) */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Не жариялаймыз?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { id: 'test', label: '❓ Тест', desc: '4 нұсқалы сұрақ' },
                { id: 'problem', label: '🧮 Есеп', desc: 'Шешу жолымен' },
                { id: 'true_false', label: '✅ Дұрыс / Қате', desc: 'Тез жауап' },
                { id: 'find_mistake', label: '🕵️ Қатені тап', desc: 'Қадамдық қате' },
                { id: 'ask', label: '💬 Сұрақ қой', desc: 'Студенттерге сауал' },
                { id: 'thought', label: '🌌 Ой', desc: 'Философия, өз пікірің' },
                { id: 'plan', label: '🗺️ Жоспар', desc: 'Қадамдарың, дайындығың' },
                { id: 'topic', label: '📚 Тақырып', desc: 'Қысқаша түсіндір' }
              ].map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setPostType(t.id as any)}
                  className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    postType === t.id
                      ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 ring-1 ring-amber-500/30'
                      : 'bg-slate-850 border-slate-750 text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <div className="font-bold text-xs">{t.label}</div>
                  <div className="text-[10px] text-slate-400">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Subject & Topic */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">Пән</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as any)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-amber-500"
              >
                <option value="math">🧮 Математикалық сауаттылық</option>
                <option value="history">🇰🇿 Қазақстан тарихы</option>
                <option value="djt">🌍 Дүниежүзі тарихы</option>
                <option value="general">💡 Жалпы логика</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">Тақырып</label>
              <input
                type="text"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                placeholder="Мыс: Теңдеулер, Жоңғар шапқыншылығы..."
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Question / Problem Text */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-300">
              {postType === 'problem'
                ? 'Есептің шарты'
                : postType === 'ask'
                ? 'Сізді мазалаған сұрақ'
                : postType === 'find_mistake'
                ? 'Есеп / Мысал шарты'
                : postType === 'thought'
                ? 'Ойың немесе философиялық сұрағың'
                : postType === 'plan'
                ? 'Жоспардың мақсаты'
                : postType === 'topic'
                ? 'Тақырыптың ең басты ойы'
                : 'Сұрақ / Тұжырым мәтіні'}
            </label>
            <textarea
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Мәтінді нақты және түсінікті етіп жазыңыз..."
              className="w-full p-3 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 custom-scrollbar resize-none"
            />
          </div>

          {/* Optional Image / Diagram Attachment */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Сурет немесе сызба қосу (міндетті емес)</span>
              </label>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="text-[11px] text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                >
                  Суретті алып тастау
                </button>
              )}
            </div>

            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-amber-500/40 bg-slate-800/80 p-2 flex items-center justify-center max-h-48">
                <img
                  src={imageUrl}
                  alt="Жүктелген сурет"
                  className="max-h-44 w-auto object-contain rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-950/80 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                  title="Өшіру"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingImage}
                  className="w-full py-2.5 px-3 rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-dashed border-slate-700 hover:border-amber-400/60 text-slate-400 hover:text-amber-300 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-amber-400" />
                  <span>{isUploadingImage ? 'Сурет қысылуда...' : 'Сурет немесе формула сызбасын жүктеу'}</span>
                </button>
              </div>
            )}
          </div>

          {/* DYNAMIC CONTENT PER TYPE */}

          {/* 1. TEST OPTIONS */}
          {postType === 'test' && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-300">
                Жауап нұсқалары (A, B, C, D) және дұрысын таңдаңыз:
              </label>
              {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                const val = opt === 'A' ? optionA : opt === 'B' ? optionB : opt === 'C' ? optionC : optionD;
                const setVal = opt === 'A' ? setOptionA : opt === 'B' ? setOptionB : opt === 'C' ? setOptionC : setOptionD;

                return (
                  <div key={opt} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCorrectAnswer(opt)}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 transition-all ${
                        correctAnswer === opt
                          ? 'bg-emerald-500 text-slate-950 shadow-md ring-2 ring-emerald-400'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                      title="Дұрыс жауап деп белгілеу"
                    >
                      {opt}
                    </button>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => setVal(e.target.value)}
                      placeholder={`${opt} нұсқасының жауабы...`}
                      className="flex-1 p-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. TRUE / FALSE */}
          {postType === 'true_false' && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">Дұрыс жауабы:</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTrueFalseCorrect('A')}
                  className={`p-3 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    trueFalseCorrect === 'A'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-400'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Дұрыс тұжырым</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTrueFalseCorrect('B')}
                  className={`p-3 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    trueFalseCorrect === 'B'
                      ? 'bg-rose-500/20 border-rose-500 text-rose-300 ring-1 ring-rose-400'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  <X className="w-4 h-4" />
                  <span>Қате тұжырым</span>
                </button>
              </div>
            </div>
          )}

          {/* 3. FIND MISTAKE */}
          {postType === 'find_mistake' && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-300">
                Қадамдар және қате бар қадамды таңдаңыз:
              </label>
              {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                const val = opt === 'A' ? optionA : opt === 'B' ? optionB : opt === 'C' ? optionC : optionD;
                const setVal = opt === 'A' ? setOptionA : opt === 'B' ? setOptionB : opt === 'C' ? setOptionC : setOptionD;

                return (
                  <div key={opt} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCorrectAnswer(opt)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                        correctAnswer === opt
                          ? 'bg-rose-500 text-white font-black'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      Қате: {opt}
                    </button>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => setVal(e.target.value)}
                      placeholder={`Мыс: ${opt}-қадам: 2x = 8 => x = 4...`}
                      className="flex-1 p-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* 4. PROBLEM SOLUTION */}
          {postType === 'problem' && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">
                Толық шешу алгоритмі & Жауабы:
              </label>
              <textarea
                rows={3}
                value={problemSolution}
                onChange={(e) => setProblemSolution(e.target.value)}
                placeholder="Студент «Шешімін қарау» басқанда ашылатын түсіндірме мен жауап..."
                className="w-full p-3 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none custom-scrollbar"
              />
            </div>
          )}

          {/* EXPLANATION for test / true_false */}
          {(postType === 'test' || postType === 'true_false' || postType === 'find_mistake') && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">Түсіндірме (міндетті емес):</label>
              <textarea
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Жауап берген соң көрінетін түсініктеме..."
                className="w-full p-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none custom-scrollbar"
              />
            </div>
          )}

          {postType === 'plan' && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">Қадамдар: әрқайсысы жаңа жолдан</label>
              <textarea
                rows={4}
                value={planText}
                onChange={(e) => setPlanText(e.target.value)}
                placeholder={'Таңертең 20 тарих сұрағы\nКешке қателерді қайталау'}
                className="w-full p-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          )}

          {/* MUSIC SELECTION (SQUAD SOUNDS) */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-amber-400" />
              <span>🎵 SQUAD SOUNDS (Музыка)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SQUAD_SOUNDS_CATALOG.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setSelectedMusicId(m.id)}
                  className={`p-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                    selectedMusicId === m.id
                      ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 font-bold'
                      : 'bg-slate-850 border-slate-750 text-slate-300 hover:text-white'
                  }`}
                >
                  <div className="truncate">{m.title}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{m.category}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Tags & Visibility */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">Тегтер</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="#теңдеу #логика #ент"
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">Кім көре алады?</label>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'public', label: '🌍 Барлығы' },
                  { id: 'squad', label: '👥 SQUAD' },
                  { id: 'private', label: '🔒 Тек мен' }
                ].map((v) => (
                  <button
                    type="button"
                    key={v.id}
                    onClick={() => setVisibility(v.id as any)}
                    className={`flex-1 py-2 px-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      visibility === v.id
                        ? 'bg-amber-500 text-slate-950 font-black border-amber-400'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{submitting ? 'Жариялануда...' : 'SQUAD FLOW-ға жариялау'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
