export function enhanceSpeechTranscription(text: string, _lang?: string): string {
  if (!text) return '';
  return text.trim();
}
