import React, { useState, useEffect } from 'react';
import { AlertCircle, ExternalLink, X } from 'lucide-react';
import { isFirestoreQuotaExceeded, onFirestoreQuotaChange } from '../../lib/firebase';

const UPGRADE_URL =
  'https://console.firebase.google.com/project/grand-runway-jpthm/firestore/databases/ai-studio-squad-eec9c730-6425-4192-88e3-530ca9876fe5/data?openUpgradeDialog=true';

export const FirestoreQuotaBanner: React.FC = () => {
  const [exceeded, setExceeded] = useState(() => isFirestoreQuotaExceeded());
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const unsub = onFirestoreQuotaChange((isExceeded) => {
      setExceeded(isExceeded);
      if (isExceeded) setDismissed(false);
    });
    return unsub;
  }, []);

  if (!exceeded || dismissed) return null;

  return (
    <div
      role="status"
      className="bg-amber-950/90 border-b border-amber-500/40 text-amber-200 px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-lg z-50 animate-in fade-in"
    >
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
        <p className="truncate">
          <span className="font-semibold text-amber-100">Firebase Firestore күнделікті тегін лимиті:</span>{' '}
          20,000 жазу бірлігіне жетті. Қосымша жергілікті кэшпен жұмысын жалғастырады. Лимит ертең жаңарады.
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <a
          href={UPGRADE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-medium transition-colors border border-amber-500/30"
        >
          <span>Firebase Console</span>
          <ExternalLink className="w-3 h-3" />
        </a>
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded hover:bg-amber-900/50 text-amber-400 hover:text-amber-200 transition-colors"
          aria-label="Жабу"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
