import React from 'react';
import type { BilingualParagraph } from '../../courseAcademy/types';
import { FullCourseCurriculumBrowser } from '../../courseAcademy/components/FullCourseCurriculumBrowser';
import type { PhysLang } from '../types';
import { PHYSICS_SOURCE_CATALOG } from '../data/physicsWeeklyPlan';
import { LESSON_01_KINEMATICS } from '../data/lesson01Kinematics';
import { openPrintablePhysicsStudyKit } from '../physicsPdfExport';

interface PhysicsCourseHubBannerProps {
  language: PhysLang;
  onOpenBenchmarkLesson: () => void;
  onOpenParagraph: (gradeParagraphs: BilingualParagraph[], paragraphId: string) => void;
}

export const PhysicsCourseHubBanner: React.FC<PhysicsCourseHubBannerProps> = ({
  language,
  onOpenBenchmarkLesson,
  onOpenParagraph,
}) => {
  return (
    <FullCourseCurriculumBrowser
      subject="physics"
      language={language}
      sourceCatalog={PHYSICS_SOURCE_CATALOG}
      benchmarkTitle={{
        kk: 'Кинематика PRO-зертхана (5 оқулық салыстыруы)',
        ru: 'Кинематика PRO-лаборатория (сверка 5 учебников)',
      }}
      onOpenBenchmarkLesson={onOpenBenchmarkLesson}
      onOpenBenchmarkPdf={() => openPrintablePhysicsStudyKit(LESSON_01_KINEMATICS, language)}
      onOpenParagraph={onOpenParagraph}
    />
  );
};
