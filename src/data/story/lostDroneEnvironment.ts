import { EPISODE_ZERO_ENVIRONMENTS } from './episodeZeroEnvironment';
const environment = (name: string, alt: string) => {
  const base = '/story/project-zero/ch01/';
  return { src: `${base}${name}-1672.webp`, fallback: `${base}${name}.jpg`, srcSet: [768, 1280, 1672].map(w => `${base}${name}-${w}.webp ${w}w`).join(', '), alt };
};
export const LOST_DRONE_ENVIRONMENTS = {
  room: EPISODE_ZERO_ENVIRONMENTS.alert,
  city: environment('nexus-city-route', 'Күн батқандағы NEXUS: мұнаралар мен әуе жолдары'),
  platform: environment('nexus-transit-platform', 'NEXUS аспалы көлік платформасы'),
  sector: environment('lost-sector', 'Тұман басқан ескі транзит секторы'),
  recovery: environment('drone-recovery-closeup', 'Зақымданған дронның ашық жөндеу панелі'),
};
