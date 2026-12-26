import React, { useState } from 'react';
import { AvatarFace } from '../common/AvatarFace';
import { X, Send, Target, Users, Check } from 'lucide-react';
import { FlowPost } from '../../types/flow';
import { sendQuestionChallengeToFriend } from '../../services/flowService';
import { useApp } from '../../context/AppContext';

interface SendChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: FlowPost;
  initialRecipient?: { id: string; name: string; avatar: string } | null;
}

const PRESET_MESSAGES = [
  'Сен бұны шығара аласың ба? 😈',
  'Мына есепті бірге талдайық! 🧠',
  'ҰБТ-ға дайындық сынағы! 🎯',
  'Мына сұрақта қақпан (trap) бар сияқты 🧐'
];

export const SendChallengeModal: React.FC<SendChallengeModalProps> = ({
  isOpen,
  onClose,
  post,
  initialRecipient
}) => {
  const { currentUser, friends, allMembers, addXpNotification } = useApp();

  const [selectedFriendId, setSelectedFriendId] = useState<string>(
    initialRecipient?.id || ''
  );
  const [message, setMessage] = useState(PRESET_MESSAGES[0]);
  const [sending, setSending] = useState(false);

  // Available friends list (exclude current user)
  const availableFriends = (allMembers && allMembers.length > 0 ? allMembers : friends).filter(
    (m) => m.id !== currentUser.id
  );

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!selectedFriendId) {
      return;
    }

    const recipient = availableFriends.find((f) => f.id === selectedFriendId) || initialRecipient;
    if (!recipient) return;

    setSending(true);

    const success = await sendQuestionChallengeToFriend({
      postId: post.id,
      postQuestionSnippet: post.questionText.slice(0, 100),
      subjectName: post.subjectName,
      fromUserId: currentUser.id,
      fromUserName: currentUser.name,
      fromUserAvatar: currentUser.avatar,
      toUserId: recipient.id,
      toUserName: recipient.name,
      message: message.trim()
    });

    setSending(false);

    if (success) {
      if (addXpNotification) {
        addXpNotification(0, `${recipient.name} досыңызға сұрақ жіберілді! 🎯`);
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/90">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-black text-white">Досқа сұрақ тастау</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {/* Question Preview Box */}
          <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-750 space-y-1">
            <span className="text-[10px] font-bold text-amber-400 px-1.5 py-0.2 rounded bg-amber-500/15">
              {post.subjectName}
            </span>
            <p className="text-xs text-slate-200 line-clamp-2 font-medium leading-relaxed">
              {post.questionText}
            </p>
          </div>

          {/* Friend Select */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-400" />
              <span>Досыңызды таңдаңыз:</span>
            </label>

            {availableFriends.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 text-center text-xs text-slate-400">
                Сквадта әзірге басқа достар жоқ. Топқа достарыңызды шақырыңыз!
              </div>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                {availableFriends.map((f) => {
                  const isSelected = selectedFriendId === f.id;
                  return (
                    <div
                      key={f.id}
                      onClick={() => setSelectedFriendId(f.id)}
                      className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500/50 text-white'
                          : 'bg-slate-800/50 hover:bg-slate-800 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-base"><AvatarFace avatar={f.avatar} fallback="🐺" /></span>
                        <span className="text-xs font-bold">{f.name}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Preset Messages */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Хабарлама:</label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_MESSAGES.map((msg, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(msg)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-left border transition-all cursor-pointer ${
                    message === msg
                      ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-sm'
                      : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700'
                  }`}
                >
                  {msg}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Өз хабарламаңызды жазыңыз..."
              maxLength={150}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 shrink-0 bg-slate-900/90">
          <button
            onClick={handleSend}
            disabled={!selectedFriendId || sending}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? 'Жіберілуде...' : 'Сұрақты жіберу 🎯'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
