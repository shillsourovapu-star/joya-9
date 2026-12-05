import React, { useState } from 'react';
import {
  X,
  Receipt,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { formatOdds } from '../utils/oddsFormatter';

export const MyBetsModal: React.FC = () => {
  const {
    language,
    formatMoney,
    currencySymbol,
    activeModal,
    setActiveModal,
    placedBets,
    cashOutBet,
    oddsFormat,
  } = useBetting();

  const [tab, setTab] = useState<'open' | 'settled'>('open');

  if (activeModal !== 'my_bets') return null;

  const openBets = placedBets.filter((b) => b.status === 'pending');
  const settledBets = placedBets.filter((b) => b.status !== 'pending');

  const totalWon = settledBets
    .filter((b) => b.status === 'won')
    .reduce((acc, b) => acc + b.potentialPayout, 0);

  const totalCashedOut = settledBets
    .filter((b) => b.status === 'cashed_out')
    .reduce((acc, b) => acc + (b.cashedOutAmount || 0), 0);

  const totalSettledStake = settledBets.reduce((acc, b) => acc + b.stake, 0);
  const netProfit = totalWon + totalCashedOut - totalSettledStake;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-display">
                {language === 'bn' ? 'আমার বেট ও ক্যাশআউট হিস্ট্রি' : 'My Bets & Cashouts'}
              </h2>
              <p className="text-xs text-slate-400">
                {language === 'bn' ? 'চলমান বাজি ট্র্যাক করুন এবং দ্রুত ক্যাশআউট নিন' : 'Track active wagers and take early profit'}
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

        {/* Tabs & Stats bar */}
        <div className="p-3 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setTab('open')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                tab === 'open'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>{language === 'bn' ? 'চলমান বাজি' : 'Open Bets'}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-slate-950/20 font-mono-odds">
                {openBets.length}
              </span>
            </button>
            <button
              onClick={() => setTab('settled')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                tab === 'settled'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>{language === 'bn' ? 'নিষ্পন্ন বাজি' : 'Settled'}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-slate-800 font-mono-odds text-slate-300">
                {settledBets.length}
              </span>
            </button>
          </div>

          {/* Profit Tracker */}
          <div className="flex items-center gap-3 text-xs font-mono-odds">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase">
                {language === 'bn' ? 'মোট লাভ / ক্ষতি' : 'Net Profit / Loss'}
              </span>
              <span
                className={`font-bold text-sm ${
                  netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {netProfit >= 0 ? '+' : ''}{formatMoney(netProfit)}
              </span>
            </div>
          </div>
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tab === 'open' ? (
            openBets.length === 0 ? (
              <div className="text-center py-12 text-slate-500 space-y-2">
                <Clock className="w-8 h-8 mx-auto text-slate-600" />
                <p className="text-sm font-semibold text-slate-300">
                  {language === 'bn' ? 'কোনো চলমান বাজি নেই' : 'No Open Bets'}
                </p>
                <p className="text-xs">
                  {language === 'bn' ? 'ম্যাচে বাজি ধরলে তা এখানে প্রদর্শিত হবে।' : 'Place bets on live or upcoming matches to view them here.'}
                </p>
              </div>
            ) : (
              openBets.map((bet) => (
                <div
                  key={bet.id}
                  className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 space-y-3 shadow-md"
                >
                  {/* Bet Header */}
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold uppercase text-[10px]">
                        {bet.type === 'parlay'
                          ? (language === 'bn' ? `${bet.selections.length}-টি খেলা পার্লে` : `${bet.selections.length}-Leg Parlay`)
                          : (language === 'bn' ? 'একক বাজি' : 'Single')}
                      </span>
                      <span className="text-slate-400">{bet.placedAt}</span>
                    </div>
                    <div className="flex items-center gap-1 font-mono-odds">
                      <span className="text-slate-400 text-[11px]">
                        {language === 'bn' ? 'মোট অডস:' : 'Total Odds:'}
                      </span>
                      <span className="font-bold text-emerald-400">
                        {formatOdds(bet.totalOdds, oddsFormat)}
                      </span>
                    </div>
                  </div>

                  {/* Legs */}
                  <div className="space-y-2">
                    {bet.selections.map((sel, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs bg-slate-900/60 p-2 rounded-lg">
                        <div>
                          <p className="font-semibold text-white">{sel.outcomeName}</p>
                          <p className="text-[10px] text-slate-400">
                            {sel.matchTitle} • {sel.marketName}
                          </p>
                        </div>
                        <span className="font-mono-odds font-bold text-slate-300">
                          {formatOdds(sel.odds, oddsFormat)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Financials & Cashout Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                    <div className="flex items-center gap-3 text-xs font-mono-odds">
                      <div>
                        <span className="text-[10px] text-slate-400 block">
                          {language === 'bn' ? 'বাজির পরিমাণ' : 'Stake'}
                        </span>
                        <span className="font-bold text-white">{formatMoney(bet.stake)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-emerald-400 block">
                          {language === 'bn' ? 'সম্ভাব্য জয়' : 'Potential Return'}
                        </span>
                        <span className="font-bold text-emerald-400">
                          {formatMoney(bet.potentialPayout)}
                        </span>
                      </div>
                    </div>

                    {/* Dynamic Cashout Button */}
                    {bet.cashoutAvailable && (
                      <button
                        onClick={() => cashOutBet(bet.id)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        <span>{language === 'bn' ? 'ক্যাশ আউট' : 'Cash Out'}</span>
                        <span className="font-mono-odds font-black text-sm ml-0.5">
                          {formatMoney(bet.cashoutValue || bet.stake * 0.9)}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )
          ) : settledBets.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-2">
              <CheckCircle2 className="w-8 h-8 mx-auto text-slate-600" />
              <p className="text-sm font-semibold text-slate-300">
                {language === 'bn' ? 'কোনো নিষ্পত্তি হওয়া বাজি নেই' : 'No Settled Bets Yet'}
              </p>
              <p className="text-xs">
                {language === 'bn'
                  ? 'খেলা শেষ হলে বা ক্যাশআউট নিলে ফলাফল এখানে জমা হবে।'
                  : 'Once games conclude or cashout is taken, settled results appear here.'}
              </p>
            </div>
          ) : (
            settledBets.map((bet) => (
              <div
                key={bet.id}
                className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {bet.status === 'won' ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {language === 'bn' ? 'জয়ী' : 'WON'}
                      </span>
                    ) : bet.status === 'cashed_out' ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold">
                        <Zap className="w-3.5 h-3.5" /> {language === 'bn' ? 'ক্যাশআউট কৃত' : 'CASHED OUT'}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold">
                        <XCircle className="w-3.5 h-3.5" /> {language === 'bn' ? 'পরাজিত' : 'LOST'}
                      </span>
                    )}
                    <span className="text-slate-400">
                      {bet.type === 'parlay'
                        ? (language === 'bn' ? `${bet.selections.length}-টি খেলা পার্লে` : `${bet.selections.length}-Leg Parlay`)
                        : (language === 'bn' ? 'একক বাজি' : 'Single')}
                    </span>
                  </div>
                  <span className="font-mono-odds text-slate-400">{bet.placedAt}</span>
                </div>

                {/* Selections preview */}
                <div className="space-y-1">
                  {bet.selections.map((sel, idx) => (
                    <div key={idx} className="flex justify-between text-slate-300">
                      <span>{sel.outcomeName} ({sel.matchTitle})</span>
                      <span className="font-mono-odds text-slate-400">
                        {formatOdds(sel.odds, oddsFormat)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Returns row */}
                <div className="flex justify-between items-center pt-2 border-t border-slate-800 font-mono-odds">
                  <span className="text-slate-400">
                    {language === 'bn' ? 'বাজি: ' : 'Stake: '}{formatMoney(bet.stake)}
                  </span>
                  <span
                    className={`font-bold text-sm ${
                      bet.status === 'won'
                        ? 'text-emerald-400'
                        : bet.status === 'cashed_out'
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {bet.status === 'won'
                      ? `+${formatMoney(bet.potentialPayout)}`
                      : bet.status === 'cashed_out'
                      ? `+${formatMoney(bet.cashedOutAmount || 0)}`
                      : `-${formatMoney(bet.stake)}`}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
