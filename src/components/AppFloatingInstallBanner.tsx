import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Sparkles } from 'lucide-react';
import { useBetting } from '../context/BettingContext';

export const AppFloatingInstallBanner: React.FC = () => {
  const { setActiveModal, language } = useBetting();
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem('dismiss_app_banner') === 'true';
  });

  if (dismissed) return null;

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDismissed(true);
    sessionStorage.setItem('dismiss_app_banner', 'true');
  };

  return (
    <div
      onClick={() => setActiveModal('app_install')}
      className="fixed top-14 left-1/2 -translate-x-1/2 z-30 w-[95%] max-w-sm bg-gradient-to-r from-emerald-950/95 via-slate-900/95 to-slate-950/95 border border-emerald-500/40 backdrop-blur-xl p-2 sm:p-2.5 rounded-2xl shadow-xl shadow-emerald-950/40 flex items-center justify-between gap-2.5 cursor-pointer animate-in slide-in-from-top duration-300 group"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shrink-0 flex items-center justify-center shadow-md shadow-emerald-500/30">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
            <span className="text-base">⚡</span>
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black text-white tracking-wide truncate">
              ApeX Bet Pro App
            </span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950 text-[8px] font-black leading-none">
              APK/PWA
            </span>
          </div>
          <p className="text-[10px] text-emerald-300/90 truncate">
            {language === 'bn' ? 'দ্রুততম মোবাইল অ্যাপ ইনস্টল করুন' : 'Tap to install 1-click mobile app'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setActiveModal('app_install')}
          className="px-2.5 py-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-black flex items-center gap-1 shadow-sm transition-all active:scale-95 cursor-pointer"
        >
          <Download className="w-3 h-3 stroke-[3]" />
          <span>{language === 'bn' ? 'ইনস্টল' : 'Install'}</span>
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss banner"
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
