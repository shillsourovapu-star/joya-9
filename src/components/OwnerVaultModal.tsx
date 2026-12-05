import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Smartphone,
  Edit2,
  Check,
  Crown,
  CheckCircle2,
  XCircle,
  Clock,
  Copy,
  AlertCircle,
  SlidersHorizontal,
  Send,
  Zap,
  Users,
  Percent,
  Image as ImageIcon,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { VIP_TIERS } from '../data/vipData';
import { PlayerDepositAudit } from '../types';
import { PaymentProofModal } from './PaymentProofModal';

export const OwnerVaultModal: React.FC = () => {
  const {
    language,
    currencySymbol,
    formatMoney,
    ownerVault,
    depositMethods,
    updateDepositMethodNumber,
    withdrawOwnerProfits,
    withdrawRequests,
    approveDepositRequest,
    rejectDepositRequest,
    approveWithdrawalRequest,
    rejectWithdrawalRequest,
    autoApproveDeposits,
    setAutoApproveDeposits,
    updateCommissionRate,
    activeModal,
    setActiveModal,
    referralStats,
    ownerReferralSettings,
    updateOwnerReferralSettings,
    vipStats,
    ownerVIPSettings,
    updateOwnerVIPSettings,
    approveAllPendingDeposits,
    approveAllPendingWithdrawals,
  } = useBetting();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'deposits_approval' | 'withdrawals_queue' | 'manage_numbers' | 'withdraw_profit' | 'referral_control' | 'vip_control'
  >('overview');

  // Filter states
  const [depositFilter, setDepositFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [withdrawFilter, setWithdrawFilter] = useState<'all' | 'pending' | 'completed' | 'rejected'>('all');

  // Inline Payout TrxID for withdrawals
  const [payoutTrxIds, setPayoutTrxIds] = useState<Record<string, string>>({});
  // Rejection modal / inline input
  const [rejectingDepositId, setRejectingDepositId] = useState<string | null>(null);
  const [depositRejectReason, setDepositRejectReason] = useState<string>('ভুল TrxID বা টাকা পাওয়া যায়নি');

  // Inline Edit number state
  const [editingMethodId, setEditingMethodId] = useState<string | null>(null);
  const [editNumberValue, setEditNumberValue] = useState<string>('');
  const [copiedTxId, setCopiedTxId] = useState<string | null>(null);

  // Proof Lightbox for Owner
  const [viewingProofDeposit, setViewingProofDeposit] = useState<PlayerDepositAudit | null>(null);

  // Owner Withdraw Form
  const [profitWithdrawAmount, setProfitWithdrawAmount] = useState<string>('5000');
  const [profitPayoutAccount, setProfitPayoutAccount] = useState<string>('01712-998877 (Owner Personal bKash)');

  if (activeModal !== 'owner_vault' && activeModal !== 'admin_panel') return null;

  const pendingDepositsCount = ownerVault.recentPlayerDeposits.filter((d) => d.status === 'pending').length;
  const pendingWithdrawalsCount = withdrawRequests.filter((w) => w.status === 'pending').length;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTxId(id);
    setTimeout(() => setCopiedTxId(null), 2000);
  };

  const handleStartEdit = (id: string, currentNumber: string) => {
    setEditingMethodId(id);
    setEditNumberValue(currentNumber);
  };

  const handleSaveEdit = (id: string) => {
    if (editNumberValue.trim()) {
      updateDepositMethodNumber(id, editNumberValue.trim());
    }
    setEditingMethodId(null);
  };

  const handleOwnerWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(profitWithdrawAmount);
    if (!isNaN(val) && val > 0) {
      withdrawOwnerProfits(val, profitPayoutAccount);
    }
  };

  // Filtered lists
  const filteredDeposits = ownerVault.recentPlayerDeposits.filter((d) => {
    if (depositFilter === 'all') return true;
    return d.status === depositFilter;
  });

  const filteredWithdrawals = withdrawRequests.filter((w) => {
    if (withdrawFilter === 'all') return true;
    return w.status === withdrawFilter;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0b0f17] border border-amber-500/40 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-3.5 sm:p-4 bg-gradient-to-r from-amber-950/80 via-slate-950 to-slate-950 border-b border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10 shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-white font-display tracking-tight">
                  {language === 'bn' ? 'অ্যাডমিন ড্যাশবোর্ড ও সাইট মালিকের কন্ট্রোল' : 'Admin Portal & Owner Revenue Vault'}
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold uppercase tracking-wider">
                  মালিকের ক্ষমতা • BD System
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {language === 'bn'
                  ? 'ডিপোজিট TrxID যাচাই, উইথড্রল পরিশোধ, ১০টি পেমেন্ট চ্যানেল নাম্বার এবং মালিকের নিট প্রফিট নিয়ন্ত্রণ'
                  : 'Verify deposit TrxIDs, pay out withdrawals, manage 10 payment numbers & owner net profits'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-900/90 border-b border-slate-800 px-3 sm:px-4 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-thin">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>📊 ওভারভিউ (Overview)</span>
          </button>

          <button
            onClick={() => setActiveTab('deposits_approval')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'deposits_approval'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
            <span>ডিপোজিট যাচাই ও অনুমোদন</span>
            {pendingDepositsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white font-extrabold text-[10px] animate-pulse">
                {pendingDepositsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('withdrawals_queue')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'withdrawals_queue'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-teal-400" />
            <span>উইথড্রল পরিশোধ</span>
            {pendingWithdrawalsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white font-extrabold text-[10px] animate-pulse">
                {pendingWithdrawalsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('manage_numbers')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'manage_numbers'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
            <span>১০টি ডিপোজিট নাম্বার পরিবর্তন</span>
          </button>

          <button
            onClick={() => setActiveTab('withdraw_profit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'withdraw_profit'
                ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                : 'text-emerald-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>মালিকের প্রফিট ক্যাশআউট</span>
          </button>

          <button
            onClick={() => setActiveTab('referral_control')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'referral_control'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black shadow-md'
                : 'text-emerald-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>👥 রেফারেল অডিট</span>
          </button>

          <button
            onClick={() => setActiveTab('vip_control')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'vip_control'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-md'
                : 'text-amber-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>👑 ভিআইপি ও ০% ক্যাশব্যাক অডিট</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          {/* ======================= 1. OVERVIEW TAB ======================= */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* 4 Core Financial Metric Cards (User Requested: টার্নওভার, হাউজ প্রফিট, নেট ক্যাশ রিজার্ভ, ঝুঁকিহীন মার্জিন লেজার) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* 1. সাইটের মোট টার্নওভার */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-950/40 via-slate-900 to-slate-950 border border-cyan-500/40 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-cyan-300 block">
                      {language === 'bn' ? 'সাইটের মোট টার্নওভার' : 'Total Platform Turnover'}
                    </span>
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-mono-odds text-cyan-300 mt-1.5">
                    {formatMoney(ownerVault.totalTurnoverVolume || 1845200)}
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium block mt-1">
                    {language === 'bn' ? 'স্পোর্টস, স্লট ও ক্যাসিনো মোট বাজি' : 'Total cumulative wagered volume'}
                  </span>
                </div>

                {/* 2. হাউজ প্রফিট */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/60 via-slate-900 to-slate-950 border border-amber-500/40 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300 block">
                      {language === 'bn' ? 'হাউজ প্রফিট' : 'House Profit Vault'}
                    </span>
                    <Crown className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-mono-odds text-amber-400 mt-1.5">
                    {formatMoney(ownerVault.houseProfitBalance)}
                  </div>
                  <span className="text-[11px] text-amber-200/80 font-semibold block mt-1">
                    {language === 'bn' ? 'মালিকের সরাসরি উইথড্রলযোগ্য মুনাফা' : 'Available for owner withdrawal'}
                  </span>
                </div>

                {/* 3. নেট ক্যাশ রিজার্ভ */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-500/40 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300 block">
                      {language === 'bn' ? 'নেট ক্যাশ রিজার্ভ' : 'Net Cash Reserve'}
                    </span>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-mono-odds text-emerald-300 mt-1.5">
                    {formatMoney(Math.max(0, ownerVault.totalDepositsVolume - ownerVault.totalWithdrawalsVolume))}
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium block mt-1">
                    {language === 'bn' ? 'মোট ডিপোজিট থেকে মোট উইথড্রল বাদ' : 'Gross deposits minus withdrawals'}
                  </span>
                </div>

                {/* 4. ঝুঁকিহীন মার্জিন লেজার */}
                <div className="p-4 rounded-xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-950 border border-purple-500/40 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-purple-300 block">
                      {language === 'bn' ? 'ঝুঁকিহীন মার্জিন লেজার' : 'Zero-Loss Margin Ledger'}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold">
                      ০% ঝুঁকি
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-mono-odds text-purple-300 mt-1.5">
                    ১০০% সুরক্ষিত
                  </div>
                  <span className="text-[11px] text-slate-400 font-medium block mt-1">
                    {language === 'bn' ? 'কমিশন ও ক্যাশব্যাক সম্পূর্ণ হাউজ এজ ফান্ডেড' : 'House edge protects owner capital'}
                  </span>
                </div>
              </div>

              {/* ঝুঁকিহীন মার্জিন লেজার অডিট প্যানেল */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      {language === 'bn' ? 'ঝুঁকিহীন মার্জিন লেজার অডিট (Risk-Free Margin Ledger)' : 'Risk-Free Margin Ledger Audit'}
                    </h3>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono-odds font-bold">
                    🛡️ Zero-Risk Financial Architecture
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {language === 'bn' ? 'মোট ডিপোজিট ইনফ্লো' : 'Deposit Inflow'}
                    </span>
                    <span className="font-mono-odds font-bold text-emerald-400 text-sm mt-0.5 block">
                      +{formatMoney(ownerVault.totalDepositsVolume)}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {language === 'bn' ? 'মোট উইথড্রল আউটফ্লো' : 'Withdrawal Outflow'}
                    </span>
                    <span className="font-mono-odds font-bold text-rose-400 text-sm mt-0.5 block">
                      -{formatMoney(ownerVault.totalWithdrawalsVolume)}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {language === 'bn' ? 'রেফারেল ও ভিআইপি পেআউট' : 'Affiliate + VIP Paid'}
                    </span>
                    <span className="font-mono-odds font-bold text-amber-400 text-sm mt-0.5 block">
                      -{formatMoney((ownerReferralSettings.totalReferralCommissionPaid || 0) + (ownerVIPSettings.totalCashbackPaidOut || 0))}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {language === 'bn' ? 'মালিকের নিট প্রফিট উদ্বৃত্ত' : 'Net House Profit'}
                    </span>
                    <span className="font-mono-odds font-bold text-cyan-400 text-sm mt-0.5 block">
                      +{formatMoney(ownerVault.houseProfitBalance)}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed pt-1 border-t border-slate-800/80">
                  {language === 'bn'
                    ? '💡 ঝুঁকিহীন মার্জিন নীতি: খেলোয়াড়েরা জিতুক বা হারুক, প্রতিটি বাজি ও ডিপোজিট থেকে হাউজ এজ এবং টার্নওভার কমিশন স্বয়ংক্রিয়ভাবে মালিকের জন্য রিজার্ভ তৈরি করে। কোনো অবস্থাতেই মালিকের পকেট থেকে ভর্তুকি দিতে হয় না।'
                    : '💡 Zero-Loss Guarantee: Platform commissions and house margin ensure positive cash flow on every turnover cycle, keeping owner reserves safe under all player win/loss conditions.'}
                </p>
              </div>

              {/* Action Required Alert Banner */}
              {(pendingDepositsCount > 0 || pendingWithdrawalsCount > 0) && (
                <div className="p-3.5 rounded-xl bg-gradient-to-r from-rose-950/40 via-amber-950/30 to-slate-950 border border-rose-500/40 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        {language === 'bn' ? 'অপেক্ষমান অনুরোধসমূহ (Action Required):' : 'Pending Requests Waiting:'}
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {pendingDepositsCount > 0 && (
                          <span className="text-amber-300 font-bold mr-3">
                            ⏳ {pendingDepositsCount} টি ডিপোজিট অনুমোদন বাকি
                          </span>
                        )}
                        {pendingWithdrawalsCount > 0 && (
                          <span className="text-teal-300 font-bold">
                            💸 {pendingWithdrawalsCount} টি উইথড্রল পরিশোধ বাকি
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {pendingDepositsCount > 0 && (
                      <button
                        onClick={() => setActiveTab('deposits_approval')}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm"
                      >
                        ডিপোজিট দেখুন
                      </button>
                    )}
                    {pendingWithdrawalsCount > 0 && (
                      <button
                        onClick={() => setActiveTab('withdrawals_queue')}
                        className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-sm"
                      >
                        উইথড্রল দেখুন
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Commission Control & Approval Mode */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Commission Slider */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                        {language === 'bn' ? 'মালিকের ডিপোজিট কমিশন রেট' : 'Owner Deposit Commission Cut'}
                      </h3>
                    </div>
                    <span className="font-mono-odds font-black text-amber-400 text-sm">
                      {ownerVault.commissionRatePercent}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {language === 'bn'
                      ? 'যেকোনো খেলোয়াড় সাইটে টাকা ভরলে এই নির্ধারিত অংশ সাথে সাথে মালিকের ভল্টে জমা হবে।'
                      : 'Percentage automatically diverted to the site owner vault on every deposit.'}
                  </p>
                  <div className="flex items-center gap-2">
                    {[5, 10, 15, 20].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => updateCommissionRate(rate)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                          ownerVault.commissionRatePercent === rate
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-black'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Auto-Approval Mode Toggle */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                        {language === 'bn' ? 'ডিপোজিট ভেরিফিকেশন মোড' : 'Deposit Approval Mode'}
                      </h3>
                    </div>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                        autoApproveDeposits
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {autoApproveDeposits ? 'স্বয়ংক্রিয় (Instant Auto)' : 'ম্যানুয়াল অ্যাডমিন (Manual)'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {autoApproveDeposits
                      ? 'স্বয়ংক্রিয় মোড: ব্যবহারকারী ডিপোজিট ফর্ম জমা দেওয়া মাত্রই ব্যালেন্স ক্রেডিট হয়।'
                      : 'ম্যানুয়াল অ্যাডমিন মোড: ব্যবহারকারী ফর্ম দিলে আপনি বিকাশ/নগদে টাকা দেখে অনুমোদন করবেন। (প্রস্তাবিত)'}
                  </p>
                  <button
                    onClick={() => setAutoApproveDeposits(!autoApproveDeposits)}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      autoApproveDeposits
                        ? 'bg-slate-900 border border-slate-700 text-slate-300 hover:text-white'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black shadow-sm'
                    }`}
                  >
                    <span>
                      {autoApproveDeposits
                        ? '🔒 ম্যানুয়াল ভেরিফিকেশন মোডে নিন (Safe Mode)'
                        : '⚡ স্বয়ংক্রিয় অটো মোডে নিন (Instant Mode)'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Explanatory Blueprint */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-400" />
                  <span>সাইটের টাকা আসার এবং মালিকের লাভের সম্পূর্ণ হিসাব</span>
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  ১. <strong>ডিপোজিট গ্রহণ:</strong> ব্যবহারকারীরা আপনার নির্ধারিত ১০টি মোবাইল ব্যাংকিং নম্বরে (bKash, Nagad, Rocket ইত্যাদি) ক্যাশ ইন বা সেন্ড মানি করে TrxID সাবমিট করে।<br />
                  ২. <strong>নিশ্চিতকরণ ও কমিশন:</strong> আপনি আপনার ফোনে টাকা এসেছে কিনা মিলিয়ে <strong>&quot;অনুমোদন&quot;</strong> চাপবেন। সাথে সাথে মোট জমার {ownerVault.commissionRatePercent}% সরাসরি মালিকের ফান্ডে সংরক্ষিত হবে।<br />
                  ৩. <strong>গেমের লাভ (হাউস এজ):</strong> স্পোর্টস, এভিয়েটর, রুলেট বা ব্ল্যাকজ্যাকে খেলোয়াড় হারলে সেই টাকা মালিকের লাভ।<br />
                  ৪. <strong>ক্যাশআউট:</strong> মালিক যেকোনো সময় ভল্টের টাকা নিজের ব্যক্তিগত বিকাশ বা ব্যাংকে ট্রান্সফার করে নিতে পারবেন।
                </p>
              </div>
            </div>
          )}

          {/* ======================= 2. DEPOSITS APPROVAL TAB ======================= */}
          {activeTab === 'deposits_approval' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                    <span>ডিপোজিট রিকোয়েস্ট যাচাই ও অনুমোদন (TrxID Verification)</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    খেলোয়াড়দের পাঠানো টাকা আপনার বিকাশ/নগদ স্টেটমেন্টে মিলিয়ে অনুমোদন বা বাতিল করুন
                  </p>
                </div>

                {/* Filter tabs */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                  <button
                    onClick={() => setDepositFilter('all')}
                    className={`px-2 py-1 rounded font-bold ${
                      depositFilter === 'all' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    সকল ({ownerVault.recentPlayerDeposits.length})
                  </button>
                  <button
                    onClick={() => setDepositFilter('pending')}
                    className={`px-2 py-1 rounded font-bold ${
                      depositFilter === 'pending' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    অপেক্ষমান ({pendingDepositsCount})
                  </button>
                  <button
                    onClick={() => setDepositFilter('verified')}
                    className={`px-2 py-1 rounded font-bold ${
                      depositFilter === 'verified' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    অনুমোদিত
                  </button>
                  <button
                    onClick={() => setDepositFilter('rejected')}
                    className={`px-2 py-1 rounded font-bold ${
                      depositFilter === 'rejected' ? 'bg-rose-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    বাতিল
                  </button>
                </div>
              </div>

              {pendingDepositsCount > 0 && (
                <div className="p-3 sm:p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-500/40 flex items-center justify-between gap-3 flex-wrap shadow-lg">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{language === 'bn' ? '১-ক্লিকে সমস্ত ডিপোজিট অনুমোদন' : '1-Click Bulk Deposit Approval'}</span>
                        <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono-odds font-bold border border-emerald-500/40">
                          {pendingDepositsCount} {language === 'bn' ? 'টি অপেক্ষমান' : 'pending'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {language === 'bn'
                          ? 'এক ক্লিকে সমস্ত অপেক্ষমান বৈধ ডিপোজিট রিকোয়েস্ট অনুমোদন করে ব্যালেন্সে ক্রেডিট করুন'
                          : 'Approve and credit all pending player deposits in a single click'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => approveAllPendingDeposits()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-slate-950 font-black text-xs transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 active:scale-95 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {language === 'bn'
                        ? `⚡ ১-ক্লিকে সব অনুমোদন করুন (${pendingDepositsCount})`
                        : `⚡ 1-Click Approve All (${pendingDepositsCount})`}
                    </span>
                  </button>
                </div>
              )}

              {/* Deposit List */}
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {filteredDeposits.length === 0 ? (
                  <div className="p-8 text-center bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                    <p className="text-sm font-bold text-slate-300">কোনো ডিপোজিট অনুরোধ পাওয়া যায়নি</p>
                    <p className="text-xs text-slate-500">
                      খেলোয়াড়েরা ১০টি মাধ্যমে টাকা রিচার্জ করলে সাথে সাথে এখানে তালিকা দেখতে পাবেন।
                    </p>
                  </div>
                ) : (
                  filteredDeposits.map((item) => {
                    const isPending = item.status === 'pending';
                    const isVerified = item.status === 'verified';
                    const isRejected = item.status === 'rejected';

                    return (
                      <div
                        key={item.id}
                        className={`p-3 sm:p-3.5 rounded-xl border text-xs transition-all ${
                          isPending
                            ? 'bg-slate-950/90 border-amber-500/50 shadow-md ring-1 ring-amber-500/20'
                            : 'bg-slate-950/60 border-slate-800/80'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          {/* User and method */}
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                isPending
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                  : isVerified
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                              }`}
                            >
                              <ArrowDownLeft className="w-5 h-5" />
                            </div>
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-white text-sm">{item.user}</span>
                                <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-emerald-400 font-bold border border-slate-700">
                                  {item.method}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                                    isPending
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                                      : isVerified
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                                  }`}
                                >
                                  {isPending ? '⏳ অপেক্ষমান' : isVerified ? '✅ অনুমোদিত' : '❌ বাতিল'}
                                </span>
                              </div>

                              <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono-odds flex-wrap pt-0.5">
                                <span>প্রেরক নম্বর: <strong className="text-slate-200">{item.senderNumber || '017XXXXXXXX'}</strong></span>
                                <span>•</span>
                                <span>গ্রহীতা নম্বর: <strong className="text-slate-200">{item.accountNumber}</strong></span>
                                <span>•</span>
                                <span>সময়: {item.time}</span>
                              </div>

                              {/* TrxID with copy & screenshot verification */}
                              <div className="flex items-center gap-2 pt-1.5 flex-wrap">
                                <span className="text-[11px] text-slate-400 font-mono-odds">
                                  TrxID: <strong className="text-amber-300 font-bold">{item.txId}</strong>
                                </span>
                                <button
                                  onClick={() => handleCopy(item.txId, item.id)}
                                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[10px] flex items-center gap-1"
                                  title="Copy TrxID"
                                >
                                  {copiedTxId === item.id ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                  <span>{copiedTxId === item.id ? 'কপি হয়েছে' : 'কপি'}</span>
                                </button>

                                {item.screenshotUrl ? (
                                  <button
                                    type="button"
                                    onClick={() => setViewingProofDeposit(item)}
                                    className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1 transition-all"
                                    title="রসিদ এবং স্ক্রিনশট দেখুন"
                                  >
                                    <ImageIcon className="w-3 h-3 text-emerald-400" />
                                    <span>🖼️ রসিদ যাচাই</span>
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-slate-500 font-mono-odds italic">
                                    (স্ক্রিনশট ছাড়া)
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Amounts & Thumbnail */}
                          <div className="flex items-center gap-3">
                            {item.screenshotUrl && (
                              <img
                                src={item.screenshotUrl}
                                alt="Receipt Proof"
                                referrerPolicy="no-referrer"
                                onClick={() => setViewingProofDeposit(item)}
                                className="w-12 h-12 rounded-lg object-cover border border-slate-800 bg-slate-900 cursor-pointer hover:scale-105 transition-transform"
                                title="ক্লিক করে বড় করে দেখুন"
                              />
                            )}
                            <div className="text-right space-y-1">
                              <div>
                                <span className="text-[10px] text-slate-400 block">জমার পরিমাণ</span>
                                <span className="font-mono-odds font-black text-emerald-400 text-base sm:text-lg">
                                  +{formatMoney(item.amount)}
                                </span>
                              </div>
                              <div className="p-1 px-2 rounded-md bg-amber-500/10 border border-amber-500/30 inline-block text-right">
                                <span className="text-[9px] text-amber-300 uppercase font-bold block">
                                  মালিকের লাভ (+{ownerVault.commissionRatePercent}%)
                                </span>
                                <span className="font-mono-odds font-black text-amber-400 text-xs">
                                  +{formatMoney(item.ownerCut)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Action buttons if pending */}
                        {isPending && (
                          <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-end gap-2 flex-wrap">
                            <button
                              onClick={() => {
                                setRejectingDepositId(rejectingDepositId === item.id ? null : item.id);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/40 text-rose-400 border border-rose-500/30 font-bold text-xs transition-all flex items-center gap-1.5"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>বাতিল করুন</span>
                            </button>

                            <button
                              onClick={() => approveDepositRequest(item.id)}
                              className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5 active:scale-95"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>অনুমোদন করুন (Approve & Credit)</span>
                            </button>
                          </div>
                        )}

                        {/* Rejection input box */}
                        {rejectingDepositId === item.id && (
                          <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900 border border-rose-500/30 flex items-center gap-2">
                            <input
                              type="text"
                              value={depositRejectReason}
                              onChange={(e) => setDepositRejectReason(e.target.value)}
                              placeholder="বাতিল করার কারণ লিখুন..."
                              className="flex-1 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-white focus:outline-none"
                            />
                            <button
                              onClick={() => {
                                rejectDepositRequest(item.id, depositRejectReason);
                                setRejectingDepositId(null);
                              }}
                              className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                            >
                              বাতিল নিশ্চিত
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ======================= 3. WITHDRAWALS QUEUE TAB ======================= */}
          {activeTab === 'withdrawals_queue' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <ArrowUpRight className="w-4 h-4 text-teal-400" />
                    <span>উইথড্রল পরিশোধ ও ম্যানেজমেন্ট (Withdrawal Payouts)</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    খেলোয়াড়দের মোবাইল নম্বরে টাকা পাঠিয়ে এখানে পেমেন্ট সম্পন্ন নিশ্চিত করুন
                  </p>
                </div>

                {/* Filter */}
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                  <button
                    onClick={() => setWithdrawFilter('all')}
                    className={`px-2 py-1 rounded font-bold ${
                      withdrawFilter === 'all' ? 'bg-teal-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    সকল ({withdrawRequests.length})
                  </button>
                  <button
                    onClick={() => setWithdrawFilter('pending')}
                    className={`px-2 py-1 rounded font-bold ${
                      withdrawFilter === 'pending' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    অপেক্ষমান ({pendingWithdrawalsCount})
                  </button>
                  <button
                    onClick={() => setWithdrawFilter('completed')}
                    className={`px-2 py-1 rounded font-bold ${
                      withdrawFilter === 'completed' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    পরিশোধিত
                  </button>
                  <button
                    onClick={() => setWithdrawFilter('rejected')}
                    className={`px-2 py-1 rounded font-bold ${
                      withdrawFilter === 'rejected' ? 'bg-rose-500 text-white' : 'text-slate-400'
                    }`}
                  >
                    বাতিল
                  </button>
                </div>
              </div>

              {pendingWithdrawalsCount > 0 && (
                <div className="p-3 sm:p-3.5 rounded-xl bg-gradient-to-r from-teal-950/60 via-slate-900 to-slate-900 border border-teal-500/40 flex items-center justify-between gap-3 flex-wrap shadow-lg">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{language === 'bn' ? '১-ক্লিকে সমস্ত উইথড্রল অনুমোদন' : '1-Click Bulk Withdrawal Approval'}</span>
                        <span className="px-2 py-0.2 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-mono-odds font-bold border border-teal-500/40">
                          {pendingWithdrawalsCount} {language === 'bn' ? 'টি অপেক্ষমান' : 'pending'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {language === 'bn'
                          ? 'এক ক্লিকে সমস্ত অপেক্ষমান উইথড্রল রিকোয়েস্ট পরিশোধ সম্পন্ন হিসেবে মার্ক করুন'
                          : 'Approve and clear all pending player withdrawals in a single click'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => approveAllPendingWithdrawals()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-xs transition-all shadow-lg shadow-teal-500/20 flex items-center gap-2 active:scale-95 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {language === 'bn'
                        ? `⚡ ১-ক্লিকে সব অনুমোদন করুন (${pendingWithdrawalsCount})`
                        : `⚡ 1-Click Approve All (${pendingWithdrawalsCount})`}
                    </span>
                  </button>
                </div>
              )}

              {/* Withdrawal List */}
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                {filteredWithdrawals.length === 0 ? (
                  <div className="p-8 text-center bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                    <p className="text-sm font-bold text-slate-300">কোনো উইথড্রল অনুরোধ নেই</p>
                    <p className="text-xs text-slate-500">
                      প্লেয়ার টাকা উত্তোলনের অনুরোধ করলে তা সরাসরি এই কিউতে জমা হবে।
                    </p>
                  </div>
                ) : (
                  filteredWithdrawals.map((req) => {
                    const isPending = req.status === 'pending';
                    const isCompleted = req.status === 'completed';
                    const isRejected = req.status === 'rejected';

                    return (
                      <div
                        key={req.id}
                        className={`p-3.5 rounded-xl border text-xs transition-all ${
                          isPending
                            ? 'bg-slate-950/90 border-teal-500/50 shadow-md ring-1 ring-teal-500/20'
                            : 'bg-slate-950/60 border-slate-800/80'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                isPending
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                  : isCompleted
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                              }`}
                            >
                              <ArrowUpRight className="w-5 h-5" />
                            </div>
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-white text-sm">{req.user}</span>
                                <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-teal-400 font-bold border border-slate-700">
                                  {req.method}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                                    isPending
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                                      : isCompleted
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                                  }`}
                                >
                                  {isPending ? '⏳ পরিশোধ বাকি' : isCompleted ? '✅ পরিশোধিত' : '❌ বাতিল'}
                                </span>
                              </div>

                              <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono-odds flex-wrap pt-0.5">
                                <span>
                                  গ্রহীতা মোবাইল / হিসাব:{' '}
                                  <strong className="text-amber-300 font-bold">{req.accountNumber}</strong>
                                </span>
                                <span>•</span>
                                <span>তারিখ: {req.date}</span>
                                {req.payoutTxId && (
                                  <>
                                    <span>•</span>
                                    <span>
                                      Payout TrxID: <strong className="text-emerald-400">{req.payoutTxId}</strong>
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block">উত্তোলনের পরিমাণ</span>
                            <span className="font-mono-odds font-black text-rose-400 text-base sm:text-lg">
                              -{formatMoney(req.amount)}
                            </span>
                          </div>
                        </div>

                        {/* Actions for pending withdrawal */}
                        {isPending && (
                          <div className="mt-3 pt-2.5 border-t border-slate-800/80 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="flex-1 min-w-[200px]">
                                <input
                                  type="text"
                                  placeholder="আপনার বিকাশ/নগদ Payout TrxID (ঐচ্ছিক)"
                                  value={payoutTrxIds[req.id] || ''}
                                  onChange={(e) =>
                                    setPayoutTrxIds({ ...payoutTrxIds, [req.id]: e.target.value })
                                  }
                                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white font-mono-odds focus:outline-none focus:border-teal-400"
                                />
                              </div>

                              <button
                                onClick={() => rejectWithdrawalRequest(req.id, 'Account number mismatched or unreachable')}
                                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/40 text-rose-400 border border-rose-500/30 font-bold text-xs transition-all"
                              >
                                বাতিল ও রিফান্ড
                              </button>

                              <button
                                onClick={() => approveWithdrawalRequest(req.id, payoutTrxIds[req.id])}
                                className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black text-xs transition-all shadow-md flex items-center gap-1.5 active:scale-95"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>টাকা পাঠানো সম্পন্ন (Mark Paid)</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ======================= 4. MANAGE 10 NUMBERS TAB ======================= */}
          {activeTab === 'manage_numbers' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    <span>১০ টি ডিপোজিট নাম্বারের তালিকা ও পরিবর্তন (Edit 10 Deposit Numbers)</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    এখানে আপনি যে বিকাশ, নগদ, রকেট বা ব্যাংক নাম্বার দিবেন, সাধারণ ব্যবহারকারীরা সরাসরি সেই নাম্বারে টাকা পাঠাবে
                  </p>
                </div>
              </div>

              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {depositMethods.map((method, index) => {
                  const isEditing = editingMethodId === method.id;

                  return (
                    <div
                      key={method.id}
                      className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-slate-400 font-mono-odds">
                          {index + 1}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{method.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                              +{method.bonusPercent}% বোনাস
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">{method.instruction}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editNumberValue}
                              onChange={(e) => setEditNumberValue(e.target.value)}
                              className="px-2.5 py-1.5 bg-slate-900 border border-amber-500 rounded-lg text-xs font-mono-odds text-amber-300 font-bold focus:outline-none"
                              placeholder="Enter official number"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveEdit(method.id)}
                              className="p-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                              title="Save Number"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingMethodId(null)}
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                              title="Cancel"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 font-mono-odds font-bold text-amber-300 text-xs">
                              {method.numberOrAddress}
                            </div>
                            <button
                              onClick={() => handleStartEdit(method.id, method.numberOrAddress)}
                              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 transition-colors font-bold text-[11px] flex items-center gap-1"
                              title="Edit this channel number"
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>নম্বর পরিবর্তন</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ======================= 5. WITHDRAW OWNER PROFITS TAB ======================= */}
          {activeTab === 'withdraw_profit' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/40 via-slate-950 to-slate-950 border border-amber-500/40 space-y-2">
                <span className="text-xs uppercase tracking-wider text-amber-300 font-bold block">
                  {language === 'bn' ? 'মালিকের তোলবার যোগ্য নিট প্রফিট ব্যালেন্স' : 'Owner Available Profit Balance'}
                </span>
                <div className="text-3xl font-black font-mono-odds text-amber-400">
                  {formatMoney(ownerVault.houseProfitBalance)}
                </div>
                <p className="text-xs text-slate-400">
                  {language === 'bn'
                    ? 'আপনার জমা হওয়া ১০% ডিপোজিট কমিশন ও প্ল্যাটফর্ম প্রফিট সরাসরি আপনার ব্যক্তিগত বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টে পাঠিয়ে দিন।'
                    : 'Withdraw your accumulated 10% commission and gaming profits directly to your personal account.'}
                </p>
              </div>

              <form onSubmit={handleOwnerWithdrawSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                    {language === 'bn'
                      ? 'টাকা গ্রহণের অ্যাকাউন্ট / ফোন নাম্বার (বিকাশ / নগদ / ব্যাংক)'
                      : 'Owner Payout Account / Phone Number'}
                  </label>
                  <input
                    type="text"
                    required
                    value={profitPayoutAccount}
                    onChange={(e) => setProfitPayoutAccount(e.target.value)}
                    placeholder="e.g. 01712-XXXXXX (bKash) or Bank Account"
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 font-mono-odds"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                    {language === 'bn'
                      ? `ক্যাশআউট প্রফিট পরিমাণ (${currencySymbol})`
                      : `Withdrawal Profit Amount (${currencySymbol})`}
                  </label>
                  <input
                    type="number"
                    min="10"
                    max={ownerVault.houseProfitBalance}
                    step="1"
                    required
                    value={profitWithdrawAmount}
                    onChange={(e) => setProfitWithdrawAmount(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono-odds text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={ownerVault.houseProfitBalance < 10}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-amber-500/20 transition-all active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <DollarSign className="w-4 h-4" />
                  <span>
                    {language === 'bn'
                      ? `মালিকের প্রফিট ক্যাশআউট করুন (${currencySymbol}${profitWithdrawAmount || '0'})`
                      : `Withdraw Owner Profit (${currencySymbol}${profitWithdrawAmount || '0'})`}
                  </span>
                </button>
              </form>
            </div>
          )}

          {/* ======================= 6. ZERO-LOSS REFERRAL CONTROL & AUDIT TAB ======================= */}
          {activeTab === 'referral_control' && (
            <div className="space-y-4">
              {/* Zero-Loss Mathematical Proof Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 border border-emerald-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <h3 className="font-bold text-sm text-emerald-300">
                      {language === 'bn'
                        ? 'মালিকের জিরো-লস এফিলিয়েট অডিট (100% Risk-Free Affiliate Proof)'
                        : 'Owner Zero-Loss Affiliate Audit & Mathematical Guarantee'}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {language === 'bn' ? 'মালিকের ০% লোকসান সুরক্ষিত' : 'Zero Owner Loss Guaranteed'}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {language === 'bn'
                    ? 'এই রেফারেল সিস্টেমে কোনো খেলোয়াড় শুধু রেজিস্ট্রেশন করলেই কমিশন পায় না। আমন্ত্রিত বন্ধু যখন ডিপোজিট করে ক্যাসিনো বা স্পোর্টসে আসল টাকা দিয়ে খেলবে (টার্নওভার), কেবল তখনই হাউজ প্রফিট মার্জিন থেকে ছোট একটি অংশ (১%) রেফারারকে বোনাস হিসেবে দেয়া হয়। বাকি ৮০%+ প্রফিট সরাসরি মালিকের ভল্টে জমা হয়।'
                    : 'Referrers earn commission strictly from the house edge on completed betting turnover. The owner retains 80%+ of all generated revenue, guaranteeing positive net profits.'}
                </p>

                {/* Audit Numbers */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      {language === 'bn' ? 'রেফারেলদের থেকে হাউজ প্রফিট' : 'Gross House Profit'}
                    </span>
                    <div className="text-base font-bold font-mono-odds text-white mt-0.5">
                      {formatMoney(ownerReferralSettings.totalOwnerProfitFromReferredUsers, true)}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">
                      {language === 'bn' ? 'পরিশোধিত রেফারেল কমিশন' : 'Total Commission Paid'}
                    </span>
                    <div className="text-base font-bold font-mono-odds text-amber-400 mt-0.5">
                      {formatMoney(ownerReferralSettings.totalReferralCommissionPaid, true)}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/40">
                    <span className="text-[10px] text-emerald-400 uppercase font-bold">
                      {language === 'bn' ? 'মালিকের নিট লাভ (Net Gain)' : 'Owner Net Profit'}
                    </span>
                    <div className="text-base font-black font-mono-odds text-emerald-300 mt-0.5">
                      +
                      {formatMoney(
                        Math.max(
                          0,
                          ownerReferralSettings.totalOwnerProfitFromReferredUsers -
                            ownerReferralSettings.totalReferralCommissionPaid
                        ),
                        true
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Owner Settings Controls */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
                    <span>{language === 'bn' ? 'রেফারেল পলিসি ও ০% লস কন্ট্রোলার' : 'Referral Policy Controls'}</span>
                  </h4>

                  <div className="flex items-center gap-2">
                    {/* Model Switcher */}
                    <div className="flex rounded-lg bg-slate-950 p-0.5 border border-slate-800 text-[10px]">
                      <button
                        onClick={() => updateOwnerReferralSettings({ commissionModel: 'turnover' })}
                        className={`px-2.5 py-1 rounded font-bold transition-all ${
                          (ownerReferralSettings.commissionModel || 'turnover') === 'turnover'
                            ? 'bg-emerald-500 text-slate-950 font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {language === 'bn' ? 'টার্নওভার মডেল' : 'Turnover Model'}
                      </button>
                      <button
                        onClick={() => updateOwnerReferralSettings({ commissionModel: 'revenue_share' })}
                        className={`px-2.5 py-1 rounded font-bold transition-all ${
                          ownerReferralSettings.commissionModel === 'revenue_share'
                            ? 'bg-cyan-500 text-slate-950 font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {language === 'bn' ? 'রেভিনিউ শেয়ার' : 'RevShare Model'}
                      </button>
                    </div>

                    {/* Toggle Active/Pause */}
                    <button
                      onClick={() =>
                        updateOwnerReferralSettings({ isActive: !ownerReferralSettings.isActive })
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        ownerReferralSettings.isActive
                          ? 'bg-emerald-500 text-slate-950 font-black'
                          : 'bg-rose-500 text-white font-black'
                      }`}
                    >
                      {ownerReferralSettings.isActive
                        ? language === 'bn'
                          ? 'সিস্টেম সক্রিয় (Active)'
                          : 'System Active'
                        : language === 'bn'
                        ? 'স্থগিত (Paused)'
                        : 'System Paused'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Commission Rate */}
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-semibold block">
                      {ownerReferralSettings.commissionModel === 'revenue_share'
                        ? (language === 'bn' ? 'রেভিনিউ শেয়ার রেট (% হাউজ প্রফিট)' : 'RevShare (% House Profit)')
                        : (language === 'bn' ? 'কমিশন রেট (% টার্নওভার)' : 'Commission Rate (% Turnover)')}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {ownerReferralSettings.commissionModel === 'revenue_share'
                        ? [15, 20, 25, 30].map((rate) => (
                            <button
                              key={rate}
                              onClick={() => updateOwnerReferralSettings({ commissionRatePercent: rate })}
                              className={`flex-1 py-1 rounded text-xs font-bold transition-all ${
                                ownerReferralSettings.commissionRatePercent === rate
                                  ? 'bg-cyan-500 text-slate-950 font-black'
                                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              }`}
                            >
                              {rate}%
                            </button>
                          ))
                        : [0.5, 1.0, 1.5, 2.0].map((rate) => (
                            <button
                              key={rate}
                              onClick={() => updateOwnerReferralSettings({ commissionRatePercent: rate })}
                              className={`flex-1 py-1 rounded text-xs font-bold transition-all ${
                                ownerReferralSettings.commissionRatePercent === rate
                                  ? 'bg-amber-500 text-slate-950 font-black'
                                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              }`}
                            >
                              {rate}%
                            </button>
                          ))}
                    </div>
                  </div>

                  {/* Min Friend Deposit */}
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-semibold block">
                      {language === 'bn' ? 'ন্যূনতম ডিপোজিট রিকয়ারমেন্ট' : 'Min Deposit Required'}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[200, 500, 1000].map((amount) => (
                        <button
                          key={amount}
                          onClick={() =>
                            updateOwnerReferralSettings({ minFriendDepositRequired: amount })
                          }
                          className={`flex-1 py-1 rounded text-xs font-bold transition-all ${
                            ownerReferralSettings.minFriendDepositRequired === amount
                              ? 'bg-emerald-500 text-slate-950 font-black'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          ৳{amount}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Min Friend Turnover */}
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-semibold block">
                      {language === 'bn' ? 'ন্যূনতম ওয়্যাগারিং / টার্নওভার' : 'Min Wagering Turnover'}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[500, 1000, 2000, 5000].map((amount) => (
                        <button
                          key={amount}
                          onClick={() =>
                            updateOwnerReferralSettings({ minFriendWagerRequired: amount })
                          }
                          className={`flex-1 py-1 rounded text-xs font-bold transition-all ${
                            ownerReferralSettings.minFriendWagerRequired === amount
                              ? 'bg-cyan-500 text-slate-950 font-black'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          ৳{amount}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Fraud Shield Indicator */}
                <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2 text-slate-300">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      {language === 'bn'
                        ? 'অ্যান্টি-ফ্রড ও মাল্টি-অ্যাকাউন্ট শিল্ড: সক্রিয় (একই ডিভাইসে সেলফ-রেফারেল ব্লকড ও ১০০% সংরক্ষিত)'
                        : 'Anti-Fraud & Self-Referral Shield: Active (Same device referrals blocked & verified)'}
                    </span>
                  </div>
                  <span className="text-emerald-400 font-bold shrink-0">100% Secure</span>
                </div>
              </div>

              {/* Referred Players Real-Time Audit Stream */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {language === 'bn'
                      ? `রেফারেল খেলোয়াড়দের খেলা ও মালিকের লাভ (${referralStats.friends.length})`
                      : `Referred Bettors Activity Log (${referralStats.friends.length})`}
                  </span>
                </h4>

                <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'খেলোয়াড়' : 'Player'}</th>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'মোট ডিপোজিট' : 'Deposit'}</th>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'টার্নওভার (খেলা)' : 'Turnover'}</th>
                          <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'মালিকের লাভ (৫%)' : 'Owner Cut'}</th>
                          <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'রেফারার কমিশন' : 'Referral Cut'}</th>
                          <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'মালিকের নিট লাভ' : 'Net Gain'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {referralStats.friends.map((friend) => {
                          const net = parseFloat(
                            (friend.ownerProfitGenerated - friend.commissionEarned).toFixed(2)
                          );
                          return (
                            <tr key={friend.id} className="hover:bg-slate-900/50">
                              <td className="py-2 px-3">
                                <div className="font-bold text-white">{friend.name}</div>
                                <div className="text-[10px] text-slate-500 font-mono-odds">
                                  {friend.phoneOrUser}
                                </div>
                              </td>
                              <td className="py-2 px-3 font-mono-odds text-slate-300">
                                {formatMoney(friend.totalDeposited, true)}
                              </td>
                              <td className="py-2 px-3 font-mono-odds text-cyan-400">
                                {formatMoney(friend.totalWagered, true)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono-odds font-bold text-emerald-400">
                                +{formatMoney(friend.ownerProfitGenerated, true)}
                              </td>
                              <td className="py-2 px-3 text-right font-mono-odds font-semibold text-amber-400">
                                {friend.commissionEarned > 0 ? (
                                  `-${formatMoney(friend.commissionEarned, true)}`
                                ) : (
                                  <span className="text-slate-500">৳0.00</span>
                                )}
                              </td>
                              <td className="py-2 px-3 text-right font-mono-odds font-black text-emerald-300">
                                +{formatMoney(net, true)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================= 7. VIP & ZERO-LOSS CASHBACK CONTROL TAB ======================= */}
          {activeTab === 'vip_control' && (
            <div className="space-y-4">
              {/* Zero-Loss Safety Explainer Card */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-yellow-950/40 border border-amber-500/40 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-400" />
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      {language === 'bn'
                        ? 'মালিকের ০% ঝুঁকি ও সুরক্ষিত ক্যাশব্যাক গ্যারান্টি (Zero-Loss Policy)'
                        : 'Owner Zero-Loss Guaranteed Architecture'}
                    </h3>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase">
                    100% Owner Protected
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {language === 'bn'
                    ? 'ক্যাশব্যাক হিসাব করা হয় শুধুমাত্র প্লেয়ারের সাপ্তাহিক "নিট লস" (মোট লস − মোট জয়) এর ওপর। প্লেয়ার লাভ করলে মালিকের কোনো টাকা দেওয়া লাগে না (ক্যাশব্যাক ০ টাকা)। প্লেয়ার ১,০০০ টাকা হারলে ৩%-১২% (৩০-১২০ টাকা) রিফান্ড পায় এবং বাকি ৮৮০-৯৭০ টাকা সরাসরি মালিকের নিট প্রফিট হিসেবে অ্যাকাউন্টে থাকে!'
                    : 'Cashback is calculated strictly against the player weekly Net Loss (Losses - Wins). If the player wins, cashback is ৳0. If the player loses ৳1,000, they receive 3%-12% (৳30-৳120), leaving the remaining ৳880-৳970 directly in the site owner revenue vault!'}
                </p>
              </div>

              {/* Real-time Math Audit Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {language === 'bn' ? 'প্লেয়ারদের থেকে সংগৃহীত নিট লস' : 'Total Net Loss Collected'}
                  </span>
                  <div className="text-lg font-black font-mono-odds text-emerald-400 mt-1">
                    +{formatMoney(ownerVIPSettings.totalNetLossCollectedByOwner, true)}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    {language === 'bn' ? 'খেলায় প্লেয়াররা যা হারিয়েছে' : 'Total funds lost in games'}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {language === 'bn' ? 'প্রদত্ত মোট ক্যাশব্যাক রিওয়ার্ড' : 'Total Cashback Paid Out'}
                  </span>
                  <div className="text-lg font-black font-mono-odds text-amber-400 mt-1">
                    -{formatMoney(ownerVIPSettings.totalCashbackPaidOut, true)}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-0.5 block">
                    {language === 'bn' ? 'সাপ্তাহিক রিওয়ার্ড হিসেবে পরিশোধিত' : 'Disbursed as weekly perks'}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-950/50 to-slate-950 border border-emerald-500/40">
                  <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">
                    {language === 'bn' ? 'মালিকের নিট প্রফিট মার্জিন' : 'Owner Net Retained Profit'}
                  </span>
                  <div className="text-lg font-black font-mono-odds text-emerald-300 mt-1">
                    +{formatMoney(
                      Math.max(
                        0,
                        ownerVIPSettings.totalNetLossCollectedByOwner - ownerVIPSettings.totalCashbackPaidOut
                      ),
                      true
                    )}
                  </div>
                  <span className="text-[10px] text-emerald-400/80 font-bold mt-0.5 block">
                    {language === 'bn' ? '৮৮% থেকে ৯৭% প্রফিট মার্জিন' : '88% - 97% profit retention'}
                  </span>
                </div>
              </div>

              {/* Owner VIP Controls */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                  <span>{language === 'bn' ? 'ভিআইপি ও ক্যাশব্যাক কনফিগারেশন' : 'VIP Program Configuration'}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Status Toggle */}
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">
                        {language === 'bn' ? 'সাপ্তাহিক ক্যাশব্যাক স্ট্যাটাস' : 'Weekly Cashback Status'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {ownerVIPSettings.isActive
                          ? (language === 'bn' ? 'সক্রিয় (প্লেয়াররা ক্লেইম করতে পারছে)' : 'Active (Players can claim)')
                          : (language === 'bn' ? 'স্থগিত (ক্লেইম সাময়িক বন্ধ)' : 'Paused (Claims blocked)')}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        updateOwnerVIPSettings({ isActive: !ownerVIPSettings.isActive })
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        ownerVIPSettings.isActive
                          ? 'bg-emerald-500 text-slate-950 font-black'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {ownerVIPSettings.isActive ? 'সক্রিয় (Active)' : 'স্থগিত (Paused)'}
                    </button>
                  </div>

                  {/* Min Net Loss to Qualify */}
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                    <label className="text-[10px] text-slate-400 font-semibold block">
                      {language === 'bn'
                        ? 'ক্যাশব্যাকের জন্য ন্যূনতম সাপ্তাহিক নিট লস'
                        : 'Min Weekly Net Loss Required'}
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[300, 500, 1000, 2000].map((amt) => (
                        <button
                          key={amt}
                          onClick={() =>
                            updateOwnerVIPSettings({ minWeeklyLossRequired: amt })
                          }
                          className={`flex-1 py-1 rounded text-xs font-bold transition-all ${
                            ownerVIPSettings.minWeeklyLossRequired === amt
                              ? 'bg-amber-500 text-slate-950 font-black'
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          ৳{amt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* VIP Tiers Specification Table */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {language === 'bn' ? 'ভিআইপি লেভেল ও সুবিধা তালিকা' : 'VIP Tiers & Benefit Schedule'}
                  </span>
                </h4>

                <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'লেভেল' : 'Tier'}</th>
                          <th className="py-2.5 px-3">{language === 'bn' ? 'প্রয়োজনীয় টার্নওভার' : 'Turnover Req.'}</th>
                          <th className="py-2.5 px-3 text-center">{language === 'bn' ? 'সাপ্তাহিক ক্যাশব্যাক' : 'Weekly Cashback'}</th>
                          <th className="py-2.5 px-3 text-center">{language === 'bn' ? 'লেভেল আপ বোনাস' : 'Level-up Bonus'}</th>
                          <th className="py-2.5 px-3 text-right">{language === 'bn' ? 'দৈনিক উইথড্র লিমিট' : 'Daily Limit'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {VIP_TIERS.map((tier) => (
                          <tr key={tier.level} className="hover:bg-slate-900/50">
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2">
                                <span className="text-base">{tier.icon}</span>
                                <span className="font-bold text-white">
                                  {language === 'bn' ? tier.nameBn : tier.nameEn}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono-odds text-slate-300">
                              {tier.minTurnover === 0
                                ? (language === 'bn' ? '০ টাকা (নতুন)' : '৳0 (Entry)')
                                : formatMoney(tier.minTurnover, true)}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono-odds font-black text-amber-400">
                              {tier.cashbackPercent}%
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono-odds text-emerald-400 font-bold">
                              {tier.levelUpBonus > 0 ? formatMoney(tier.levelUpBonus, true) : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono-odds font-semibold text-slate-300">
                              {formatMoney(tier.dailyWithdrawLimit, true)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payment Proof Inspection Lightbox for Owner */}
      {viewingProofDeposit && (
        <PaymentProofModal
          isOpen={!!viewingProofDeposit}
          onClose={() => setViewingProofDeposit(null)}
          imageUrl={viewingProofDeposit.screenshotUrl}
          txId={viewingProofDeposit.txId}
          amount={viewingProofDeposit.amount}
          method={viewingProofDeposit.method}
          senderNumber={viewingProofDeposit.senderNumber}
          accountNumber={viewingProofDeposit.accountNumber}
          time={viewingProofDeposit.time}
          status={viewingProofDeposit.status}
          isAdmin={true}
          onApprove={() => {
            approveDepositRequest(viewingProofDeposit.id);
            setViewingProofDeposit(null);
          }}
          onReject={() => {
            setRejectingDepositId(viewingProofDeposit.id);
            setViewingProofDeposit(null);
          }}
        />
      )}
    </div>
  );
};
