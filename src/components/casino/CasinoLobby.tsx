import React, { useState } from 'react';
import {
  Trophy,
  Flame,
  Sparkles,
  Users,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { RouletteGame } from './RouletteGame';
import { BlackjackGame } from './BlackjackGame';
import { BaccaratGame } from './BaccaratGame';
import { SicBoGame } from './SicBoGame';
import { useBetting } from '../../context/BettingContext';
import { GameTopBar } from '../GameTopBar';

interface CasinoTable {
  id: string;
  name: string;
  category: 'Roulette' | 'Blackjack' | 'Baccarat' | 'Dice';
  dealer: string;
  minBet: number;
  maxBet: number;
  playersCount: number;
  rtp: string;
  bgGradient: string;
  icon: string;
  isPlayable: boolean;
}

const CASINO_TABLES: CasinoTable[] = [
  {
    id: 'roulette-1',
    name: 'European Roulette VIP',
    category: 'Roulette',
    dealer: 'Elena S. (Riga Studio)',
    minBet: 1,
    maxBet: 500,
    playersCount: 142,
    rtp: '97.30%',
    bgGradient: 'from-emerald-950 via-slate-900 to-emerald-900',
    icon: '🎯',
    isPlayable: true,
  },
  {
    id: 'blackjack-1',
    name: 'Classic Blackjack 21',
    category: 'Blackjack',
    dealer: 'Marcus V. (Atlantic City)',
    minBet: 5,
    maxBet: 1000,
    playersCount: 88,
    rtp: '99.54%',
    bgGradient: 'from-amber-950 via-slate-900 to-amber-900',
    icon: '♠️',
    isPlayable: true,
  },
  {
    id: 'baccarat-1',
    name: 'Speed Baccarat Super 6',
    category: 'Baccarat',
    dealer: 'Chloe T. (Macau Studio)',
    minBet: 2,
    maxBet: 2000,
    playersCount: 231,
    rtp: '98.94%',
    bgGradient: 'from-indigo-950 via-slate-900 to-indigo-900',
    icon: '👑',
    isPlayable: true,
  },
  {
    id: 'craps-1',
    name: 'Lightning Sic Bo & Dice',
    category: 'Dice',
    dealer: 'Viktor K. (London Lounge)',
    minBet: 1,
    maxBet: 300,
    playersCount: 164,
    rtp: '98.60%',
    bgGradient: 'from-purple-950 via-slate-900 to-purple-900',
    icon: '🎲',
    isPlayable: true,
  },
];

export const CasinoLobby: React.FC = () => {
  const [activeGame, setActiveGame] = useState<'lobby' | 'roulette' | 'blackjack' | 'baccarat' | 'sicbo'>('lobby');
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'Roulette' | 'Blackjack' | 'Baccarat' | 'Dice'>('All');
  const { addToast, language } = useBetting();

  if (activeGame === 'roulette') {
    return <RouletteGame onBack={() => setActiveGame('lobby')} />;
  }

  if (activeGame === 'blackjack') {
    return <BlackjackGame onBack={() => setActiveGame('lobby')} />;
  }

  if (activeGame === 'baccarat') {
    return <BaccaratGame onBack={() => setActiveGame('lobby')} />;
  }

  if (activeGame === 'sicbo') {
    return <SicBoGame onBack={() => setActiveGame('lobby')} />;
  }

  const filtered = selectedFilter === 'All'
    ? CASINO_TABLES
    : CASINO_TABLES.filter((t) => t.category === selectedFilter);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Game Top Navigation Bar */}
      <GameTopBar
        currentGameTitle={language === 'bn' ? 'লাইভ ভিআইপি ক্যাসিনো' : 'Live Casino Lobby'}
        gameIcon={<span className="text-xl">🎯</span>}
        badge="98.9% RTP"
      />

      {/* Casino Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-900 via-slate-900 to-amber-900 border border-slate-800 p-5 sm:p-7 shadow-2xl">
        <div className="relative z-10 max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ApexBet Live Casino & Table Games</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            Live Roulette, Blackjack, Baccarat & Dice
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Take a seat at real-time European Roulette, 3:2 Blackjack, Macau Speed Baccarat, and 250x Lightning Sic Bo tables with instant payouts and certified fair RTP.
          </p>
        </div>

        {/* Quick launch cards in banner */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap relative z-10">
          <button
            onClick={() => setActiveGame('roulette')}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <span>🎯</span>
            <span>ROULETTE</span>
          </button>

          <button
            onClick={() => setActiveGame('blackjack')}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <span>♠️</span>
            <span>BLACKJACK</span>
          </button>

          <button
            onClick={() => setActiveGame('baccarat')}
            className="px-3.5 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-blue-500/20 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <span>👑</span>
            <span>BACCARAT</span>
          </button>

          <button
            onClick={() => setActiveGame('sicbo')}
            className="px-3.5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-purple-500/20 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <span>🎲</span>
            <span>SIC BO & DICE</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
        <div className="flex items-center gap-2">
          {(['All', 'Roulette', 'Blackjack', 'Baccarat', 'Dice'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedFilter(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedFilter === cat
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="text-[11px] text-slate-400 hidden sm:block font-mono-odds">
          24/7 HD Streams • Certified Live RNG
        </div>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((table) => (
          <div
            key={table.id}
            className={`rounded-2xl border border-slate-800 bg-gradient-to-b ${table.bgGradient} p-4 flex flex-col justify-between space-y-4 shadow-xl hover:border-slate-700 transition-all hover:scale-[1.02]`}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <span className="text-3xl">{table.icon}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-950/70 border border-slate-800 text-[10px] font-mono-odds font-bold text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  LIVE
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-white font-display">{table.name}</h3>
                <p className="text-[11px] text-slate-400">{table.dealer}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono-odds bg-slate-950/50 p-2 rounded-lg border border-slate-800/80">
                <div>
                  <span className="text-slate-500 block">LIMITS</span>
                  <span className="text-slate-200 font-bold">
                    ${table.minBet} - ${table.maxBet}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">RTP</span>
                  <span className="text-emerald-400 font-bold">{table.rtp}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  {table.playersCount} players
                </span>
              </div>

              <button
                onClick={() => {
                  if (table.id === 'roulette-1') setActiveGame('roulette');
                  else if (table.id === 'blackjack-1') setActiveGame('blackjack');
                  else if (table.id === 'baccarat-1') setActiveGame('baccarat');
                  else if (table.id === 'craps-1') setActiveGame('sicbo');
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/10 active:scale-95 transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>PLAY TABLE NOW</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
