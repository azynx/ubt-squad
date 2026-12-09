import React from 'react';
import type { BilingualParagraph } from '../../courseAcademy/types';
import { FullCourseCurriculumBrowser } from '../../courseAcademy/components/FullCourseCurriculumBrowser';
import type { GeoLang } from '../types';
import { GEOGRAPHY_SOURCE_CATALOG } from '../data/geographyWeeklyPlan';
import { LESSON_01_LITHOSPHERE } from '../data/lesson01Lithosphere';
import { openPrintableGeoStudyKit } from '../geoPdfExport';

interface GeoCourseHubBannerProps {
  language: GeoLang;
  onOpenBenchmarkLesson: () => void;
  onOpenParagraph: (gradeParagraphs: BilingualParagraph[], paragraphId: string) => void;
}

export const GeoCourseHubBanner: React.FC<GeoCourseHubBannerProps> = ({
  language,
  onOpenBenchmarkLesson,
  onOpenParagraph,
}) => {
  return (
    <FullCourseCurriculumBrowser
      subject="geography"
      language={language}
      sourceCatalog={GEOGRAPHY_SOURCE_CATALOG}
      benchmarkTitle={{
        kk: 'Литосфера PRO-зертхана (Карта + 3D + 4 оқулық)',
        ru: 'Литосфера PRO-лаборатория (Карта + 3D + 4 учебника)',
      }}
      onOpenBenchmarkLesson={onOpenBenchmarkLesson}
      onOpenBenchmarkPdf={() => openPrintableGeoStudyKit(LESSON_01_LITHOSPHERE, language)}
      onOpenParagraph={onOpenParagraph}
    />
  );
};
