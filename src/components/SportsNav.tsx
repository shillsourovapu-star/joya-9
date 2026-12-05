import React from 'react';
import {
  Globe,
  Dumbbell,
  Gamepad2,
  Zap,
  Activity,
  Calendar,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';
import { SportCategory } from '../types';

interface SportTabItem {
  id: SportCategory;
  label: string;
  icon: React.ReactNode;
  countKey?: string;
}

export const SportsNav: React.FC = () => {
  const {
    language,
    t,
    matches,
    selectedSport,
    setSelectedSport,
    activeFilter,
    setActiveFilter,
  } = useBetting();

  const sportsTabs: SportTabItem[] = [
    { id: 'all', label: t.allSports, icon: <Globe className="w-4 h-4" /> },
    { id: 'cricket', label: t.cricket, icon: <span>🏏</span> },
    { id: 'soccer', label: t.soccer, icon: <span>⚽</span> },
    { id: 'basketball', label: t.basketball, icon: <span>🏀</span> },
    { id: 'tennis', label: t.tennis, icon: <span>🎾</span> },
    { id: 'esports', label: t.esports, icon: <Gamepad2 className="w-4 h-4 text-purple-400" /> },
    { id: 'american_football', label: 'NFL', icon: <span>🏈</span> },
    { id: 'baseball', label: 'Baseball', icon: <span>⚾</span> },
    { id: 'mma', label: 'MMA / UFC', icon: <span>🥊</span> },
  ];

  const liveCount = matches.filter((m) => m.status === 'live').length;
  const upcomingCount = matches.filter((m) => m.status === 'upcoming').length;

  return (
    <div className="space-y-3">
      {/* Promo banner: Parlay Boost */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-900 border border-emerald-500/30 p-3 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Zap className="w-4 h-4 fill-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white tracking-wide uppercase">
                  {language === 'bn' ? 'বাংলাদেশ বিশেষ মাল্টি-বুস্ট অফার' : 'ApexBet Multi-Boost Activated'}
                </span>
                <span className="px-1.5 py-0.2 text-[10px] font-extrabold rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {language === 'bn' ? 'সর্বোচ্চ +২৫% বোনাস' : 'UP TO +25% BONUS'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                {language === 'bn'
                  ? 'স্লিপে ২+ ম্যাচ নির্বাচন করলে স্বয়ংক্রিয়ভাবে ক্যাশআউট এবং উইনিং ওডস বোনাস যুক্ত হবে!'
                  : 'Combine 2+ selections in your Bet Slip for automatic bonus odds multipliers on all winning parlays!'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 font-mono-odds font-semibold text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" /> {language === 'bn' ? '২-ম্যাচ (+৩%) • ৩-ম্যাচ (+৭%) • ৫+ (+২৫%)' : '2-Legs (+3%) • 3-Legs (+7%) • 5+ (+25%)'}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Sport Categories & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
          {sportsTabs.map((tab) => {
            const isSelected = selectedSport === tab.id;
            const count =
              tab.id === 'all'
                ? matches.length
                : matches.filter((m) => m.sport === tab.id).length;

            return (
              <button
                key={tab.id}
                onClick={() => setSelectedSport(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer active:scale-95 ${
                  isSelected
                    ? 'bg-emerald-500 text-slate-950 font-black shadow-md shadow-emerald-500/20'
                    : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono-odds ${
                    isSelected
                      ? 'bg-slate-950/20 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live vs Upcoming Filters */}
        <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 rounded-xl p-1 self-start sm:self-auto shrink-0">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.allMatches}
          </button>
          <button
            onClick={() => setActiveFilter('live')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeFilter === 'live'
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 font-semibold'
                : 'text-slate-400 hover:text-rose-300'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span>{t.liveMatches}</span>
            <span className="text-[10px] font-mono-odds px-1 rounded bg-rose-500/20 text-rose-300 font-bold">
              {liveCount}
            </span>
          </button>
          <button
            onClick={() => setActiveFilter('upcoming')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeFilter === 'upcoming'
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3 h-3" />
            <span>{t.upcomingMatches}</span>
            <span className="text-[10px] font-mono-odds px-1 rounded bg-slate-800 text-slate-400">
              {upcomingCount}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
