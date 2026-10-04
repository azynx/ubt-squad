import { apiFetch } from '../lib/apiFetch';
import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  BookOpen,
  Calendar,
  User,
  GitBranch,
  Layers,
  Edit3,
  Trash2,
  RotateCw,
  Eye,
  Check,
  X,
  Share2,
  Lock,
  Users,
  ChevronRight,
  ChevronLeft,
  Star,
  Brain,
  Mic,
  MicOff,
  Send,
  Loader2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SubjectId, Question, Material, StudyPackage, Flashcard, FeynmanTask } from '../types';

interface AiMaterialEngineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type Mode = 'full_package' | 'detect_questions';

export const AiMaterialEngineModal: React.FC<AiMaterialEngineModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { addMaterial, addQuestion, currentUser, addXpNotification, triggerCelebration } = useApp();

  // Wizard Steps: 1 = Upload & Config, 2 = Processing, 3 = Review & Package
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Configuration
  const [mode, setMode] = useState<Mode>('full_package');
  const [subjectId, setSubjectId] = useState<SubjectId>('history');
  const [topic, setTopic] = useState('');
  const [visibility, setVisibility] = useState<'group' | 'private'>('group');
  const [questionCount, setQuestionCount] = useState<10 | 20 | 30 | 50>(10);

  // Input source: file or pasted text
  const [inputTab, setInputTab] = useState<'file' | 'paste'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [fileBase64, setFileBase64] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Processing state
  const [processingStage, setProcessingStage] = useState(1);
  const [processingMessage, setProcessingMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);

  // Generated results
  const [generatedPackage, setGeneratedPackage] = useState<StudyPackage | null>(null);
  const [detectedQuestions, setDetectedQuestions] = useState<Question[]>([]);
  const [extractedSourceText, setExtractedSourceText] = useState('');
  const [sourceFileName, setSourceFileName] = useState('');

  // Active view tab in step 3
  const [activeResultTab, setActiveResultTab] = useState<
    'summary' | 'concepts' | 'dates' | 'figures' | 'relations' | 'questions' | 'flashcards' | 'feynman' | 'structure'
  >('questions');

  // Flashcards navigation
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Question editing
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  // Feynman interactive test in modal
  const [activeFeynmanTask, setActiveFeynmanTask] = useState<FeynmanTask | null>(null);
  const [feynmanExplanation, setFeynmanExplanation] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [feynmanEvaluating, setFeynmanEvaluating] = useState(false);
  const [feynmanResult, setFeynmanResult] = useState<{
    score: number;
    strengths: string;
    missingConcepts: string;
    reviewAdvice: string;
    suggestedSection: string;
  } | null>(null);

  // Check AI API status on mount
  useEffect(() => {
    if (isOpen) {
      apiFetch('/api/ai/status')
        .then((res) => res.json())
        .then((data) => {
          setHasApiKey(data.hasKey);
        })
        .catch(() => {
          setHasApiKey(false);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle file selection
  const handleFileChange = (file: File) => {
    setSelectedFile(file);
    setSourceFileName(file.name);
    setErrorMessage('');

    // Default topic if empty
    if (!topic) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_.-]/g, ' ');
      setTopic(cleanName);
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Extract pure base64
      const base64Data = result.split(',')[1] || result;
      setFileBase64(base64Data);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Launch AI Pipeline
  const handleStartProcessing = async () => {
    setErrorMessage('');

    if (inputTab === 'file' && !selectedFile) {
      setErrorMessage('Өтініш, файлды таңдаңыз немесе мәтінді қойыңыз.');
      return;
    }

    if (inputTab === 'paste' && (!pastedText.trim() || pastedText.length < 50)) {
      setErrorMessage('Кемінде 50 таңбадан тұратын материал мәтінін енгізіңіз.');
      return;
    }

    if (!topic.trim()) {
      setErrorMessage('Тақырып атауын көрсетіңіз.');
      return;
    }

    setStep(2);
    setProcessingStage(1);
    setProcessingMessage('Файлды оқу және мәтінді шығарып алу...');

    try {
      let rawText = '';
      const fName = selectedFile ? selectedFile.name : `${topic}.txt`;
      setSourceFileName(fName);

      // Step 1: Text extraction
      if (inputTab === 'file' && selectedFile) {
        setProcessingMessage(`«${selectedFile.name}» файлынан мәтінді оқу жүруде...`);
        const extractRes = await apiFetch('/api/ai/extract-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base64: fileBase64,
            fileName: selectedFile.name,
            mimeType: selectedFile.type
          })
        });

        const extractData = await extractRes.json();
        if (!extractRes.ok || !extractData.text) {
          throw new Error(extractData.error || 'Файлды оқу сәтсіз аяқталды.');
        }
        rawText = extractData.text;
      } else {
        rawText = pastedText;
      }

      setExtractedSourceText(rawText);

      // Step 2: Processing based on mode
      if (mode === 'detect_questions') {
        setProcessingStage(2);
        setProcessingMessage('Мәтіндегі дайын сұрақтар мен жауап нұсқалары танылуда...');

        const detectRes = await apiFetch('/api/ai/detect-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: rawText,
            subjectId,
            sourceMaterialId: `mat-${Date.now()}`,
            sourceFileName: fName
          })
        });

        const detectData = await detectRes.json();
        if (!detectRes.ok) {
          throw new Error(detectData.error || 'Сұрақтарды тану барысында қате шықты.');
        }

        setDetectedQuestions(detectData.questions || []);
        setStep(3);
        setActiveResultTab('questions');
        addXpNotification(40, `${detectData.questions.length} дайын сұрақ танылды! +40 XP`);
      } else {
        // Full Study Package
        setProcessingStage(2);
        setProcessingMessage('Мазмұнды семантикалық бөліктерге бөліп талдау...');
        await new Promise((r) => setTimeout(r, 600));

        setProcessingStage(3);
        setProcessingMessage('Қысқаша конспект, маңызды даталар мен тұлғаларды жинақтау...');
        await new Promise((r) => setTimeout(r, 700));

        setProcessingStage(4);
        setProcessingMessage(`${questionCount} сұрақ пен флеш-карталарды құрастыру...`);

        const processRes = await apiFetch('/api/ai/process-material', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: rawText,
            subjectId,
            topic: topic.trim(),
            questionCount,
            sourceMaterialId: `mat-${Date.now()}`,
            sourceFileName: fName
          })
        });

        const processData = await processRes.json();
        if (!processRes.ok) {
          throw new Error(processData.error || 'Оқу курсын жасау кезінде қате орын алды.');
        }

        setGeneratedPackage(processData.studyPackage);
        setStep(3);
        setActiveResultTab('questions');
        addXpNotification(80, 'Материалдан толық оқу курсы жасалды! +80 XP 🚀');
        triggerCelebration();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Қате орын алды.');
      setStep(1);
    }
  };

  // Re-generate a single question
  const handleRegenerateQuestion = async (index: number) => {
    const list = mode === 'detect_questions' ? detectedQuestions : (generatedPackage?.questions || []);
    const targetQ = list[index];
    if (!targetQ) return;

    try {
      addXpNotification(0, 'Сұрақ қайта жасалуда...');
      const res = await apiFetch('/api/ai/regenerate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: targetQ.topic || topic,
          subjectId: targetQ.subjectId || subjectId,
          difficulty: targetQ.difficulty || 'medium',
          sourceSnippet: extractedSourceText.slice(0, 3000)
        })
      });

      const data = await res.json();
      if (res.ok && data.question) {
        const updated = {
          ...data.question,
          sourceMaterialId: targetQ.sourceMaterialId,
          sourceFileName: targetQ.sourceFileName,
          sourceTopic: targetQ.sourceTopic
        };

        if (mode === 'detect_questions') {
          const updatedList = [...detectedQuestions];
          updatedList[index] = updated;
          setDetectedQuestions(updatedList);
        } else if (generatedPackage) {
          const updatedList = [...generatedPackage.questions];
          updatedList[index] = updated;
          setGeneratedPackage({ ...generatedPackage, questions: updatedList });
        }
        addXpNotification(10, 'Сұрақ жаңартылды!');
      }
    } catch (e) {
      alert('Сұрақты қайта генерациялау сәтсіз аяқталды.');
    }
  };

  // Delete question from review list
  const handleDeleteQuestion = (index: number) => {
    if (mode === 'detect_questions') {
      setDetectedQuestions((prev) => prev.filter((_, i) => i !== index));
    } else if (generatedPackage) {
      setGeneratedPackage({
        ...generatedPackage,
        questions: generatedPackage.questions.filter((_, i) => i !== index)
      });
    }
  };

  // Toggle flashcard star
  const handleToggleCardReview = (index: number) => {
    if (!generatedPackage) return;
    const cards = [...generatedPackage.flashcards];
    cards[index].isMarkedForReview = !cards[index].isMarkedForReview;
    setGeneratedPackage({ ...generatedPackage, flashcards: cards });
  };

  // Save reviewed questions to group/bank
  const handleSaveQuestionsToBank = async () => {
    const list = mode === 'detect_questions' ? detectedQuestions : (generatedPackage?.questions || []);
    if (list.length === 0) {
      alert('Сақтайтын сұрақтар жоқ.');
      return;
    }

    for (const q of list) {
      await addQuestion({
        subjectId: q.subjectId,
        topic: q.topic,
        difficulty: q.difficulty,
        question: q.question,
        options: q.options,
        correctAnswerId: q.correctAnswerId,
        explanation: q.explanation,
        xpReward: q.xpReward || 20,
        sourceMaterialId: q.sourceMaterialId,
        sourceFileName: q.sourceFileName,
        sourceTopic: q.sourceTopic,
        needsReview: q.needsReview,
        isPublicToGroup: visibility === 'group'
      });
    }

    addXpNotification(50, `${list.length} сұрақ сквад қорына қосылды! +50 XP 🎯`);
    triggerCelebration();
    onClose();
    if (onSuccess) onSuccess();
  };

  // Save complete Material & Study Package to library
  const handleSaveFullMaterial = async () => {
    if (!topic || !extractedSourceText) return;

    const newMaterial: Omit<Material, 'id' | 'createdAt' | 'createdBy' | 'creatorName'> = {
      title: topic,
      description: generatedPackage?.summary?.slice(0, 180) || `${topic} бойынша оқу курсы`,
      subjectId,
      topic,
      content: extractedSourceText,
      sourceFileName,
      sourceFileType: selectedFile ? (selectedFile.name.split('.').pop() as any) : 'paste',
      chunksCount: Math.ceil(extractedSourceText.length / 3500),
      studyPackage: generatedPackage || undefined,
      visibility,
      tags: [subjectId === 'history' ? 'Қазақстан тарихы' : 'Матсауаттылық', topic]
    };

    await addMaterial(newMaterial);

    // Also prompt or publish confirmed questions
    if (generatedPackage?.questions && generatedPackage.questions.length > 0) {
      for (const q of generatedPackage.questions) {
        await addQuestion({
          subjectId: q.subjectId,
          topic: q.topic,
          difficulty: q.difficulty,
          question: q.question,
          options: q.options,
          correctAnswerId: q.correctAnswerId,
          explanation: q.explanation,
          xpReward: q.xpReward || 20,
          sourceMaterialId: q.sourceMaterialId,
          sourceFileName: q.sourceFileName,
          sourceTopic: q.sourceTopic,
          isPublicToGroup: visibility === 'group'
        });
      }
    }

    addXpNotification(100, 'Оқу курсы мен сұрақтар сквадқа сәтті сақталды! +100 XP 🏆');
    triggerCelebration();
    onClose();
    if (onSuccess) onSuccess();
  };

  // Speech Recognition for Feynman explanation
  const handleToggleVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Браузеріңіз дауыспен енгізуді қолдамайды. Мәтінді пернетақтамен жазыңыз.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'kk-KZ'; // Kazakh language
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setFeynmanExplanation((prev) => (prev ? prev + ' ' + transcript : transcript));
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
    } catch (err) {
      console.warn('Voice recognition start failed', err);
      setIsRecording(false);
    }
  };

  // Evaluate Feynman explanation with AI
  const handleEvaluateFeynman = async () => {
    if (!feynmanExplanation.trim() || feynmanExplanation.length < 15) {
      alert('Түсіндірмеңізді толығырақ жазыңыз (кемінде 2-3 сөйлем).');
      return;
    }

    setFeynmanEvaluating(true);
    setFeynmanResult(null);

    try {
      const res = await apiFetch('/api/ai/evaluate-feynman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeFeynmanTask?.topic || topic,
          materialSnippet: extractedSourceText.slice(0, 5000),
          userExplanation: feynmanExplanation
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Талдау кезінде қате орын алды.');
      }

      setFeynmanResult(data);
      addXpNotification(35, 'Фейнман түсіндірмесі талданды! +35 XP 🧠');
    } catch (err: any) {
      alert(err.message || 'Талдау қатесі.');
    } finally {
      setFeynmanEvaluating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div
        id="ai-material-engine-modal"
        className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Top Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-slate-900 to-sky-500/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-white">AI MATERIAL ENGINE</h2>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  ҰБТ Курс Генераторы
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Құжаттан (PDF, TXT, DOCX, сурет) толық оқу курсын автоматты жасау
              </p>
            </div>
          </div>

          <button
            id="close-ai-engine-modal"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* API Key Missing Warning Banner */}
        {hasApiKey === false && (
          <div className="mx-6 mt-4 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-start gap-3 text-xs text-rose-300 shrink-0">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-200">AI функцияларын пайдалану үшін Gemini API key қажет.</p>
              <p className="mt-0.5 text-rose-300/90">
                Қосымшаның параметрлерінде немесе .env файлында <code className="bg-slate-950 px-1 py-0.5 rounded text-amber-300">GEMINI_API_KEY</code> кілтін енгізіңіз. Басқа барлық қолмен жасау функциялары штаттық режимде жұмыс істейді.
              </p>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 custom-scrollbar space-y-6">
          {/* STEP 1: UPLOAD & CONFIGURATION */}
          {step === 1 && (
            <div className="space-y-6">
              {/* Mode Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  id="mode-full-package"
                  onClick={() => setMode('full_package')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    mode === 'full_package'
                      ? 'bg-amber-500/15 border-amber-500/50 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500'
                      : 'bg-slate-800/60 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-base font-bold text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      Толық оқу курсы
                    </span>
                    {mode === 'full_package' && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Конспект, негізгі ұғымдар, даталар, тұлғалар, байланыстар, сұрақтар, флеш-карталар мен Фейнман тапсырмалары.
                  </p>
                </button>

                <button
                  type="button"
                  id="mode-detect-questions"
                  onClick={() => setMode('detect_questions')}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    mode === 'detect_questions'
                      ? 'bg-sky-500/15 border-sky-500/50 shadow-lg shadow-sky-500/10 ring-1 ring-sky-500'
                      : 'bg-slate-800/60 border-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-base font-bold text-white flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-sky-400" />
                      Дайын сұрақтарды тану
                    </span>
                    {mode === 'detect_questions' && <CheckCircle2 className="w-4 h-4 text-sky-400" />}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Файлдағы бар сұрақтарды, нұсқаларды (A,B,C,D) және жауаптарын автоматты бөліп шығарып, сквад қорына қосады.
                  </p>
                </button>
              </div>

              {/* Source Input (File Upload or Paste) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    1. Дереккөзді таңдаңыз (PDF, TXT, DOCX, сурет, мәтін)
                  </label>
                  <div className="flex rounded-xl bg-slate-800 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setInputTab('file')}
                      className={`px-3 py-1 rounded-lg transition-all ${
                        inputTab === 'file' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'
                      }`}
                    >
                      Файл жүктеу
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputTab('paste')}
                      className={`px-3 py-1 rounded-lg transition-all ${
                        inputTab === 'paste' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'
                      }`}
                    >
                      Мәтін қою
                    </button>
                  </div>
                </div>

                {inputTab === 'file' ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                      isDragOver
                        ? 'border-amber-400 bg-amber-500/10 scale-[1.01]'
                        : selectedFile
                        ? 'border-emerald-500/50 bg-emerald-500/5'
                        : 'border-slate-700 bg-slate-800/40 hover:border-slate-600 hover:bg-slate-800/60'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.txt,.docx,image/*"
                      onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                      className="hidden"
                    />

                    {selectedFile ? (
                      <div className="space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-bold text-white">{selectedFile.name}</p>
                        <p className="text-xs text-slate-400">
                          {(selectedFile.size / 1024).toFixed(1)} KB • Файлды өзгерту үшін шертіңіз
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-slate-800 text-amber-400 border border-slate-700 flex items-center justify-center mx-auto">
                          <UploadCloud className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">
                            Файлды осында сүйреңіз немесе таңдау үшін шертіңіз
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            Қолдау көрсетілетін форматтар: PDF, TXT, DOCX, JPG, PNG, WebP (сканер беттері)
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <textarea
                      id="paste-text-input"
                      value={pastedText}
                      onChange={(e) => setPastedText(e.target.value)}
                      placeholder="Оқу материалын, конспектіні немесе сұрақтар жинағын осында көшіріп қойыңыз..."
                      rows={6}
                      className="w-full rounded-2xl bg-slate-800/60 border border-slate-700 p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 custom-scrollbar"
                    />
                    <div className="text-right text-[11px] text-slate-400 mt-1">
                      {pastedText.length} таңба
                    </div>
                  </div>
                )}
              </div>

              {/* Subject & Topic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    2. Пәнді таңдаңыз
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      id="choose-subject-history"
                      onClick={() => setSubjectId('history')}
                      className={`p-3 rounded-xl border text-center transition-all flex items-center justify-center gap-2 ${
                        subjectId === 'history'
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                          : 'bg-slate-800/60 border-slate-700/60 text-slate-300'
                      }`}
                    >
                      <span>🇰🇿</span>
                      <span className="text-xs sm:text-sm">Қазақстан тарихы</span>
                    </button>

                    <button
                      type="button"
                      id="choose-subject-math"
                      onClick={() => setSubjectId('math')}
                      className={`p-3 rounded-xl border text-center transition-all flex items-center justify-center gap-2 ${
                        subjectId === 'math'
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                          : 'bg-slate-800/60 border-slate-700/60 text-slate-300'
                      }`}
                    >
                      <span>🧮</span>
                      <span className="text-xs sm:text-sm">Матсауаттылық</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    3. Тақырып атауы
                  </label>
                  <input
                    id="material-topic-input"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Мысалы: Қасым ханның билігі немесе Пайыз есептері"
                    className="w-full rounded-xl bg-slate-800/60 border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Visibility & Question Count */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    4. Қолжетімділік деңгейі
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      id="visibility-group"
                      onClick={() => setVisibility('group')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                        visibility === 'group'
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                          : 'bg-slate-800/60 border-slate-700 text-slate-400'
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      Командаға (Сквад)
                    </button>

                    <button
                      type="button"
                      id="visibility-private"
                      onClick={() => setVisibility('private')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                        visibility === 'private'
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                          : 'bg-slate-800/60 border-slate-700 text-slate-400'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Жеке (Тек өзіме)
                    </button>
                  </div>
                </div>

                {mode === 'full_package' && (
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      5. Жасалатын сұрақтар саны
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[10, 20, 30, 50].map((num) => (
                        <button
                          key={num}
                          type="button"
                          id={`question-count-${num}`}
                          onClick={() => setQuestionCount(num as any)}
                          className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                            questionCount === num
                              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                              : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {num} сұрақ
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/30 text-xs text-rose-300">
                  {errorMessage}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Бас тарту
                </button>

                <button
                  type="button"
                  id="start-ai-processing-btn"
                  onClick={handleStartProcessing}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>AI талдауды бастау</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PROCESSING PROGRESS */}
          {step === 2 && (
            <div className="py-12 px-4 max-w-lg mx-auto text-center space-y-6">
              <div className="relative w-20 h-20 mx-auto">
                <div className="w-20 h-20 rounded-full border-4 border-amber-500/20 border-t-amber-400 animate-spin flex items-center justify-center"></div>
                <div className="absolute inset-0 flex items-center justify-center text-amber-400">
                  <Brain className="w-8 h-8 animate-pulse" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-black text-white">AI материалды талдап жатыр</h3>
                <p className="text-sm text-amber-400 font-semibold mt-1">{processingMessage}</p>
                <p className="text-xs text-slate-400 mt-2">
                  Көлемді құжаттар семантикалық бөліктерге (chunks) бөлініп, ҰБТ стандартына сәйкестендіріледі
                </p>
              </div>

              {/* Multi-step progress list */}
              <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 text-left space-y-3">
                {[
                  { id: 1, text: 'Файлды оқу және мәтінді шығарып алу' },
                  { id: 2, text: 'Семантикалық бөліктерге бөлу & талдау' },
                  { id: 3, text: 'Қысқаша конспект, даталар мен тұлғаларды жинақтау' },
                  { id: 4, text: `${questionCount} сұрақ пен флеш-карталарды құрастыру` },
                  { id: 5, text: 'Фейнман тапсырмалары мен оқу курсын аяқтау' }
                ].map((st) => (
                  <div key={st.id} className="flex items-center gap-3 text-xs">
                    {processingStage > st.id ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : processingStage === st.id ? (
                      <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                    )}
                    <span
                      className={
                        processingStage >= st.id ? 'text-white font-medium' : 'text-slate-500'
                      }
                    >
                      {st.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: STUDY PACKAGE REVIEW & INTERACTIVE HUB */}
          {step === 3 && (
            <div className="space-y-5">
              {/* Header Overview with Source Traceability */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-slate-800/40 to-slate-800 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-white">{topic}</h3>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
                      {subjectId === 'history' ? '🇰🇿 Тарих' : '🧮 Мат'}
                    </span>
                  </div>
                  <p className="text-xs text-amber-300 mt-1 flex items-center gap-1.5 font-medium">
                    <span>📚 Дереккөз:</span>
                    <span className="underline">{sourceFileName || 'Жүктелген құжат'}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveQuestionsToBank}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30 hover:bg-sky-500/30 transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Сұрақтарды қосу
                  </button>

                  {mode === 'full_package' && (
                    <button
                      type="button"
                      id="save-full-course-btn"
                      onClick={handleSaveFullMaterial}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Толық курсты сақтау
                    </button>
                  )}
                </div>
              </div>

              {/* Sub Navigation Tabs */}
              {mode === 'full_package' && generatedPackage && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 text-xs font-semibold custom-scrollbar">
                  {[
                    { id: 'questions', label: `❓ Сұрақтар (${generatedPackage.questions.length})` },
                    { id: 'summary', label: '📖 Конспект' },
                    { id: 'concepts', label: `🧠 Ұғымдар (${generatedPackage.keyConcepts.length})` },
                    { id: 'dates', label: `📅 Даталар (${generatedPackage.keyDates.length})` },
                    { id: 'figures', label: `👤 Тұлғалар (${generatedPackage.keyFigures.length})` },
                    { id: 'relations', label: `🔗 Байланыстар (${generatedPackage.keyRelations.length})` },
                    { id: 'flashcards', label: `🧩 Флеш-карталар (${generatedPackage.flashcards.length})` },
                    { id: 'feynman', label: '🧠 Фейнман режимі' },
                    { id: 'structure', label: '📊 Құрылым' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveResultTab(tab.id as any)}
                      className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all ${
                        activeResultTab === tab.id
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                          : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {/* 1. QUESTIONS REVIEW SCREEN */}
              {activeResultTab === 'questions' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold">
                      Сұрақтарды тексеру (Review): Өңдеңіз, қайта генерациялаңыз немесе сквад қорына сақтаңыз
                    </span>
                    <span className="text-amber-400 font-bold">
                      {(mode === 'detect_questions' ? detectedQuestions : generatedPackage?.questions || []).length} сұрақ
                    </span>
                  </div>

                  <div className="space-y-3">
                    {(mode === 'detect_questions' ? detectedQuestions : generatedPackage?.questions || []).map(
                      (q, idx) => (
                        <div
                          key={q.id || idx}
                          className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3 transition-all hover:border-slate-600"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black px-2 py-0.5 rounded-md bg-slate-900 text-slate-300">
                                #{idx + 1}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  q.difficulty === 'hard'
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                    : q.difficulty === 'medium'
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                }`}
                              >
                                {q.difficulty === 'hard' ? '🔴 Қиын' : q.difficulty === 'medium' ? '🟡 Орташа' : '🟢 Оңай'}
                              </span>

                              {q.needsReview && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                  ⚠️ Дұрыс жауапты тексеру қажет
                                </span>
                              )}

                              <span className="text-[10px] text-slate-400 truncate max-w-xs">
                                📚 {q.sourceFileName || sourceFileName}
                              </span>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                title="Қайта генерациялау"
                                onClick={() => handleRegenerateQuestion(idx)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-700/60 transition-colors"
                              >
                                <RotateCw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Өшіру"
                                onClick={() => handleDeleteQuestion(idx)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <p className="text-sm font-bold text-white leading-relaxed">{q.question}</p>

                          {/* Options */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            {q.options.map((opt) => {
                              const isCorrect = opt.id === q.correctAnswerId;
                              return (
                                <div
                                  key={opt.id}
                                  className={`p-2.5 rounded-xl border flex items-center justify-between ${
                                    isCorrect
                                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 font-semibold'
                                      : 'bg-slate-900/60 border-slate-750 text-slate-300'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold ${
                                        isCorrect ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                                      }`}
                                    >
                                      {opt.id}
                                    </span>
                                    <span>{opt.text}</span>
                                  </div>
                                  {isCorrect && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                                </div>
                              );
                            })}
                          </div>

                          {/* Explanation */}
                          <div className="p-2.5 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                            <span className="font-bold text-amber-400 shrink-0">💡 Түсіндірме:</span>
                            <span className="text-slate-300">{q.explanation}</span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* 2. SUMMARY (ҚЫСҚАША КОНСПЕКТ) */}
              {activeResultTab === 'summary' && generatedPackage && (
                <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      Қысқаша конспект (ҰБТ басты салмағы)
                    </h4>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                    {generatedPackage.summary}
                  </p>
                </div>
              )}

              {/* 3. KEY CONCEPTS (НЕГІЗГІ ҰҒЫМДАР) */}
              {activeResultTab === 'concepts' && generatedPackage && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {generatedPackage.keyConcepts.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1.5"
                    >
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5" />
                        {item.term}
                      </span>
                      <p className="text-xs text-slate-300 leading-relaxed">{item.definition}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. KEY DATES (МАҢЫЗДЫ ДАТАЛАР) */}
              {activeResultTab === 'dates' && generatedPackage && (
                <div className="space-y-2.5">
                  {generatedPackage.keyDates.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-3.5"
                    >
                      <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 font-mono font-bold text-xs shrink-0 border border-amber-500/30">
                        {item.date}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{item.event}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{item.significance}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 5. KEY FIGURES (МАҢЫЗДЫ ТҰЛҒАЛАР) */}
              {activeResultTab === 'figures' && generatedPackage && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {generatedPackage.keyFigures.map((fig, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{fig.name}</p>
                          <p className="text-[11px] text-amber-400">{fig.role}</p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">
                        {fig.achievements}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* 6. KEY RELATIONS (НЕГІЗГІ ОҚИҒАЛАР МЕН БАЙЛАНЫСТАР) */}
              {activeResultTab === 'relations' && generatedPackage && (
                <div className="space-y-3">
                  {generatedPackage.keyRelations.map((rel, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
                        <span className="font-bold text-rose-300 bg-rose-500/15 px-2.5 py-1 rounded-lg border border-rose-500/30">
                          Себебі: {rel.cause}
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-500 hidden sm:block" />
                        <span className="font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                          Салдары: {rel.effect}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed pt-1">{rel.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* 7. FLASHCARDS (ИНТЕРАКТИВТІ КАРТАЛАР) */}
              {activeResultTab === 'flashcards' && generatedPackage && (
                <div className="max-w-xl mx-auto space-y-4">
                  {generatedPackage.flashcards.length > 0 && (
                    <>
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>
                          Карточка: {currentCardIndex + 1} / {generatedPackage.flashcards.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleCardReview(currentCardIndex)}
                          className={`flex items-center gap-1 font-bold ${
                            generatedPackage.flashcards[currentCardIndex].isMarkedForReview
                              ? 'text-amber-400'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <Star className="w-4 h-4 fill-current" />
                          <span>Қайталауға белгілеу</span>
                        </button>
                      </div>

                      {/* Interactive Flip Card */}
                      <div
                        onClick={() => setIsCardFlipped(!isCardFlipped)}
                        className="min-h-[220px] p-8 rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-amber-500/30 shadow-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:border-amber-400 select-none group"
                      >
                        <span className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full bg-slate-950 text-slate-400 mb-4">
                          {isCardFlipped ? 'Артқы жағы (Жауабы)' : 'Алдыңғы жағы (Сұрақ/Ұғым)'}
                        </span>

                        <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
                          {isCardFlipped
                            ? generatedPackage.flashcards[currentCardIndex].back
                            : generatedPackage.flashcards[currentCardIndex].front}
                        </p>

                        <span className="text-[11px] text-slate-400 mt-6 group-hover:text-amber-300 transition-colors">
                          🔄 Аудару үшін шертіңіз
                        </span>
                      </div>

                      {/* Controls */}
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          disabled={currentCardIndex === 0}
                          onClick={() => {
                            setIsCardFlipped(false);
                            setCurrentCardIndex((prev) => Math.max(0, prev - 1));
                          }}
                          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Алдыңғысы
                        </button>

                        <button
                          type="button"
                          disabled={currentCardIndex === generatedPackage.flashcards.length - 1}
                          onClick={() => {
                            setIsCardFlipped(false);
                            setCurrentCardIndex((prev) =>
                              Math.min(generatedPackage.flashcards.length - 1, prev + 1)
                            );
                          }}
                          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5"
                        >
                          Келесісі
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* 8. FEYNMAN MODE (ФЕЙНМАН ӘДІСІ) */}
              {activeResultTab === 'feynman' && generatedPackage && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2.5">
                    <Brain className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-amber-200">Фейнман әдісі — терең есте сақтау кілті</p>
                      <p className="mt-0.5 text-slate-300">
                        Тақырыпты таңдап, оны 10 жасар балаға түсіндіргендей өз сөзіңізбен жазыңыз немесе дауыспен айтып беріңіз. AI түсінігіңізді бағалап, ұмытылған жерлерді көрсетеді.
                      </p>
                    </div>
                  </div>

                  {/* Topic Select */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {generatedPackage.feynmanTasks.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setActiveFeynmanTask(t);
                          setFeynmanResult(null);
                        }}
                        className={`p-3 rounded-xl border text-left text-xs transition-all ${
                          activeFeynmanTask?.id === t.id
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                            : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <p className="font-bold">{t.topic}</p>
                        <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{t.prompt}</p>
                      </button>
                    ))}
                  </div>

                  {/* Active Explanation Area */}
                  {activeFeynmanTask && (
                    <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
                      <p className="text-xs font-bold text-white">
                        Тапсырма: «{activeFeynmanTask.prompt}»
                      </p>

                      <div className="relative">
                        <textarea
                          id="feynman-user-explanation"
                          value={feynmanExplanation}
                          onChange={(e) => setFeynmanExplanation(e.target.value)}
                          placeholder="Осы тақырыпты өз сөзіңізбен түсіндіріңіз (мысалдар мен себептерді келтіріңіз)..."
                          rows={4}
                          className="w-full rounded-xl bg-slate-900/80 border border-slate-700 p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 custom-scrollbar"
                        />

                        <div className="absolute bottom-3 right-3 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleToggleVoice}
                            className={`p-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                              isRecording
                                ? 'bg-rose-500 text-white animate-pulse'
                                : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
                            }`}
                          >
                            {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                            <span>{isRecording ? 'Жазылуда...' : '🎙️ Дауыспен'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={feynmanEvaluating}
                            onClick={handleEvaluateFeynman}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50 flex items-center gap-1.5"
                          >
                            {feynmanEvaluating ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            <span>Талдау</span>
                          </button>
                        </div>
                      </div>

                      {/* Feynman AI Evaluation Result */}
                      {feynmanResult && (
                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-2.5 mt-3">
                          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                            <span className="text-xs font-bold text-white">Түсіну сапасы</span>
                            <span className="text-sm font-black text-amber-400 font-mono">
                              {feynmanResult.score}%
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs">
                            <div className="text-emerald-300">
                              <span className="font-bold">✅ Дұрыс түсіндірілген:</span> {feynmanResult.strengths}
                            </div>
                            <div className="text-amber-300">
                              <span className="font-bold">⚠️ Ұмытылған маңызды нәрсе:</span>{' '}
                              {feynmanResult.missingConcepts}
                            </div>
                            <div className="text-sky-300">
                              <span className="font-bold">❓ Қайта қарау керек:</span> {feynmanResult.reviewAdvice}
                            </div>
                            <div className="text-slate-400">
                              <span className="font-bold">📚 Ұсынылған бөлім:</span>{' '}
                              {feynmanResult.suggestedSection}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 9. TOPIC STRUCTURE (ҚҰРЫЛЫМ) */}
              {activeResultTab === 'structure' && generatedPackage && (
                <div className="space-y-3">
                  {generatedPackage.topicStructure.map((sec, idx) => (
                    <div
                      key={sec.id || idx}
                      className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2"
                    >
                      <p className="text-sm font-bold text-white">{sec.title}</p>
                      <ul className="space-y-1 pl-4 border-l-2 border-slate-700">
                        {sec.subtopics.map((sub, sIdx) => (
                          <li key={sIdx} className="text-xs text-slate-300">
                            • {sub}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
