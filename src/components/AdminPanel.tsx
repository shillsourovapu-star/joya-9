import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Clock,
  Copy,
  Check,
  AlertCircle,
  Send,
  Zap,
  SlidersHorizontal,
  RefreshCw,
  Search,
  Image as ImageIcon,
  Eye,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { PlayerDepositAudit } from '../types';
import { PaymentProofModal } from './PaymentProofModal';

export const AdminPanel: React.FC = () => {
  const {
    language,
    formatMoney,
    ownerVault,
    withdrawRequests,
    approveDepositRequest,
    rejectDepositRequest,
    approveWithdrawalRequest,
    rejectWithdrawalRequest,
    approveAllPendingDeposits,
    approveAllPendingWithdrawals,
    autoApproveDeposits,
    setAutoApproveDeposits,
    updateCommissionRate,
    activeModal,
    setActiveModal,
  } = useBetting();

  const [activeTab, setActiveTab] = useState<'deposits' | 'withdrawals' | 'settings'>('deposits');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'actioned'>('pending');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Inline Payout TrxID for withdrawals
  const [payoutTrxIds, setPayoutTrxIds] = useState<Record<string, string>>({});
  // Rejection modal / inline input
  const [rejectingDepositId, setRejectingDepositId] = useState<string | null>(null);
  const [depositRejectReason, setDepositRejectReason] = useState<string>('ভুল TrxID বা টাকা পাওয়া যায়নি');

  // Proof Lightbox for Admin
  const [viewingProofDeposit, setViewingProofDeposit] = useState<PlayerDepositAudit | null>(null);

  if (activeModal !== 'admin_panel') return null;

  const pendingDeposits = ownerVault.recentPlayerDeposits.filter((d) => d.status === 'pending');
  const pendingWithdrawals = withdrawRequests.filter((w) => w.status === 'pending');

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredDeposits = ownerVault.recentPlayerDeposits.filter((d) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'pending') return d.status === 'pending';
    return d.status !== 'pending';
  });

  const filteredWithdrawals = withdrawRequests.filter((w) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'pending') return w.status === 'pending';
    return w.status !== 'pending';
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0b0f17] border border-amber-500/40 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="p-4 bg-gradient-to-r from-amber-950/80 via-slate-950 to-slate-950 border-b border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white font-display tracking-tight">
                  {language === 'bn' ? 'অ্যাডমিন কন্ট্রোল ও অনুমোদন প্যানেল' : 'Admin Operations & Approval Panel'}
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  BD Financial Gateway
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'ডিপোজিট TrxID যাচাই এবং উইথড্রল রিকোয়েস্ট সরাসরি অনুমোদন বা বাতিল করুন'
                  : 'Verify deposit TrxIDs and approve/reject cash-out requests in real-time'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab & Status Filter Bar */}
        <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('deposits')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'deposits'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
              <span>ডিপোজিট কিউ</span>
              {pendingDeposits.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white font-black text-[10px] animate-pulse">
                  {pendingDeposits.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('withdrawals')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'withdrawals'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-teal-400" />
              <span>উইথড্রল কিউ</span>
              {pendingWithdrawals.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white font-black text-[10px] animate-pulse">
                  {pendingWithdrawals.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
              <span>গেমিং সেটিংস</span>
            </button>
          </div>

          {activeTab !== 'settings' && (
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-2.5 py-1 rounded font-bold transition-all ${
                  filterStatus === 'pending'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                অপেক্ষমান (Pending)
              </button>
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-2.5 py-1 rounded font-bold transition-all ${
                  filterStatus === 'all'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                সবগুলো (All)
              </button>
              <button
                onClick={() => setFilterStatus('actioned')}
                className={`px-2.5 py-1 rounded font-bold transition-all ${
                  filterStatus === 'actioned'
                    ? 'bg-emerald-500 text-slate-950 font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                সম্পন্ন (History)
              </button>
            </div>
          )}
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* DEPOSITS LIST */}
          {activeTab === 'deposits' && (
            <div className="space-y-2.5">
              {pendingDeposits.length > 0 && (
                <div className="p-3 sm:p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-500/40 flex items-center justify-between gap-3 flex-wrap shadow-lg">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{language === 'bn' ? '১-ক্লিকে বাল্ক ডিপোজিট অনুমোদন' : '1-Click Bulk Deposit Approval'}</span>
                        <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono-odds font-bold border border-emerald-500/40">
                          {pendingDeposits.length} {language === 'bn' ? 'টি অপেক্ষমান' : 'pending'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {language === 'bn'
                          ? 'এক ক্লিকে সমস্ত অপেক্ষমান ডিপোজিট অনুমোদন করে খেলোয়াড়দের ব্যালেন্সে জমা করুন'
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
                        ? `⚡ ১-ক্লিকে সব অনুমোদন করুন (${pendingDeposits.length})`
                        : `⚡ 1-Click Approve All (${pendingDeposits.length})`}
                    </span>
                  </button>
                </div>
              )}

              {filteredDeposits.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                  <p className="text-sm font-bold text-slate-300">
                    {filterStatus === 'pending'
                      ? 'কোনো অপেক্ষমান ডিপোজিট রিকোয়েস্ট নেই'
                      : 'কোনো ডিপোজিট রেকর্ড পাওয়া যায়নি'}
                  </p>
                  <p className="text-xs text-slate-500">
                    খেলোয়াড় ডিপোজিট করলে TrxID সহ তালিকা এখানে প্রদর্শিত হবে।
                  </p>
                </div>
              ) : (
                filteredDeposits.map((item) => {
                  const isPending = item.status === 'pending';
                  const isVerified = item.status === 'verified';

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-xl border text-xs transition-all ${
                        isPending
                          ? 'bg-slate-950/90 border-amber-500/50 shadow-md ring-1 ring-amber-500/20'
                          : 'bg-slate-950/60 border-slate-800/80'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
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
                          <div>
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

                            <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono-odds flex-wrap pt-1">
                              <span>প্রেরক নম্বর: <strong className="text-slate-200">{item.senderNumber || '017XXXXXXXX'}</strong></span>
                              <span>•</span>
                              <span>গ্রহীতা নম্বর: <strong className="text-slate-200">{item.accountNumber}</strong></span>
                              <span>•</span>
                              <span>সময়: {item.time}</span>
                            </div>

                            <div className="flex items-center gap-2 pt-1.5 flex-wrap">
                              <span className="text-[11px] text-slate-400 font-mono-odds">
                                TrxID: <strong className="text-amber-300 font-bold">{item.txId}</strong>
                              </span>
                              <button
                                onClick={() => handleCopy(item.txId, item.id)}
                                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors text-[10px] flex items-center gap-1"
                              >
                                {copiedId === item.id ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                <span>{copiedId === item.id ? 'কপি হয়েছে' : 'কপি'}</span>
                              </button>

                              {/* Screenshot Proof Badge / Action */}
                              {item.screenshotUrl ? (
                                <button
                                  type="button"
                                  onClick={() => setViewingProofDeposit(item)}
                                  className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1 transition-all"
                                  title="স্ক্রিনশট এবং রসিদ যাচাই করুন"
                                >
                                  <ImageIcon className="w-3 h-3 text-emerald-400" />
                                  <span>🖼️ স্ক্রিনশট যাচাই</span>
                                </button>
                              ) : (
                                <span className="text-[10px] text-slate-500 font-mono-odds italic">
                                  (স্ক্রিনশট ছাড়া জমা)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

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
                          <div className="text-right">
                            <span className="text-[10px] text-slate-400 block">জমার পরিমাণ</span>
                            <span className="font-mono-odds font-black text-emerald-400 text-base sm:text-lg">
                              +{formatMoney(item.amount)}
                            </span>
                            <span className="text-[10px] text-amber-400 block font-mono-odds">
                              মালিকের লাভ (+{ownerVault.commissionRatePercent}%): +{formatMoney(item.ownerCut)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action buttons if pending */}
                      {isPending && (
                        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-end gap-2 flex-wrap">
                          <button
                            onClick={() => setRejectingDepositId(rejectingDepositId === item.id ? null : item.id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/40 text-rose-400 border border-rose-500/30 font-bold text-xs transition-all flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>বাতিল (Reject)</span>
                          </button>

                          <button
                            onClick={() => approveDepositRequest(item.id)}
                            className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5 active:scale-95"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>অনুমোদন করুন (Approve & Credit Balance)</span>
                          </button>
                        </div>
                      )}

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
          )}

          {/* WITHDRAWALS LIST */}
          {activeTab === 'withdrawals' && (
            <div className="space-y-2.5">
              {pendingWithdrawals.length > 0 && (
                <div className="p-3 sm:p-3.5 rounded-xl bg-gradient-to-r from-teal-950/60 via-slate-900 to-slate-900 border border-teal-500/40 flex items-center justify-between gap-3 flex-wrap shadow-lg">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{language === 'bn' ? '১-ক্লিকে বাল্ক উইথড্রল অনুমোদন' : '1-Click Bulk Withdrawal Approval'}</span>
                        <span className="px-2 py-0.2 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-mono-odds font-bold border border-teal-500/40">
                          {pendingWithdrawals.length} {language === 'bn' ? 'টি অপেক্ষমান' : 'pending'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {language === 'bn'
                          ? 'এক ক্লিকে সমস্ত অপেক্ষমান উইথড্রল রিকোয়েস্ট পরিশোধ সম্পন্ন হিসেবে অনুমোদন করুন'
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
                        ? `⚡ ১-ক্লিকে সব অনুমোদন করুন (${pendingWithdrawals.length})`
                        : `⚡ 1-Click Approve All (${pendingWithdrawals.length})`}
                    </span>
                  </button>
                </div>
              )}

              {filteredWithdrawals.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 border border-slate-800 rounded-xl space-y-1">
                  <p className="text-sm font-bold text-slate-300">
                    {filterStatus === 'pending'
                      ? 'কোনো অপেক্ষমান উইথড্রল রিকোয়েস্ট নেই'
                      : 'কোনো উইথড্রল রেকর্ড পাওয়া যায়নি'}
                  </p>
                  <p className="text-xs text-slate-500">
                    প্লেয়ার উইথড্রল দিলে তালিকা এখানে যোগ হবে।
                  </p>
                </div>
              ) : (
                filteredWithdrawals.map((req) => {
                  const isPending = req.status === 'pending';
                  const isCompleted = req.status === 'completed';

                  return (
                    <div
                      key={req.id}
                      className={`p-3.5 rounded-xl border text-xs transition-all ${
                        isPending
                          ? 'bg-slate-950/90 border-teal-500/50 shadow-md ring-1 ring-teal-500/20'
                          : 'bg-slate-950/60 border-slate-800/80'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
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
                          <div>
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

                            <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono-odds flex-wrap pt-1">
                              <span>
                                প্রাপক অ্যাকাউন্ট নম্বর: <strong className="text-amber-300 font-bold">{req.accountNumber}</strong>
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

                      {/* Pending Action Controls */}
                      {isPending && (
                        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            placeholder="আপনার বিকাশ/নগদ Payout TrxID (ঐচ্ছিক)"
                            value={payoutTrxIds[req.id] || ''}
                            onChange={(e) =>
                              setPayoutTrxIds({ ...payoutTrxIds, [req.id]: e.target.value })
                            }
                            className="flex-1 min-w-[180px] px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white font-mono-odds focus:outline-none focus:border-teal-400"
                          />

                          <button
                            onClick={() => rejectWithdrawalRequest(req.id, 'নম্বর সঠিক নয় বা যোগাযোগ সম্ভব হয়নি')}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/40 text-rose-400 border border-rose-500/30 font-bold text-xs transition-all"
                          >
                            বাতিল ও রিফান্ড
                          </button>

                          <button
                            onClick={() => approveWithdrawalRequest(req.id, payoutTrxIds[req.id])}
                            className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black text-xs transition-all shadow-md flex items-center gap-1.5 active:scale-95"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>টাকা পাঠানো সম্পন্ন (Mark as Paid)</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      ডিপোজিট ভেরিফিকেশন নীতি (Auto vs Manual Verification)
                    </h3>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                      autoApproveDeposits
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {autoApproveDeposits ? 'Instant Auto-Approve' : 'Manual Admin Approval (Safe)'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  ম্যানুয়াল মোডে প্লেয়াররা ডিপোজিট TrxID সাবমিট করলে তা আপনার অ্যাডমিন প্যানেলে আসবে। আপনি আপনার মোবাইলের মেসেজ বা বিকাশ/নগদ অ্যাপে টাকা চেক করে &quot;অনুমোদন করুন&quot; বোতাম চাপলেই কেবল প্লেয়ারের ব্যালেন্স বাড়বে। এটি সম্পূর্ণ সুরক্ষিত।
                </p>
                <button
                  onClick={() => setAutoApproveDeposits(!autoApproveDeposits)}
                  className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-500 text-slate-200 text-xs font-bold transition-all"
                >
                  {autoApproveDeposits
                    ? '🔒 নিরাপদ ম্যানুয়াল মোডে পরিবর্তন করুন (Manual Verification)'
                    : '⚡ ইনস্ট্যান্ট অটো মোডে পরিবর্তন করুন (Instant Auto)'}
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-amber-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      মালিকের কমিশন অংশ ({ownerVault.commissionRatePercent}%)
                    </h3>
                  </div>
                  <span className="font-mono-odds font-black text-amber-400 text-sm">
                    {ownerVault.commissionRatePercent}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[5, 10, 15, 20, 25].map((rate) => (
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
            </div>
          )}
        </div>
      </div>

      {/* Admin Payment Proof Inspection Lightbox */}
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
