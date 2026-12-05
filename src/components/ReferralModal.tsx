import React, { useState, useId } from 'react';
import {
  X,
  Users,
  Copy,
  Check,
  Share2,
  Gift,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  Award,
  DollarSign,
  ChevronRight,
  AlertCircle,
  Play,
  ArrowUpRight,
  MessageCircle,
  QrCode,
  Calculator,
  CheckCircle2,
  BarChart3,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import {
  AFFILIATE_TIERS,
  ZERO_LOSS_PILLARS,
  getAffiliateTier,
  calculateAffiliateSplit,
} from '../data/affiliateData';

export const ReferralModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    language,
    formatMoney,
    referralStats,
    ownerReferralSettings,
    claimReferralCommission,
    simulateFriendReferral,
  } = useBetting();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'zero_loss_proof' | 'tiers' | 'members'>(
    'dashboard'
  );

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);

  // Live Calculator State
  const [calcWager, setCalcWager] = useState<number>(50000);
  const [calcModel, setCalcModel] = useState<'turnover' | 'revenue_share'>('turnover');

  // Simulator Inputs
  const [simName, setSimName] = useState('তানভীর হাসান (Dhaka)');
  const [simDeposit, setSimDeposit] = useState(1000);
  const [simWager, setSimWager] = useState(2500);

  const qrId = useId();

  if (activeModal !== 'referral') return null;

  const currentTier = getAffiliateTier(referralStats.activeDepositors);
  const currentCommissionRate =
    ownerReferralSettings.commissionModel === 'revenue_share'
      ? currentTier.revShareRatePercent
      : currentTier.turnoverRatePercent;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralStats.referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralStats.referralLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `APEXBET এ আমার রেফারেল কোড [${referralStats.referralCode}] ব্যবহার করে সাইন আপ করুন এবং বিকাশ/নগদে ডিপোজিট করে উপভোগ করুন ইনস্ট্যান্ট ১০০% ওয়েলকাম বোনাস ও ফাস্ট পেআউট! লিংক: ${referralStats.referralLink}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleShareTelegram = () => {
    const text = encodeURIComponent(
      `APEXBET এ খেলুন এভিয়েটর, ক্যাসিনো ও লাইভ ক্রিকেট। আমার রেফারেল কোড: ${referralStats.referralCode} লিংক: ${referralStats.referralLink}`
    );
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(referralStats.referralLink)}&text=${text}`,
      '_blank'
    );
  };

  const handleRunSimulation = () => {
    simulateFriendReferral(simName, simDeposit, simWager);
  };

  // Calculator Split computation
  const calcResult = calculateAffiliateSplit(
    calcWager,
    calcModel,
    calcModel === 'turnover' ? currentTier.turnoverRatePercent : currentTier.revShareRatePercent,
    5.0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="relative px-5 py-4 border-b border-slate-800 bg-gradient-to-r from-emerald-950/70 via-slate-900 to-amber-950/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20">
              <Users className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white font-display">
                  {language === 'bn' ? 'রেফার ও অ্যাফিলিয়েট পার্টনারশিপ' : 'Refer & Affiliate Partner'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>{language === 'bn' ? '০% মালিকের ঝুঁকি গ্যারান্টি' : 'Zero Owner Loss'}</span>
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'বন্ধুদের ইনভাইট করুন এবং তাদের প্রতিটি খেলার টার্নওভার থেকে আজীবন নিশ্চিত কমিশন পান'
                  : 'Invite friends and earn guaranteed lifetime commission from betting turnover'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-4 border-b border-slate-800 bg-slate-950 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`py-2.5 px-3 border-b-2 text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'অ্যাফিলিয়েট ড্যাশবোর্ড' : 'Affiliate Hub'}</span>
          </button>

          <button
            onClick={() => setActiveTab('zero_loss_proof')}
            className={`py-2.5 px-3 border-b-2 text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'zero_loss_proof'
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? '০% লস নিরাপত্তা নীতি ও প্রমাণ' : 'Zero-Loss Guarantee Proof'}</span>
            <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-black">
              100% Safe
            </span>
          </button>

          <button
            onClick={() => setActiveTab('tiers')}
            className={`py-2.5 px-3 border-b-2 text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'tiers'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'কমিশন টিয়ার লেডার' : 'Affiliate Tiers'}</span>
          </button>

          <button
            onClick={() => setActiveTab('members')}
            className={`py-2.5 px-3 border-b-2 text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'members'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>
              {language === 'bn'
                ? `সদস্য তালিকা (${referralStats.friends.length})`
                : `Players & Simulator (${referralStats.friends.length})`}
            </span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          {/* ================= TAB 1: DASHBOARD ================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-4">
              {/* Owner Zero-Loss Security Summary Alert */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-teal-950/40 border border-emerald-500/40 flex items-start gap-3 shadow-inner">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-emerald-300 flex items-center gap-2">
                    <span>
                      {language === 'bn'
                        ? 'মালিকের জিরো-লস ও সম্পূর্ণ ঝুঁকিহীন টার্নওভার মডেল'
                        : 'Owner Zero-Loss Guaranteed Architecture'}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                      বিকাশ/নগদ ডিপোজিট আবশ্যক
                    </span>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    {language === 'bn'
                      ? `শুধু রেজিস্ট্রেশন করলে কোনো টাকা দিতে হয় না (খরচ ০ টাকা)। আপনার আমন্ত্রিত বন্ধু বিকাশ/নগদে ন্যূনতম ৳${ownerReferralSettings.minFriendDepositRequired} ডিপোজিট করে প্ল্যাটফর্মে ৳${ownerReferralSettings.minFriendWagerRequired}+ টার্নওভার সম্পন্ন করলেই হাউজ এজ মার্জিন (৫%) থেকে আপনার কমিশন পরিশোধ করা হয়। ফলে মালিকের ১০০% লাভ নিশ্চিত থাকে!`
                      : `Sign-up costs $0.00. Commission unlocks only after a real deposit (৳${ownerReferralSettings.minFriendDepositRequired}+) and turnover (৳${ownerReferralSettings.minFriendWagerRequired}+), funded entirely out of the house margin so the operator never loses a single taka.`}
                  </p>
                </div>
              </div>

              {/* Current Tier Badge & Progress Bar */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{currentTier.icon}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-white">
                        {language === 'bn' ? currentTier.nameBn : currentTier.nameEn}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${currentTier.tagColor}`}>
                        {currentCommissionRate}%{' '}
                        {ownerReferralSettings.commissionModel === 'revenue_share'
                          ? (language === 'bn' ? 'রেভিনিউ শেয়ার' : 'RevShare')
                          : (language === 'bn' ? 'টার্নওভার' : 'Turnover')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {language === 'bn'
                        ? `${referralStats.activeDepositors} জন সক্রিয় বেটর • কমিশন স্বয়ংক্রিয়ভাবে হিসাব হয়`
                        : `${referralStats.activeDepositors} Active Bettors • Commissions auto-calculated`}
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-56 space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                    <span>{language === 'bn' ? 'পরবর্তী টিয়ার প্রগ্রেস' : 'Next Tier Progress'}</span>
                    <span className="text-amber-400 font-bold">
                      {referralStats.activeDepositors} / {currentTier.level < 4 ? AFFILIATE_TIERS[currentTier.level].minActivePlayers : 'MAX'}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          100,
                          (referralStats.activeDepositors / (currentTier.level < 4 ? AFFILIATE_TIERS[currentTier.level].minActivePlayers : referralStats.activeDepositors || 1)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    {language === 'bn' ? 'মোট আমন্ত্রিত' : 'Total Referred'}
                  </span>
                  <div className="text-lg font-bold font-mono-odds text-white mt-0.5">
                    {referralStats.totalReferred}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      {language === 'bn' ? 'জন' : 'Users'}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    {language === 'bn' ? 'সক্রিয় খেলোয়াড়' : 'Active Bettors'}
                  </span>
                  <div className="text-lg font-bold font-mono-odds text-emerald-400 mt-0.5">
                    {referralStats.activeDepositors}{' '}
                    <span className="text-xs font-normal text-slate-400">
                      {language === 'bn' ? 'জন' : 'Active'}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    {language === 'bn' ? 'মোট অর্জিত আয়' : 'Total Earned'}
                  </span>
                  <div className="text-lg font-bold font-mono-odds text-amber-400 mt-0.5">
                    {formatMoney(referralStats.totalCommissionEarned, true)}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-950/60 to-slate-950 border border-emerald-500/40">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase">
                    {language === 'bn' ? 'ক্লেইমযোগ্য ব্যালেন্স' : 'Claimable Now'}
                  </span>
                  <div className="text-lg font-black font-mono-odds text-emerald-300 mt-0.5">
                    {formatMoney(referralStats.claimableCommission, true)}
                  </div>
                </div>
              </div>

              {/* Claim Action Bar if Available */}
              {referralStats.claimableCommission > 0 && (
                <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 text-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg shadow-emerald-500/20 animate-pulse">
                  <div className="flex items-center gap-2.5 text-center sm:text-left">
                    <Gift className="w-6 h-6 text-slate-950 shrink-0" />
                    <div>
                      <div className="font-black text-sm">
                        {language === 'bn'
                          ? `৳${referralStats.claimableCommission.toFixed(2)} কমিশন প্রস্তুত আছে!`
                          : `৳${referralStats.claimableCommission.toFixed(2)} Commission Ready!`}
                      </div>
                      <div className="text-[11px] font-medium text-slate-900">
                        {language === 'bn'
                          ? 'ক্লেইম করলেই সরাসরি আপনার মেইন বেটিং ওয়ালেটে যোগ হবে'
                          : 'Claim directly to your playable main balance'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={claimReferralCommission}
                    className="w-full sm:w-auto px-5 py-2 rounded-xl bg-slate-950 text-emerald-400 hover:bg-slate-900 font-black text-xs transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <span>💰 {language === 'bn' ? 'ওয়ালেটে টাকা নিন' : 'Claim to Wallet'}</span>
                  </button>
                </div>
              )}

              {/* Referral Code, Invite Link & Mobile QR Code */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {language === 'bn' ? 'আপনার রেফারেল লিংক ও কোড' : 'Your Referral Link & QR Code'}
                    </span>
                  </h3>
                  <button
                    onClick={() => setShowQrCode(!showQrCode)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold flex items-center gap-1.5 transition-all"
                  >
                    <QrCode className="w-3.5 h-3.5 text-amber-400" />
                    <span>{showQrCode ? (language === 'bn' ? 'QR লুকান' : 'Hide QR') : (language === 'bn' ? 'QR কোড দেখুন' : 'Show QR')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Code Box */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">
                        {language === 'bn' ? 'রেফারেল কোড' : 'Referral Code'}
                      </span>
                      <div className="font-mono-odds font-black text-base text-amber-400 tracking-wider">
                        {referralStats.referralCode}
                      </div>
                    </div>
                    <button
                      onClick={handleCopyCode}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-all"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">{language === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>{language === 'bn' ? 'কপি কোড' : 'Copy Code'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Link Box */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div className="truncate mr-2">
                      <span className="text-[10px] text-slate-500 uppercase font-semibold">
                        {language === 'bn' ? 'ইনভাইট লিংক' : 'Invite Link'}
                      </span>
                      <div className="font-mono-odds text-xs text-slate-300 truncate">
                        {referralStats.referralLink}
                      </div>
                    </div>
                    <button
                      onClick={handleCopyLink}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-all shrink-0"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">{language === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>{language === 'bn' ? 'কপি লিংক' : 'Copy Link'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Optional QR Code Drawer */}
                {showQrCode && (
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left animate-fadeIn">
                    <div className="w-32 h-32 p-2 bg-white rounded-xl shadow-lg flex items-center justify-center shrink-0">
                      <svg
                        id={qrId}
                        viewBox="0 0 100 100"
                        className="w-full h-full text-slate-950"
                        fill="currentColor"
                      >
                        {/* Vector QR Placeholder pattern */}
                        <rect x="5" y="5" width="30" height="30" fill="#020617" />
                        <rect x="10" y="10" width="20" height="20" fill="#ffffff" />
                        <rect x="14" y="14" width="12" height="12" fill="#020617" />

                        <rect x="65" y="5" width="30" height="30" fill="#020617" />
                        <rect x="70" y="10" width="20" height="20" fill="#ffffff" />
                        <rect x="74" y="14" width="12" height="12" fill="#020617" />

                        <rect x="5" y="65" width="30" height="30" fill="#020617" />
                        <rect x="10" y="70" width="20" height="20" fill="#ffffff" />
                        <rect x="14" y="74" width="12" height="12" fill="#020617" />

                        {/* Center decorative dots */}
                        <rect x="42" y="42" width="16" height="16" rx="4" fill="#10b981" />
                        <circle cx="50" cy="50" r="4" fill="#ffffff" />

                        <rect x="40" y="10" width="8" height="14" fill="#020617" />
                        <rect x="52" y="18" width="8" height="18" fill="#020617" />
                        <rect x="10" y="42" width="14" height="8" fill="#020617" />
                        <rect x="18" y="52" width="18" height="8" fill="#020617" />
                        <rect x="65" y="42" width="8" height="14" fill="#020617" />
                        <rect x="78" y="50" width="14" height="8" fill="#020617" />
                        <rect x="42" y="65" width="14" height="8" fill="#020617" />
                        <rect x="52" y="76" width="8" height="16" fill="#020617" />
                        <rect x="68" y="68" width="10" height="10" fill="#020617" />
                        <rect x="82" y="82" width="10" height="10" fill="#020617" />
                      </svg>
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-white text-xs">
                        {language === 'bn' ? 'মোবাইল স্ক্যান ও সরাসরি শেয়ার QR' : 'Mobile Scan & Share QR'}
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {language === 'bn'
                          ? 'যেকোনো স্মার্টফোন ক্যামেরা দিয়ে এই QR কোড স্ক্যান করলেই আপনার রেফারেল লিংক ওপেন হবে।'
                          : 'Scan this code with any smartphone camera to register under your affiliate link.'}
                      </p>
                      <div className="font-mono-odds text-[11px] text-amber-400 font-bold pt-1">
                        Code: {referralStats.referralCode}
                      </div>
                    </div>
                  </div>
                )}

                {/* Social Share Buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={handleShareWhatsApp}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold flex items-center justify-center gap-2 transition-all text-xs"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>WhatsApp এ শেয়ার</span>
                  </button>
                  <button
                    onClick={handleShareTelegram}
                    className="flex-1 py-2 px-3 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 font-bold flex items-center justify-center gap-2 transition-all text-xs"
                  >
                    <Share2 className="w-4 h-4 text-sky-400" />
                    <span>Telegram এ শেয়ার</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: ZERO-LOSS PROOF & CALCULATOR ================= */}
          {activeTab === 'zero_loss_proof' && (
            <div className="space-y-4">
              {/* Pillar Cards */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-yellow-950/40 border border-amber-500/40 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-400" />
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      {language === 'bn'
                        ? 'মালিকের জন্য কেন কোনো প্রকার লস হবে না? (গাণিতিক নিরাপত্তা)'
                        : 'Why The Site Owner Incurs Zero Loss (Mathematical Safety)'}
                    </h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase">
                    100% Protected
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {language === 'bn'
                    ? 'আমাদের রেফারেল ও অ্যাফিলিয়েট সিস্টেম প্রচলিত ফেক বোনাস সাইটের মতো নয়। এটি সম্পূর্ণভাবে ক্যাসিনো ও স্পোর্টসবুকের অভ্যন্তরীণ হাউজ এজ (House Edge) থেকে স্পন্সর করা হয়। নিচে সাইট মালিকের ৫টি নিরাপত্তা স্তম্ভ দেওয়া হলো:'
                    : 'Unlike promotional bonus scams, our affiliate architecture is sustained strictly from the internal house edge. Read the 5 mathematical pillars below:'}
                </p>
              </div>

              {/* 5 Pillars Accordion/Card list */}
              <div className="space-y-2">
                {ZERO_LOSS_PILLARS.map((pillar) => (
                  <div
                    key={pillar.id}
                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-emerald-300 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{language === 'bn' ? pillar.ruleTitleBn : pillar.ruleTitleEn}</span>
                      </h4>
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-[10px] font-mono-odds text-amber-400 border border-slate-800">
                        {language === 'bn' ? pillar.ownerAdvantageBn : pillar.ownerAdvantageEn}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 pl-6 leading-relaxed">
                      {language === 'bn' ? pillar.howItProtectsBn : pillar.howItProtectsEn}
                    </p>
                  </div>
                ))}
              </div>

              {/* Interactive Zero-Loss Live Calculator */}
              <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-emerald-400" />
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider">
                      {language === 'bn'
                        ? 'লাইভ মুনাফা ও কমিশন স্প্লিট ক্যালকুলেটর'
                        : 'Live Profit & Split Calculator'}
                    </h3>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold">
                    {language === 'bn' ? 'মালিকের লাভ বনাম রেফারার কমিশন' : 'Owner Cut vs Referrer Cut'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold block mb-1">
                      {language === 'bn'
                        ? 'রেফার করা বন্ধুদের মোট মাসিক বেটিং ভলিউম (৳)'
                        : 'Referred Bettors Monthly Volume (BDT)'}
                    </label>
                    <input
                      type="number"
                      step="5000"
                      value={calcWager}
                      onChange={(e) => setCalcWager(Math.max(1000, Number(e.target.value)))}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono-odds text-white"
                    />
                    <div className="flex gap-1.5 mt-1.5">
                      {[10000, 50000, 100000, 500000].map((amt) => (
                        <button
                          key={amt}
                          onClick={() => setCalcWager(amt)}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono-odds ${
                            calcWager === amt
                              ? 'bg-emerald-500 text-slate-950 font-bold'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          ৳{(amt / 1000).toFixed(0)}k
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-semibold block mb-1">
                      {language === 'bn' ? 'কমিশন হিসাবের মডেল' : 'Commission Split Model'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setCalcModel('turnover')}
                        className={`p-2 rounded-lg text-left text-xs transition-all border ${
                          calcModel === 'turnover'
                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        <div className="font-bold">টার্নওভার মডেল</div>
                        <div className="text-[10px] text-slate-400">১.০% থেকে ২.২% বেট ভলিউম</div>
                      </button>

                      <button
                        onClick={() => setCalcModel('revenue_share')}
                        className={`p-2 rounded-lg text-left text-xs transition-all border ${
                          calcModel === 'revenue_share'
                            ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300 font-bold'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        <div className="font-bold">রেভিনিউ শেয়ার</div>
                        <div className="text-[10px] text-slate-400">২০% থেকে ৩৫% নিট প্রফিট</div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mathematical Split Result Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 font-semibold block">
                      {language === 'bn' ? 'মোট হাউজ গ্রস আয় (৫% এজ)' : 'Gross House Edge (5%)'}
                    </span>
                    <div className="text-base font-bold font-mono-odds text-white mt-0.5">
                      +{formatMoney(calcResult.houseGrossRevenue, true)}
                    </div>
                    <span className="text-[9px] text-slate-500">খেলার স্বাভাবিক মার্জিন</span>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-[10px] text-slate-400 font-semibold block">
                      {language === 'bn' ? 'রেফারার পাবে (বোনাস)' : 'Affiliate Commission'}
                    </span>
                    <div className="text-base font-bold font-mono-odds text-amber-400 mt-0.5">
                      -{formatMoney(calcResult.affiliatePayout, true)}
                    </div>
                    <span className="text-[9px] text-amber-400/80">
                      {calcModel === 'turnover'
                        ? `${currentTier.turnoverRatePercent}% টার্নওভার`
                        : `${currentTier.revShareRatePercent}% রেভিনিউ শেয়ার`}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/40">
                    <span className="text-[10px] text-emerald-400 font-bold block">
                      {language === 'bn' ? 'মালিকের নিট প্রফিট (Net Gain)' : 'Owner Retained Profit'}
                    </span>
                    <div className="text-base font-black font-mono-odds text-emerald-300 mt-0.5">
                      +{formatMoney(calcResult.ownerNetProfit, true)}
                    </div>
                    <span className="text-[9px] text-emerald-400 font-semibold">
                      {calcResult.ownerMarginPercent}% প্রফিট মার্জিন সংরক্ষিত
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 3: TIERS LADDER ================= */}
          {activeTab === 'tiers' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white text-xs uppercase tracking-wider">
                    {language === 'bn' ? 'অ্যাফিলিয়েট পার্টনারশিপ স্তরসমূহ' : 'Affiliate Partner Tiers'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {language === 'bn'
                      ? 'যত বেশি সক্রিয় বন্ধু আনবেন, আপনার কমিশন রেট তত বাড়বে (মালিকের সুরক্ষাসমেত)'
                      : 'More active bettors unlock higher commission percentages'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {AFFILIATE_TIERS.map((tier) => {
                  const isCurrent = currentTier.id === tier.id;
                  return (
                    <div
                      key={tier.id}
                      className={`p-4 rounded-xl border transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-br from-emerald-950/50 to-slate-900 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{tier.icon}</span>
                          <div>
                            <div className="font-bold text-white text-sm">
                              {language === 'bn' ? tier.nameBn : tier.nameEn}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {tier.minActivePlayers}+{' '}
                              {language === 'bn' ? 'সক্রিয় খেলোয়াড়' : 'Active Bettors'}
                            </div>
                          </div>
                        </div>

                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black text-[9px] uppercase">
                            {language === 'bn' ? 'বর্তমান লেভেল' : 'Current Tier'}
                          </span>
                        )}
                      </div>

                      <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/80 space-y-1 my-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">
                            {language === 'bn' ? 'টার্নওভার কমিশন রেট:' : 'Turnover Commission:'}
                          </span>
                          <span className="font-mono-odds font-black text-amber-400">
                            {tier.turnoverRatePercent}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">
                            {language === 'bn' ? 'রেভিনিউ শেয়ার বিকল্প:' : 'RevShare Alternative:'}
                          </span>
                          <span className="font-mono-odds font-black text-cyan-400">
                            {tier.revShareRatePercent}%
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-300">
                        {language === 'bn' ? tier.descriptionBn : tier.descriptionEn}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB 4: REFERRED MEMBERS & LIVE SIMULATOR ================= */}
          {activeTab === 'members' && (
            <div className="space-y-4">
              {/* Member List Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {language === 'bn'
                        ? `আমন্ত্রিত বন্ধুদের তালিকা (${referralStats.friends.length})`
                        : `Referred Bettors List (${referralStats.friends.length})`}
                    </span>
                  </h3>
                  <span className="text-[10px] text-slate-400">
                    {language === 'bn'
                      ? 'ডিপোজিট ও টার্নওভার সম্পন্ন হলেই কমিশন কার্যকর হয়'
                      : 'Wagering unlocks commission'}
                  </span>
                </div>

                <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'খেলোয়াড়' : 'Player'}</th>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'ডিপোজিট' : 'Deposit'}</th>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'টার্নওভার' : 'Turnover'}</th>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                          <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'কমিশন' : 'Commission'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {referralStats.friends.map((friend) => (
                          <tr key={friend.id} className="hover:bg-slate-900/50 transition-colors">
                            <td className="py-2 px-3">
                              <div className="font-bold text-slate-200">{friend.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono-odds">
                                {friend.phoneOrUser} • {friend.joinedAt}
                              </div>
                            </td>
                            <td className="py-2 px-3 font-mono-odds font-semibold text-slate-300">
                              {formatMoney(friend.totalDeposited, true)}
                            </td>
                            <td className="py-2 px-3 font-mono-odds font-semibold text-cyan-400">
                              {formatMoney(friend.totalWagered, true)}
                            </td>
                            <td className="py-2 px-3">
                              {friend.status === 'active_bettor' ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                  <Check className="w-3 h-3" />
                                  <span>{language === 'bn' ? 'যোগ্য (Qualified)' : 'Qualified'}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                  <span>
                                    {language === 'bn'
                                      ? `বাকি ৳${Math.max(
                                          0,
                                          ownerReferralSettings.minFriendWagerRequired -
                                            friend.totalWagered
                                        )}`
                                      : 'Pending'}
                                  </span>
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-right font-mono-odds font-bold text-amber-400">
                              {friend.commissionEarned > 0 ? (
                                `+${formatMoney(friend.commissionEarned, true)}`
                              ) : (
                                <span className="text-slate-500">৳0.00</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Interactive Test Simulator */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Play className="w-4 h-4 text-emerald-400" />
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider">
                      {language === 'bn'
                        ? '০% লস রেফারেল লাইভ সিমুলেটর'
                        : 'Zero-Loss Referral Live Simulator'}
                    </h3>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold">
                    {language === 'bn' ? 'সরাসরি টেস্ট করুন' : 'Test Live Flow'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400">
                  {language === 'bn'
                    ? 'কাল্পনিক বন্ধু ইনভাইট করে ডিপোজিট ও টার্নওভার সম্পন্ন করে দেখুন কীভাবে সাইট মালিক লাভবান হয় এবং খেলোয়াড় কমিশন পায়:'
                    : 'Simulate a friend referral to see mathematically how the site owner stays net profitable while the referrer earns commission:'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {language === 'bn' ? 'বন্ধুর নাম' : 'Friend Name'}
                    </label>
                    <input
                      type="text"
                      value={simName}
                      onChange={(e) => setSimName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {language === 'bn' ? 'ডিপোজিট পরিমাণ (৳)' : 'Deposit (BDT)'}
                    </label>
                    <input
                      type="number"
                      value={simDeposit}
                      onChange={(e) => setSimDeposit(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      {language === 'bn' ? 'টার্নওভার / বেটিং (৳)' : 'Turnover (BDT)'}
                    </label>
                    <input
                      type="number"
                      value={simWager}
                      onChange={(e) => setSimWager(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                {/* Mathematical transparency summary bar */}
                <div className="p-3 rounded-lg bg-slate-900/90 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="space-y-0.5 text-center sm:text-left">
                    <div className="text-[11px] text-slate-300">
                      🛡️ হাউজ আয় (৫%):{' '}
                      <span className="font-mono-odds font-bold text-white">
                        ৳{(simWager * 0.05).toFixed(2)}
                      </span>{' '}
                      | রেফারেল কমিশন ({currentCommissionRate}%):{' '}
                      <span className="font-mono-odds font-bold text-amber-400">
                        ৳{(simWager * (currentCommissionRate / 100)).toFixed(2)}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-emerald-400">
                      👑 মালিকের নিশ্চিত নিট লাভ: +৳
                      {(simWager * 0.05 - simWager * (currentCommissionRate / 100)).toFixed(2)}{' '}
                      (কোনো লস নেই)
                    </div>
                  </div>

                  <button
                    onClick={handleRunSimulation}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs hover:brightness-110 transition-all shadow-md shrink-0 active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    <span>{language === 'bn' ? 'সিমুলেশন রান করুন' : 'Run Simulation'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>
              {language === 'bn'
                ? 'স্বয়ংক্রিয় টার্নওভার অডিট ও ০% লস পলিসি সুরক্ষিত'
                : 'Zero-Loss Turnover Audit Protected'}
            </span>
          </span>
          <button
            onClick={() => setActiveModal(null)}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
          >
            {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
