const base = '/story/project-zero/episode-00/';
const environment = (name: string, alt: string) => ({ src: `${base}${name}-1672.webp`, fallback: `${base}${name}.jpg`, srcSet: [768, 1280, 1672].map(width => `${base}${name}-${width}.webp ${width}w`).join(', '), alt });
/** Original imagegen raster backgrounds. Gameplay drone/markers are separate vector layers. */
export const EPISODE_ZERO_ENVIRONMENTS = {
  room: environment('research-module-main', 'NEXUS зерттеу модулі: терезе, басқару үстелі және дрон платформасы'),
  window: environment('nexus-window-view', 'Зерттеу модулінің терезесінен көрінген NEXUS қаласы'),
  bay: environment('drone-bay-closeup', 'Дронның сынақ алаңы мен қуаттау платформасы'),
  alert: environment('zero-event-alert', 'Зерттеу модуліндегі бәсең апаттық жарық'),
};
