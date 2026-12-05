import React, { useState, useEffect } from 'react';
import {
  Wifi,
  BatteryCharging,
  Signal,
  Smartphone,
  Monitor,
  Download,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';

export const AppStatusBar: React.FC = () => {
  const { isMobileMode, toggleMobileMode, setActiveModal, language } = useBetting();
  const [timeStr, setTimeStr] = useState('12:00');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setTimeStr(`${hours}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-[#05080e] border-b border-slate-800/60 px-4 py-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400 select-none z-30">
      {/* Phone Time */}
      <div className="flex items-center gap-2">
        <span className="font-mono-odds text-slate-200 font-bold">{timeStr}</span>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[10px] text-emerald-400 font-bold hidden sm:inline">
          {language === 'bn' ? 'অফিশিয়াল অ্যাপ' : 'App System'}
        </span>
      </div>

      {/* Dynamic Notch / Pill Camera Cutout */}
      <div className="w-24 h-4 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center gap-2 shadow-inner">
        <span className="w-2 h-2 rounded-full bg-black border border-slate-700" />
        <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
      </div>

      {/* Status Icons & Mode Switcher */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-slate-300">
          <Signal className="w-3 h-3 text-emerald-400" />
          <Wifi className="w-3 h-3 text-cyan-400" />
          <div className="flex items-center gap-0.5 text-slate-200">
            <span className="text-[9px] font-mono font-bold">100%</span>
            <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>

        {/* Quick App Install Trigger */}
        <button
          type="button"
          onClick={() => setActiveModal('app_install')}
          title="Install App"
          className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 text-[9px] font-black cursor-pointer"
        >
          <Download className="w-2.5 h-2.5 stroke-[2.5]" />
          <span>{language === 'bn' ? 'ইনস্টল' : 'Install'}</span>
        </button>

        {/* Toggle between App Frame and Full Web on Desktop */}
        <button
          type="button"
          onClick={toggleMobileMode}
          title={isMobileMode ? 'Switch to Fullscreen Desktop Web' : 'Switch to Mobile App Frame'}
          className="hidden md:flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[9px] font-bold cursor-pointer"
        >
          {isMobileMode ? (
            <>
              <Monitor className="w-2.5 h-2.5 text-cyan-400" />
              <span>{language === 'bn' ? 'ডেস্কটপ' : 'Web'}</span>
            </>
          ) : (
            <>
              <Smartphone className="w-2.5 h-2.5 text-emerald-400" />
              <span>{language === 'bn' ? 'অ্যাপ' : 'App'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
