import React, { useState, useEffect } from 'react';
import { StoryCharacter, StoryChoice } from '../../types/story';
import { STORY_CHARACTERS } from '../../data/story/physicsProjectZero/characters';
import { playDialogueBlip, playChoiceClick } from '../../utils/storyAudio';
import { ArrowRight, ChevronRight, MessageSquare } from 'lucide-react';

interface StoryDialogueBoxProps {
  characterId?: string;
  speakerText?: string;
  choices?: StoryChoice[];
  onSelectChoice: (choice: StoryChoice) => void;
  onContinue?: () => void;
}

export const StoryDialogueBox: React.FC<StoryDialogueBoxProps> = ({
  characterId = 'kai',
  speakerText = '',
  choices,
  onSelectChoice,
  onContinue
}) => {
  const character: StoryCharacter = STORY_CHARACTERS[characterId] || STORY_CHARACTERS.kai;
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  // Typewriter effect
  useEffect(() => {
    setDisplayedText('');
    setIsTyping(true);
    let index = 0;
    const speed = 18; // ms per character

    const interval = setInterval(() => {
      if (index < speakerText.length) {
        setDisplayedText(speakerText.slice(0, index + 1));
        if (index % 4 === 0) {
          playDialogueBlip(character.role === 'mentor' ? 520 : character.role === 'ai' ? 680 : 420);
        }
        index++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [speakerText, characterId]);

  const handleSkipTyping = () => {
    if (isTyping) {
      setDisplayedText(speakerText);
      setIsTyping(false);
    }
  };

  return (
    <div
      onClick={handleSkipTyping}
      className="relative rounded-3xl bg-slate-900/95 border border-slate-800 shadow-2xl p-5 sm:p-7 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200"
    >
      {/* Speaker Identity Header */}
      <div className="flex items-center gap-3 mb-4">
        {/* Avatar Slot */}
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr ${character.avatarBg} flex items-center justify-center text-2xl sm:text-3xl shadow-lg border border-white/10 shrink-0`}
        >
          {character.avatarEmoji}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base sm:text-lg font-black text-white tracking-wide">
              {character.name}
            </h3>
            <span
              className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold uppercase tracking-wider ${character.badgeColor}`}
            >
              {character.title}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {character.role === 'mentor' ? 'Стратегиялық нұсқаулық' : character.role === 'ai' ? 'Қалалық жүйелік дабыл' : 'Сквад серіктесі'}
          </p>
        </div>
      </div>

      {/* Dialogue Bubble Text */}
      <div className="min-h-[70px] sm:min-h-[80px] text-slate-100 text-sm sm:text-base leading-relaxed font-medium select-text">
        {displayedText}
        {isTyping && (
          <span className="inline-block w-2 h-4 ml-1 bg-amber-400 animate-pulse align-middle" />
        )}
      </div>

      {/* Interactive Choices or Continue Action */}
      <div className="mt-5 pt-4 border-t border-slate-800/80">
        {choices && choices.length > 0 ? (
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-amber-400/90 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <MessageSquare className="w-3 h-3" />
              <span>Сіздің шешіміңіз:</span>
            </p>
            {choices.map((choice) => (
              <button
                key={choice.id}
                onClick={(e) => {
                  e.stopPropagation();
                  playChoiceClick();
                  onSelectChoice(choice);
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-slate-800/80 hover:bg-amber-500/15 border border-slate-700/80 hover:border-amber-500/50 text-left text-xs sm:text-sm text-slate-200 hover:text-amber-200 font-semibold flex items-center justify-between gap-3 transition-all cursor-pointer group active:scale-[0.99] touch-manipulation"
              >
                <span>{choice.label}</span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 group-hover:translate-x-1 transition-all shrink-0" />
              </button>
            ))}
          </div>
        ) : (
          <div className="flex justify-end">
            <button
              onClick={(e) => {
                e.stopPropagation();
                playChoiceClick();
                if (onContinue) onContinue();
              }}
              className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer active:scale-95 touch-manipulation"
            >
              <span>Жалғастыру</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
