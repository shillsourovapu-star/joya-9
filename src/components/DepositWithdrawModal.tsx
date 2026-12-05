import React, { useState, useRef } from 'react';
import {
  X,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Copy,
  Check,
  CreditCard,
  History,
  ShieldAlert,
  Sparkles,
  Smartphone,
  Building,
  Coins,
  ShieldCheck,
  RefreshCw,
  Clock,
  ChevronRight,
  Info,
  DollarSign,
  Upload,
  Image as ImageIcon,
  Trash2,
  Eye,
  ClipboardPaste,
  FileCheck,
  AlertCircle,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { DepositMethodOption } from '../types';
import { fileToBase64, generateDemoPaymentProof, validateTrxId } from '../utils/paymentProofHelper';
import { PaymentProofModal } from './PaymentProofModal';

interface Props {
  initialTab?: 'deposit' | 'withdraw' | 'history';
}

export const DepositWithdrawModal: React.FC<Props> = ({ initialTab = 'deposit' }) => {
  const {
    language,
    t,
    currency,
    currencySymbol,
    formatMoney,
    balance,
    transactions,
    deposit,
    withdraw,
    submitDepositRequest,
    submitWithdrawRequest,
    depositMethods,
    resetWallet,
    activeModal,
    setActiveModal,
  } = useBetting();

  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'history'>(
    activeModal === 'withdraw' ? 'withdraw' : 'deposit'
  );

  // Deposit Form State
  const [selectedMethodId, setSelectedMethodId] = useState<string>(depositMethods[0]?.id || 'bkash_personal');
  const [depositAmount, setDepositAmount] = useState<string>(() => (currency === 'BDT' ? '500' : '50'));
  const [senderAccount, setSenderAccount] = useState<string>('');
  const [transactionId, setTransactionId] = useState<string>('');
  const [copiedNumber, setCopiedNumber] = useState<boolean>(false);
  const [isDepositSubmitting, setIsDepositSubmitting] = useState<boolean>(false);

  // Screenshot Upload State
  const [screenshotPreview, setScreenshotPreview] = useState<string>('');
  const [screenshotFileName, setScreenshotFileName] = useState<string>('');
  const [screenshotFileSize, setScreenshotFileSize] = useState<string>('');
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Proof Lightbox State
  const [viewingProof, setViewingProof] = useState<{
    imageUrl?: string;
    txId: string;
    amount: number;
    method: string;
    senderNumber?: string;
    time?: string;
    status?: 'verified' | 'pending' | 'rejected';
  } | null>(null);

  // Withdraw Form State
  const [withdrawMethod, setWithdrawMethod] = useState<string>('bKash Personal');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [withdrawAccount, setWithdrawAccount] = useState<string>('');
  const [isWithdrawSubmitting, setIsWithdrawSubmitting] = useState<boolean>(false);

  if (activeModal !== 'wallet' && activeModal !== 'withdraw') return null;

  const selectedMethod: DepositMethodOption =
    depositMethods.find((m) => m.id === selectedMethodId) || depositMethods[0];

  const quickAmounts = currency === 'BDT' ? [100, 200, 500, 1000, 2000, 5000, 10000] : [10, 25, 50, 100, 250, 500, 1000];

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(selectedMethod.numberOrAddress.replace(/[^0-9a-zA-Z]/g, ''));
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      return;
    }
    try {
      const base64 = await fileToBase64(file);
      setScreenshotPreview(base64);
      setScreenshotFileName(file.name);
      const sizeKb = Math.round(file.size / 1024);
      setScreenshotFileSize(sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`);
    } catch (err) {
      console.error('File read error:', err);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleClearScreenshot = () => {
    setScreenshotPreview('');
    setScreenshotFileName('');
    setScreenshotFileSize('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePasteTrx = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setTransactionId(text.trim().toUpperCase());
      }
    } catch {
      // fallback
    }
  };

  const handleGenerateSampleProof = () => {
    const amt = parseFloat(depositAmount) || 500;
    const generatedTxId = transactionId.trim() || '9K' + Math.floor(10000000 + Math.random() * 90000000);
    const sender = senderAccount.trim() || '01712-889922';
    const demoSvg = generateDemoPaymentProof(
      selectedMethod.name,
      amt,
      generatedTxId,
      sender,
      selectedMethod.numberOrAddress
    );
    setScreenshotPreview(demoSvg);
    setScreenshotFileName(`${selectedMethod.name.toLowerCase().replace(/\s+/g, '_')}_receipt.png`);
    setScreenshotFileSize('18 KB');
    if (!transactionId.trim()) {
      setTransactionId(generatedTxId);
    }
    if (!senderAccount.trim()) {
      setSenderAccount(sender);
    }
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;

    setIsDepositSubmitting(true);
    const bonus = parseFloat((amt * (selectedMethod.bonusPercent / 100)).toFixed(2));

    setTimeout(() => {
      submitDepositRequest(
        amt,
        selectedMethod.name,
        senderAccount.trim() || '017XXXXXXXX',
        transactionId.trim(),
        bonus,
        screenshotPreview || undefined
      );
      setIsDepositSubmitting(false);
      setTransactionId('');
      setSenderAccount('');
      handleClearScreenshot();
      setActiveTab('history');
    }, 600);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(withdrawAmount);
    if (isNaN(amt) || amt <= 0) return;

    if (!withdrawAccount.trim()) {
      return;
    }

    setIsWithdrawSubmitting(true);
    setTimeout(() => {
      const success = submitWithdrawRequest(amt, withdrawMethod, withdrawAccount.trim());
      setIsWithdrawSubmitting(false);
      if (success) {
        setWithdrawAmount('');
        setWithdrawAccount('');
        setActiveTab('history');
      }
    }, 500);
  };

  const currentBonusAmount =
    !isNaN(parseFloat(depositAmount)) && parseFloat(depositAmount) > 0
      ? (parseFloat(depositAmount) * (selectedMethod.bonusPercent / 100)).toFixed(2)
      : '0.00';

  const totalCreditExpected =
    !isNaN(parseFloat(depositAmount)) && parseFloat(depositAmount) > 0
      ? (parseFloat(depositAmount) * (1 + selectedMethod.bonusPercent / 100)).toFixed(2)
      : '0.00';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0b0f17] border border-slate-800/90 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white font-display">
                  {language === 'bn' ? 'ক্যাশিয়ার ও ব্যাংকিং ডেস্ক' : 'Cashier & Banking Desk'}
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {language === 'bn' ? '১০টি পেমেন্ট চ্যানেল' : '10 Channels'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {language === 'bn'
                  ? 'দ্রুত ও নিরাপদ ডিপোজিট, ইনস্ট্যান্ট টাকা উত্তোলন এবং লেনদেনের হিস্ট্রি'
                  : 'Fast automated deposits, instant withdrawals & live statement'}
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

        {/* Balance Bar */}
        <div className="bg-slate-900/90 border-b border-slate-800/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              {language === 'bn' ? 'আপনার বর্তমান ব্যালেন্স' : 'Your Current Balance'}
            </span>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl sm:text-3xl font-black font-mono-odds tracking-tight ${
                balance > 0 ? 'text-emerald-400' : 'text-slate-300'
              }`}>
                {formatMoney(balance)}
              </span>
              <span className="text-xs text-slate-400 font-semibold">
                {currency === 'BDT' ? 'বাংলাদেশি টাকা (BDT)' : 'US Dollar (USD)'}
              </span>
            </div>
          </div>

          {balance === 0 && (
            <div className="px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-xs text-amber-300">
              <Info className="w-3.5 h-3.5" />
              <span>
                {language === 'bn'
                  ? 'ব্যালেন্স ০০ টাকা — বাজি ধরতে এখনই টাকা ডিপোজিট করুন!'
                  : 'Balance is 0.00 — Deposit now to place bets!'}
              </span>
            </div>
          )}

          {/* Tab Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('deposit')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'deposit'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>{t.deposit}</span>
            </button>

            <button
              onClick={() => setActiveTab('withdraw')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'withdraw'
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>{t.withdraw}</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'history'
                  ? 'bg-slate-800 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>{t.statement}</span>
            </button>
          </div>
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* ======================= DEPOSIT TAB ======================= */}
          {activeTab === 'deposit' && (
            <div className="space-y-4">
              {/* Channel Selector Header */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {language === 'bn' ? '১০ টি ডিপোজিট অপশন থেকে নির্বাচন করুন' : 'Select Deposit Number Option (10 Channels)'}
                    </span>
                  </label>
                  <span className="text-[11px] text-emerald-400 font-medium">
                    {language === 'bn' ? '১০টি সক্রিয় পেমেন্ট গেটওয়ে' : '10 Active Gateways'}
                  </span>
                </div>

                {/* 10 Deposit Method Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto p-1 border border-slate-800/80 rounded-xl bg-slate-950/60">
                  {depositMethods.map((method, index) => {
                    const isSelected = selectedMethodId === method.id;
                    return (
                      <button
                        key={method.id}
                        onClick={() => setSelectedMethodId(method.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                          isSelected
                            ? 'bg-slate-800 border-emerald-400 shadow-md shadow-emerald-500/15'
                            : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <span className="text-lg">{method.icon}</span>
                          <span className="text-[9px] font-mono-odds font-bold px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                            #{index + 1}
                          </span>
                        </div>
                        <p className="font-bold text-xs text-white truncate leading-tight">
                          {language === 'bn' ? method.banglaName : method.name}
                        </p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-[10px] text-emerald-400 font-extrabold">
                            +{method.bonusPercent}%
                          </span>
                          <span className="text-[9px] text-slate-400 truncate max-w-[70px]">
                            {method.accountType.split(' ')[0]}
                          </span>
                        </div>
                        {isSelected && (
                          <div className="w-2 h-2 rounded-full bg-emerald-400 absolute top-1.5 right-1.5 animate-pulse" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Deposit Method Account Details Box */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/20 border border-emerald-500/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{selectedMethod.icon}</span>
                    <div>
                      <h3 className="text-sm font-black text-white flex items-center gap-2">
                        {selectedMethod.name}
                        <span className="text-[11px] font-semibold text-emerald-400">
                          ({selectedMethod.banglaName})
                        </span>
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                        {language === 'bn' ? 'অ্যাকাউন্ট ধরণ: ' : 'Type: '}{selectedMethod.accountType}
                      </span>
                    </div>
                  </div>

                  <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-extrabold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {language === 'bn'
                        ? `+${selectedMethod.bonusPercent}% ডিপোজিট বোনাস!`
                        : `+${selectedMethod.bonusPercent}% Bonus on Deposit`}
                    </span>
                  </div>
                </div>

                {/* Account Number Box with Copy */}
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      {language === 'bn' ? 'অফিসিয়াল ডিপোজিট নাম্বার / ওয়ালেট অ্যাড্রেস' : 'Official Deposit Account / Number'}
                    </span>
                    <span className="text-base sm:text-lg font-mono-odds font-black text-emerald-400 select-all tracking-wide">
                      {selectedMethod.numberOrAddress}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-colors"
                  >
                    {copiedNumber ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'কপি হয়েছে!' : 'Copied!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{language === 'bn' ? 'নাম্বার কপি করুন' : 'Copy Number'}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Instructions text */}
                <div className="text-xs text-slate-300 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 flex items-start gap-2">
                  <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{selectedMethod.instructions}</p>
                </div>
              </div>

              {/* Deposit Form */}
              <form onSubmit={handleDepositSubmit} className="space-y-3">
                {/* Amount selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                    {language === 'bn' ? `ডিপোজিট পরিমাণ (${currencySymbol})` : `Deposit Amount (${currencySymbol})`}
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 mb-2">
                    {quickAmounts.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setDepositAmount(amt.toString())}
                        className={`py-1.5 rounded-lg text-xs font-mono-odds font-bold border transition-colors ${
                          depositAmount === amt.toString()
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        {currencySymbol}{amt}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono-odds font-bold text-sm">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min={currency === 'BDT' ? 100 : 1}
                      max={currency === 'BDT' ? 500000 : 5000}
                      step="1"
                      required
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      placeholder={language === 'bn' ? 'টাকার পরিমাণ লিখুন' : 'Enter deposit amount'}
                      className="w-full pl-8 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono-odds text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Sender Number & Transaction ID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                      {language === 'bn' ? 'আপনার প্রেরক ফোন / অ্যাকাউন্ট নাম্বার' : 'Your Sender Phone / Account Number'}
                    </label>
                    <input
                      type="text"
                      required
                      value={senderAccount}
                      onChange={(e) => setSenderAccount(e.target.value)}
                      placeholder="e.g. 01712-XXXXXX"
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono-odds"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        {language === 'bn' ? 'লেনদেন আইডি (TrxID)' : 'Transaction ID (TrxID)'}
                      </label>
                      <button
                        type="button"
                        onClick={handlePasteTrx}
                        className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 transition-colors"
                        title="ক্লিপবোর্ড থেকে পেস্ট করুন"
                      >
                        <ClipboardPaste className="w-3 h-3" />
                        <span>{language === 'bn' ? 'পেস্ট' : 'Paste'}</span>
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
                        placeholder="e.g. 9K28FN0911"
                        className="w-full pl-3 pr-8 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-amber-400 font-mono-odds font-black tracking-wider uppercase focus:outline-none focus:border-amber-500"
                      />
                      {transactionId && (
                        <button
                          type="button"
                          onClick={() => setTransactionId('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    {transactionId && (
                      <div className="mt-1 flex items-center gap-1 text-[10px]">
                        {validateTrxId(selectedMethod.name, transactionId).isValid ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            {validateTrxId(selectedMethod.name, transactionId).hint}
                          </span>
                        ) : (
                          <span className="text-amber-400/90 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {validateTrxId(selectedMethod.name, transactionId).hint}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Screenshot Upload / Payment Proof Drag-and-Drop Area */}
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-slate-200">
                        {language === 'bn' ? 'পেমেন্ট স্ক্রিনশট / রসিদের ছবি' : 'Payment Receipt / Screenshot Proof'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono-odds px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800">
                        {language === 'bn' ? 'ঐচ্ছিক কিন্তু দ্রুত অনুমোদনের জন্য প্রস্তাবিত' : 'Recommended for Instant Approval'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleGenerateSampleProof}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold transition-all flex items-center gap-1"
                      title="টেস্ট করার জন্য একটি অটোমেটিক ভেরিফাইড বিকাশ/নগদ স্লিপ তৈরি করুন"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{language === 'bn' ? 'ডেমো স্লিপ তৈরি করুন' : 'Generate Demo Slip'}</span>
                    </button>
                  </div>

                  {/* Hidden File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileSelect(e.target.files[0]);
                      }
                    }}
                  />

                  {screenshotPreview ? (
                    /* Display Selected/Generated Screenshot */
                    <div className="p-3 bg-slate-900/90 border border-emerald-500/40 rounded-xl flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={screenshotPreview}
                          alt="Screenshot Thumbnail"
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 object-cover rounded-lg border border-slate-800 bg-slate-950 shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() =>
                            setViewingProof({
                              imageUrl: screenshotPreview,
                              txId: transactionId || 'DEMO',
                              amount: parseFloat(depositAmount) || 0,
                              method: selectedMethod.name,
                              senderNumber: senderAccount,
                              status: 'pending',
                            })
                          }
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white truncate max-w-[180px] sm:max-w-xs">
                              {screenshotFileName || 'payment_proof_receipt.png'}
                            </span>
                            <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                              {language === 'bn' ? 'সংযুক্ত' : 'Attached'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono-odds">
                            {screenshotFileSize || 'Verified Slip'} • {language === 'bn' ? 'অ্যাডমিন দেখতে পাবেন' : 'Ready for admin'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setViewingProof({
                              imageUrl: screenshotPreview,
                              txId: transactionId || 'DEMO',
                              amount: parseFloat(depositAmount) || 0,
                              method: selectedMethod.name,
                              senderNumber: senderAccount,
                              status: 'pending',
                            })
                          }
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-xs flex items-center gap-1"
                          title="বড় করে দেখুন"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{language === 'bn' ? 'দেখুন' : 'View'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleClearScreenshot}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-transparent hover:border-rose-500/30 transition-colors"
                          title="ছবি মুছুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Dropzone when no file selected */
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`p-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                        isDraggingOver
                          ? 'border-emerald-400 bg-emerald-500/10'
                          : 'border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900/50'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 mb-2">
                        <Upload className="w-4 h-4 text-emerald-400" />
                      </div>
                      <p className="text-xs font-bold text-slate-200 mb-0.5">
                        {language === 'bn'
                          ? 'পেমেন্ট স্লিপ টেনে আনুন (Drag & Drop) অথবা ক্লিক করে আপলোড করুন'
                          : 'Drag and drop receipt image or click to browse'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {language === 'bn'
                          ? 'JPG, PNG বা WebP ফরম্যাট সমর্থিত (বিকাশ/নগদ/রকেটের কনফার্মেশন স্ক্রিন)'
                          : 'JPG, PNG or WebP supported (bKash/Nagad app confirmation)'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Calculation breakdown */}
                <div className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl text-xs flex items-center justify-between">
                  <div className="text-slate-400">
                    {language === 'bn' ? 'জমা: ' : 'Deposit: '}
                    <span className="text-white font-mono-odds">{currencySymbol}{depositAmount || '0'}</span> + {language === 'bn' ? 'বোনাস: ' : 'Bonus: '}
                    <span className="text-emerald-400 font-mono-odds">+{currencySymbol}{currentBonusAmount}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block uppercase">
                      {language === 'bn' ? 'ব্যালেন্সে যোগ হবে মোট' : 'Total Credited to Wallet'}
                    </span>
                    <span className="text-emerald-400 font-mono-odds font-black text-sm">
                      {currencySymbol}{totalCreditExpected}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isDepositSubmitting}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDepositSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{language === 'bn' ? 'TrxID যাচাই করা হচ্ছে...' : 'Verifying TrxID & Crediting...'}</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownLeft className="w-4 h-4" />
                      <span>
                        {language === 'bn'
                          ? `ডিপোজিট নিশ্চিত করুন (${currencySymbol}${totalCreditExpected} ব্যালেন্সে যুক্ত হবে)`
                          : `Confirm Deposit (${currencySymbol}${totalCreditExpected} to Balance)`}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ======================= WITHDRAW TAB ======================= */}
          {activeTab === 'withdraw' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                      {language === 'bn' ? 'উত্তোলনযোগ্য ব্যালেন্স' : 'Withdrawable Cash Balance'}
                    </span>
                    <span className="text-2xl font-black font-mono-odds text-emerald-400">
                      {formatMoney(balance)}
                    </span>
                  </div>
                  <div className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-300 font-semibold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-teal-400" />
                    <span>{language === 'bn' ? 'প্রসেসিং: ৫ - ১৫ মিনিট' : 'Processing: 5 - 15 Mins'}</span>
                  </div>
                </div>

                {balance < (currency === 'BDT' ? 500 : 10) && (
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                    <Info className="w-4 h-4 shrink-0" />
                    <span>
                      {language === 'bn'
                        ? `সর্বনিম্ন উত্তোলন ${currencySymbol}${currency === 'BDT' ? 500 : 10}। দয়া করে ডিপোজিট করুন এবং বাজি জিতে টাকা তুলুন।`
                        : `Minimum withdrawal is ${currencySymbol}${currency === 'BDT' ? 500 : 10}. Please deposit and win bets to cash out.`}
                    </span>
                  </div>
                )}
              </div>

              <form onSubmit={handleWithdrawSubmit} className="space-y-3">
                {/* Method selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                    {language === 'bn' ? 'টাকা তোলার মাধ্যম' : 'Withdrawal Channel'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { name: 'bKash Personal', bnName: 'বিকাশ পার্সোনাল', icon: '📱' },
                      { name: 'Nagad Personal', bnName: 'নগদ পার্সোনাল', icon: '⚡' },
                      { name: 'Rocket DBBL', bnName: 'রকেট ডিবিবিএল', icon: '🚀' },
                      { name: 'Upay', bnName: 'উপায়', icon: '📲' },
                      { name: 'Bank Transfer (EBL/City/IBBL)', bnName: 'ব্যাংক ট্রান্সফার', icon: '🏛️' },
                      { name: 'USDT (TRC-20 Crypto)', bnName: 'ইউএসডিটি ক্রিপ্টো', icon: '💎' },
                    ].map((ch) => (
                      <button
                        key={ch.name}
                        type="button"
                        onClick={() => setWithdrawMethod(ch.name)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                          withdrawMethod === ch.name
                            ? 'bg-slate-800 border-teal-400 text-white font-bold shadow-md'
                            : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="text-base">{ch.icon}</span>
                        <span className="text-xs truncate">{language === 'bn' ? ch.bnName : ch.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recipient Account */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                    {language === 'bn'
                      ? `আপনার ${withdrawMethod} অ্যাকাউন্ট / ফোন নাম্বার`
                      : `Your ${withdrawMethod} Account / Phone Number`}
                  </label>
                  <input
                    type="text"
                    required
                    value={withdrawAccount}
                    onChange={(e) => setWithdrawAccount(e.target.value)}
                    placeholder="e.g. 01712-XXXXXX"
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400 font-mono-odds"
                  />
                </div>

                {/* Amount with percentages */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      {language === 'bn' ? `উত্তোলন পরিমাণ (${currencySymbol})` : `Withdraw Amount (${currencySymbol})`}
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {language === 'bn' ? `সর্বনিম্ন: ${currencySymbol}${currency === 'BDT' ? 500 : 10}` : `Min: ${currencySymbol}${currency === 'BDT' ? 500 : 10}`}
                    </span>
                  </div>

                  <div className="flex gap-1.5 mb-2">
                    {[0.25, 0.5, 0.75, 1.0].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setWithdrawAmount(Math.floor(balance * pct).toString())}
                        className="flex-1 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono-odds font-bold"
                      >
                        {pct * 100}%
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono-odds font-bold text-sm">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min={currency === 'BDT' ? 500 : 10}
                      max={balance}
                      step="1"
                      required
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder={language === 'bn' ? 'উত্তোলনের টাকার পরিমাণ' : 'Enter amount to cash out'}
                      className="w-full pl-8 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono-odds text-white focus:outline-none focus:border-teal-400"
                    />
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>{language === 'bn' ? 'উত্তোলন ফি:' : 'Withdrawal Fee:'}</span>
                    <span className="text-emerald-400 font-bold">{currencySymbol}0 (০% ফ্রি)</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>{language === 'bn' ? 'আপনার অ্যাকাউন্টে মোট পাঠানো হবে:' : 'Net Payout to Your Account:'}</span>
                    <span className="text-white font-mono-odds font-bold">
                      {withdrawAmount ? formatMoney(parseFloat(withdrawAmount)) : formatMoney(0)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isWithdrawSubmitting || balance < (currency === 'BDT' ? 500 : 10)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-teal-500/20 transition-all active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isWithdrawSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{language === 'bn' ? 'অনুরোধ প্রক্রিয়াধীন...' : 'Processing Request...'}</span>
                    </>
                  ) : (
                    <>
                      <ArrowUpRight className="w-4 h-4" />
                      <span>{language === 'bn' ? 'উত্তোলন অনুরোধ পাঠান' : 'Submit Withdrawal Request'}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ======================= STATEMENT / LEDGER TAB ======================= */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{language === 'bn' ? 'লেনদেনের হিস্ট্রি ও খতিয়ান' : 'Wallet Transaction Ledger'}</span>
                </span>
                <button
                  onClick={resetWallet}
                  className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors"
                >
                  {language === 'bn' ? 'রিসেট ০০ টাকা' : 'Reset to 0.00'}
                </button>
              </div>

              {transactions.length === 0 ? (
                <div className="p-8 text-center bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
                  <p className="text-sm font-bold text-slate-300">
                    {language === 'bn' ? 'এখনও কোনো লেনদেন হয়নি' : 'No Transactions Recorded'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {language === 'bn'
                      ? '১০টি চ্যানেলের যেকোনো একটি দিয়ে টাকা ডিপোজিট করুন এবং খেলা শুরু করুন।'
                      : 'Deposit funds using any of the 10 channels to start betting.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-64 overflow-y-auto">
                  {transactions.map((tx) => {
                    const isPositive = tx.amount > 0;
                    return (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${
                              tx.type === 'deposit'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : tx.type === 'withdrawal'
                                ? 'bg-teal-500/20 text-teal-400'
                                : isPositive
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {tx.type === 'deposit' || isPositive ? (
                              <ArrowDownLeft className="w-4 h-4" />
                            ) : (
                              <ArrowUpRight className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="font-semibold text-white leading-tight">{tx.description}</p>
                              {tx.status && (
                                <span
                                  className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider ${
                                    tx.status === 'completed'
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                      : tx.status === 'pending'
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                  }`}
                                >
                                  {tx.status === 'pending'
                                    ? language === 'bn'
                                      ? 'অপেক্ষমান'
                                      : 'Pending'
                                    : tx.status === 'completed'
                                    ? language === 'bn'
                                      ? 'অনুমোদিত'
                                      : 'Approved'
                                    : language === 'bn'
                                    ? 'বাতিল'
                                    : 'Rejected'}
                                </span>
                              )}
                              {tx.screenshotUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewingProof({
                                      imageUrl: tx.screenshotUrl,
                                      txId: tx.txId || 'N/A',
                                      amount: tx.amount,
                                      method: tx.method || 'Deposit',
                                      status: tx.status,
                                    })
                                  }
                                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[10px] font-bold flex items-center gap-1 transition-colors"
                                  title="আপলোডকৃত স্ক্রিনশট বা রসিদ দেখুন"
                                >
                                  <Eye className="w-3 h-3 text-emerald-400" />
                                  <span>{language === 'bn' ? 'স্লিপ' : 'Slip'}</span>
                                </button>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 font-mono-odds">
                              {tx.date} {tx.txId ? `• ID: ${tx.txId}` : ''}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`font-mono-odds font-black ${
                            isPositive ? 'text-emerald-400' : 'text-slate-300'
                          }`}
                        >
                          {isPositive ? '+' : ''}{formatMoney(tx.amount)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Footer Security Note */}
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>
              {language === 'bn'
                ? 'ApexBet বাংলাদেশ ১০টি ভেরিফাইড পেমেন্ট চ্যানেল প্রদান করে। সমস্ত ডিপোজিট ও উইথড্রয়াল স্বয়ংক্রিয়ভাবে যাচাইকৃত এবং সুরক্ষিত।'
                : 'ApexBet Multi-Channel Cashier provides 10 payment options. All deposits and cash-out requests are verified and logged into your statement.'}
            </p>
          </div>
        </div>
      </div>

      {/* Payment Proof Lightbox Modal */}
      {viewingProof && (
        <PaymentProofModal
          isOpen={!!viewingProof}
          onClose={() => setViewingProof(null)}
          imageUrl={viewingProof.imageUrl}
          txId={viewingProof.txId}
          amount={viewingProof.amount}
          method={viewingProof.method}
          senderNumber={viewingProof.senderNumber}
          status={viewingProof.status}
          isAdmin={false}
        />
      )}
    </div>
  );
};
