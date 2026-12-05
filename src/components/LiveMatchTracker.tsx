import React from 'react';
import {
  Activity,
  FastForward,
  Sparkles,
  Volume2,
  Clock,
  Shield,
  Zap,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { OddsButton } from './OddsButton';

export const LiveMatchTracker: React.FC = () => {
  const {
    language,
    selectedMatch,
    simulateTick,
    fastForwardMatch,
    setActiveModal,
    setModalMatch,
  } = useBetting();

  if (!selectedMatch) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 text-center text-slate-400">
        <Activity className="w-8 h-8 mx-auto text-slate-600 mb-2" />
        <p className="text-sm font-medium">
          {language === 'bn'
            ? 'ম্যাচ সিলেক্ট করে রিয়েল-টাইম লাইভ রাডার ও অ্যাকশন দেখুন।'
            : 'Select a match to view real-time pitch radar and play-by-play events.'}
        </p>
      </div>
    );
  }

  const match = selectedMatch;
  const homePoss = match.stats.possessionPercent[0];
  const awayPoss = match.stats.possessionPercent[1];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-xl sticky top-20">
      {/* Header */}
      <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          <span className="font-extrabold text-xs tracking-wider uppercase text-white font-display">
            {language === 'bn' ? 'লাইভ রাডার ও ট্র্যাকার' : 'Live Radar & Tracker'}
          </span>
          <span className="text-[10px] text-slate-400 font-mono-odds">
            {match.sport.toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setModalMatch(match);
              setActiveModal('ai_insights');
            }}
            className="flex items-center gap-1 px-2 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold transition-colors"
          >
            <Sparkles className="w-3 h-3" />
            <span>{language === 'bn' ? 'এআই প্রেডিকশন' : 'AI Prob'}</span>
          </button>
          {match.status === 'live' && (
            <button
              onClick={() => fastForwardMatch(match.id)}
              title="Fast forward to match end to test instant settlement"
              className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 text-[10px] font-bold transition-colors"
            >
              <FastForward className="w-3 h-3" />
              <span>{language === 'bn' ? 'শেষ করুন' : 'Settle'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Visual Stadium / Pitch Simulator */}
      <div className="relative bg-gradient-to-b from-emerald-950/40 via-slate-950 to-slate-950 p-4 border-b border-slate-800 overflow-hidden">
        {/* Subtle Pitch Lines */}
        <div className="absolute inset-0 opacity-15 pointer-events-none flex items-center justify-center">
          <div className="w-full h-full border border-emerald-400/40 m-2 rounded">
            <div className="w-1/2 h-full border-r border-emerald-400/40" />
          </div>
          <div className="absolute w-20 h-20 rounded-full border border-emerald-400/40" />
        </div>

        {/* Scoreboard */}
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            {/* Home */}
            <div className="text-left flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xl">{match.homeTeam.flagOrIcon || '⚽'}</span>
                <span className="font-bold text-white text-sm truncate">{match.homeTeam.name}</span>
              </div>
              <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">
                {language === 'bn' ? 'স্বাগতিক দল' : 'Home'}
              </span>
            </div>

            {/* Score */}
            <div className="px-3 py-1 rounded-lg bg-slate-950/90 border border-slate-700/60 flex items-center gap-2.5 shadow-inner">
              <span className="font-mono-odds font-extrabold text-xl text-white">
                {match.homeTeam.score}
              </span>
              <span className="text-slate-600 font-bold">:</span>
              <span className="font-mono-odds font-extrabold text-xl text-white">
                {match.awayTeam.score}
              </span>
            </div>

            {/* Away */}
            <div className="text-right flex-1 min-w-0">
              <div className="flex items-center justify-end gap-1.5">
                <span className="font-bold text-white text-sm truncate">{match.awayTeam.name}</span>
                <span className="text-xl">{match.awayTeam.flagOrIcon || '⚽'}</span>
              </div>
              <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">
                {language === 'bn' ? 'সফরকারী দল' : 'Away'}
              </span>
            </div>
          </div>

          {/* Clock & Possession Ball Indicator */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-odds px-1">
            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
              <Clock className="w-3 h-3 text-emerald-400" />
              {match.periodText} {match.minute > 0 ? `• ${match.minute}'` : ''}
            </span>
            <span className="flex items-center gap-1 text-slate-300">
              {language === 'bn' ? 'বল দখল: ' : 'Possession: '}
              <span className="text-emerald-400 font-bold">
                {match.possession === 'home' ? match.homeTeam.shortName : match.awayTeam.shortName}
              </span>
            </span>
          </div>

          {/* Possession Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono-odds text-slate-400">
              <span>{homePoss}%</span>
              <span>{awayPoss}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-500 transition-all duration-700"
                style={{ width: `${homePoss}%` }}
              />
              <div
                className="bg-teal-400 transition-all duration-700"
                style={{ width: `${awayPoss}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Match Stats Comparison */}
      <div className="p-3 border-b border-slate-800 text-xs space-y-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          {language === 'bn' ? 'ম্যাচ পরিসংখ্যান' : 'Match Statistics'}
        </span>
        <div className="grid grid-cols-3 items-center text-center text-[11px] text-slate-300">
          <span className="font-mono-odds font-bold text-left">{match.stats.shotsOnTarget[0]}</span>
          <span className="text-slate-500 text-[10px]">
            {language === 'bn' ? 'টার্গেট শট' : 'Shots on Target'}
          </span>
          <span className="font-mono-odds font-bold text-right">{match.stats.shotsOnTarget[1]}</span>
        </div>
        <div className="grid grid-cols-3 items-center text-center text-[11px] text-slate-300">
          <span className="font-mono-odds font-bold text-left">{match.stats.dangerousAttacks[0]}</span>
          <span className="text-slate-500 text-[10px]">
            {language === 'bn' ? 'বিপজ্জনক আক্রমণ' : 'Dangerous Attacks'}
          </span>
          <span className="font-mono-odds font-bold text-right">{match.stats.dangerousAttacks[1]}</span>
        </div>
        <div className="grid grid-cols-3 items-center text-center text-[11px] text-slate-300">
          <span className="font-mono-odds font-bold text-left">{match.stats.cornersOrFouls[0]}</span>
          <span className="text-slate-500 text-[10px]">
            {language === 'bn' ? 'কর্নার / ফাউল' : 'Corners / Fouls'}
          </span>
          <span className="font-mono-odds font-bold text-right">{match.stats.cornersOrFouls[1]}</span>
        </div>
      </div>

      {/* Live Play-by-Play Event Log */}
      <div className="p-3 space-y-2 max-h-48 overflow-y-auto">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {language === 'bn' ? 'লাইভ ম্যাচ টাইমলাইন' : 'Live Match Timeline'}
          </span>
          <span className="text-[10px] text-slate-500">
            {match.recentEvents.length} {language === 'bn' ? 'টি ঘটনা' : 'events'}
          </span>
        </div>

        {match.recentEvents.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-2 text-center">
            {language === 'bn' ? 'ম্যাচ শুরু হতে চলেছে।' : 'Match will commence shortly.'}
          </p>
        ) : (
          <div className="space-y-1.5">
            {match.recentEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-start gap-2 text-xs p-1.5 rounded bg-slate-950/40 border border-slate-800/40"
              >
                <span className="font-mono-odds font-bold text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-emerald-400 shrink-0">
                  {event.minute}'
                </span>
                <p className="text-slate-300 text-[11px] leading-tight">{event.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Bet row for this match */}
      {match.markets[0] && (
        <div className="p-3 bg-slate-950/60 border-t border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
            <span>{language === 'bn' ? 'দ্রুত ম্যাচ বিজয়ী বাজি' : 'Quick Match Winner'}</span>
          </div>
          <div className={`grid gap-1.5 ${match.markets[0].outcomes.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {match.markets[0].outcomes.map((outcome) => (
              <OddsButton
                key={outcome.id}
                outcome={outcome}
                match={match}
                size="sm"
                headerLabel={outcome.headerLabel}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
