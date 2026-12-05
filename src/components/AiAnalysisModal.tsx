import React from 'react';
import {
  X,
  Sparkles,
  TrendingUp,
  Brain,
  ShieldCheck,
  Zap,
  Check,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';

export const AiAnalysisModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    modalMatch,
    toggleSelection,
    selections,
    language,
  } = useBetting();

  if (activeModal !== 'ai_insights' || !modalMatch) return null;

  const match = modalMatch;
  const { aiInsight } = match;

  // Find matching outcome in markets if available
  const matchingOutcome = match.markets
    .flatMap((m) => m.outcomes)
    .find((o) =>
      o.name.toLowerCase().includes(aiInsight.suggestedPick.toLowerCase()) ||
      aiInsight.suggestedPick.toLowerCase().includes(o.name.toLowerCase())
    );

  const isAlreadyInSlip = matchingOutcome
    ? selections.some((s) => s.outcomeId === matchingOutcome.id)
    : false;

  const handleAddPick = () => {
    if (matchingOutcome) {
      toggleSelection({
        matchId: match.id,
        matchTitle: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
        sport: match.sport,
        league: match.league,
        marketName: matchingOutcome.marketName,
        outcomeId: matchingOutcome.id,
        outcomeName: matchingOutcome.name,
        odds: matchingOutcome.odds,
        currentOdds: matchingOutcome.odds,
      });
      setActiveModal(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-bold text-white font-display">
                  {language === 'bn' ? 'এআই ম্যাচ বিশ্লেষণ' : 'AI Match Intelligence'}
                </h2>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  ML Model v4
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {match.homeTeam.name} vs {match.awayTeam.name}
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

        <div className="p-4 space-y-4">
          {/* Win Probability Bar */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">
                {language === 'bn' ? 'বিজয়ের সম্ভাব্যতার অনুপাত' : 'Win Probability Distribution'}
              </span>
              <span className="text-[11px] text-emerald-400 font-mono-odds font-bold">
                {language === 'bn' ? 'নির্ভুলতা' : 'Confidence'}: {aiInsight.confidence}
              </span>
            </div>

            {/* Bar */}
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-500 transition-all duration-500 flex items-center justify-center text-[9px] font-mono-odds text-slate-950 font-bold"
                style={{ width: `${aiInsight.winProbHome}%` }}
              >
                {aiInsight.winProbHome > 15 ? `${aiInsight.winProbHome}%` : ''}
              </div>
              {aiInsight.winProbDraw && (
                <div
                  className="bg-slate-500 transition-all duration-500 flex items-center justify-center text-[9px] font-mono-odds text-white font-bold"
                  style={{ width: `${aiInsight.winProbDraw}%` }}
                >
                  {aiInsight.winProbDraw > 15 ? `${aiInsight.winProbDraw}%` : ''}
                </div>
              )}
              <div
                className="bg-cyan-500 transition-all duration-500 flex items-center justify-center text-[9px] font-mono-odds text-slate-950 font-bold"
                style={{ width: `${aiInsight.winProbAway}%` }}
              >
                {aiInsight.winProbAway > 15 ? `${aiInsight.winProbAway}%` : ''}
              </div>
            </div>

            {/* Legend */}
            <div className="flex justify-between text-[11px] text-slate-400 pt-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>
                  {match.homeTeam.shortName} ({aiInsight.winProbHome}%)
                </span>
              </div>
              {aiInsight.winProbDraw && (
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-500" />
                  <span>{language === 'bn' ? 'ড্র' : 'Draw'} ({aiInsight.winProbDraw}%)</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500" />
                <span>
                  {match.awayTeam.shortName} ({aiInsight.winProbAway}%)
                </span>
              </div>
            </div>
          </div>

          {/* Tactical Assessment */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              <Brain className="w-4 h-4 text-purple-400" />
              <span>{language === 'bn' ? 'কৌশলগত ও ম্যাচ প্রবাহ বিশ্লেষণ' : 'Tactical & Match Flow Analysis'}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{aiInsight.verdict}</p>
            <div className="pt-2 border-t border-slate-800/80 flex items-start gap-1.5 text-xs text-slate-400">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-200">
                  {language === 'bn' ? 'মূল সূচক' : 'Key Indicator'}:
                </strong>{' '}
                {aiInsight.keyStat}
              </span>
            </div>
          </div>

          {/* AI Suggested Value Pick */}
          <div className="bg-gradient-to-r from-emerald-950/60 to-slate-950 border border-emerald-500/40 rounded-xl p-3.5 flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                {language === 'bn' ? 'সেরা অ্যালগরিদম পিক' : 'Top Algorithmic Pick'}
              </span>
              <p className="font-extrabold text-white text-sm">{aiInsight.suggestedPick}</p>
              {aiInsight.boostedOdds && (
                <span className="text-xs font-mono-odds text-slate-400">
                  {language === 'bn' ? 'সম্ভাব্য অডস' : 'Target Odds'}:{' '}
                  <strong className="text-emerald-400">{aiInsight.boostedOdds.toFixed(2)}</strong>
                </span>
              )}
            </div>

            {matchingOutcome && (
              <button
                onClick={handleAddPick}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
                  isAlreadyInSlip
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95'
                }`}
              >
                {isAlreadyInSlip ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'স্লিপে আছে' : 'In Bet Slip'}</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>{language === 'bn' ? 'স্লিপে যোগ করুন' : 'Add to Slip'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
