import React from 'react';
import { X, Check, Copy, CheckCircle2, XCircle, ExternalLink, ShieldCheck, Download } from 'lucide-react';

interface PaymentProofModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl?: string;
  txId: string;
  amount: number;
  method: string;
  senderNumber?: string;
  accountNumber?: string;
  time?: string;
  status?: 'verified' | 'pending' | 'rejected' | 'completed';
  isAdmin?: boolean;
  onApprove?: () => void;
  onReject?: () => void;
}

export const PaymentProofModal: React.FC<PaymentProofModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  txId,
  amount,
  method,
  senderNumber,
  accountNumber,
  time,
  status = 'pending',
  isAdmin = false,
  onApprove,
  onReject,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const handleCopyTrx = () => {
    if (txId) {
      navigator.clipboard.writeText(txId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0b0f17] border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white font-display">
                পেমেন্ট রসিদ ও TrxID প্রমাণপত্র
              </h3>
              <p className="text-[11px] text-slate-400">
                {method} • TrxID: <span className="text-amber-400 font-mono-odds font-bold">{txId}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {imageUrl && (
              <a
                href={imageUrl}
                download={`apex-receipt-${txId || 'proof'}.png`}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 transition-colors"
                title="ডাউনলোড রসিদ"
              >
                <Download className="w-4 h-4" />
              </a>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body: Left image preview, Right summary data */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Screenshot Display (7 cols) */}
          <div className="md:col-span-7 flex flex-col items-center justify-center bg-slate-950/90 rounded-xl border border-slate-800/80 p-3 min-h-[300px] overflow-hidden">
            {imageUrl ? (
              <div className="relative group max-w-full">
                <img
                  src={imageUrl}
                  alt="Payment Receipt Proof"
                  referrerPolicy="no-referrer"
                  className="max-h-[500px] w-auto object-contain rounded-lg shadow-lg border border-slate-800"
                />
                <div className="absolute bottom-2 right-2 bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded text-[10px] text-slate-300 font-mono-odds border border-slate-800">
                  ভেরিফাইড স্লিপ
                </div>
              </div>
            ) : (
              <div className="text-center p-6 space-y-2 text-slate-500">
                <p className="text-sm font-bold">কোনো স্ক্রিনশট আপলোড করা হয়নি</p>
                <p className="text-xs text-slate-600">খেলোয়াড় শুধুমাত্র TrxID দিয়ে সাবমিট করেছেন।</p>
              </div>
            )}
          </div>

          {/* Details & Verification Checklist (5 cols) */}
          <div className="md:col-span-5 flex flex-col justify-between space-y-3">
            <div className="space-y-3">
              <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2 text-xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  লেনদেন বিবরণ
                </span>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">মেথড / গেটওয়ে:</span>
                  <span className="text-emerald-400 font-bold">{method}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">টাকার পরিমাণ:</span>
                  <span className="text-white font-mono-odds font-black text-sm">৳{amount.toLocaleString()}</span>
                </div>

                {senderNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">প্রেরক নাম্বার:</span>
                    <span className="text-slate-200 font-mono-odds">{senderNumber}</span>
                  </div>
                )}

                {accountNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">অফিসিয়াল রিসিভার:</span>
                    <span className="text-slate-200 font-mono-odds">{accountNumber}</span>
                  </div>
                )}

                {time && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">সময়:</span>
                    <span className="text-slate-400 font-mono-odds">{time}</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                  <span className="text-slate-400">বর্তমান স্ট্যাটাস:</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                      status === 'verified' || status === 'completed'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : status === 'pending'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {status === 'pending' ? 'অপেক্ষমান' : status === 'rejected' ? 'বাতিল' : 'অনুমোদিত'}
                  </span>
                </div>
              </div>

              {/* TrxID Highlight Box */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1.5">
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                  সাবমিটকৃত TrxID (লেনদেন আইডি)
                </span>
                <div className="flex items-center justify-between gap-2 bg-slate-950 p-2 rounded-lg border border-slate-800">
                  <span className="text-sm font-mono-odds font-black text-amber-300 select-all tracking-wider">
                    {txId || 'N/A'}
                  </span>
                  <button
                    onClick={handleCopyTrx}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>কপি</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Admin Action buttons */}
            {isAdmin && status === 'pending' && (
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if (onReject) onReject();
                      onClose();
                    }}
                    className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-rose-950/40 text-rose-400 border border-rose-500/30 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>বাতিল (Reject)</span>
                  </button>

                  <button
                    onClick={() => {
                      if (onApprove) onApprove();
                      onClose();
                    }}
                    className="py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-500/20 active:scale-95"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>অনুমোদন (Approve)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
