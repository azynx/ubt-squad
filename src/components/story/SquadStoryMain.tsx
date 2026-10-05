import { CHRONICLE_COURSE } from '../../data/story/chronicle/courseDefinition';
import { ChronicleSeasonMap } from './chronicle/ChronicleSeasonMap';
import React, { useState, useEffect } from 'react';
import { StoryCourse, StoryChapter, UserStoryProgress } from '../../types/story';
import { PHYSICS_PROJECT_ZERO_COURSE } from '../../data/story/physicsProjectZero/courseDefinition';
import { StorySeasonMap } from './StorySeasonMap';
const StoryChapterPlayer = React.lazy(() => import('./StoryChapterPlayer').then(module => ({ default: module.StoryChapterPlayer })));
import { loadStoryProgress, createDefaultStoryProgress, hasPendingStoryCompletion } from '../../services/storyProgressService';
import { useApp } from '../../context/AppContext';

interface SquadStoryMainProps {
  initialChapterId?: string;
  courseId?: string;
  onBackToCourses?: () => void;
}

export const SquadStoryMain: React.FC<SquadStoryMainProps> = ({
  initialChapterId,
  courseId,
  onBackToCourses
}) => {
  const { currentUser, setActiveTab } = useApp();
  const course: StoryCourse = courseId === CHRONICLE_COURSE.id ? CHRONICLE_COURSE : PHYSICS_PROJECT_ZERO_COURSE;
  const currentSeason = course.seasons[0];

  const [progress, setProgress] = useState<UserStoryProgress>(() =>
    createDefaultStoryProgress(currentUser?.id || 'guest_user', course.id)
  );
  const [loading, setLoading] = useState(true);
  const [activeChapter, setActiveChapter] = useState<StoryChapter | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  // Load real Firestore progress on mount
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setLoadError(false);
    setActiveChapter(null);
    loadStoryProgress(course.id).then((saved) => {
      if (isMounted) {
        setProgress(saved);
        setLoading(false);

        // If deep-linked to a specific chapter
        if (initialChapterId) {
          const target = currentSeason.chapters.find((c) => c.id === initialChapterId);
          const previous = currentSeason.chapters.find(ch => ch.chapterNumber === (target?.chapterNumber || 0) - 1);
          if (target && target.isPlayable && (!previous || saved.completedChapterIds.includes(previous.id))) {
            setActiveChapter(target);
          }
        }
      }
    }).catch(error => { console.error('[Story load]', error); if (isMounted) { setLoadError(true); setLoading(false); } });

    return () => {
      isMounted = false;
    };
  }, [currentUser?.id, course.id, initialChapterId, loadAttempt]);

  const handleSelectChapter = (chapter: StoryChapter) => {
    const previous = currentSeason.chapters.find(ch => ch.chapterNumber === chapter.chapterNumber - 1);
    if (!chapter.isPlayable || (previous && !progress.completedChapterIds.includes(previous.id))) return;
    setActiveChapter(chapter);
  };

  const handleExitToMap = async () => {
    setActiveChapter(null);
    // Refresh progress
    try { setProgress(await loadStoryProgress(course.id)); }
    catch (error) { console.error('[Story map refresh]', error); setLoadError(true); }
  };

  const handleStartNextChapter = async (nextCh: StoryChapter) => {
    try {
      let updated = await loadStoryProgress(course.id);
      const previous = currentSeason.chapters.find(ch => ch.chapterNumber === nextCh.chapterNumber - 1);
      if (previous && !updated.completedChapterIds.includes(previous.id)) {
        if (progress.completedChapterIds.includes(previous.id) || hasPendingStoryCompletion(course.id, previous.id)) {
          const merged = Array.from(new Set([...updated.completedChapterIds, previous.id]));
          updated = {
            ...updated,
            completedChapterIds: merged,
            chapterStates: {
              ...updated.chapterStates,
              [previous.id]: { ...updated.chapterStates[previous.id], status: 'completed' },
              [nextCh.id]: { ...updated.chapterStates[nextCh.id], status: 'available' }
            }
          };
        } else {
          throw new Error('Story completion is not confirmed');
        }
      }
      setProgress(updated);
      setActiveChapter(nextCh);
    } catch (error) {
      console.error('[Story next chapter]', error);
      setActiveChapter(null);
      setLoadError(true);
    }
  };

  if (loadError) return <div role="alert" className="p-8 text-slate-300">Прогресті сақтау мүмкін болмады. <button onClick={() => setLoadAttempt(n => n + 1)}>Қайта сақтау</button></div>;
  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-2xl mx-auto animate-pulse">
            ⚡
          </div>
          <p className="text-sm font-bold text-slate-300">
            {course.subjectId === 'history' ? 'Мұрағат жүктелуде…' : 'NEXUS деректер базасы жүктелуде...'}
          </p>
        </div>
      </div>
    );
  }

  // If inside an active chapter scene runner
  if (activeChapter) {
    const nextChapter = currentSeason.chapters.find(
      (c) => c.chapterNumber === activeChapter.chapterNumber + 1
    );
    const lastSceneId = progress.chapterStates[activeChapter.id]?.lastSceneId;

    return (
      <React.Suspense fallback={<div className="p-8 text-slate-300">{course.subjectId === 'history' ? 'Көрініс жүктелуде…' : 'NEXUS көрінісі жүктелуде…'}</div>}><StoryChapterPlayer
        key={`${currentUser?.id || 'guest'}_${activeChapter.id}`}
        courseId={course.id}
        seasonId={currentSeason.id}
        chapter={activeChapter}
        nextChapter={nextChapter}
        initialSceneId={lastSceneId}
        initialState={progress.chapterStates[activeChapter.id]}
        initialMemory={Object.values(progress.chapterStates).reduce((memory, state) => ({ ...memory, ...state.choiceMemory }), {})}
        onExitToMap={handleExitToMap}
        onStartNextChapter={handleStartNextChapter}
      /></React.Suspense>
    );
  }

  if (course.subjectId === 'history') return <ChronicleSeasonMap season={currentSeason} progress={progress} onSelectChapter={handleSelectChapter} onBackToCourses={onBackToCourses || (() => setActiveTab('courses'))}/>;
  // Main Season Circuit Map View
  return (
    <StorySeasonMap
      season={currentSeason}
      progress={progress}
      onSelectChapter={handleSelectChapter}
      onBackToCourses={onBackToCourses || (() => setActiveTab('courses'))}
    />
  );
};
