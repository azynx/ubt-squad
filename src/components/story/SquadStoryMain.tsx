import React, { useState, useEffect } from 'react';
import { StoryCourse, StoryChapter, UserStoryProgress } from '../../types/story';
import { PHYSICS_PROJECT_ZERO_COURSE } from '../../data/story/physicsProjectZero/courseDefinition';
import { StorySeasonMap } from './StorySeasonMap';
import { StoryChapterPlayer } from './StoryChapterPlayer';
import { loadStoryProgress, createDefaultStoryProgress } from '../../services/storyProgressService';
import { useApp } from '../../context/AppContext';

interface SquadStoryMainProps {
  initialChapterId?: string;
  onBackToCourses?: () => void;
}

export const SquadStoryMain: React.FC<SquadStoryMainProps> = ({
  initialChapterId,
  onBackToCourses
}) => {
  const { currentUser, setActiveTab } = useApp();
  const course: StoryCourse = PHYSICS_PROJECT_ZERO_COURSE;
  const currentSeason = course.seasons[0];

  const [progress, setProgress] = useState<UserStoryProgress>(() =>
    createDefaultStoryProgress(currentUser?.id || 'guest_user', course.id)
  );
  const [loading, setLoading] = useState(true);
  const [activeChapter, setActiveChapter] = useState<StoryChapter | null>(null);

  // Load real Firestore progress on mount
  useEffect(() => {
    let isMounted = true;
    loadStoryProgress(course.id).then((saved) => {
      if (isMounted) {
        setProgress(saved);
        setLoading(false);

        // If deep-linked to a specific chapter
        if (initialChapterId) {
          const target = currentSeason.chapters.find((c) => c.id === initialChapterId);
          if (target && target.isPlayable) {
            setActiveChapter(target);
          }
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, [currentUser?.id, course.id, initialChapterId]);

  const handleSelectChapter = (chapter: StoryChapter) => {
    setActiveChapter(chapter);
  };

  const handleExitToMap = async () => {
    setActiveChapter(null);
    // Refresh progress
    const updated = await loadStoryProgress(course.id);
    setProgress(updated);
  };

  const handleStartNextChapter = (nextCh: StoryChapter) => {
    setActiveChapter(nextCh);
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-2xl mx-auto animate-pulse">
            ⚡
          </div>
          <p className="text-sm font-bold text-slate-300">
            NEXUS деректер базасы жүктелуде...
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
      <StoryChapterPlayer
        courseId={course.id}
        seasonId={currentSeason.id}
        chapter={activeChapter}
        nextChapter={nextChapter}
        initialSceneId={lastSceneId}
        onExitToMap={handleExitToMap}
        onStartNextChapter={handleStartNextChapter}
      />
    );
  }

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
