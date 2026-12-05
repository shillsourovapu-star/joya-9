import React, { useState } from 'react';
import {
  Receipt,
  Trash2,
  X,
  Zap,
  TrendingUp,
  AlertCircle,
  Check,
  Sparkles,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { formatOdds, calculateParlayBonus } from '../utils/oddsFormatter';

export const BetSlip: React.FC = () => {
  const {
    language,
    t,
    currency,
    currencySymbol,
    formatMoney,
    selections,
    removeSelection,
    clearSlip,
    oddsFormat,
    balance,
    placeBet,
    openBetSlipMobile,
    setOpenBetSlipMobile,
    setActiveModal,
    isMobileMode,
  } = useBetting();

  const [activeTab, setActiveTab] = useState<'single' | 'parlay'>('parlay');
  const [parlayStake, setParlayStake] = useState<number>(() => (currency === 'BDT' ? 100 : 25));
  const [singleStakes, setSingleStakes] = useState<Record<string, number>>({});

  // Auto-switch to single if only 1 leg
  const isSingleOnly = selections.length === 1;
  const currentTab = isSingleOnly ? 'single' : activeTab;

  // Single stakes total calculation
  const totalSingleStake = selections.reduce((acc, sel) => {
    return acc + (singleStakes[sel.outcomeId] || 0);
  }, 0);

  const totalSinglePayout = selections.reduce((acc, sel) => {
    const stake = singleStakes[sel.outcomeId] || 0;
    return acc + stake * sel.odds;
  }, 0);

  // Parlay calculation
  const baseParlayOdds = selections.reduce((acc, sel) => acc * sel.odds, 1);
  const parlayBonusRate = calculateParlayBonus(selections.length);
  const finalParlayOdds = parseFloat((baseParlayOdds * (1 + parlayBonusRate)).toFixed(2));
  const parlayPayout = parseFloat((parlayStake * finalParlayOdds).toFixed(2));

  // Current values depending on active mode
  const currentTotalStake = currentTab === 'parlay' ? parlayStake : totalSingleStake;
  const currentPotentialPayout = currentTab === 'parlay' ? parlayPayout : totalSinglePayout;
  const isInsufficient = currentTotalStake > balance;

  const handleQuickStake = (amount: number) => {
    if (currentTab === 'parlay') {
      setParlayStake((prev) => prev + amount);
    } else {
      setSingleStakes((prev) => {
        const next = { ...prev };
        selections.forEach((sel) => {
          next[sel.outcomeId] = (next[sel.outcomeId] || 0) + amount;
        });
        return next;
      });
    }
  };

  const handleSetMaxStake = () => {
    if (currentTab === 'parlay') {
      setParlayStake(Math.floor(balance));
    } else {
      if (selections.length === 0) return;
      const perLeg = Math.floor(balance / selections.length);
      const next: Record<string, number> = {};
      selections.forEach((sel) => {
        next[sel.outcomeId] = perLeg;
      });
      setSingleStakes(next);
    }
  };

  const handlePlaceBet = () => {
    if (currentTab === 'parlay') {
      placeBet('parlay', { parlayStake });
    } else {
      placeBet('single', { singleStakes });
    }
    if (openBetSlipMobile) {
      setOpenBetSlipMobile(false);
    }
  };

  return (
    <div
      className={`bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col transition-all ${
        openBetSlipMobile
          ? 'fixed inset-x-2 bottom-2 top-14 z-50 max-w-lg mx-auto shadow-[0_0_50px_rgba(0,0,0,0.85)]'
          : isMobileMode
          ? 'hidden'
          : 'hidden lg:flex'
      }`}
    >
      {/* Header */}
      <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Receipt className="w-4 h-4 text-emerald-400" />
          <span className="font-extrabold text-xs tracking-wider uppercase text-white font-display">
            {t.betSlip}
          </span>
          {selections.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950 font-bold text-[10px]">
              {selections.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {selections.length > 0 && (
            <button
              onClick={clearSlip}
              className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>{t.clear}</span>
            </button>
          )}
          {openBetSlipMobile && (
            <button
              onClick={() => setOpenBetSlipMobile(false)}
              className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mode Tabs (Single / Parlay) */}
      {selections.length > 1 && (
        <div className="grid grid-cols-2 p-1 bg-slate-950/60 border-b border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('single')}
            className={`py-1.5 font-semibold rounded-lg transition-colors ${
              activeTab === 'single'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.single} ({selections.length})
          </button>
          <button
            onClick={() => setActiveTab('parlay')}
            className={`py-1.5 font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors ${
              activeTab === 'parlay'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3 h-3 fill-current" />
            <span>{t.parlay}</span>
            {parlayBonusRate > 0 && (
              <span className="text-[9px] bg-slate-950/30 px-1 rounded font-mono-odds">
                +{(parlayBonusRate * 100).toFixed(0)}%
              </span>
            )}
          </button>
        </div>
      )}

      {/* Empty State */}
      {selections.length === 0 ? (
        <div className="p-8 text-center text-slate-400 space-y-3 flex-1 flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center text-slate-500">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-200">
              {language === 'bn' ? 'বেট স্লিপ খালি' : 'Your Bet Slip is Empty'}
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              {language === 'bn'
                ? 'যেকোনো ম্যাচের অডস বা লাইনে ক্লিক করে সিঙ্গেল অথবা মাল্টিপল অ্যাকুমুলেটর তৈরি করুন।'
                : 'Click on any match odds or lines to build singles, parlays, and multi-game accumulators.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 max-h-[50vh] lg:max-h-[380px]">
          {/* Selections List */}
          {selections.map((sel) => {
            const legStake = singleStakes[sel.outcomeId] || 0;
            return (
              <div
                key={sel.outcomeId}
                className="relative bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 space-y-2 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold truncate">
                      {sel.matchTitle}
                    </p>
                    <p className="text-xs font-bold text-white truncate">{sel.outcomeName}</p>
                    <p className="text-[11px] text-slate-400">{sel.marketName}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono-odds font-bold text-emerald-400 text-sm">
                      {formatOdds(sel.odds, oddsFormat)}
                    </span>
                    <button
                      onClick={() => removeSelection(sel.outcomeId)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                      title="Remove selection"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Individual stake input for Single Tab */}
                {currentTab === 'single' && (
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                    <span className="text-[10px] text-slate-400">{t.stake} ({currencySymbol}):</span>
                    <div className="flex items-center gap-1 w-28">
                      <span className="text-xs text-slate-500">{currencySymbol}</span>
                      <input
                        type="number"
                        min="1"
                        value={legStake || ''}
                        placeholder="0.00"
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          setSingleStakes((prev) => ({ ...prev, [sel.outcomeId]: val }));
                        }}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white font-mono-odds focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Parlay Accumulator Controls */}
          {currentTab === 'parlay' && (
            <div className="bg-slate-950/80 border border-emerald-500/20 rounded-lg p-3 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold">
                  {language === 'bn' ? 'মোট মাল্টিপ্লায়ার (অডস):' : 'Total Parlay Multiplier:'}
                </span>
                <span className="font-mono-odds font-extrabold text-emerald-400 text-sm">
                  {formatOdds(finalParlayOdds, oddsFormat)}
                </span>
              </div>

              {parlayBonusRate > 0 && (
                <div className="flex items-center gap-1.5 p-1.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    {language === 'bn' ? 'মাল্টি-বোনাস: ' : 'Multi-Bonus: '}
                    <strong>+{(parlayBonusRate * 100).toFixed(0)}% Boost</strong>{' '}
                    {language === 'bn' ? 'যুক্ত করা হয়েছে!' : 'applied!'}
                  </span>
                </div>
              )}

              {/* Parlay Stake Input */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">{t.stake} ({currencySymbol})</span>
                  <span className="font-mono-odds text-slate-300">
                    {language === 'bn' ? 'ব্যালেন্স: ' : 'Bal: '}
                    {formatMoney(balance)}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono-odds text-xs">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={parlayStake || ''}
                    onChange={(e) => setParlayStake(parseFloat(e.target.value) || 0)}
                    placeholder={language === 'bn' ? 'বাজির টাকা লিখুন' : 'Enter stake amount'}
                    className="w-full pl-7 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm text-white font-mono-odds font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Quick Stake Preset Buttons */}
          <div className="grid grid-cols-5 gap-1 pt-1">
            {(currency === 'BDT' ? [100, 200, 500, 1000] : [10, 25, 50, 100]).map((amt) => (
              <button
                key={amt}
                onClick={() => handleQuickStake(amt)}
                className="py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-mono-odds font-semibold transition-colors"
              >
                +{currencySymbol}{amt}
              </button>
            ))}
            <button
              onClick={handleSetMaxStake}
              className="py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition-colors"
            >
              MAX
            </button>
          </div>
        </div>
      )}

      {/* Slip Footer with Place Bet button */}
      {selections.length > 0 && (
        <div className="p-3.5 bg-slate-950 border-t border-slate-800 space-y-2.5">
          {/* Summary */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>{t.totalStake}:</span>
              <span className="font-mono-odds font-bold text-white">
                {formatMoney(currentTotalStake)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-400 font-bold">
              <span>{t.potentialReturn}:</span>
              <span className="font-mono-odds text-base">
                {formatMoney(currentPotentialPayout)}
              </span>
            </div>
          </div>

          {/* Insufficient balance warning */}
          {isInsufficient && (
            <div className="flex items-center justify-between p-2 rounded bg-rose-500/15 border border-rose-500/30 text-[11px] text-rose-300">
              <span className="flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                {t.insufficientFunds}
              </span>
              <button
                onClick={() => setActiveModal('wallet')}
                className="text-xs font-bold underline text-rose-200"
              >
                + {t.deposit}
              </button>
            </div>
          )}

          {/* Place Bet CTA */}
          <button
            disabled={isInsufficient || currentTotalStake <= 0}
            onClick={handlePlaceBet}
            className={`w-full py-3 px-4 rounded-xl font-extrabold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
              isInsufficient || currentTotalStake <= 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-emerald-500/20 active:scale-[0.99] cursor-pointer'
            }`}
          >
            <span>
              {language === 'bn'
                ? `${currentTab === 'parlay' ? `${selections.length}-ম্যাচ মাল্টিপল বাজি` : 'সিঙ্গেল বাজি ধরুন'}`
                : `Place ${currentTab === 'parlay' ? `${selections.length}-Leg Parlay` : 'Single Bet(s)'}`}
            </span>
            <span className="font-mono-odds">({formatMoney(currentTotalStake)})</span>
          </button>
        </div>
      )}
    </div>
  );
};
