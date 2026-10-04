import { StoryCharacter } from '../../../types/story';

export const STORY_CHARACTERS: Record<string, StoryCharacter> = {
  aria: {
    id: 'aria',
    name: 'ARIA',
    title: 'NEXUS Жүйелік Менторы',
    role: 'mentor',
    avatarEmoji: '⚡',
    badgeColor: 'border-sky-500/40 text-sky-400 bg-sky-500/10',
    avatarBg: 'from-sky-600 to-indigo-700'
  },
  kai: {
    id: 'kai',
    name: 'KAI',
    title: 'SQUAD Курсанты / Серіктес',
    role: 'companion',
    avatarEmoji: '🔥',
    badgeColor: 'border-amber-500/40 text-amber-400 bg-amber-500/10',
    avatarBg: 'from-amber-500 to-orange-600'
  },
  nexus: {
    id: 'nexus',
    name: 'NEXUS CORE OS',
    title: 'Қалалық Автономды Жүйе',
    role: 'ai',
    avatarEmoji: '🌐',
    badgeColor: 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10',
    avatarBg: 'from-emerald-500 to-teal-700'
  },
  cadet: {
    id: 'cadet',
    name: 'КУРСАНТ',
    title: 'SQUAD Жаңа тыңдаушысы',
    role: 'cadet',
    avatarEmoji: '🛡️',
    badgeColor: 'border-purple-500/40 text-purple-400 bg-purple-500/10',
    avatarBg: 'from-purple-500 to-indigo-600'
  },
  lawBreaker: {
    id: 'lawBreaker',
    name: 'THE LAW BREAKER',
    title: 'Физика заңдарын бұзушы анарх',
    role: 'boss',
    avatarEmoji: '👹',
    badgeColor: 'border-rose-500/40 text-rose-400 bg-rose-500/10',
    avatarBg: 'from-rose-600 to-red-900'
  }
};
