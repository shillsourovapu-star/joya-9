import React from 'react';
import {
  ArrowLeft,
  Rocket,
  Flame,
  PlusCircle,
  Volume2,
  VolumeX,
  Trophy,
  Sparkles,
  Activity,
  Home,
} from 'lucide-react';
import { useBetting, PlatformView } from '../context/BettingContext';

interface GameTopBarProps {
  currentGameTitle: string;
  gameIcon: React.ReactNode;
  badge?: string;
}

export const GameTopBar: React.FC<GameTopBarProps> = ({
  currentGameTitle,
  gameIcon,
  badge,
}) => {
  const {
    language,
    currentView,
    setCurrentView,
    balance,
    formatMoney,
    setActiveModal,
    isMuted,
    toggleMute,
  } = useBetting();

  const gameLinks: { id: PlatformView; labelBn: string; labelEn: string; icon: string }[] = [
    { id: 'sportsbook', labelBn: 'স্পোর্টস', labelEn: 'Sports', icon: '⚽' },
    { id: 'aviator', labelBn: 'এভিয়েটর', labelEn: 'Aviator', icon: '🚀' },
    { id: 'casino', labelBn: 'ক্যাসিনো', labelEn: 'Casino', icon: '🎯' },
    { id: 'slots', labelBn: 'স্লট', labelEn: 'Slots', icon: '🎰' },
    { id: 'trading', labelBn: 'ট্রেডিং', labelEn: 'Trading', icon: '📈' },
    { id: 'lottery', labelBn: 'লটারি', labelEn: 'Lottery', icon: '🎟️' },
  ];

  return (
    <div className="bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-2xl p-2 sm:p-2.5 shadow-xl space-y-2 mb-3">
      {/* Top row: Back button, Game Title, Balance, Deposit */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentView('sportsbook')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">
              {language === 'bn' ? 'লবি / হোমে ফিরুন' : 'Lobby'}
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <span className="text-xl">{gameIcon}</span>
            <span className="text-xs sm:text-sm font-extrabold text-white tracking-wide">
              {currentGameTitle}
            </span>
            {badge && (
              <span className="px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase">
                {badge}
              </span>
            )}
          </div>
        </div>

        {/* Right: Balance & Quick Deposit */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold hidden sm:inline">
              {language === 'bn' ? 'ব্যালেন্স:' : 'Bal:'}
            </span>
            <span className="text-xs sm:text-sm font-mono-odds font-black text-emerald-400">
              {formatMoney(balance)}
            </span>
          </div>

          <button
            onClick={() => setActiveModal('referral')}
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/30 text-emerald-400 text-xs font-bold transition-colors"
            title={language === 'bn' ? 'রেফার ও ইনকাম' : 'Refer & Earn'}
          >
            <span>👥</span>
            <span>{language === 'bn' ? 'রেফার' : 'Refer'}</span>
          </button>

          <button
            onClick={() => setActiveModal('wallet')}
            className="px-2.5 py-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1 shadow-md shadow-emerald-500/20 active:scale-95 transition-transform"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'ডিপোজিট' : 'Deposit'}</span>
          </button>

          <button
            onClick={toggleMute}
            className="p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Quick In-Game Switcher Tabs (Jump to any game in 1-tap) */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1 border-t border-slate-800/80">
        <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0 pr-1 hidden sm:inline">
          {language === 'bn' ? 'অন্যান্য গেমস:' : 'Switch:'}
        </span>
        {gameLinks.map((tab) => {
          const isActive = currentView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800/80 hover:bg-slate-800'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{language === 'bn' ? tab.labelBn : tab.labelEn}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
