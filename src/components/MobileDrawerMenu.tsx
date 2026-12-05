import React from 'react';
import {
  X,
  Trophy,
  Rocket,
  Flame,
  Activity,
  Receipt,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Crown,
  Users,
  ShieldCheck,
  Smartphone,
  Monitor,
  Volume2,
  VolumeX,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  HelpCircle,
  Zap,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';

export const MobileDrawerMenu: React.FC = () => {
  const {
    isMobileDrawerOpen,
    setIsMobileDrawerOpen,
    language,
    setLanguage,
    balance,
    formatMoney,
    currentView,
    setCurrentView,
    setActiveModal,
    isMobileMode,
    toggleMobileMode,
    isMuted,
    toggleMute,
    vipStats,
    referralStats,
    ownerVault,
    pendingActionsCount,
    placedBets,
  } = useBetting();

  if (!isMobileDrawerOpen) return null;

  const pendingBetsCount = placedBets.filter((b) => b.status === 'pending').length;

  const handleNav = (view: any) => {
    setCurrentView(view);
    setIsMobileDrawerOpen(false);
  };

  const handleModal = (modal: any) => {
    setActiveModal(modal);
    setIsMobileDrawerOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={() => setIsMobileDrawerOpen(false)}
      />

      {/* Slide-in Drawer Container */}
      <div className="relative w-80 max-w-[85vw] bg-[#0c1017] border-r border-slate-800 h-full flex flex-col shadow-2xl z-10 overflow-hidden animate-in slide-in-from-left duration-200">
        {/* Drawer Header: Player Card */}
        <div className="p-4 bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-950 border-b border-slate-800/80">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black text-sm shadow-md">
                <Flame className="w-4 h-4 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-extrabold text-white text-base tracking-tight font-display">
                  APEX<span className="text-emerald-400">BET</span>
                </span>
                <span className="ml-1.5 px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold border border-emerald-500/30">
                  🇧🇩 BD
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsMobileDrawerOpen(false)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Balance & Quick Actions */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-500/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                <span>{language === 'bn' ? 'বর্তমান ব্যালেন্স' : 'Current Balance'}</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 uppercase">
                {vipStats.currentTier} VIP
              </span>
            </div>

            <div className="text-2xl font-black font-mono-odds text-emerald-400">
              {formatMoney(balance)}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => handleModal('wallet')}
                className="py-2 px-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center justify-center gap-1 shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'ডিপোজিট' : 'Deposit'}</span>
              </button>

              <button
                onClick={() => handleModal('withdraw')}
                className="py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs flex items-center justify-center gap-1 border border-slate-700 active:scale-95 transition-all cursor-pointer"
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-teal-400" />
                <span>{language === 'bn' ? 'উইথড্র' : 'Withdraw'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Nav Items */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
          {/* 1. Game Views Section */}
          <div className="space-y-1">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {language === 'bn' ? 'গেমস ও স্পোর্টস' : 'Games & Sports'}
            </div>

            <button
              onClick={() => handleNav('sportsbook')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all ${
                currentView === 'sportsbook'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Trophy className="w-4 h-4 text-emerald-400" />
                <span>{language === 'bn' ? 'স্পোর্টসবুক ও লাইভ ম্যাচ' : 'Sportsbook & In-Play'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => handleNav('aviator')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all ${
                currentView === 'aviator'
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Rocket className="w-4 h-4 text-rose-400 animate-pulse" />
                <span>{language === 'bn' ? 'এভিয়েটর ক্র্যাশ গেম' : 'Aviator Crash'}</span>
              </div>
              <span className="px-1.5 py-0.2 rounded bg-rose-500 text-white font-bold text-[9px] animate-pulse">
                HOT
              </span>
            </button>

            <button
              onClick={() => handleNav('casino')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all ${
                currentView === 'casino'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base">🎯</span>
                <span>{language === 'bn' ? 'লাইভ ভিআইপি ক্যাসিনো' : 'Live VIP Casino'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => handleNav('slots')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all ${
                currentView === 'slots'
                  ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30 font-bold'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base">🎰</span>
                <span>{language === 'bn' ? 'স্লট মেশিন লাউঞ্জ' : 'Slots Lounge'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => handleNav('trading')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all ${
                currentView === 'trading'
                  ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>{language === 'bn' ? 'লাইভ বাইনারি ট্রেডিং' : 'Live Binary Trading'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => handleNav('lottery')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all ${
                currentView === 'lottery'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base">🎟️</span>
                <span>{language === 'bn' ? 'মেগা জ্যাকপট লটারি' : 'Mega Lottery'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>

          {/* 2. Rewards & Control Section */}
          <div className="space-y-1 pt-2 border-t border-slate-800/80">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {language === 'bn' ? 'পুরস্কার ও অ্যাকাউন্ট' : 'Rewards & Account'}
            </div>

            <button
              onClick={() => handleModal('vip')}
              className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-300 hover:bg-slate-900 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>{language === 'bn' ? 'ভিআইপি ক্যাশব্যাক ক্লাব' : 'VIP Cashback Club'}</span>
              </div>
              {vipStats.claimableCashback > 0 ? (
                <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-mono-odds font-black text-[9px] animate-pulse">
                  +৳{vipStats.claimableCashback.toFixed(0)}
                </span>
              ) : (
                <span className="text-[10px] text-amber-400 font-bold">
                  {vipStats.currentTier}
                </span>
              )}
            </button>

            <button
              onClick={() => handleModal('referral')}
              className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-300 hover:bg-slate-900 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>{language === 'bn' ? 'রেফার ও লাইফটাইম আয়' : 'Refer & Earn'}</span>
              </div>
              {referralStats.claimableCommission > 0 && (
                <span className="px-1.5 py-0.2 rounded bg-emerald-500 text-slate-950 font-mono-odds font-black text-[9px]">
                  +৳{referralStats.claimableCommission.toFixed(0)}
                </span>
              )}
            </button>

            <button
              onClick={() => handleModal('my_bets')}
              className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-300 hover:bg-slate-900 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <Receipt className="w-4 h-4 text-cyan-400" />
                <span>{language === 'bn' ? 'আমার বেটিং হিস্ট্রি' : 'My Bets'}</span>
              </div>
              {pendingBetsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded bg-emerald-500 text-slate-950 text-[10px] font-bold">
                  {pendingBetsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleModal('owner_vault')}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-amber-950/20 text-amber-300 border border-amber-500/20 hover:bg-amber-950/30 transition-all font-semibold"
            >
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>{language === 'bn' ? 'সাইট ওনার ভল্ট ও অ্যাডমিন' : 'Owner Vault & Admin'}</span>
              </div>
              {pendingActionsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white font-bold text-[9px] animate-pulse">
                  {pendingActionsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleModal('responsible')}
              className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-300 hover:bg-slate-900 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span>{language === 'bn' ? 'রেসপন্সিবল গেমিং' : 'Responsible Gaming'}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>

          {/* 3. Settings & Mobile Mode Switch */}
          <div className="space-y-2 pt-2 border-t border-slate-800/80">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {language === 'bn' ? 'মোড ও সেটিংস' : 'Mode & Settings'}
            </div>

            {/* Mobile Mode Switcher Button */}
            <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <div>
                  <div className="font-bold text-white text-[11px]">
                    {language === 'bn' ? 'মোবাইল অ্যাপ ভিউ' : 'Mobile App Mode'}
                  </div>
                  <div className="text-[9px] text-slate-400">
                    {isMobileMode
                      ? language === 'bn' ? 'মোবাইল মোড সক্রিয়' : 'Mobile Mode Active'
                      : language === 'bn' ? 'ডেস্কটপ মোড সক্রিয়' : 'Desktop Mode Active'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleMobileMode}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  isMobileMode
                    ? 'bg-emerald-500 text-slate-950 font-black'
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                {isMobileMode ? (language === 'bn' ? 'অন' : 'ON') : (language === 'bn' ? 'অফ' : 'OFF')}
              </button>
            </div>

            {/* Language & Sound Row */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center gap-1.5 font-bold cursor-pointer"
              >
                <span>{language === 'bn' ? '🇧🇩 বাংলা' : '🇬🇧 EN'}</span>
              </button>

              <button
                type="button"
                onClick={toggleMute}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center gap-1.5 font-bold cursor-pointer"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-[11px] text-rose-400">{language === 'bn' ? 'মিউট' : 'Muted'}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[11px] text-emerald-400">{language === 'bn' ? 'সাউন্ড অন' : 'Sound On'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800/80 text-[10px] text-slate-500 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-emerald-400 font-mono-odds font-semibold">24/7 লাইভ সাপোর্ট</span>
          </div>
          <span>v2.5 BD Mobile</span>
        </div>
      </div>
    </div>
  );
};
