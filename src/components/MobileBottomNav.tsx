import React from 'react';
import {
  Trophy,
  Rocket,
  Receipt,
  Wallet,
  Menu,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';

export const MobileBottomNav: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    language,
    placedBets,
    setActiveModal,
    setIsMobileDrawerOpen,
  } = useBetting();

  const pendingBetsCount = placedBets.filter((b) => b.status === 'pending').length;

  return (
    <nav className="fixed bottom-0 inset-x-0 md:max-w-[480px] md:left-1/2 md:-translate-x-1/2 z-40 bg-[#080c14]/95 backdrop-blur-xl border-t border-slate-800/90 px-1.5 py-1.5 flex items-center justify-around shadow-2xl safe-area-inset-bottom">
      {/* 1. Sports */}
      <button
        type="button"
        onClick={() => setCurrentView('sportsbook')}
        className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-bold transition-all ${
          currentView === 'sportsbook'
            ? 'text-emerald-400 bg-emerald-500/15 border border-emerald-500/30'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Trophy className={`w-4 h-4 ${currentView === 'sportsbook' ? 'text-emerald-400 stroke-[2.5]' : ''}`} />
        <span>{language === 'bn' ? 'স্পোর্টস' : 'Sports'}</span>
      </button>

      {/* 2. Aviator (Hot Highlight) */}
      <button
        type="button"
        onClick={() => setCurrentView('aviator')}
        className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-bold transition-all relative ${
          currentView === 'aviator'
            ? 'text-rose-400 bg-rose-500/15 border border-rose-500/30'
            : 'text-rose-400/90 hover:text-rose-300'
        }`}
      >
        <span className="absolute -top-1.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[8px] font-black animate-pulse shadow-sm">
          HOT
        </span>
        <Rocket className={`w-4 h-4 ${currentView === 'aviator' ? 'animate-bounce stroke-[2.5]' : 'animate-pulse'}`} />
        <span>{language === 'bn' ? 'এভিয়েটর' : 'Aviator'}</span>
      </button>

      {/* 3. Casino */}
      <button
        type="button"
        onClick={() => setCurrentView('casino')}
        className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-bold transition-all ${
          currentView === 'casino'
            ? 'text-amber-400 bg-amber-500/15 border border-amber-500/30'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <span className="text-base leading-none">🎯</span>
        <span>{language === 'bn' ? 'ক্যাসিনো' : 'Casino'}</span>
      </button>

      {/* 4. My Bets */}
      <button
        type="button"
        onClick={() => setActiveModal('my_bets')}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-bold text-slate-400 hover:text-slate-200 transition-all relative"
      >
        <div className="relative">
          <Receipt className="w-4 h-4 text-cyan-400" />
          {pendingBetsCount > 0 && (
            <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-emerald-500 text-slate-950 font-bold text-[9px] flex items-center justify-center font-mono-odds">
              {pendingBetsCount}
            </span>
          )}
        </div>
        <span>{language === 'bn' ? 'মাই বেটস' : 'My Bets'}</span>
      </button>

      {/* 5. Wallet (Deposit / Withdraw) */}
      <button
        type="button"
        onClick={() => setActiveModal('wallet')}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-bold text-emerald-400 hover:text-emerald-300 transition-all"
      >
        <Wallet className="w-4 h-4 text-emerald-400" />
        <span>{language === 'bn' ? 'ওয়ালেট' : 'Wallet'}</span>
      </button>

      {/* 6. Menu Drawer Trigger */}
      <button
        type="button"
        onClick={() => setIsMobileDrawerOpen(true)}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-bold text-slate-400 hover:text-white transition-all"
      >
        <Menu className="w-4 h-4" />
        <span>{language === 'bn' ? 'মেনু' : 'Menu'}</span>
      </button>
    </nav>
  );
};
