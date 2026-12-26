import React, { useState, useEffect } from 'react';
import { Search, X, Flame, TrendingUp, Sparkles, Hash, Users, BookOpen } from 'lucide-react';
import { FlowPost } from '../../types/flow';
import { searchFlowContent } from '../../services/flowService';
import { UserAvatar } from '../common/UserAvatar';
import { SquadVerificationBadge } from '../common/SquadVerificationBadge';

interface FlowSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPost: (postId: string) => void;
  onSelectCreator: (creatorId: string) => void;
  onSelectTag: (tag: string) => void;
  onSelectFilterTab: (tab: 'hardest' | 'trending' | 'for_you') => void;
}

const POPULAR_TAGS = [
  '#матсауат',
  '#тарих',
  '#пайыз',
  '#теңдеу',
  '#логика',
  '#хандар',
  '#қазақхандығы',
  '#геометрия'
];

export const FlowSearchModal: React.FC<FlowSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectPost,
  onSelectCreator,
  onSelectTag,
  onSelectFilterTab
}) => {
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    posts: FlowPost[];
    topics: string[];
    creators: {
      id: string;
      name: string;
      username: string;
      avatar: string;
      isVerified?: boolean;
      verificationType?: 'founder' | 'official' | 'teacher' | 'creator' | 'admin';
    }[];
  }>({ posts: [], topics: [], creators: [] });

  useEffect(() => {
    if (!isOpen) return;
    if (!queryText.trim()) {
      setResults({ posts: [], topics: [], creators: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const res = await searchFlowContent(queryText);
      setResults(res);
      setLoading(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [queryText, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-0 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-b-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden mt-0 sm:mt-8">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/95 shrink-0">
          <Search className="w-5 h-5 text-amber-400 shrink-0" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Сұрақ, тақырып, автор немесе тег іздеу..."
            autoFocus
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          {queryText && (
            <button
              onClick={() => setQueryText('')}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-400 hover:text-white px-2 py-1"
          >
            Жабу
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
          {/* Quick Filter Buttons */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Жылдам санаттар
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => {
                  onSelectFilterTab('hardest');
                  onClose();
                }}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700/80 flex items-center justify-center gap-1.5 text-xs font-bold text-amber-300 transition-all cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Қиындары</span>
              </button>
              <button
                onClick={() => {
                  onSelectFilterTab('trending');
                  onClose();
                }}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700/80 flex items-center justify-center gap-1.5 text-xs font-bold text-sky-300 transition-all cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
                <span>Танымал</span>
              </button>
              <button
                onClick={() => {
                  onSelectFilterTab('for_you');
                  onClose();
                }}
                className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-750 border border-slate-700/80 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-300 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Жаңа</span>
              </button>
            </div>
          </div>

          {/* Popular Hashtags */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Танымал тегтер
            </span>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR_TAGS.map((tag, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onSelectTag(tag);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800/60 hover:bg-amber-500/20 hover:text-amber-300 hover:border-amber-500/40 border border-slate-750 text-xs font-medium text-slate-300 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Hash className="w-3 h-3 text-amber-400" />
                  <span>{tag.replace('#', '')}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Search Results */}
          {loading ? (
            <div className="py-6 text-center text-xs text-slate-400">Ізделуде...</div>
          ) : queryText.trim() ? (
            <div className="space-y-4 pt-2 border-t border-slate-800">
              {/* Creators */}
              {results.creators.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>Авторлар ({results.creators.length})</span>
                  </span>
                  <div className="space-y-1.5">
                    {results.creators.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          onSelectCreator(c.id);
                          onClose();
                        }}
                        className="p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-750 flex items-center justify-between cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <UserAvatar avatar={c.avatar} name={c.name} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 truncate">
                              <span className="text-xs font-bold text-white truncate">{c.name}</span>
                              <SquadVerificationBadge
                                isVerified={c.isVerified}
                                verificationType={c.verificationType}
                                size="xs"
                              />
                            </div>
                            <div className="text-[10px] text-amber-400 font-mono truncate">
                              {c.username}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-slate-400 font-medium shrink-0">Ашу →</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Posts */}
              {results.posts.length > 0 ? (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Сұрақтар ({results.posts.length})</span>
                  </span>
                  <div className="space-y-2">
                    {results.posts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          onSelectPost(p.id);
                          onClose();
                        }}
                        className="p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-750 cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-[10px] font-bold text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded">
                            {p.subjectName}
                          </span>
                          <span className="text-[10px] text-slate-400 truncate">
                            {p.topicName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                          {p.questionText}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                results.creators.length === 0 && (
                  <div className="py-6 text-center text-xs text-slate-400">
                    «{queryText}» бойынша нәтиже табылмады.
                  </div>
                )
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
