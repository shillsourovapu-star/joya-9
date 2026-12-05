import React, { useState } from 'react';
import {
  Flame,
  Search,
  Wallet,
  PlusCircle,
  Receipt,
  Volume2,
  VolumeX,
  Play,
  FastForward,
  ShieldCheck,
  ChevronDown,
  Rocket,
  Trophy,
  Activity,
  TrendingUp,
  Crown,
  ArrowDownLeft,
  ArrowUpRight,
  Users,
  Menu,
  Smartphone,
  Monitor,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { OddsFormat } from '../types';

export const Header: React.FC = () => {
  const {
    language,
    setLanguage,
    t,
    formatMoney,
    currentView,
    setCurrentView,
    balance,
    oddsFormat,
    setOddsFormat,
    isMuted,
    toggleMute,
    placedBets,
    activeModal,
    setActiveModal,
    searchQuery,
    setSearchQuery,
    isSimulating,
    setIsSimulating,
    simulateTick,
    setOpenBetSlipMobile,
    selections,
    ownerVault,
    pendingActionsCount,
    referralStats,
    vipStats,
    isMobileMode,
    toggleMobileMode,
    setIsMobileDrawerOpen,
  } = useBetting();

  const [oddsDropdownOpen, setOddsDropdownOpen] = useState(false);

  const pendingBetsCount = placedBets.filter((b) => b.status === 'pending').length;

  return (
    <header className="sticky top-0 z-30 bg-[#0c1017]/95 backdrop-blur-md border-b border-slate-800/80 px-3 sm:px-4 lg:px-8 py-2.5 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Brand & Logo */}
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-6">
          {/* Mobile Drawer Trigger (Hamburger) */}
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="p-1.5 sm:p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-emerald-500/40 transition-colors shrink-0 cursor-pointer active:scale-95"
            title={language === 'bn' ? 'মেনু খুলুন' : 'Open Navigation Menu'}
          >
            <Menu className="w-4 h-4 text-emerald-400" />
          </button>

          <div
            onClick={() => setCurrentView('sportsbook')}
            className="flex items-center gap-2 cursor-pointer select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/40">
              <Flame className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold tracking-tight text-lg text-white font-display">
                  APEX<span className="text-emerald-400">BET</span>
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span>🇧🇩</span>
                  <span className="hidden sm:inline">BD সিস্টেম</span>
                </span>
              </div>
              <p className="text-[10px] text-emerald-400 font-semibold hidden sm:block -mt-0.5 tracking-wider">
                {language === 'bn' ? 'বিকাশ • নগদ • রকেট • উপায় অনুমোদিত' : 'bKash • Nagad • Rocket • Upay Verified'}
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar (Desktop only) */}
        <div className="hidden md:flex flex-1 max-w-xs lg:max-w-sm relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search teams, leagues, players..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-900/90 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Action Controls & Wallet */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3">
          {/* Live Simulator Controls (Desktop) */}
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded-lg p-1">
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              title={isSimulating ? 'Pause live match simulation' : 'Resume live match simulation'}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                isSimulating
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isSimulating ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
              {isSimulating ? 'Simulating' : 'Paused'}
            </button>
            <button
              onClick={simulateTick}
              title="Fast-forward match event tick"
              className="p-1 rounded text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
            >
              <FastForward className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Odds format dropdown (Desktop) */}
          <div className="relative hidden lg:block">
            <button
              onClick={() => setOddsDropdownOpen(!oddsDropdownOpen)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300 hover:border-slate-700 transition-colors"
            >
              <span className="text-[10px] text-slate-400 uppercase">Odds:</span>
              <span className="font-semibold text-emerald-400 capitalize">{oddsFormat}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {oddsDropdownOpen && (
              <div className="absolute right-0 mt-1 w-32 bg-slate-900 border border-slate-800 rounded-lg shadow-xl py-1 z-50">
                {(['decimal', 'fractional', 'american'] as OddsFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => {
                      setOddsFormat(fmt);
                      setOddsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs capitalize flex items-center justify-between ${
                      oddsFormat === fmt
                        ? 'text-emerald-400 bg-emerald-500/10 font-bold'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {fmt}
                    {oddsFormat === fmt && <span className="text-emerald-400">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sound Mute (Desktop) */}
          <button
            onClick={toggleMute}
            title={isMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
            className="hidden lg:flex p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-slate-300" />}
          </button>

          {/* App Install Button (Universal) */}
          <button
            onClick={() => setActiveModal('app_install')}
            className="flex items-center gap-1 px-2 py-1 sm:py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 hover:border-emerald-400 text-emerald-400 hover:text-emerald-300 transition-all text-xs font-bold shrink-0 cursor-pointer active:scale-95"
            title={language === 'bn' ? 'অফিশিয়াল মোবাইল অ্যাপ ডাউনলোড করুন' : 'Download Official Mobile App'}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="text-[10px] sm:text-[11px] font-black">
              {language === 'bn' ? 'অ্যাপ' : 'App'}
            </span>
          </button>

          {/* Language Switcher: Bangla / English */}
          <button
            onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
            className="flex items-center gap-1 px-2 py-1 sm:py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 text-slate-200 hover:text-white transition-all text-xs font-bold shrink-0 cursor-pointer active:scale-95"
            title={language === 'bn' ? 'Switch to English' : 'বাংলা ভাষায় পরিবর্তন করুন'}
          >
            <span className="text-xs sm:text-sm">{language === 'bn' ? '🇧🇩' : '🇬🇧'}</span>
            <span className="text-[10px] sm:text-[11px] font-extrabold text-emerald-400">
              {language === 'bn' ? 'বাংলা' : 'EN'}
            </span>
          </button>

          {/* Responsible Gaming (Desktop) */}
          <button
            onClick={() => setActiveModal('responsible')}
            title="Responsible Gaming & Safety"
            className="hidden xl:flex items-center gap-1 p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>

          {/* My Bets Button (Desktop) */}
          <button
            onClick={() => setActiveModal('my_bets')}
            className="relative hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 transition-all"
          >
            <Receipt className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">{t.myBets}</span>
            {pendingBetsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-bold">
                {pendingBetsCount}
              </span>
            )}
          </button>

          {/* Refer & Earn Button (Desktop) */}
          <button
            onClick={() => setActiveModal('referral')}
            title={language === 'bn' ? 'রেফার ও লাইফটাইম আর্ন (০% ঝুঁকিহীন পলিসি)' : 'Refer & Earn Lifetime Commission'}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-slate-900 border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 hover:text-white transition-all text-xs font-bold shadow-sm"
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">{language === 'bn' ? 'রেফার ও আয়' : 'Refer & Earn'}</span>
            {referralStats.claimableCommission > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-emerald-500 text-slate-950 font-mono-odds font-black text-[10px] animate-bounce">
                +৳{referralStats.claimableCommission.toFixed(0)}
              </span>
            )}
          </button>

          {/* VIP Tier & Weekly Cashback Button (Desktop) */}
          <button
            id="header-vip-cashback-btn"
            onClick={() => setActiveModal('vip')}
            title={language === 'bn' ? 'ভিআইপি লেভেল ও সাপ্তাহিক ক্যাশব্যাক (০% মালিক লস)' : 'VIP Tiers & Weekly Cashback'}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-slate-900 border border-amber-500/40 hover:border-amber-400 text-amber-300 hover:text-white transition-all text-xs font-bold shadow-sm"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">{language === 'bn' ? 'ভিআইপি' : 'VIP'}</span>
            <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase">
              {vipStats.currentTier}
            </span>
            {vipStats.claimableCashback > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-mono-odds font-black text-[10px] animate-bounce">
                +৳{vipStats.claimableCashback.toFixed(0)}
              </span>
            )}
          </button>

          {/* Site Owner Vault Button (Desktop) */}
          <button
            onClick={() => setActiveModal('owner_vault')}
            title={language === 'bn' ? 'মালিকের প্রফিট ভল্ট, ডিপোজিট যাচাই ও অ্যাডমিন কন্ট্রোল' : 'Site Owner Profit Vault & Admin Control'}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-amber-950/30 border border-amber-500/40 hover:border-amber-400 text-amber-300 hover:text-amber-200 transition-all text-xs font-bold shadow-sm"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>{t.ownerVault}</span>
            <span className="px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-mono-odds font-black text-[10px]">
              +{formatMoney(ownerVault.houseProfitBalance, true)}
            </span>
            {pendingActionsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white font-black text-[10px] animate-pulse">
                {pendingActionsCount}
              </span>
            )}
          </button>

          {/* Mobile Admin / Pending Icon (Only if pending tasks exist) */}
          {pendingActionsCount > 0 && (
            <button
              onClick={() => setActiveModal('owner_vault')}
              title="Admin Pending Actions"
              className="md:hidden relative p-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0"
            >
              <Crown className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[8px] flex items-center justify-center font-bold animate-pulse">
                {pendingActionsCount}
              </span>
            </button>
          )}

          {/* User Balance & Deposit / Withdraw Actions */}
          <div className="flex items-center gap-1 bg-gradient-to-r from-slate-900 to-slate-900/90 border border-emerald-500/30 rounded-xl pl-2 sm:pl-2.5 pr-1 py-1 shadow-inner ring-1 ring-emerald-500/20 shrink-0">
            <div className="flex items-center gap-1 mr-0.5 sm:mr-1">
              <Wallet className={`w-3.5 h-3.5 shrink-0 ${balance > 0 ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span className={`font-mono-odds font-black text-xs sm:text-sm whitespace-nowrap ${
                balance > 0 ? 'text-emerald-400' : 'text-slate-200'
              }`}>
                {formatMoney(balance)}
              </span>
            </div>

            {/* Deposit Button (Bright & High Contrast) */}
            <button
              onClick={() => setActiveModal('wallet')}
              className="px-2 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-[11px] transition-all flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
              title="Deposit Funds (১০ টি মাধ্যমে টাকা ভরুন)"
            >
              <ArrowDownLeft className="w-3 h-3 stroke-[3]" />
              <span>{language === 'bn' ? 'ডিপোজিট' : 'Deposit'}</span>
            </button>

            {/* Withdraw Button (Desktop / Tablet) */}
            <button
              onClick={() => setActiveModal('withdraw')}
              className="hidden sm:flex px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white font-bold text-[11px] border border-slate-700 transition-all items-center gap-1 active:scale-95"
              title="Withdraw Funds (টাকা উত্তোলন)"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-teal-400" />
              <span>{t.withdraw}</span>
            </button>
          </div>

          {/* Mobile Bet Slip Trigger (Only when selections exist) */}
          {selections.length > 0 && (
            <button
              onClick={() => setOpenBetSlipMobile(true)}
              className="lg:hidden relative p-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold shrink-0 animate-bounce cursor-pointer"
              title="Open Bet Slip"
            >
              <Receipt className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-bold">
                {selections.length}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
