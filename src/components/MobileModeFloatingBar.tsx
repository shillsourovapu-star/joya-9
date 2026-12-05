import React from 'react';
import { Smartphone, Monitor, RotateCcw, Tablet, Check } from 'lucide-react';
import { useBetting } from '../context/BettingContext';

export const MobileModeFloatingBar: React.FC = () => {
  const {
    isMobileMode,
    setIsMobileMode,
    toggleMobileMode,
    isPhoneFrame,
    setIsPhoneFrame,
    language,
  } = useBetting();

  return (
    <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-emerald-500/30 px-3 py-2 text-xs flex items-center justify-between gap-3 shadow-lg select-none z-40">
      {/* Status Info */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold text-[11px]">
          <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
          <span>{language === 'bn' ? '📱 মোবাইল মোড চালু আছে' : '📱 Mobile App Mode Active'}</span>
        </div>
        <span className="text-[11px] text-slate-400 hidden md:inline">
          {language === 'bn'
            ? 'মোবাইল স্ক্রিন অনুকরণ ও দ্রুত স্পর্শবান্ধব নেভিগেশন'
            : 'Phone-optimized touch navigation and app layout'}
        </span>
      </div>

      {/* Frame & View Toggles */}
      <div className="flex items-center gap-2">
        {/* Phone Bezel Frame vs Fluid Mobile Toggle */}
        <div className="hidden sm:flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[10px] font-bold">
          <button
            type="button"
            onClick={() => setIsPhoneFrame(true)}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${
              isPhoneFrame
                ? 'bg-emerald-500 text-slate-950 font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            <span>{language === 'bn' ? 'ফোন ফ্রেম' : 'Device Frame'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPhoneFrame(false)}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${
              !isPhoneFrame
                ? 'bg-emerald-500 text-slate-950 font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tablet className="w-3 h-3" />
            <span>{language === 'bn' ? 'ফুল স্ক্রিন' : 'Fluid View'}</span>
          </button>
        </div>

        {/* Switch to Desktop Mode Button */}
        <button
          type="button"
          onClick={() => setIsMobileMode(false)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-[11px] font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer active:scale-95"
          title={language === 'bn' ? 'ডেস্কটপ মোডে ফিরে যান' : 'Switch back to desktop mode'}
        >
          <Monitor className="w-3.5 h-3.5 text-cyan-400" />
          <span>{language === 'bn' ? '🖥️ ডেস্কটপ মোড' : '🖥️ Desktop Mode'}</span>
        </button>
      </div>
    </div>
  );
};
