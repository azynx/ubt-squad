import { TRAIN_ENVIRONMENT } from './trainEnvironment';
const environment = (name: string, alt: string) => {
  const base = '/story/project-zero/ch02/';
  return { fallback: `${base}${name}.jpg`, srcSet: [768, 1280, 1672].map(w => `${base}${name}-${w}.webp ${w}w`).join(', '), alt };
};
export const RUNAWAY_ENVIRONMENTS = {
  city: environment('route-02-cityline', 'NEXUS қаласының ROUTE 02 жолаушылар желісі'),
  exterior: { ...TRAIN_ENVIRONMENT, alt: 'NEXUS қаласындағы қозғалып келе жатқан жолаушылар пойызы' },
  control: environment('train-control-room', 'Пойыздың диагностикасы мен басқару кабинасы'),
  junction: environment('emergency-junction', 'Жабық сектор алдындағы авариялық теміржол бұрылысы'),
  safe: environment('train-safe-platform', 'Жылы жарықтағы қауіпсіз аялдама және құтқарушы дрондар'),
};
