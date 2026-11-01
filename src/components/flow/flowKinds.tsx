import { BookOpen, Calculator, HelpCircle, ListChecks, Sparkles, type LucideIcon } from 'lucide-react';
import { flowKindOf, type FlowKind, type FlowPost } from '../../types/flow';

interface KindMeta {
  label: string;
  /** One line on the Discover deck: what this kind is for. */
  hint: string;
  /** The big character that stands in for a photo on the poster. */
  glyph: string;
  icon: LucideIcon;
  palettes: [string, string][];
}

export const FLOW_KINDS: Record<FlowKind, KindMeta> = {
  question: { label: 'Сұрақ', hint: 'Жауап бер, тексер', glyph: '?', icon: HelpCircle, palettes: [['#d9460f', '#ffb01f'], ['#d81f55', '#ff8a3d']] },
  thought: { label: 'Ой', hint: 'Философия, пікір', glyph: '∞', icon: Sparkles, palettes: [['#5a2fe0', '#e64fd0'], ['#2b3bd6', '#a24bff']] },
  plan: { label: 'Жоспар', hint: 'Қадам-қадаммен', glyph: '→', icon: ListChecks, palettes: [['#0b8a6c', '#7be04a'], ['#0b7fa0', '#39e0a0']] },
  problem: { label: 'Есеп', hint: 'Шешіп көр', glyph: '∑', icon: Calculator, palettes: [['#1f5fe6', '#20d4ff'], ['#3a3dff', '#39a0ff']] },
  topic: { label: 'Тақырып', hint: 'Кітаптан қысқаша', glyph: '§', icon: BookOpen, palettes: [['#b3261e', '#f6b73c'], ['#c2185b', '#ffb01f']] },
};

export const FLOW_KIND_ORDER: FlowKind[] = ['question', 'thought', 'plan', 'problem', 'topic'];

/** A steady palette for a post, so a card keeps its colour every time it comes back. */
export function posterVars(post: FlowPost, boss = false) {
  const { palettes } = FLOW_KINDS[flowKindOf(post)];
  const hash = [...post.id].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const [a, b] = boss ? ['#7a0f2b', '#ff2e4d'] : palettes[hash % palettes.length];
  return { '--fl-a': a, '--fl-b': b } as React.CSSProperties;
}

/** Official cards carry the SQUAD mark and have no personal profile to open. */
export const isOfficialPost = (post: FlowPost) => post.sourceType === 'question_bank' || post.sourceType === 'library';

export function timeAgo(iso?: string) {
  const then = iso ? new Date(iso).getTime() : NaN;
  if (Number.isNaN(then)) return '';
  const minutes = Math.floor((Date.now() - then) / 60000);
  if (minutes < 1) return 'жаңа ғана';
  if (minutes < 60) return `${minutes} мин бұрын`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} сағ бұрын`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days} күн бұрын` : new Date(iso!).toLocaleDateString('kk-KZ');
}
