import React, { useState } from 'react';
import { X, Copy, Check, Users, Share2, Send, Sparkles } from 'lucide-react';
import { FlowPost } from '../../types/flow';
import { useApp } from '../../context/AppContext';

interface ShareFlowPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: FlowPost;
  onOpenSendToFriend: (post: FlowPost) => void;
}

export const ShareFlowPostModal: React.FC<ShareFlowPostModalProps> = ({
  isOpen,
  onClose,
  post,
  onOpenSendToFriend
}) => {
  const { addXpNotification } = useApp();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const shareUrl = `${window.location.origin}/?tab=flow&post=${post.id}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      if (addXpNotification) {
        addXpNotification(0, 'Сілтеме көшірілді! 📋');
      }
    } catch (e) {}
  };

  const handleDeviceShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `ҰБТ SQUAD FLOW: ${post.subjectName}`,
          text: `Мына сұрақты шешіп көр: «${post.questionText.slice(0, 90)}...»`,
          url: shareUrl
        });
        onClose();
        return;
      } catch (e) {}
    }
    handleCopyLink();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/90">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-black text-white">Бөлісу</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Share Preview Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-850 border border-slate-700/80 space-y-2 shadow-inner">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black tracking-wider text-amber-400 uppercase">
                SQUAD FLOW
              </span>
              <span className="text-[10px] text-slate-400 font-medium">@{post.authorName}</span>
            </div>
            <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[10px] font-bold">
              {post.subjectName}
            </span>
            <p className="text-xs text-slate-200 font-semibold leading-relaxed line-clamp-3">
              {post.questionText}
            </p>
          </div>

          {/* Action List */}
          <div className="space-y-2">
            {/* Copy Link */}
            <button
              onClick={handleCopyLink}
              className="w-full p-3 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-750 flex items-center justify-between transition-all cursor-pointer group text-slate-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-white">Сілтемені көшіру</div>
                  <div className="text-[10px] text-slate-400 truncate max-w-xs font-mono">
                    {shareUrl}
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-amber-400 font-mono">
                {copied ? 'Көшірілді' : 'Көшіру'}
              </span>
            </button>

            {/* SQUAD Friend */}
            <button
              onClick={() => {
                onOpenSendToFriend(post);
                onClose();
              }}
              className="w-full p-3 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-750 flex items-center justify-between transition-all cursor-pointer group text-slate-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-white">SQUAD досына жіберу</div>
                  <div className="text-[10px] text-slate-400">Сұрақты тікелей досқа тапсыру</div>
                </div>
              </div>
              <span className="text-xs font-bold text-sky-400">Таңдау →</span>
            </button>

            {/* Device Share */}
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                onClick={handleDeviceShare}
                className="w-full p-3 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-750 flex items-center justify-between transition-all cursor-pointer group text-slate-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-white">Құрылғы арқылы бөлісу</div>
                    <div className="text-[10px] text-slate-400">WhatsApp, Telegram, т.б.</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400">Ашу →</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
