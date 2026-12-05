import React, { useState, useEffect } from 'react';
import { Wifi, BatteryMedium, Signal } from 'lucide-react';

export const MobileStatusBar: React.FC = () => {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-[#080c14] text-slate-300 px-4 py-1.5 flex items-center justify-between text-[11px] font-mono select-none border-b border-slate-900/80 z-20">
      {/* Left: Time & BD Operator */}
      <div className="flex items-center gap-1.5 font-bold tracking-tight text-white">
        <span>{time || '10:45 AM'}</span>
        <span className="text-[9px] text-emerald-400 font-normal px-1 py-0.2 rounded bg-emerald-500/10 hidden sm:inline">
          5G Robi
        </span>
      </div>

      {/* Center: Dynamic Island notch indicator */}
      <div className="flex items-center justify-center">
        <div className="h-4 w-24 bg-black/90 border border-slate-800/80 rounded-full flex items-center justify-between px-2 text-[9px] text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[8px] font-mono uppercase tracking-widest text-slate-400">APEX LIVE</span>
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        </div>
      </div>

      {/* Right: Network, Wifi, Battery */}
      <div className="flex items-center gap-1.5 text-slate-400">
        <Signal className="w-3 h-3 text-emerald-400" />
        <Wifi className="w-3 h-3 text-slate-300" />
        <div className="flex items-center gap-0.5 text-[10px] font-bold text-slate-200">
          <span>98%</span>
          <BatteryMedium className="w-3.5 h-3.5 text-emerald-400" />
        </div>
      </div>
    </div>
  );
};
