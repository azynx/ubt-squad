import React from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const XPToasts: React.FC = () => {
  const { xpNotifications } = useApp();

  if (xpNotifications.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full">
      {xpNotifications.map((notif) => (
        <div
          key={notif.id}
          className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-900/95 border border-amber-500/40 shadow-2xl backdrop-blur-md text-slate-100 animate-in slide-in-from-top-4 fade-in duration-200"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-white">{notif.message}</p>
            {notif.amount > 0 && (
              <p className="text-[11px] font-extrabold text-amber-400 font-mono">
                +{notif.amount} XP берілді!
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
