import React, { useState } from 'react';
import {
  X,
  Crown,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Gift,
  HelpCircle,
  Clock,
  ArrowRight,
  Flame,
  Zap,
  Award,
  CheckCircle2,
  Lock,
  ChevronRight,
  Info,
  Calendar,
  Layers,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { VIP_TIERS, getVIPTierConfig, getNextVIPTier } from '../data/vipData';

export const VIPCashbackModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    language,
    formatMoney,
    vipStats,
    ownerVIPSettings,
    claimDailyCashback,
    claimWeeklyCashback,
    simulateTestLoss,
  } = useBetting();

  const [activeTab, setActiveTab] = useState<'overview' | 'tiers' | 'history' | 'zeroloss'>('overview');

  if (activeModal !== 'vip') return null;

  const currentTierConfig = getVIPTierConfig(vipStats.currentTier);
  const { nextTier, turnoverNeeded } = getNextVIPTier(vipStats.currentTier);

  const progressPercent = nextTier
    ? Math.min(100, Math.round((vipStats.lifetimeTurnover / nextTier.minTurnover) * 100))
    : 100;

  const turnoverRemaining = nextTier
    ? Math.max(0, nextTier.minTurnover - vipStats.lifetimeTurnover)
    : 0;

  const totalAvailableToClaim = (vipStats.claimableDailyCashback || 0) + (vipStats.claimableCashback || 0);

  return (
    <div
      id="vip-cashback-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={() => setActiveModal(null)}
    >
      <div
        id="vip-cashback-modal-card"
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-slate-900 border border-amber-500/30 rounded-2xl shadow-2xl shadow-amber-950/40 text-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="relative px-5 py-4 md:px-6 md:py-5 bg-gradient-to-r from-amber-950/80 via-slate-900 to-yellow-950/80 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-2xl shadow-lg shadow-amber-500/20 border border-amber-300/40">
              {currentTierConfig.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl md:text-2xl font-black text-amber-300 font-display flex items-center gap-1.5">
                  <Crown className="w-5 h-5 text-amber-400" />
                  {language === 'bn' ? 'ভিআইপি লেভেল ও সাপ্তাহিক ক্যাশব্যাক' : 'VIP Tiers & Weekly Cashback'}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {language === 'bn' ? '০% সাইট মালিক লস' : '0% Owner Loss'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {language === 'bn'
                  ? 'টার্নওভার বৃদ্ধি করে ভিআইপি র্যাংক আপগ্রেড করুন এবং প্রতি সপ্তাহে লস রিফান্ড পান'
                  : 'Level up your VIP rank by wagering and receive guaranteed weekly net-loss cashback'}
              </p>
            </div>
          </div>

          <button
            id="close-vip-modal-btn"
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors border border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center px-4 md:px-6 bg-slate-950/60 border-b border-slate-800 gap-1 md:gap-2 overflow-x-auto scrollbar-none py-2">
          <button
            id="tab-vip-overview"
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {language === 'bn' ? 'ক্যাশব্যাক ড্যাশবোর্ড' : 'Cashback Hub'}
            {vipStats.claimableCashback > 0 && (
              <span className="ml-1 px-1.5 py-0.2 text-[10px] font-black rounded-full bg-slate-950 text-amber-400">
                {formatMoney(vipStats.claimableCashback, true)}
              </span>
            )}
          </button>

          <button
            id="tab-vip-tiers"
            onClick={() => setActiveTab('tiers')}
            className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'tiers'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Award className="w-4 h-4" />
            {language === 'bn' ? '৫টি ভিআইপি র্যাংক ও সুযোগ-সুবিধা' : 'VIP 5-Tier Ladder'}
          </button>

          <button
            id="tab-vip-history"
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Clock className="w-4 h-4" />
            {language === 'bn' ? 'ক্যাশব্যাক ক্লেইম ইতিহাস' : 'Claims History'}
          </button>

          <button
            id="tab-vip-zeroloss"
            onClick={() => setActiveTab('zeroloss')}
            className={`px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'zeroloss'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 font-black'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            {language === 'bn' ? 'মালিকের ০% লস পলিসি' : 'Owner 0% Loss Math'}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 md:p-6 overflow-y-auto max-h-[calc(92vh-140px)] space-y-5">
          {/* TAB 1: OVERVIEW & CASHBACK HUB */}
          {activeTab === 'overview' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Top VIP Status Card */}
              <div className="p-4 md:p-5 rounded-xl bg-gradient-to-br from-slate-800/90 via-slate-850 to-slate-900 border border-amber-500/30 shadow-lg">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="text-3xl md:text-4xl p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                      {currentTierConfig.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs uppercase tracking-wider font-bold text-amber-400">
                          {language === 'bn' ? 'বর্তমান ভিআইপি স্তর' : 'Current VIP Tier'}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          {currentTierConfig.cashbackPercent}% {language === 'bn' ? 'ক্যাশব্যাক রেট' : 'Cashback'}
                        </span>
                      </div>
                      <h3 className="text-xl md:text-2xl font-black text-white font-display">
                        {language === 'bn' ? currentTierConfig.nameBn : currentTierConfig.nameEn}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {language === 'bn'
                          ? `লাইফটাইম টার্নওভার: ${formatMoney(vipStats.lifetimeTurnover, true)}`
                          : `Lifetime Turnover: ${formatMoney(vipStats.lifetimeTurnover, true)}`}
                      </p>
                    </div>
                  </div>

                  {nextTier && (
                    <div className="md:text-right bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                      <div className="text-xs text-slate-400">
                        {language === 'bn' ? 'পরবর্তী র্যাংক' : 'Next VIP Tier'}:{' '}
                        <span className="font-bold text-amber-300">
                          {nextTier.icon} {language === 'bn' ? nextTier.nameBn : nextTier.nameEn}
                        </span>
                      </div>
                      <div className="text-sm font-black text-emerald-400 mt-0.5">
                        {language === 'bn'
                          ? `আরও ${formatMoney(turnoverRemaining, true)} টার্নওভার বাকি`
                          : `${formatMoney(turnoverRemaining, true)} turnover remaining`}
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress Bar to next tier */}
                {nextTier && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80">
                    <div className="flex justify-between text-xs font-mono-odds mb-1 text-slate-300">
                      <span>{formatMoney(vipStats.lifetimeTurnover, true)}</span>
                      <span className="text-amber-400 font-bold">{progressPercent}%</span>
                      <span>{formatMoney(nextTier.minTurnover, true)}</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-700/60 overflow-hidden p-0.5">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-500 shadow-sm shadow-amber-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Simulator Tool Bar */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-amber-500/30 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <span>{language === 'bn' ? 'টেস্টিং টুল: ক্যাশব্যাক সিমুলেটর' : 'Testing Tool: Instant Cashback Simulator'}</span>
                      <span className="text-[10px] px-2 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                        {language === 'bn' ? '১-ক্লিক টেস্ট' : '1-Click Test'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {language === 'bn'
                        ? 'টার্নওভার ও লস ট্র্যাক করে দৈনিক ও সাপ্তাহিক উভয় ক্যাশব্যাক সক্রিয় করুন'
                        : 'Simulate wagering loss to test daily and weekly claim buttons immediately'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => simulateTestLoss(1000)}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all shadow-md flex items-center gap-1.5 active:scale-95 cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? '🧪 ৳১,০০০ টেস্ট লস যোগ করুন' : '🧪 Add ৳1,000 Test Loss'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => simulateTestLoss(5000)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-bold text-xs transition-all cursor-pointer"
                  >
                    <span>+৳৫,০০০</span>
                  </button>
                </div>
              </div>

              {/* DUAL CASHBACK BOXES: DAILY & WEEKLY */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* 1. DAILY CASHBACK BOX */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-950/35 via-slate-900 to-slate-950 border-2 border-amber-500/40 shadow-xl flex flex-col justify-between relative overflow-hidden">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Flame className="w-5 h-5 text-amber-400" />
                        <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                          {language === 'bn' ? 'দৈনিক ভিআইপি লস ক্যাশব্যাক' : 'Daily VIP Loss Cashback'}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                        {language === 'bn' ? 'প্রতিদিনের সাইকেল' : 'Daily Cycle'}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2.5">
                      <div className="text-3xl md:text-4xl font-black font-mono-odds text-amber-400">
                        {formatMoney(vipStats.claimableDailyCashback || 0, true)}
                      </div>
                      <div className="text-xs font-bold text-slate-400">
                        {language === 'bn'
                          ? `(দৈনিক হার: ${currentTierConfig.dailyCashbackPercent}%)`
                          : `(Daily: ${currentTierConfig.dailyCashbackPercent}%)`}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {language === 'bn'
                        ? `আজকের নিট লস (${formatMoney(vipStats.dailyNetLoss || 0, true)}) এর উপর আপনার ভিআইপি র‍্যাঙ্ক অনুযায়ী ${currentTierConfig.dailyCashbackPercent}% ক্যাশব্যাক বরাদ্দ হয়েছে।`
                        : `Allocated ${currentTierConfig.dailyCashbackPercent}% daily cashback on today's net loss (${formatMoney(vipStats.dailyNetLoss || 0, true)}).`}
                    </p>

                    {/* Daily Stats mini grid */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
                      <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 text-center">
                        <div className="text-[9px] text-slate-400 uppercase font-bold">
                          {language === 'bn' ? 'দৈনিক বাজি' : 'Daily Bet'}
                        </div>
                        <div className="text-xs font-black font-mono-odds text-cyan-400 mt-0.5">
                          {formatMoney(vipStats.dailyWagered || 0, true)}
                        </div>
                      </div>
                      <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 text-center">
                        <div className="text-[9px] text-slate-400 uppercase font-bold">
                          {language === 'bn' ? 'দৈনিক জয়' : 'Daily Wins'}
                        </div>
                        <div className="text-xs font-black font-mono-odds text-emerald-400 mt-0.5">
                          {formatMoney(vipStats.dailyWins || 0, true)}
                        </div>
                      </div>
                      <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 text-center">
                        <div className="text-[9px] text-slate-400 uppercase font-bold">
                          {language === 'bn' ? 'দৈনিক লস' : 'Daily Loss'}
                        </div>
                        <div className="text-xs font-black font-mono-odds text-rose-400 mt-0.5">
                          {formatMoney(vipStats.dailyNetLoss || 0, true)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 space-y-2">
                    <button
                      id="claim-daily-cashback-btn"
                      onClick={() => claimDailyCashback()}
                      disabled={(vipStats.claimableDailyCashback || 0) <= 0 || !ownerVIPSettings.isActive}
                      className={`w-full py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
                        (vipStats.claimableDailyCashback || 0) > 0 && ownerVIPSettings.isActive
                          ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 hover:brightness-110 shadow-amber-500/30 cursor-pointer animate-pulse'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      <Zap className="w-4 h-4" />
                      {(vipStats.claimableDailyCashback || 0) > 0
                        ? language === 'bn'
                          ? `দৈনিক ক্যাশব্যাক নিন (${formatMoney(vipStats.claimableDailyCashback || 0, true)})`
                          : `Claim Daily Cashback (${formatMoney(vipStats.claimableDailyCashback || 0, true)})`
                        : language === 'bn'
                        ? 'দৈনিক ক্লেইমযোগ্য ব্যালেন্স নেই'
                        : 'No Daily Cashback to Claim'}
                    </button>

                    <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3 text-amber-400" />
                      {language === 'bn'
                        ? 'প্রতিদিন রাত ১২:০০ টায় দৈনিক ক্যাশব্যাক প্রস্তুত হয়'
                        : 'Daily cashback is renewed everyday at 00:00'}
                    </div>
                  </div>
                </div>

                {/* 2. WEEKLY CASHBACK BOX */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/35 via-slate-900 to-slate-950 border-2 border-cyan-500/40 shadow-xl flex flex-col justify-between relative overflow-hidden">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Gift className="w-5 h-5 text-cyan-400" />
                        <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
                          {language === 'bn' ? 'সাপ্তাহিক ভিআইপি লস ক্যাশব্যাক' : 'Weekly VIP Loss Cashback'}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                        {language === 'bn' ? 'সাপ্তাহিক সাইকেল' : 'Weekly Cycle'}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2.5">
                      <div className="text-3xl md:text-4xl font-black font-mono-odds text-cyan-400">
                        {formatMoney(vipStats.claimableCashback, true)}
                      </div>
                      <div className="text-xs font-bold text-slate-400">
                        {language === 'bn'
                          ? `(সাপ্তাহিক হার: ${currentTierConfig.cashbackPercent}%)`
                          : `(Weekly: ${currentTierConfig.cashbackPercent}%)`}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {language === 'bn'
                        ? `চলতি সপ্তাহের মোট নিট লস (${formatMoney(vipStats.weeklyNetLoss, true)}) এর উপর আপনার ভিআইপি র‍্যাঙ্ক অনুযায়ী ${currentTierConfig.cashbackPercent}% ক্যাশব্যাক বরাদ্দ হয়েছে।`
                        : `Allocated ${currentTierConfig.cashbackPercent}% weekly cashback on weekly net loss (${formatMoney(vipStats.weeklyNetLoss, true)}).`}
                    </p>

                    {/* Weekly Stats mini grid */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
                      <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 text-center">
                        <div className="text-[9px] text-slate-400 uppercase font-bold">
                          {language === 'bn' ? 'সাপ্তাহিক বাজি' : 'Weekly Bet'}
                        </div>
                        <div className="text-xs font-black font-mono-odds text-cyan-400 mt-0.5">
                          {formatMoney(vipStats.weeklyWagered, true)}
                        </div>
                      </div>
                      <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 text-center">
                        <div className="text-[9px] text-slate-400 uppercase font-bold">
                          {language === 'bn' ? 'সাপ্তাহিক জয়' : 'Weekly Wins'}
                        </div>
                        <div className="text-xs font-black font-mono-odds text-emerald-400 mt-0.5">
                          {formatMoney(vipStats.weeklyWins, true)}
                        </div>
                      </div>
                      <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 text-center">
                        <div className="text-[9px] text-slate-400 uppercase font-bold">
                          {language === 'bn' ? 'সাপ্তাহিক লস' : 'Weekly Loss'}
                        </div>
                        <div className="text-xs font-black font-mono-odds text-rose-400 mt-0.5">
                          {formatMoney(vipStats.weeklyNetLoss, true)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 space-y-2">
                    <button
                      id="claim-weekly-cashback-btn"
                      onClick={() => claimWeeklyCashback()}
                      disabled={vipStats.claimableCashback <= 0 || !ownerVIPSettings.isActive}
                      className={`w-full py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
                        vipStats.claimableCashback > 0 && ownerVIPSettings.isActive
                          ? 'bg-gradient-to-r from-cyan-500 via-teal-400 to-cyan-500 text-slate-950 hover:brightness-110 shadow-cyan-500/30 cursor-pointer animate-pulse'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      <Gift className="w-4 h-4" />
                      {vipStats.claimableCashback > 0
                        ? language === 'bn'
                          ? `সাপ্তাহিক ক্যাশব্যাক নিন (${formatMoney(vipStats.claimableCashback, true)})`
                          : `Claim Weekly Cashback (${formatMoney(vipStats.claimableCashback, true)})`
                        : language === 'bn'
                        ? 'সাপ্তাহিক ক্লেইমযোগ্য ব্যালেন্স নেই'
                        : 'No Weekly Cashback to Claim'}
                    </button>

                    <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3 text-cyan-400" />
                      {language === 'bn'
                        ? 'প্রতি সোমবার রাত ১২:০০ টায় সাপ্তাহিক ক্যাশব্যাক চক্র সম্পন্ন হয়'
                        : 'Weekly distribution: Every Monday at 00:00'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Perks of Current Tier */}
              <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                <h4 className="text-xs font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5 mb-3">
                  <Award className="w-4 h-4 text-amber-400" />
                  {language === 'bn'
                    ? `${currentTierConfig.nameBn} এর এক্সক্লুসিভ সুবিধাসমূহ:`
                    : `Exclusive Perks for ${currentTierConfig.nameEn}:`}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(language === 'bn' ? currentTierConfig.perksBn : currentTierConfig.perksEn).map(
                    (perk, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{perk}</span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VIP 5-TIER LADDER */}
          {activeTab === 'tiers' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="text-xs text-slate-400 leading-relaxed">
                {language === 'bn'
                  ? 'আপনার কোনো অতিরিক্ত খরচ নেই! আপনি যত বেশি ক্যাসিনো, স্লট, ট্রেডিং বা স্পোর্টসে খেলবেন, তত দ্রুত আপনার ভিআইপি র্যাংক বৃদ্ধি পাবে এবং সর্বোচ্চ ১২% পর্যন্ত ক্যাশব্যাক পাবেন।'
                  : 'No extra cost required! The more volume you bet across sports, casino, and trading, the higher your VIP tier ascends with up to 12% weekly net-loss cashback.'}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {VIP_TIERS.map((tier) => {
                  const isCurrent = tier.level === vipStats.currentTier;
                  return (
                    <div
                      key={tier.level}
                      className={`relative flex flex-col p-4 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-b from-amber-950/50 via-slate-900 to-slate-900 border-amber-400 shadow-xl shadow-amber-500/20 ring-1 ring-amber-400'
                          : 'bg-slate-950/60 border-slate-800 opacity-90'
                      }`}
                    >
                      {isCurrent && (
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400 text-slate-950 uppercase tracking-wider shadow">
                          {language === 'bn' ? 'বর্তমান স্তর' : 'Active Tier'}
                        </span>
                      )}

                      <div className="text-center pb-3 border-b border-slate-800">
                        <div className="text-3xl mb-1">{tier.icon}</div>
                        <div className="text-sm font-black text-white">
                          {language === 'bn' ? tier.nameBn.split(' ')[0] : tier.nameEn}
                        </div>
                        <div className="flex items-center justify-center gap-1.5 mt-1">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono-odds font-bold border border-amber-500/30">
                            দৈনিক {tier.dailyCashbackPercent}%
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono-odds font-bold border border-cyan-500/30">
                            সাপ্তাহিক {tier.cashbackPercent}%
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 py-3 flex-1 text-[11px] text-slate-300">
                        <div className="flex justify-between py-1 border-b border-slate-900">
                          <span className="text-slate-500">{language === 'bn' ? 'টার্নওভার' : 'Turnover'}:</span>
                          <span className="font-bold text-cyan-400 font-mono-odds">
                            {tier.minTurnover === 0 ? '৳০' : formatMoney(tier.minTurnover, true)}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-900">
                          <span className="text-slate-500">{language === 'bn' ? 'উইথড্রল/দিন' : 'Daily Limit'}:</span>
                          <span className="font-bold text-emerald-400 font-mono-odds">
                            {formatMoney(tier.dailyWithdrawLimit, true)}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-900">
                          <span className="text-slate-500">{language === 'bn' ? 'লেভেল বোনাস' : 'Level Bonus'}:</span>
                          <span className="font-bold text-amber-400 font-mono-odds">
                            {tier.levelUpBonus > 0 ? formatMoney(tier.levelUpBonus, true) : '—'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">
                          {language === 'bn' ? 'সুবিধাসমূহ' : 'Perks'}:
                        </div>
                        <ul className="text-[10px] text-slate-400 space-y-1">
                          {(language === 'bn' ? tier.perksBn : tier.perksEn).slice(0, 3).map((p, i) => (
                            <li key={i} className="flex items-center gap-1 line-clamp-1">
                              <span className="text-amber-400">•</span> {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: CLAIMS HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-amber-300">
                  {language === 'bn' ? 'পূর্ববর্তী ক্যাশব্যাক ক্লেইম রেকর্ড' : 'Cashback Claim Ledger'}
                </h4>
                <div className="text-xs text-slate-400">
                  {language === 'bn' ? 'মোট প্রাপ্ত:' : 'Total Claimed:'}{' '}
                  <span className="font-mono-odds font-bold text-amber-400">
                    {formatMoney(vipStats.totalCashbackReceived, true)}
                  </span>
                </div>
              </div>

              {vipStats.claimsHistory.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/50 rounded-xl border border-slate-800 text-slate-500 text-xs">
                  {language === 'bn' ? 'এখনো কোনো ক্যাশব্যাক ক্লেইম করা হয়নি।' : 'No claims made yet.'}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">{language === 'bn' ? 'তারিখ ও সময়' : 'Date'}</th>
                        <th className="py-2.5 px-3">{language === 'bn' ? 'সাপ্তাহিক সাইকেল' : 'Cycle'}</th>
                        <th className="py-2.5 px-3">{language === 'bn' ? 'সাপ্তাহিক নিট লস' : 'Net Loss'}</th>
                        <th className="py-2.5 px-3">{language === 'bn' ? 'ক্যাশব্যাক রেট' : 'Rate'}</th>
                        <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'প্রাপ্ত রিওয়ার্ড' : 'Reward'}</th>
                        <th className="py-2.5 px-3 text-center">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                      {vipStats.claimsHistory.map((claim) => (
                        <tr key={claim.id} className="hover:bg-slate-800/30">
                          <td className="py-2 px-3 font-mono-odds text-slate-300">{claim.date}</td>
                          <td className="py-2 px-3 text-slate-400">{claim.weekRange}</td>
                          <td className="py-2 px-3 font-mono-odds text-rose-400">
                            {formatMoney(claim.netLossAmount, true)}
                          </td>
                          <td className="py-2 px-3 font-mono-odds text-amber-400">
                            {claim.cashbackPercent}%
                          </td>
                          <td className="py-2 px-3 text-right font-mono-odds font-black text-emerald-400">
                            +{formatMoney(claim.amountClaimed, true)}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              {language === 'bn' ? 'পরিশোধিত' : 'Paid'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ZERO-LOSS OWNER MATHEMATICAL PROOF */}
          {activeTab === 'zeroloss' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-slate-200 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <ShieldCheck className="w-5 h-5" />
                  {language === 'bn'
                    ? 'মালিকের কোনো প্রকার লস না হওয়ার গাণিতিক নিশ্চয়তা (Mathematical Zero-Loss Proof)'
                    : 'Owner Zero-Loss Mathematical Proof'}
                </div>

                <p className="leading-relaxed text-slate-300">
                  {language === 'bn'
                    ? 'আন্তর্জাতিক বেটিং ও ক্যাসিনো প্ল্যাটফর্মগুলোতে (যেমন Stake, Bet365) ক্যাশব্যাক কখনোই ডিপোজিট বা জয়ের উপর দেওয়া হয় না। ক্যাশব্যাক দেওয়া হয় শুধুমাত্র খেলোয়াড়ের নিট লোকসানের (Net Loss) উপর।'
                    : 'Standard enterprise bookmakers only issue cashback on player Net Losses, never on gross deposits or wins.'}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] font-bold text-amber-400">
                      {language === 'bn' ? '১. শতভাগ লস থেকে অর্থায়ন' : '1. Net Loss Funded'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {language === 'bn'
                        ? 'খেলোয়াড় ১,০০০ টাকা হারলে সেই ১,০০০ টাকা সম্পূর্ণ সাইট মালিকের ঘরে জমা হয়।'
                        : 'Player loses ৳1,000, meaning the house absorbed 100% of that loss.'}
                    </div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] font-bold text-emerald-400">
                      {language === 'bn' ? '২. মালিকের ৯০-৯৫% নিট লাভ' : '2. 90-95% Retention'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {language === 'bn'
                        ? '১,০০০ টাকার লস থেকে ৫% (৫০ টাকা) রিওয়ার্ড দিলে বাকি ৯৫০ টাকা (৯৫%) মালিকের নিশ্চিত নিট লাভ থাকে।'
                        : 'Paying 5% cashback (৳50) leaves ৳950 (95%) net house profit.'}
                    </div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] font-bold text-cyan-400">
                      {language === 'bn' ? '৩. ১x রোলওভার রিটেনশন' : '3. 1x Rollover'}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {language === 'bn'
                        ? 'ক্যাশব্যাকের টাকা দিয়ে খেলোয়াড় পুনরায় খেলে, যা আবার সাইটের হাউজ এজে মালিকের জন্য আরও মুনাফা তৈরি করে।'
                        : 'Cashback returns as play credits, generating continuous house edge turnover.'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Owner Real-Time Audit Summary */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-400 font-bold">
                    {language === 'bn' ? 'মালিকের মোট সংগৃহীত নিট প্লেয়ার লস' : 'House Net Player Losses Collected'}:
                  </div>
                  <div className="text-lg font-black font-mono-odds text-emerald-400">
                    +{formatMoney(ownerVIPSettings.totalNetLossCollectedByOwner, true)}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-400 font-bold">
                    {language === 'bn' ? 'মোট পরিশোধিত ক্যাশব্যাক' : 'Total Cashback Paid'}:
                  </div>
                  <div className="text-lg font-black font-mono-odds text-amber-400">
                    -{formatMoney(ownerVIPSettings.totalCashbackPaidOut, true)}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-[11px] text-emerald-300 font-bold">
                    {language === 'bn' ? 'মালিকের নিশ্চিত নিট রিটেনশন' : 'Owner Net Retained Profit'}:
                  </div>
                  <div className="text-xl font-black font-mono-odds text-emerald-400">
                    +
                    {formatMoney(
                      Math.max(
                        0,
                        ownerVIPSettings.totalNetLossCollectedByOwner -
                          ownerVIPSettings.totalCashbackPaidOut
                      ),
                      true
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
