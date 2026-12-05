/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BettingProvider, useBetting } from './context/BettingContext';
import { Header } from './components/Header';
import { TopGamingBar } from './components/TopGamingBar';
import { SportsNav } from './components/SportsNav';
import { MatchCard } from './components/MatchCard';
import { LiveMatchTracker } from './components/LiveMatchTracker';
import { BetSlip } from './components/BetSlip';
import { MyBetsModal } from './components/MyBetsModal';
import { DepositWithdrawModal } from './components/DepositWithdrawModal';
import { OwnerVaultModal } from './components/OwnerVaultModal';
import { AdminPanel } from './components/AdminPanel';
import { AiAnalysisModal } from './components/AiAnalysisModal';
import { ResponsibleGamingModal } from './components/ResponsibleGamingModal';
import { ReferralModal } from './components/ReferralModal';
import { VIPCashbackModal } from './components/VIPCashbackModal';
import { Toasts } from './components/Toasts';
import { AviatorGame } from './components/aviator/AviatorGame';
import { SlotsLounge } from './components/slots/SlotsLounge';
import { CasinoLobby } from './components/casino/CasinoLobby';
import { LotteryHub } from './components/lottery/LotteryHub';
import { LiveTradingGame } from './components/trading/LiveTradingGame';
import { MobileGamesShowcase } from './components/MobileGamesShowcase';
import { MobileDrawerMenu } from './components/MobileDrawerMenu';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AppStatusBar } from './components/AppStatusBar';
import { AppFloatingInstallBanner } from './components/AppFloatingInstallBanner';
import { AppInstallModal } from './components/AppInstallModal';
import {
  Flame,
  Activity,
  Receipt,
  Search,
  Sparkles,
  Smartphone,
  Monitor,
  Download,
} from 'lucide-react';

const SportsbookDashboard: React.FC = () => {
  const {
    currentView,
    matches,
    selectedSport,
    activeFilter,
    searchQuery,
    selectedMatch,
    selections,
    setOpenBetSlipMobile,
    language,
    isMobileMode,
    toggleMobileMode,
    setActiveModal,
  } = useBetting();

  // Filter matches by sport, status, and search query
  const filteredMatches = matches.filter((match) => {
    // Sport category
    if (selectedSport !== 'all' && match.sport !== selectedSport) {
      return false;
    }

    // Status filter
    if (activeFilter === 'live' && match.status !== 'live') {
      return false;
    }
    if (activeFilter === 'upcoming' && match.status !== 'upcoming') {
      return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchText = `${match.homeTeam.name} ${match.awayTeam.name} ${match.league} ${match.sport}`.toLowerCase();
      if (!matchText.includes(q)) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-[#04060a] text-slate-100 flex flex-col items-center selection:bg-emerald-500 selection:text-slate-950 font-sans antialiased">
      {/* Desktop Helper Control Bar */}
      <div className="hidden md:flex w-full bg-[#080c14]/95 border-b border-slate-800/80 px-4 py-2 items-center justify-between text-xs text-slate-400 select-none z-30">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="font-extrabold text-white tracking-wide font-display text-sm">
            ApeX Bet Pro
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-black uppercase">
            {isMobileMode ? '📱 মোবাইল অ্যাপ সিস্টেম' : '🖥️ ডেস্কটপ সিস্টেম'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveModal('app_install')}
            className="px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black flex items-center gap-1.5 hover:brightness-110 shadow-sm transition-all cursor-pointer text-xs"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{language === 'bn' ? '📲 অ্যাপ ডাউনলোড / ইনস্টল' : '📲 Install App (PWA/APK)'}</span>
          </button>

          <button
            type="button"
            onClick={toggleMobileMode}
            className="px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold flex items-center gap-1.5 transition-all cursor-pointer text-xs"
          >
            {isMobileMode ? (
              <>
                <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                <span>{language === 'bn' ? 'ডেস্কটপ মোড' : 'Desktop Mode'}</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                <span>{language === 'bn' ? 'অ্যাপ ফ্রেম মোড' : 'App Frame Mode'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main App Container: Either Smartphone Frame or Fullscreen */}
      <div
        className={`w-full bg-[#080c14] relative flex flex-col flex-1 pb-20 lg:pb-16 transition-all ${
          isMobileMode
            ? 'md:max-w-[480px] md:my-4 md:rounded-[42px] md:border-[7px] md:border-slate-800/90 md:shadow-[0_0_80px_rgba(0,0,0,0.9),0_0_30px_rgba(16,185,129,0.12)] md:ring-1 md:ring-slate-700/60 overflow-hidden'
            : 'max-w-7xl mx-auto'
        }`}
      >
        {/* Phone Top Status Bar */}
        <AppStatusBar />

        {/* Top Header */}
        <Header />

        {/* Top Gaming Navigation Bar (Mobile-Shape Swipeable Categories) */}
        <TopGamingBar />

        {/* Floating In-App Install Banner */}
        <AppFloatingInstallBanner />

        {/* Main Content Area */}
        <main className="flex-1 w-full px-2 sm:px-4 py-2 sm:py-3 space-y-3">
        {/* Dynamic View Switcher */}
        {currentView === 'aviator' ? (
          <AviatorGame />
        ) : currentView === 'slots' ? (
          <SlotsLounge />
        ) : currentView === 'casino' ? (
          <CasinoLobby />
        ) : currentView === 'lottery' ? (
          <LotteryHub />
        ) : currentView === 'trading' ? (
          <LiveTradingGame />
        ) : (
          <>
            {/* Featured Popular Games Showcase */}
            <MobileGamesShowcase />

            {/* Navigation & Sports Bar */}
            <SportsNav />

            {/* 2-Column Responsive Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-start">
              {/* Matches Column */}
              <div className="lg:col-span-7 xl:col-span-8 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <h1 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white font-display flex items-center gap-1.5">
                      {activeFilter === 'live' ? (
                        <>
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                          <span className="text-rose-400">
                            {language === 'bn' ? 'লাইভ ম্যাচসমূহ' : 'Live In-Play Matches'}
                          </span>
                        </>
                      ) : activeFilter === 'upcoming' ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400" />
                          <span>{language === 'bn' ? 'আসন্ন ম্যাচ' : 'Upcoming Fixtures'}</span>
                        </>
                      ) : (
                        <>
                          <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
                          <span>{language === 'bn' ? 'সব খেলার বাজার ও অডস' : 'Featured Markets & Live Odds'}</span>
                        </>
                      )}
                    </h1>
                    <span className="text-xs font-mono-odds px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                      {filteredMatches.length}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 hidden sm:block">
                    {language === 'bn'
                      ? 'অডসে ক্লিক করে স্লিপে যোগ করুন • রিয়েল-টাইম সেটেলমেন্ট'
                      : 'Click odds to add to Bet Slip • Real-time in-play settlement'}
                  </div>
                </div>

                {/* Matches Feed */}
                {filteredMatches.length === 0 ? (
                  <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-8 sm:p-10 text-center space-y-3">
                    <Search className="w-8 h-8 mx-auto text-slate-600" />
                    <p className="text-sm font-semibold text-slate-300">
                      {language === 'bn' ? 'কোন ম্যাচ পাওয়া যায়নি' : 'No matches found'}
                    </p>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      {language === 'bn'
                        ? 'অন্য কোন খেলা বেছে নিন অথবা সার্চ ক্লিয়ার করুন'
                        : 'Try clearing your search query or selecting "All Sports" to view available betting lines.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredMatches.map((match) => (
                      <MatchCard
                        key={match.id}
                        match={match}
                        isSelectedForTracker={selectedMatch?.id === match.id}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Live Radar + Bet Slip (Desktop only) */}
              <div className="hidden lg:flex lg:col-span-5 xl:col-span-4 flex-col gap-4 sticky top-16">
                <LiveMatchTracker />
                <BetSlip />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Floating Bet Slip Trigger Bar on Mobile / App Frame */}
      {selections.length > 0 && (
        <div className="fixed bottom-14 inset-x-0 md:max-w-[480px] md:left-1/2 md:-translate-x-1/2 z-40 p-2.5 pointer-events-none">
          <div className="pointer-events-auto bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/50 rounded-2xl p-2.5 flex items-center justify-between shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-emerald-500 text-slate-950 font-mono-odds font-black text-xs flex items-center justify-center shadow-md">
                {selections.length}
              </span>
              <div>
                <p className="text-xs font-bold text-white leading-tight">
                  {selections.length === 1 ? '1 Selection' : `${selections.length}-Leg Parlay`}
                </p>
                <p className="text-[10px] text-emerald-400 font-semibold">
                  {language === 'bn' ? 'বেট স্লিপ রেডি' : 'Ready to place'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setOpenBetSlipMobile(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{language === 'bn' ? 'বেট স্লিপ দেখুন' : 'Open Bet Slip'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Active in App Mode & on mobile) */}
      <div className={isMobileMode ? 'block' : 'lg:hidden'}>
        <MobileBottomNav />
      </div>

      {/* Close Phone Shell container if in mobile mode */}
      </div>

      {/* Global Overlays & Modals */}
      <MobileDrawerMenu />
      <BetSlip />
      <MyBetsModal />
      <DepositWithdrawModal />
      <OwnerVaultModal />
      <AdminPanel />
      <AiAnalysisModal />
      <ResponsibleGamingModal />
      <ReferralModal />
      <VIPCashbackModal />
      <AppInstallModal />
      <Toasts />
    </div>
  );
};

export default function App() {
  return (
    <BettingProvider>
      <SportsbookDashboard />
    </BettingProvider>
  );
}
