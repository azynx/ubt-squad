// One supplied environment; all telemetry is drawn separately by React/SVG.
export const TRAIN_ENVIRONMENT = {
  fallback: '/story/environments/train/train-fallback.jpg',
  srcSet: '/story/environments/train/train-768.webp 768w, /story/environments/train/train-1280.webp 1280w, /story/environments/train/train-1672.webp 1672w',
  focus: { wide: '50% 50%', train: '22% 58%', analysis: '38% 54%', gate: '78% 48%' },
};
// Future chapters deliberately have no loaded environment assets in Phase C.
