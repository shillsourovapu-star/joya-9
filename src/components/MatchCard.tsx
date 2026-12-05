import React, { useState } from 'react';
import {
  Flame,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Activity,
  CheckCircle2,
  FastForward,
} from 'lucide-react';
import { Match } from '../types';
import { OddsButton } from './OddsButton';
import { useBetting } from '../context/BettingContext';

interface MatchCardProps {
  match: Match;
  isSelectedForTracker?: boolean;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  isSelectedForTracker = false,
}) => {
  const {
    language,
    setSelectedMatch,
    setActiveModal,
    setModalMatch,
    fastForwardMatch,
  } = useBetting();

  const [expandedMarkets, setExpandedMarkets] = useState(false);

  const mainMarket = match.markets[0];
  const additionalMarkets = match.markets.slice(1);

  const handleOpenAiAnalysis = (e: React.MouseEvent) => {
    e.stopPropagation();
    setModalMatch(match);
    setActiveModal('ai_insights');
  };

  const handleFastForward = (e: React.MouseEvent) => {
    e.stopPropagation();
    fastForwardMatch(match.id);
  };

  return (
    <div
      onClick={() => setSelectedMatch(match)}
      className={`relative rounded-xl border transition-all cursor-pointer overflow-hidden ${
        isSelectedForTracker
          ? 'bg-slate-900/95 border-emerald-500/60 ring-1 ring-emerald-500/40 shadow-lg shadow-emerald-500/10'
          : 'bg-slate-900/70 hover:bg-slate-900/90 border-slate-800 hover:border-slate-700 shadow-md'
      }`}
    >
      {/* Top Meta Header */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-slate-950/60 border-b border-slate-800/60 text-xs">
        <div className="flex items-center gap-2 truncate">
          {match.isHot && (
            <span className="flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded border border-amber-500/30">
              <Flame className="w-2.5 h-2.5 fill-amber-400" /> {language === 'bn' ? 'হট ম্যাচ' : 'Hot'}
            </span>
          )}
          <span className="text-slate-400 truncate font-medium">{match.league}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {match.status === 'live' ? (
            <div className="flex items-center gap-1.5 bg-rose-500/15 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full text-[11px] font-bold font-mono-odds">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
              <span>{match.periodText}</span>
              {match.minute > 0 && <span>({match.minute}')</span>}
            </div>
          ) : match.status === 'finished' ? (
            <div className="flex items-center gap-1 bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full text-[11px] font-medium">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>{language === 'bn' ? 'সমাপ্ত' : 'Finished'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-slate-400 text-[11px]">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>{match.startTime}</span>
            </div>
          )}
        </div>
      </div>

      {/* Teams & Score Section */}
      <div className="p-3.5 space-y-3">
        <div className="grid grid-cols-12 items-center gap-2">
          {/* Teams Column */}
          <div className="col-span-12 sm:col-span-6 space-y-2">
            {/* Home Team */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 truncate">
                <span className="text-base select-none">{match.homeTeam.flagOrIcon || '⚽'}</span>
                <span className="font-semibold text-white text-sm truncate">
                  {match.homeTeam.name}
                </span>
                {match.status === 'live' && match.possession === 'home' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="In Possession" />
                )}
              </div>
              <span className="font-mono-odds font-extrabold text-sm sm:text-base text-white px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/50">
                {match.homeTeam.score}
              </span>
            </div>

            {/* Away Team */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 truncate">
                <span className="text-base select-none">{match.awayTeam.flagOrIcon || '⚽'}</span>
                <span className="font-semibold text-white text-sm truncate">
                  {match.awayTeam.name}
                </span>
                {match.status === 'live' && match.possession === 'away' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="In Possession" />
                )}
              </div>
              <span className="font-mono-odds font-extrabold text-sm sm:text-base text-white px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/50">
                {match.awayTeam.score}
              </span>
            </div>
          </div>

          {/* Primary Market Odds Column */}
          <div className="col-span-12 sm:col-span-6 mt-2 sm:mt-0">
            {mainMarket && (
              <div className="space-y-1">
                <div className="text-[10px] uppercase font-semibold text-slate-400 px-1 flex justify-between items-center">
                  <span>{mainMarket.name}</span>
                </div>
                <div
                  className={`grid gap-1.5 ${
                    mainMarket.outcomes.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {mainMarket.outcomes.map((outcome) => (
                    <OddsButton
                      key={outcome.id}
                      outcome={outcome}
                      match={match}
                      headerLabel={outcome.headerLabel}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Row & AI Insight Pill */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60 text-xs">
          <div className="flex items-center gap-2">
            {/* AI Insights Button */}
            <button
              onClick={handleOpenAiAnalysis}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              <span>{language === 'bn' ? 'এআই প্রেডিকশন' : 'AI Insights'}</span>
              <span className="text-[10px] text-emerald-300 font-mono-odds">
                ({match.aiInsight.confidence})
              </span>
            </button>

            {/* Quick Live Pitch Tracker Trigger */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedMatch(match);
              }}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-slate-300 text-[11px] transition-colors"
            >
              <Activity className="w-3 h-3 text-cyan-400" />
              <span>{language === 'bn' ? 'লাইভ রাডার' : 'Live Radar'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Fast forward match simulator trigger (if live) */}
            {match.status === 'live' && (
              <button
                onClick={handleFastForward}
                title="Settle match to full time & trigger bet payouts"
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-[11px] font-medium border border-slate-700 transition-colors"
              >
                <FastForward className="w-3 h-3" />
                <span>{language === 'bn' ? 'ম্যাচ শেষ করুন' : 'Simulate Finish'}</span>
              </button>
            )}

            {/* Expand additional markets */}
            {additionalMarkets.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setExpandedMarkets(!expandedMarkets);
                }}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-slate-800 transition-colors"
              >
                <span>+{additionalMarkets.length} {language === 'bn' ? 'মার্কেট' : 'Markets'}</span>
                {expandedMarkets ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
          </div>
        </div>

        {/* Expanded Markets Drawer */}
        {expandedMarkets && (
          <div className="pt-3 space-y-3 border-t border-slate-800 animate-fadeIn">
            {additionalMarkets.map((market) => (
              <div key={market.id} className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                  <span>{market.name}</span>
                </div>
                <div
                  className={`grid gap-1.5 ${
                    market.outcomes.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {market.outcomes.map((outcome) => (
                    <OddsButton
                      key={outcome.id}
                      outcome={outcome}
                      match={match}
                      size="sm"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
