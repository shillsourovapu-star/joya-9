import React from 'react';
import { TrendingUp, TrendingDown, Check } from 'lucide-react';
import { MarketOutcome, Match } from '../types';
import { useBetting } from '../context/BettingContext';
import { formatOdds } from '../utils/oddsFormatter';

interface OddsButtonProps {
  outcome: MarketOutcome;
  match: Match;
  headerLabel?: string;
  size?: 'sm' | 'md';
}

export const OddsButton: React.FC<OddsButtonProps> = ({
  outcome,
  match,
  headerLabel,
  size = 'md',
}) => {
  const { oddsFormat, selections, toggleSelection } = useBetting();

  const isSelected = selections.some((s) => s.outcomeId === outcome.id);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSelection({
      matchId: match.id,
      matchTitle: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
      sport: match.sport,
      league: match.league,
      marketName: outcome.marketName,
      outcomeId: outcome.id,
      outcomeName: outcome.name,
      odds: outcome.odds,
      currentOdds: outcome.odds,
    });
  };

  const formattedOdds = formatOdds(outcome.odds, oddsFormat);

  return (
    <button
      onClick={handleClick}
      className={`group relative flex items-center justify-between gap-1.5 rounded-lg transition-all duration-200 cursor-pointer select-none text-left ${
        size === 'sm' ? 'px-2 py-1.5 text-xs' : 'px-2.5 sm:px-3 py-2 text-xs'
      } ${
        isSelected
          ? 'bg-emerald-500 text-slate-950 font-bold ring-2 ring-emerald-400 shadow-md shadow-emerald-500/20'
          : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Label / Team / Market */}
      <div className="flex items-center gap-1 min-w-0 truncate">
        {headerLabel && (
          <span
            className={`text-[10px] font-bold px-1 rounded ${
              isSelected
                ? 'bg-slate-950/20 text-slate-950'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {headerLabel}
          </span>
        )}
        <span
          className={`truncate font-medium text-[11px] sm:text-xs ${
            isSelected ? 'text-slate-950 font-semibold' : 'text-slate-300 group-hover:text-white'
          }`}
        >
          {outcome.name}
        </span>
      </div>

      {/* Odds & Trend Flash */}
      <div className="flex items-center gap-1 font-mono-odds shrink-0 pl-1">
        {outcome.trend === 'up' && (
          <span className="text-emerald-400 text-[9px] flex items-center animate-bounce">
            <TrendingUp className="w-2.5 h-2.5" />
          </span>
        )}
        {outcome.trend === 'down' && (
          <span className="text-rose-400 text-[9px] flex items-center animate-bounce">
            <TrendingDown className="w-2.5 h-2.5" />
          </span>
        )}
        <span
          className={`font-bold ${
            isSelected
              ? 'text-slate-950'
              : outcome.trend === 'up'
              ? 'text-emerald-400'
              : outcome.trend === 'down'
              ? 'text-rose-400'
              : 'text-emerald-400 group-hover:text-emerald-300'
          }`}
        >
          {formattedOdds}
        </span>
        {isSelected && <Check className="w-3 h-3 text-slate-950 stroke-[3]" />}
      </div>
    </button>
  );
};
