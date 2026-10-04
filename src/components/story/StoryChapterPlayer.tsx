import React, { useState, useEffect } from 'react';
import { StoryChapter, StoryScene, StoryChoice } from '../../types/story';
import { StoryDialogueBox } from './StoryDialogueBox';
import { StoryMicroLessonView } from './StoryMicroLessonView';
import { StoryQuestionView } from './StoryQuestionView';
import { StoryCheckpointModal } from './StoryCheckpointModal';
import {
  saveSceneProgress,
  completeChapter,
  recordStoryQuestionAttempt
} from '../../services/storyProgressService';
import {
  isStoryAudioMuted,
  setStoryAudioMuted,
  playChoiceClick,
  playDialogueBlip
} from '../../utils/storyAudio';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Sparkles,
  MapPin,
  Clock,
  Compass,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface StoryChapterPlayerProps {
  courseId: string;
  seasonId: string;
  chapter: StoryChapter;
  nextChapter?: StoryChapter;
  initialSceneId?: string;
  onExitToMap: () => void;
  onStartNextChapter?: (nextCh: StoryChapter) => void;
}

export const StoryChapterPlayer: React.FC<StoryChapterPlayerProps> = ({
  courseId,
  seasonId,
  chapter,
  nextChapter,
  initialSceneId,
  onExitToMap,
  onStartNextChapter
}) => {
  const { addXpNotification, triggerCelebration } = useApp();

  // Find initial scene index
  const initialIndex = initialSceneId
    ? Math.max(0, chapter.scenes.findIndex((s) => s.id === initialSceneId))
    : 0;

  const [currentSceneIndex, setCurrentSceneIndex] = useState(initialIndex);
  const [isAudioMuted, setIsAudioMuted] = useState(isStoryAudioMuted());
  const [showCheckpointModal, setShowCheckpointModal] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const currentScene: StoryScene | undefined = chapter.scenes[currentSceneIndex];
  const progressPercent = Math.round(((currentSceneIndex + 1) / chapter.scenes.length) * 100);

  // Sync scene progress whenever scene changes
  useEffect(() => {
    if (currentScene) {
      saveSceneProgress(courseId, chapter.id, currentScene.id);
    }
  }, [currentSceneIndex, chapter.id, courseId]);

  const toggleAudio = () => {
    const nextMuted = !isAudioMuted;
    setIsAudioMuted(nextMuted);
    setStoryAudioMuted(nextMuted);
  };

  const handleNextScene = () => {
    playChoiceClick();
    if (currentSceneIndex + 1 < chapter.scenes.length) {
      setCurrentSceneIndex((prev) => prev + 1);
    } else {
      // Completed last scene!
      handleCompleteChapter();
    }
  };

  const handleSelectChoice = (choice: StoryChoice) => {
    if (choice.nextSceneId) {
      const targetIndex = chapter.scenes.findIndex((s) => s.id === choice.nextSceneId);
      if (targetIndex !== -1) {
        setCurrentSceneIndex(targetIndex);
        return;
      }
    }
    handleNextScene();
  };

  const handleQuestionResolved = async (selectedOptionId: string, isCorrect: boolean) => {
    if (currentScene?.question) {
      await recordStoryQuestionAttempt({
        chapterId: chapter.id,
        questionId: currentScene.question.id,
        topicId: chapter.topicId,
        selectedOptionId,
        correctOptionId: currentScene.question.options.find((o) => o.isCorrect)?.id || 'A',
        isCorrect
      });
    }

    if (currentScene?.nextSceneId) {
      const targetIndex = chapter.scenes.findIndex((s) => s.id === currentScene.nextSceneId);
      if (targetIndex !== -1) {
        setCurrentSceneIndex(targetIndex);
        return;
      }
    }
    handleNextScene();
  };

  const handleCompleteChapter = async () => {
    if (isFinishing) return;
    setIsFinishing(true);

    try {
      const completion = await completeChapter({
        courseId,
        seasonId,
        chapterId: chapter.id,
        nextChapterId: nextChapter?.id,
        score: 100,
        xpEarned: chapter.xpReward
      });

      if (completion.xpAwarded > 0) addXpNotification(completion.xpAwarded, `${chapter.code}: ${chapter.title} аяқталды! +${chapter.xpReward} XP ⚡`);
      triggerCelebration();
      setShowCheckpointModal(true);
    } catch (err) {
      console.warn('Complete chapter error:', err);
      setShowCheckpointModal(true);
    }
  };

  if (!currentScene) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <p className="text-slate-400">Тарау жүктелуде...</p>
      </div>
    );
  }

  // Dynamic atmospheric background depending on scene mood
  const moodAtmosphere = {
    crisis: 'from-slate-950 via-red-950/20 to-slate-950',
    alert: 'from-slate-950 via-amber-950/25 to-slate-950',
    lab: 'from-slate-950 via-sky-950/20 to-slate-950',
    transit: 'from-slate-950 via-indigo-950/25 to-slate-950',
    core: 'from-slate-950 via-emerald-950/25 to-slate-950',
    calm: 'from-slate-950 via-slate-900 to-slate-950'
  }[currentScene.backgroundMood || 'transit'];

  return (
    <div
      className={`min-h-[100dvh] bg-gradient-to-b ${moodAtmosphere} text-white flex flex-col justify-between p-3 sm:p-6 transition-colors duration-500`}
    >
      {/* 1. Top HUD / Navigation Bar */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between gap-3 py-2 shrink-0">
        <button
          onClick={onExitToMap}
          className="px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Картаға оралу</span>
          <span className="sm:hidden">Карта</span>
        </button>

        {/* Center Chapter Progress Info */}
        <div className="flex-1 max-w-xs text-center px-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
            <span className="text-amber-400 font-mono">{chapter.code}</span>
            <span className="truncate max-w-[130px] sm:max-w-none">{chapter.title}</span>
            <span>{currentSceneIndex + 1}/{chapter.scenes.length}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Audio Mute/Unmute Toggle */}
        <button
          onClick={toggleAudio}
          className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center transition-colors cursor-pointer ${
            isAudioMuted
              ? 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-slate-300'
              : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
          }`}
          title={isAudioMuted ? 'Дыбысты қосу' : 'Дыбысты өшіру'}
        >
          {isAudioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </header>

      {/* 2. Middle Scene Stage Content */}
      <main className="max-w-3xl w-full mx-auto my-auto py-4 flex flex-col justify-center animate-in fade-in duration-300">
        {/* Location Tag */}
        <div className="flex items-center justify-between gap-2 mb-3 px-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400/90 tracking-wide uppercase">
            <MapPin className="w-3.5 h-3.5 text-amber-400" />
            <span>{currentScene.locationName || chapter.locationName}</span>
          </div>

          {currentScene.title && (
            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
              [ {currentScene.title} ]
            </span>
          )}
        </div>

        {/* Scene Type 1: Cinematic Story Narration */}
        {currentScene.type === 'story' && (
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="space-y-4">
              {currentScene.narration?.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-slate-200 leading-relaxed font-medium animate-in fade-in"
                  style={{ animationDelay: `${idx * 150}ms` }}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex justify-end">
              <button
                onClick={handleNextScene}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer active:scale-95 touch-manipulation"
              >
                <span>Жалғастыру</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        )}

        {/* Scene Type 2: Character Dialogue / Decision */}
        {(currentScene.type === 'dialogue' || currentScene.type === 'decision') && (
          <StoryDialogueBox
            characterId={currentScene.characterId}
            speakerText={currentScene.speakerText}
            choices={currentScene.choices}
            onSelectChoice={handleSelectChoice}
            onContinue={handleNextScene}
          />
        )}

        {/* Scene Type 3: Micro-Lesson Concept */}
        {currentScene.type === 'micro_lesson' && currentScene.microLesson && (
          <StoryMicroLessonView
            microLesson={currentScene.microLesson}
            onContinue={handleNextScene}
          />
        )}

        {/* Scene Type 4: Interactive Physics Question / Decision */}
        {currentScene.type === 'question' && currentScene.question && (
          <StoryQuestionView
            question={currentScene.question}
            onAnswerResolved={handleQuestionResolved}
          />
        )}

        {/* Scene Type 5: Checkpoint Ending */}
        {currentScene.type === 'checkpoint' && (
          <div className="rounded-3xl bg-slate-900/90 border border-amber-500/30 p-6 sm:p-8 backdrop-blur-xl shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center text-3xl mx-auto shadow-xl shadow-amber-500/20">
              ⚡
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                {currentScene.title || 'Сектор тұрақтанды!'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
                {currentScene.speakerText || 'Тарау сынақтары сәтті аяқталып, физикалық матрица жаңартылды.'}
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={handleCompleteChapter}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 transition-all cursor-pointer active:scale-95 touch-manipulation mx-auto"
              >
                <span>Тарауды бекіту (+{chapter.xpReward} XP)</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </div>
        )}

        {/* Scene Type 6: Next Chapter Teaser */}
        {currentScene.type === 'teaser' && (
          <div className="rounded-3xl bg-slate-900/90 border border-rose-500/30 p-6 sm:p-8 backdrop-blur-xl shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center text-3xl mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-400">
                Жаңа дабыл белгісі
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                {currentScene.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
                {currentScene.speakerText}
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={handleCompleteChapter}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer mx-auto"
              >
                <span>NEXUS картасына оралу</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* 3. Bottom Footer / Lore Status */}
      <footer className="max-w-4xl w-full mx-auto text-center py-2 shrink-0">
        <span className="text-[11px] font-mono text-slate-500">
          SQUAD STORY • PHYSICS: PROJECT ZERO • 2147 NEXUS RESTORATION PROTOCOL
        </span>
      </footer>

      {/* Checkpoint Completion Modal */}
      {showCheckpointModal && (
        <StoryCheckpointModal
          chapter={chapter}
          onNextChapter={
            nextChapter && nextChapter.isPlayable && onStartNextChapter
              ? () => {
                  setShowCheckpointModal(false);
                  onStartNextChapter(nextChapter);
                }
              : undefined
          }
          onReturnToMap={() => {
            setShowCheckpointModal(false);
            onExitToMap();
          }}
        />
      )}
    </div>
  );
};
