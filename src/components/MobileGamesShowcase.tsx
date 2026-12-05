import React, { useState, useEffect } from 'react';
import {
  Rocket,
  Flame,
  Sparkles,
  Trophy,
  Play,
  TrendingUp,
  Activity,
  Zap,
  Gift,
  Coins,
  ChevronRight,
  ShieldCheck,
  Users,
  Crown,
} from 'lucide-react';
import { useBetting, PlatformView } from '../context/BettingContext';
import { sounds } from '../utils/audioEffects';

interface FeaturedGame {
  id: PlatformView;
  titleBn: string;
  titleEn: string;
  categoryBn: string;
  categoryEn: string;
  badgeBn: string;
  badgeEn: string;
  badgeColor: string;
  playersCount: number;
  highlightBn: string;
  highlightEn: string;
  gradient: string;
  borderGlow: string;
  icon: React.ReactNode;
  multiplierText: string;
}

const FEATURED_GAMES: FeaturedGame[] = [
  {
    id: 'aviator',
    titleBn: 'এভিয়েটর ক্র্যাশ গেম',
    titleEn: 'Aviator Crash Game',
    categoryBn: 'ক্র্যাশ গেম • দ্রুত লাভ',
    categoryEn: 'Crash Game • Fast Win',
    badgeBn: '🔥 মোস্ট পপুলার',
    badgeEn: '🔥 MOST POPULAR',
    badgeColor: 'bg-rose-500 text-white',
    playersCount: 3840,
    highlightBn: '১০০x পর্যন্ত গুণক • অটো ক্যাশআউট',
    highlightEn: 'Up to 100x Multiplier • Auto Cashout',
    gradient: 'from-rose-950/90 via-slate-900 to-rose-900/50',
    borderGlow: 'hover:border-rose-500/60 border-rose-500/30',
    icon: <Rocket className="w-7 h-7 text-rose-400 animate-pulse" />,
    multiplierText: '100x+',
  },
  {
    id: 'casino',
    titleBn: 'লাইভ ভিআইপি ক্যাসিনো',
    titleEn: 'Live VIP Casino',
    categoryBn: 'রুলেট • বাকারা • ব্ল্যাকজ্যাক',
    categoryEn: 'Roulette • Baccarat • 21',
    badgeBn: '👑 ৯৮.৯% RTP',
    badgeEn: '👑 98.9% RTP',
    badgeColor: 'bg-amber-500 text-slate-950 font-black',
    playersCount: 1620,
    highlightBn: 'রিয়েল ডিলার • ইনস্ট্যান্ট পেআউট',
    highlightEn: 'Real Live Dealers • Instant Win',
    gradient: 'from-amber-950/90 via-slate-900 to-amber-900/50',
    borderGlow: 'hover:border-amber-500/60 border-amber-500/30',
    icon: <span className="text-3xl">🎯</span>,
    multiplierText: '36x',
  },
  {
    id: 'slots',
    titleBn: 'মেগা ৭ ৭৭ স্লট লাউঞ্জ',
    titleEn: 'Mega 777 Slots Lounge',
    categoryBn: 'মেগা জ্যাকপট • ফ্রি স্পিন',
    categoryEn: 'Mega Jackpot • Free Spins',
    badgeBn: '💎 জ্যাকপট ৳৫,০০,০০০',
    badgeEn: '💎 JACKPOT ৳500K',
    badgeColor: 'bg-purple-500 text-white font-bold',
    playersCount: 2240,
    highlightBn: 'ফরচুন ড্রাগন • গোল্ডেন সেভেন',
    highlightEn: 'Fortune Dragon • Golden 777',
    gradient: 'from-purple-950/90 via-slate-900 to-purple-900/50',
    borderGlow: 'hover:border-purple-500/60 border-purple-500/30',
    icon: <span className="text-3xl">🎰</span>,
    multiplierText: '500x',
  },
  {
    id: 'trading',
    titleBn: '১-মিনিট লাইভ ট্রেডিং',
    titleEn: '60s Binary Live Trading',
    categoryBn: 'বিটকয়েন • ক্রিপ্টো এক্সচেঞ্জ',
    categoryEn: 'BTC/USDT • Fast Exchange',
    badgeBn: '⚡ ৯০% পেআউট',
    badgeEn: '⚡ 90% PAYOUT',
    badgeColor: 'bg-cyan-500 text-slate-950 font-black',
    playersCount: 1180,
    highlightBn: 'লাইভ ক্যান্ডেলস্টিক • আপ/ডাউন ট্রেড',
    highlightEn: 'Live Candlestick • Up / Down Bet',
    gradient: 'from-cyan-950/90 via-slate-900 to-cyan-900/50',
    borderGlow: 'hover:border-cyan-500/60 border-cyan-500/30',
    icon: <Activity className="w-7 h-7 text-cyan-400" />,
    multiplierText: '1.92x',
  },
  {
    id: 'lottery',
    titleBn: 'ঢাকা কোটিপতি লটারি',
    titleEn: 'Dhaka Millionaire Lottery',
    categoryBn: 'ইনস্ট্যান্ট স্ক্র্যাচ • ডেইলি ড্র',
    categoryEn: 'Instant Scratch • Daily Draw',
    badgeBn: '🎁 ইনস্ট্যান্ট ক্যাশ',
    badgeEn: '🎁 INSTANT CASH',
    badgeColor: 'bg-emerald-500 text-slate-950 font-black',
    playersCount: 950,
    highlightBn: 'স্ক্র্যাচ করুন ও সাথে সাথে জিতুন',
    highlightEn: 'Scratch & Win Real Money',
    gradient: 'from-emerald-950/90 via-slate-900 to-emerald-900/50',
    borderGlow: 'hover:border-emerald-500/60 border-emerald-500/30',
    icon: <span className="text-3xl">🎟️</span>,
    multiplierText: '৳100K',
  },
  {
    id: 'sportsbook',
    titleBn: 'লাইভ স্পোর্টস বেটিং',
    titleEn: 'Live Sports Betting',
    categoryBn: 'বিপিএল ক্রিকেট • ফুটবল • টেনিস',
    categoryEn: 'Cricket • Football • Tennis',
    badgeBn: '🏏 লাইভ ইন-প্লে',
    badgeEn: '🏏 LIVE IN-PLAY',
    badgeColor: 'bg-teal-500 text-slate-950 font-black',
    playersCount: 4320,
    highlightBn: 'রিয়েল-টাইম লাইভ ওডস ও ক্যাশআউট',
    highlightEn: 'Real-time Odds & Fast Cashout',
    gradient: 'from-teal-950/90 via-slate-900 to-teal-900/50',
    borderGlow: 'hover:border-teal-500/60 border-teal-500/30',
    icon: <Trophy className="w-7 h-7 text-teal-400" />,
    multiplierText: 'LIVE',
  },
];

const INITIAL_WINNERS = [
  { id: 'w1', name: 'মো: রফিকুল (ঢাকা)', amount: '৳২৪,৫০০', game: 'Aviator 18.5x', icon: '🚀' },
  { id: 'w2', name: 'তানভীর আহমেদ (চট্টগ্রাম)', amount: '৳৩৫,০০০', game: 'Mega 777 Slots', icon: '🎰' },
  { id: 'w3', name: 'করিম হোসেন (সিলেট)', amount: '৳১৮,০০০', game: 'Lightning Roulette', icon: '🎯' },
  { id: 'w4', name: 'সাদিয়া ইসলাম (রাজশাহী)', amount: '৳১২,৫০০', game: 'BTC 60s Trading', icon: '📈' },
  { id: 'w5', name: 'শাওন মাহমুদ (খুলনা)', amount: '৳৫০,০০০', game: 'Lucky Scratch', icon: '🎟️' },
  { id: 'w6', name: 'সাকিব আল হাসান ফ্যান', amount: '৳২৮,০০০', game: 'BPL Cricket In-Play', icon: '🏏' },
];

export const MobileGamesShowcase: React.FC = () => {
  const { language, currentView, setCurrentView, setActiveModal, formatMoney, referralStats, vipStats } = useBetting();
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [winners, setWinners] = useState(INITIAL_WINNERS);
  const [liveJackpot, setLiveJackpot] = useState<number>(584920);

  // Auto-advance banner
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 4);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Slowly tick up progressive jackpot
  useEffect(() => {
    const jTimer = setInterval(() => {
      setLiveJackpot((prev) => prev + Math.floor(Math.random() * 15) + 3);
    }, 2500);
    return () => clearInterval(jTimer);
  }, []);

  // Periodic simulated new winner
  useEffect(() => {
    const winTimer = setInterval(() => {
      const names = [
        'মো: রায়হান (বগুড়া)',
        'আল-আমিন (বরিশাল)',
        'নাসির উদ্দিন (কুমিল্লা)',
        'ফারহান চৌধুরী (উত্তরা)',
        'সোহাগ রানা (মিরপুর)',
        'রাকিব হাসান (ময়মনসিংহ)',
      ];
      const games = [
        { name: 'Aviator 14.2x', icon: '🚀', min: 12000, max: 32000 },
        { name: 'Mega 777 Slots', icon: '🎰', min: 15000, max: 48000 },
        { name: 'Speed Baccarat', icon: '👑', min: 8000, max: 24000 },
        { name: '1-Min Trading', icon: '📈', min: 9000, max: 28000 },
      ];
      const randName = names[Math.floor(Math.random() * names.length)];
      const randGame = games[Math.floor(Math.random() * games.length)];
      const wonAmt = Math.floor(randGame.min + Math.random() * (randGame.max - randGame.min));

      const newWin = {
        id: 'w-' + Date.now(),
        name: randName,
        amount: `৳${wonAmt.toLocaleString()}`,
        game: randGame.name,
        icon: randGame.icon,
      };

      setWinners((prev) => [newWin, ...prev.slice(0, 7)]);
    }, 7000);

    return () => clearInterval(winTimer);
  }, []);

  const handleLaunchGame = (viewId: PlatformView) => {
    sounds.playClick();
    setCurrentView(viewId);
  };

  const heroBanners = [
    {
      targetView: 'aviator' as PlatformView,
      tagBn: 'হট ফেভারিট ক্র্যাশ গেম',
      tagEn: 'HOT CRASH GAME',
      titleBn: 'এভিয়েটর — উড়ুন এবং জিতুন!',
      titleEn: 'Aviator — Fly & Win Big!',
      descBn: 'বিমান ক্র্যাশ করার আগেই ক্যাশআউট করুন। ১০০ গুণ পর্যন্ত লাভের সুযোগ!',
      descEn: 'Cash out before the plane flies away. Win up to 100x in seconds!',
      accent: 'from-rose-600 to-amber-500',
      glow: 'shadow-rose-500/20 border-rose-500/40',
      btnTextBn: 'এভিয়েটর খেলুন 🚀',
      btnTextEn: 'Play Aviator 🚀',
      visual: (
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-600/30">
            <Rocket className="w-10 h-10 text-white animate-bounce" />
          </div>
          <span className="absolute -bottom-2 px-2 py-0.5 rounded-full bg-slate-950 border border-rose-400 text-rose-300 font-mono-odds font-black text-xs">
            18.40x
          </span>
        </div>
      ),
    },
    {
      targetView: 'slots' as PlatformView,
      tagBn: 'মেগা প্রগ্রেসিভ জ্যাকপট',
      tagEn: 'MEGA PROGRESSIVE JACKPOT',
      titleBn: 'মেগা ৭ ৭৭ স্লট — জ্যাকপট ৳৫,০০,০০০!',
      titleEn: 'Mega 777 Slots — ৳500K Jackpot!',
      descBn: 'ফরচুন ড্রাগন, ফ্রুট স্লট এবং ফ্রি স্পিন মাল্টিপ্লায়ার। এখনই স্পিন করুন!',
      descEn: 'Spin the reels with Mega Jackpot, Wilds, and Free Spin Multipliers!',
      accent: 'from-amber-500 via-purple-600 to-indigo-600',
      glow: 'shadow-amber-500/20 border-amber-500/40',
      btnTextBn: 'স্লট স্পিন করুন 🎰',
      btnTextEn: 'Spin Slots 🎰',
      visual: (
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-amber-500 to-purple-600 flex items-center justify-center shadow-lg shadow-amber-500/30 text-3xl sm:text-4xl">
            🎰
          </div>
          <span className="absolute -bottom-2 px-2 py-0.5 rounded-full bg-slate-950 border border-amber-400 text-amber-300 font-mono-odds font-black text-xs">
            777 GOLD
          </span>
        </div>
      ),
    },
    {
      targetView: 'casino' as PlatformView,
      tagBn: 'লাইভ ভিআইপি লাউঞ্জ',
      tagEn: 'LIVE VIP CASINO',
      titleBn: 'লাইভ রুলেট ও ম্যাকাও বাকারা',
      titleEn: 'Live Roulette & Speed Baccarat',
      descBn: 'রিয়েল এইচডি ডিলারের সাথে খেলুন। রুলেটে ৩৬ গুণ এবং বাকারায় ইনস্ট্যান্ট উইন!',
      descEn: 'Experience luxury live tables with European Roulette, Blackjack & Sic Bo!',
      accent: 'from-emerald-600 to-teal-500',
      glow: 'shadow-emerald-500/20 border-emerald-500/40',
      btnTextBn: 'ক্যাসিনো টেবিলে যান 🎯',
      btnTextEn: 'Enter Casino 🎯',
      visual: (
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 text-3xl sm:text-4xl">
            🎯
          </div>
          <span className="absolute -bottom-2 px-2 py-0.5 rounded-full bg-slate-950 border border-emerald-400 text-emerald-300 font-mono-odds font-black text-xs">
            36x WIN
          </span>
        </div>
      ),
    },
    {
      targetView: 'trading' as PlatformView,
      tagBn: '১-মিনিট ফাস্ট ট্রেড',
      tagEn: '60-SECOND TRADING',
      titleBn: 'বিটকয়েন লাইভ ট্রেডিং — ৯০% পেআউট!',
      titleEn: 'BTC/USDT Trading — 90% Payout!',
      descBn: 'ক্যান্ডেলস্টিক চার্ট দেখে আপ অথবা ডাউন বাজি ধরুন। মাত্র ৬০ সেকেন্ডে সিদ্ধান্ত!',
      descEn: 'Predict price movements with live candlestick charts and win in 60 seconds!',
      accent: 'from-cyan-600 to-blue-600',
      glow: 'shadow-cyan-500/20 border-cyan-500/40',
      btnTextBn: 'ট্রেডিং শুরু করুন 📈',
      btnTextEn: 'Start Trading 📈',
      visual: (
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-600/30">
            <Activity className="w-10 h-10 text-white animate-pulse" />
          </div>
          <span className="absolute -bottom-2 px-2 py-0.5 rounded-full bg-slate-950 border border-cyan-400 text-cyan-300 font-mono-odds font-black text-xs">
            +90% ROI
          </span>
        </div>
      ),
    },
  ];

  const currentBanner = heroBanners[activeSlide];

  return (
    <div className="space-y-4">
      {/* ================= HERO INTERACTIVE GAMES BANNER ================= */}
      <div className={`relative overflow-hidden rounded-2xl bg-slate-900 border ${currentBanner.glow} p-4 sm:p-5 shadow-2xl transition-all duration-500`}>
        {/* Ambient background glow */}
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-64 h-64 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-2 text-center sm:text-left flex-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 border border-slate-700/80 text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? currentBanner.tagBn : currentBanner.tagEn}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black font-display text-white tracking-tight">
              {language === 'bn' ? currentBanner.titleBn : currentBanner.titleEn}
            </h2>

            <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
              {language === 'bn' ? currentBanner.descBn : currentBanner.descEn}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <button
                onClick={() => handleLaunchGame(currentBanner.targetView)}
                className={`px-5 py-2.5 rounded-xl bg-gradient-to-r ${currentBanner.accent} text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition-all`}
              >
                <Play className="w-4 h-4 fill-white" />
                <span>{language === 'bn' ? currentBanner.btnTextBn : currentBanner.btnTextEn}</span>
              </button>

              <button
                onClick={() => setActiveModal('wallet')}
                className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-emerald-400 font-bold text-xs flex items-center gap-1.5"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'ডিপোজিট করুন' : 'Deposit'}</span>
              </button>
            </div>
          </div>

          {/* Right Visual element */}
          <div className="shrink-0 py-1">
            {currentBanner.visual}
          </div>
        </div>

        {/* Slide Indicator Dots */}
        <div className="flex items-center justify-center gap-1.5 pt-3">
          {heroBanners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveSlide(idx)}
              className={`h-1.5 rounded-full transition-all ${
                activeSlide === idx ? 'w-6 bg-emerald-400' : 'w-2 bg-slate-700 hover:bg-slate-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* ================= REAL-TIME WINNERS TICKER ================= */}
      <div className="bg-slate-900/90 border border-slate-800/90 rounded-xl px-3 py-2 flex items-center gap-3 overflow-hidden shadow-md">
        <div className="flex items-center gap-1.5 shrink-0 text-xs font-black uppercase text-amber-400 font-mono-odds border-r border-slate-800 pr-3">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">{language === 'bn' ? 'লাইভ বিজয়ীরা' : 'LIVE WINNERS'}</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </div>

        {/* Ticker marquee */}
        <div className="flex items-center gap-4 overflow-x-auto scrollbar-none py-0.5 whitespace-nowrap text-xs">
          {winners.slice(0, 5).map((w) => (
            <div
              key={w.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800/80 text-slate-300 shrink-0 animate-fadeIn"
            >
              <span>{w.icon}</span>
              <span className="font-semibold text-white">{w.name}</span>
              <span className="text-slate-400">• {w.game}</span>
              <span className="text-emerald-400 font-mono-odds font-black">{w.amount}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ================= DUAL REWARD BANNERS: REFERRAL + VIP CASHBACK (0% LOSS GUARANTEED) ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Banner 1: Refer & Earn */}
        <div
          onClick={() => setActiveModal('referral')}
          className="cursor-pointer group relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950/70 via-slate-900 to-teal-950/60 border border-emerald-500/40 p-3 sm:p-4 shadow-xl hover:border-emerald-400 transition-all active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-md group-hover:scale-105 transition-transform shrink-0">
                <Users className="w-5 h-5 text-slate-950 stroke-[2.5]" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-white group-hover:text-emerald-300 transition-colors">
                    {language === 'bn' ? 'রেফার ও লাইফটাইম কমিশন' : 'Refer & Earn Lifetime Cut'}
                  </span>
                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-black text-[9px] uppercase">
                    {language === 'bn' ? '০% লস' : 'Zero Loss'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-1">
                  {language === 'bn'
                    ? 'বন্ধুদের ইনভাইট করুন এবং টার্নওভার থেকে প্রতি গেমে কমিশন আয় করুন!'
                    : 'Invite friends and earn lifetime commission on every bet.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {referralStats.claimableCommission > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono-odds font-black text-[10px] animate-bounce">
                  +৳{referralStats.claimableCommission.toFixed(0)}
                </span>
              )}
              <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>

        {/* Banner 2: VIP Tier & Weekly Cashback */}
        <div
          id="vip-cashback-showcase-banner"
          onClick={() => setActiveModal('vip')}
          className="cursor-pointer group relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-950/70 via-slate-900 to-yellow-950/60 border border-amber-500/40 p-3 sm:p-4 shadow-xl hover:border-amber-400 transition-all active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-slate-950 shadow-md group-hover:scale-105 transition-transform shrink-0">
                <Crown className="w-5 h-5 text-slate-950 stroke-[2.5]" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-white group-hover:text-amber-300 transition-colors">
                    {language === 'bn' ? 'ভিআইপি স্তর ও সাপ্তাহিক ক্যাশব্যাক' : 'VIP Tiers & Weekly Cashback'}
                  </span>
                  <span className="px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black text-[9px] uppercase">
                    {vipStats.currentTier}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-1">
                  {language === 'bn'
                    ? 'প্রতি সপ্তাহে লসের উপর সর্বোচ্চ ১২% ক্যাশব্যাক সরাসরি ওয়ালেটে পান!'
                    : 'Get up to 12% weekly net-loss cashback deposited directly to balance.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {vipStats.claimableCashback > 0 ? (
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono-odds font-black text-[10px] animate-bounce">
                  +৳{vipStats.claimableCashback.toFixed(0)}
                </span>
              ) : (
                <span className="text-[10px] font-mono-odds text-amber-400/80 font-bold hidden sm:inline">
                  {language === 'bn' ? 'সাপ্তাহিক রিওয়ার্ড' : 'Weekly Rewards'}
                </span>
              )}
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= QUICK GAMES GRID (FRONT & CENTER ON MOBILE) ================= */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white font-display">
              {language === 'bn' ? 'সবচেয়ে জনপ্রিয় গেমস — সরাসরি খেলুন' : 'Popular Games — Play Instant'}
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>{language === 'bn' ? '১২,৫০০+ জন লাইভ খেলছেন' : '12,500+ Online'}</span>
          </span>
        </div>

        {/* Responsive Grid: 2 columns on mobile, 3 on tablet/desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {FEATURED_GAMES.map((game) => {
            const isCurrentlySelected = currentView === game.id;

            return (
              <div
                key={game.id}
                onClick={() => handleLaunchGame(game.id)}
                className={`cursor-pointer group relative overflow-hidden rounded-2xl bg-gradient-to-b ${game.gradient} border ${
                  isCurrentlySelected ? 'border-emerald-400 ring-2 ring-emerald-500/30' : game.borderGlow
                } p-3 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-xl active:scale-95`}
              >
                {/* Top badge and player count */}
                <div className="flex items-start justify-between gap-1 mb-2">
                  <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-tight ${game.badgeColor}`}>
                    {language === 'bn' ? game.badgeBn : game.badgeEn}
                  </span>
                  <span className="text-[10px] font-mono-odds font-bold text-slate-400 flex items-center gap-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    {game.playersCount}
                  </span>
                </div>

                {/* Center Icon */}
                <div className="my-2 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {game.icon}
                  </div>
                </div>

                {/* Game Title & Info */}
                <div className="space-y-1 text-center mt-1">
                  <h4 className="text-xs sm:text-sm font-extrabold text-white group-hover:text-emerald-300 transition-colors leading-tight">
                    {language === 'bn' ? game.titleBn : game.titleEn}
                  </h4>
                  <p className="text-[10px] text-slate-400 truncate">
                    {language === 'bn' ? game.categoryBn : game.categoryEn}
                  </p>
                </div>

                {/* Action Play Button */}
                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="font-mono-odds font-black text-amber-400">
                    {game.multiplierText}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 group-hover:bg-emerald-500 text-emerald-400 group-hover:text-slate-950 font-bold transition-all flex items-center gap-0.5 text-[10px]">
                    <span>{language === 'bn' ? 'খেলুন' : 'Play'}</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
