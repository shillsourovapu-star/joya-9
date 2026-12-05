import React, { useState } from 'react';
import {
  Sparkles,
  Flame,
  Search,
  Play,
  Trophy,
  Filter,
  Zap,
} from 'lucide-react';
import { SLOT_GAMES, SlotGameDef } from './slotGamesData';
import { SlotMachinePlay } from './SlotMachinePlay';
import { useBetting } from '../../context/BettingContext';
import { GameTopBar } from '../GameTopBar';

export const SlotsLounge: React.FC = () => {
  const { language } = useBetting();
  const [selectedGame, setSelectedGame] = useState<SlotGameDef | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter games
  const filteredGames = SLOT_GAMES.filter((game) => {
    if (activeCategory !== 'all' && game.category !== activeCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        game.name.toLowerCase().includes(q) ||
        game.description.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalJackpot = SLOT_GAMES.reduce((sum, g) => sum + g.jackpotAmount, 0);

  if (selectedGame) {
    return <SlotMachinePlay game={selectedGame} onBack={() => setSelectedGame(null)} />;
  }

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Game Top Navigation Bar */}
      <GameTopBar
        currentGameTitle={language === 'bn' ? 'মেগা ৭ ৭৭ স্লট লাউঞ্জ' : 'Mega Slots Lounge'}
        gameIcon={<span className="text-xl">🎰</span>}
        badge="৳500K JACKPOT"
      />

      {/* Progressive Jackpot Ticker */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-purple-950/60 border border-amber-500/30 p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400">
            <Flame className="w-4 h-4 animate-bounce" />
            <span>PROGRESSIVE MEGA JACKPOT NETWORK</span>
          </div>
          <div className="text-3xl sm:text-4xl font-mono-odds font-black text-white tracking-tight drop-shadow-[0_0_20px_rgba(251,191,36,0.4)]">
            ${totalJackpot.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-slate-400">
            Play any slot machine to participate in random progressive jackpot drops!
          </p>
        </div>

        <button
          onClick={() => setSelectedGame(SLOT_GAMES[0])}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Quick Play: Gates of Olympus</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Slots' },
            { id: 'mythology', label: '⚡ Mythology' },
            { id: 'sweets', label: '🍭 Sweet Drops' },
            { id: 'asian', label: '🐯 Asian Fortune' },
            { id: 'adventure', label: '🤠 Adventure' },
            { id: 'classic', label: '🎰 Classic 777' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-60">
          <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search slot machines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Slots Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
        {filteredGames.map((game) => (
          <div
            key={game.id}
            className="group relative bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-2xl overflow-hidden shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col"
          >
            {/* Header / Graphic banner */}
            <div
              className={`h-28 sm:h-36 bg-gradient-to-br ${game.coverGradient} p-2.5 sm:p-4 flex flex-col justify-between relative overflow-hidden`}
            >
              {/* Decorative background icon */}
              <div className="absolute -right-2 -bottom-2 text-5xl sm:text-7xl opacity-25 select-none transform group-hover:scale-110 transition-transform duration-500">
                {game.icon}
              </div>

              <div className="flex items-center justify-between relative z-10">
                {game.badge ? (
                  <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-amber-400 text-slate-950 shadow-md">
                    {game.badge}
                  </span>
                ) : (
                  <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-slate-950/60 text-slate-300 backdrop-blur-sm">
                    {game.category.toUpperCase()}
                  </span>
                )}
                <span className="text-[10px] sm:text-xs font-mono-odds font-bold text-amber-300 bg-slate-950/70 px-1.5 sm:px-2 py-0.5 rounded-full">
                  {game.maxWin}
                </span>
              </div>

              <div className="relative z-10">
                <h3 className="text-sm sm:text-lg font-black text-white font-display tracking-tight drop-shadow-md truncate">
                  {game.name}
                </h3>
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-slate-200">
                  <span>RTP: {game.rtp}</span>
                  <span>•</span>
                  <span>{game.volatility}</span>
                </div>
              </div>
            </div>

            {/* Content & Play Button */}
            <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-2 sm:space-y-3 bg-slate-900">
              <p className="text-[11px] sm:text-xs text-slate-400 line-clamp-1 sm:line-clamp-2 leading-relaxed">
                {game.description}
              </p>

              {/* Symbols preview strip */}
              <div className="hidden sm:flex items-center gap-1.5 p-1.5 rounded-lg bg-slate-950/60 border border-slate-800/80 justify-around text-lg">
                {game.symbols.slice(0, 5).map((s, i) => (
                  <span key={i} title={s.name}>
                    {s.char}
                  </span>
                ))}
              </div>

              <button
                onClick={() => setSelectedGame(game)}
                className="w-full py-2 sm:py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1 shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                <span>{language === 'bn' ? 'খেলুন' : 'Play Slot'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
