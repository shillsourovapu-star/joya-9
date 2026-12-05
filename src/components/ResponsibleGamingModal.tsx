import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  HeartHandshake,
  Clock,
  Ban,
  DollarSign,
  AlertTriangle,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';

export const ResponsibleGamingModal: React.FC = () => {
  const {
    language,
    currencySymbol,
    activeModal,
    setActiveModal,
    responsibleSettings,
    updateResponsibleSettings,
  } = useBetting();

  const [depositLimit, setDepositLimit] = useState(
    responsibleSettings.dailyDepositLimit.toString()
  );
  const [betLimit, setBetLimit] = useState(
    responsibleSettings.singleBetLimit.toString()
  );
  const [realityCheck, setRealityCheck] = useState(
    responsibleSettings.realityCheckMinutes.toString()
  );

  if (activeModal !== 'responsible') return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateResponsibleSettings({
      dailyDepositLimit: parseFloat(depositLimit) || 5000,
      singleBetLimit: parseFloat(betLimit) || 1000,
      realityCheckMinutes: parseInt(realityCheck) || 60,
    });
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-display">
                {language === 'bn' ? 'দায়িত্বশীল গেমিং ও খেলোয়াড় সুরক্ষা' : 'Responsible Gaming & Player Protection'}
              </h2>
              <p className="text-xs text-slate-400">
                {language === 'bn' ? 'সীমা নির্ধারণ করুন এবং নিরাপদ বিনোদন নিশ্চিত করুন' : 'Set limits and ensure safe entertainment'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-4 space-y-4">
          <div className="space-y-3">
            {/* Daily Deposit Limit */}
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {language === 'bn' ? `দৈনিক ডিপোজিট সীমা (${currencySymbol})` : `Daily Deposit Limit (${currencySymbol})`}
                </span>
              </label>
              <p className="text-[11px] text-slate-400">
                {language === 'bn'
                  ? 'যেকোনো ২৪ ঘণ্টার মধ্যে আপনার অ্যাকাউন্টে যোগ করার সর্বোচ্চ পরিমাণ।'
                  : 'Maximum amount you can add to your bankroll within any 24-hour window.'}
              </p>
              <input
                type="number"
                min="10"
                value={depositLimit}
                onChange={(e) => setDepositLimit(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono-odds focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Single Bet Limit */}
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {language === 'bn' ? `একক সর্বোচ্চ বাজির সীমা (${currencySymbol})` : `Max Single Wager Limit (${currencySymbol})`}
                </span>
              </label>
              <p className="text-[11px] text-slate-400">
                {language === 'bn'
                  ? 'কোনো একক বেট বা পার্লেতে অনাকাঙ্ক্ষিত অতিরিক্ত বাজি ধরা প্রতিরোধ করে।'
                  : 'Prevents accidental or excessive stakes on any individual slip or parlay.'}
              </p>
              <input
                type="number"
                min="5"
                value={betLimit}
                onChange={(e) => setBetLimit(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono-odds focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Reality Check Reminder */}
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1.5">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {language === 'bn' ? 'রিয়েলিটি চেক নোটিফিকেশন বিরতি' : 'Reality Check Notification Interval'}
                </span>
              </label>
              <p className="text-[11px] text-slate-400">
                {language === 'bn'
                  ? 'সময়কাল ও ফলাফল পর্যালোচনার জন্য সময়োপযোগী পপ-আপ রিমাইন্ডার পান।'
                  : 'Receive pop-up session notifications to review duration and net results.'}
              </p>
              <select
                value={realityCheck}
                onChange={(e) => setRealityCheck(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="30">{language === 'bn' ? 'প্রতি ৩০ মিনিট পর' : 'Every 30 Minutes'}</option>
                <option value="60">{language === 'bn' ? 'প্রতি ৬০ মিনিট পর (সুপারিশকৃত)' : 'Every 60 Minutes (Recommended)'}</option>
                <option value="120">{language === 'bn' ? 'প্রতি ২ ঘণ্টা পর' : 'Every 2 Hours'}</option>
              </select>
            </div>
          </div>

          {/* Helpline Support */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start gap-2.5 text-xs text-slate-400">
            <HeartHandshake className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block mb-0.5">
                {language === 'bn' ? 'সহায়তা প্রয়োজন?' : 'Need confidential assistance?'}
              </span>
              <p className="text-[11px] leading-relaxed">
                {language === 'bn'
                  ? 'দায়িত্বশীলভাবে খেলুন। সাহায্যের জন্য ২৪/৭ কাস্টমার সার্ভিসের সাথে যোগাযোগ করুন।'
                  : 'National Problem Gambling Helpline: 1-800-522-4700 (Call/Text 24/7). Visit BeGambleAware.org for free counseling.'}
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-colors"
          >
            {language === 'bn' ? 'সেটিংস সংরক্ষণ করুন' : 'Save Player Preferences'}
          </button>
        </form>
      </div>
    </div>
  );
};
