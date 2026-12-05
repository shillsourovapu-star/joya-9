import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Play,
  RotateCcw,
  Sparkles,
  Zap,
  Info,
  ArrowLeft,
  Volume2,
  Trophy,
  Flame,
} from 'lucide-react';
import { SlotGameDef } from './slotGamesData';
import { useBetting } from '../../context/BettingContext';
import { sounds } from '../../utils/audioEffects';

interface SlotMachinePlayProps {
  game: SlotGameDef;
  onBack: () => void;
}

export const SlotMachinePlay: React.FC<SlotMachinePlayProps> = ({ game, onBack }) => {
  const { balance, playCasinoBet, creditCasinoWin, addToast } = useBetting();

  const [betAmount, setBetAmount] = useState<number>(5);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [turboMode, setTurboMode] = useState<boolean>(false);
  const [autoSpinsLeft, setAutoSpinsLeft] = useState<number>(0);
  const [lastWin, setLastWin] = useState<number>(0);
  const [winMultiplier, setWinMultiplier] = useState<number>(0);
  const [showPaytable, setShowPaytable] = useState<boolean>(false);
  const [winningCells, setWinningCells] = useState<{ r: number; c: number }[]>([]);

  // 5 reels x 3 rows grid
  const [reels, setReels] = useState<string[][]>(() => {
    return Array.from({ length: 5 }, () =>
      Array.from({ length: 3 }, () => {
        const randomSym = game.symbols[Math.floor(Math.random() * game.symbols.length)];
        return randomSym.char;
      })
    );
  });

  const autoSpinTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Evaluate win across lines
  const evaluateGrid = (grid: string[][], currentBet: number) => {
    // 5 reels, each has 3 rows: grid[col][row]
    let totalWin = 0;
    const winCoords: { r: number; c: number }[] = [];

    // Check paylines: 3 horizontal rows (row 0, row 1, row 2) + 2 diagonals
    const lines = [
      // Top row
      [ { c: 0, r: 0 }, { c: 1, r: 0 }, { c: 2, r: 0 }, { c: 3, r: 0 }, { c: 4, r: 0 } ],
      // Middle row (main line)
      [ { c: 0, r: 1 }, { c: 1, r: 1 }, { c: 2, r: 1 }, { c: 3, r: 1 }, { c: 4, r: 1 } ],
      // Bottom row
      [ { c: 0, r: 2 }, { c: 1, r: 2 }, { c: 2, r: 2 }, { c: 3, r: 2 }, { c: 4, r: 2 } ],
      // V-shape diagonal
      [ { c: 0, r: 0 }, { c: 1, r: 1 }, { c: 2, r: 2 }, { c: 3, r: 1 }, { c: 4, r: 0 } ],
      // Inverted V
      [ { c: 0, r: 2 }, { c: 1, r: 1 }, { c: 2, r: 0 }, { c: 3, r: 1 }, { c: 4, r: 2 } ],
    ];

    const wildChar = game.symbols.find((s) => s.isWild)?.char;

    lines.forEach((line) => {
      const symbolsInLine = line.map((pt) => grid[pt.c][pt.r]);
      const firstSym = symbolsInLine[0];

      let matchCount = 1;
      let matchedSymbol = firstSym;

      for (let i = 1; i < symbolsInLine.length; i++) {
        const cur = symbolsInLine[i];
        if (cur === matchedSymbol || cur === wildChar || matchedSymbol === wildChar) {
          if (matchedSymbol === wildChar && cur !== wildChar) {
            matchedSymbol = cur;
          }
          matchCount++;
        } else {
          break;
        }
      }

      if (matchCount >= 3) {
        const symDef = game.symbols.find((s) => s.char === matchedSymbol) || game.symbols[0];
        let mult = 0;
        if (matchCount === 3) mult = symDef.multiplier3;
        else if (matchCount === 4) mult = symDef.multiplier4;
        else if (matchCount >= 5) mult = symDef.multiplier5;

        const lineWin = currentBet * (mult / 5); // Normalized line payout
        totalWin += lineWin;

        for (let i = 0; i < matchCount; i++) {
          winCoords.push({ c: line[i].c, r: line[i].r });
        }
      }
    });

    return { totalWin: parseFloat(totalWin.toFixed(2)), winCoords };
  };

  const handleSpin = () => {
    if (isSpinning) return;

    if (!playCasinoBet(betAmount, game.name)) {
      setAutoSpinsLeft(0);
      return;
    }

    setIsSpinning(true);
    setWinningCells([]);
    setLastWin(0);
    setWinMultiplier(0);
    sounds.playReelSpin();

    const spinDuration = turboMode ? 600 : 1200;

    setTimeout(() => {
      // Generate new result
      const newGrid = Array.from({ length: 5 }, () =>
        Array.from({ length: 3 }, () => {
          // Weighted symbol selection: 25% chance of matching previous reel
          const sym = game.symbols[Math.floor(Math.random() * game.symbols.length)];
          return sym.char;
        })
      );

      sounds.playReelStop();
      setReels(newGrid);

      // Evaluate win
      const { totalWin, winCoords } = evaluateGrid(newGrid, betAmount);

      if (totalWin > 0) {
        const mult = parseFloat((totalWin / betAmount).toFixed(2));
        setLastWin(totalWin);
        setWinMultiplier(mult);
        setWinningCells(winCoords);
        creditCasinoWin(totalWin, game.name, mult);

        if (mult >= 3.0) {
          sounds.playCoinShower();
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
          addToast('MEGA WIN! 🎰', `Hit ${mult}x on ${game.name} for $${totalWin.toFixed(2)}!`, 'win');
        } else {
          sounds.playWin();
          addToast('Winner! 💎', `Won $${totalWin.toFixed(2)} on ${game.name}`, 'win');
        }
      }

      setIsSpinning(false);

      // Auto spin sequence
      if (autoSpinsLeft > 1) {
        setAutoSpinsLeft((prev) => prev - 1);
      } else {
        setAutoSpinsLeft(0);
      }
    }, spinDuration);
  };

  // Trigger auto spin tick
  useEffect(() => {
    if (autoSpinsLeft > 0 && !isSpinning) {
      autoSpinTimerRef.current = setTimeout(() => {
        handleSpin();
      }, turboMode ? 350 : 700);
    }
    return () => {
      if (autoSpinTimerRef.current) clearTimeout(autoSpinTimerRef.current);
    };
  }, [autoSpinsLeft, isSpinning, turboMode]);

  return (
    <div className="space-y-3 animate-fadeIn">
      {/* Top Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">All Slots</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{game.icon}</span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white font-display leading-tight">{game.name}</h2>
                {game.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    {game.badge}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                RTP: {game.rtp} • Volatility: {game.volatility} • Max Win: {game.maxWin}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPaytable(!showPaytable)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Paytable</span>
          </button>
        </div>
      </div>

      {/* Paytable Dropdown */}
      {showPaytable && (
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3 shadow-xl animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-white uppercase font-display flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-400" /> Symbol Paytable (Multipliers on Stake)
            </span>
            <button onClick={() => setShowPaytable(false)} className="text-xs text-slate-400 hover:text-white">
              ✕
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {game.symbols.map((sym) => (
              <div
                key={sym.name}
                className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 text-center space-y-1"
              >
                <div className="text-2xl">{sym.char}</div>
                <div className="text-[11px] font-bold text-white truncate">{sym.name}</div>
                <div className="text-[10px] font-mono-odds text-slate-400 space-y-0.5">
                  <div>5x: <strong className="text-emerald-400">{sym.multiplier5}x</strong></div>
                  <div>4x: <strong className="text-slate-300">{sym.multiplier4}x</strong></div>
                  <div>3x: <strong className="text-slate-400">{sym.multiplier3}x</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Slot Machine Main Cabinet */}
      <div className="bg-gradient-to-b from-[#111624] via-[#0d121c] to-[#080b12] border-2 border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4">
        {/* Jackpot / Win Display Banner */}
        <div className="flex items-center justify-between bg-slate-950/90 border border-slate-800/90 px-4 py-2.5 rounded-xl">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-xs font-bold text-slate-300 uppercase">Jackpot Pool:</span>
            <span className="text-sm sm:text-base font-mono-odds font-black text-amber-400">
              ${game.jackpotAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>

          {lastWin > 0 ? (
            <div className="flex items-center gap-2 animate-bounce">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-xs uppercase font-bold text-emerald-400">WIN:</span>
              <span className="text-base sm:text-lg font-mono-odds font-black text-emerald-300">
                +${lastWin.toFixed(2)} ({winMultiplier}x)
              </span>
            </div>
          ) : (
            <div className="text-xs text-slate-500 font-mono-odds">5 Paylines Active</div>
          )}
        </div>

        {/* 5-Reel Slot Frame */}
        <div className="relative bg-slate-950/95 border-4 border-slate-800 rounded-2xl p-3 sm:p-4 overflow-hidden shadow-inner">
          {/* Reel Grid: 5 columns */}
          <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
            {reels.map((col, colIdx) => (
              <div
                key={colIdx}
                className={`flex flex-col gap-2 bg-gradient-to-b from-slate-900 to-slate-950 p-1 sm:p-2 rounded-xl border border-slate-800 shadow-inner ${
                  isSpinning ? 'animate-pulse blur-[1px]' : ''
                }`}
              >
                {col.map((symbolChar, rowIdx) => {
                  const isWinningCell = winningCells.some(
                    (w) => w.c === colIdx && w.r === rowIdx
                  );
                  return (
                    <div
                      key={rowIdx}
                      className={`h-16 sm:h-24 rounded-lg flex items-center justify-center transition-all duration-300 ${
                        isWinningCell
                          ? 'bg-amber-500/20 border-2 border-amber-400 scale-105 shadow-lg shadow-amber-500/30'
                          : 'bg-slate-900/60 border border-slate-800/60'
                      }`}
                    >
                      <span className={`text-3xl sm:text-5xl select-none transform transition-transform ${isWinningCell ? 'scale-125 animate-bounce' : ''}`}>
                        {symbolChar}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Winning Overlay Flash */}
          {lastWin > 0 && !isSpinning && (
            <div className="absolute inset-0 pointer-events-none border-4 border-amber-400/40 rounded-2xl animate-pulse" />
          )}
        </div>

        {/* Bottom Control Dashboard */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Stake selector & Quick bets */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Bet Per Spin
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 5, 10, 25, 50, 100].map((amt) => (
                  <button
                    key={amt}
                    disabled={isSpinning || autoSpinsLeft > 0}
                    onClick={() => setBetAmount(amt)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-odds font-bold transition-all ${
                      betAmount === amt
                        ? 'bg-emerald-500 text-slate-950 shadow-md'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                    }`}
                  >
                    ${amt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action buttons: Turbo, Auto, SPIN */}
          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            {/* Turbo Mode */}
            <button
              onClick={() => setTurboMode(!turboMode)}
              className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors ${
                turboMode
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title="Toggle Turbo Fast Spin"
            >
              <Zap className="w-4 h-4" />
              <span className="text-[11px] hidden sm:inline">Turbo</span>
            </button>

            {/* Auto Spin */}
            {autoSpinsLeft > 0 ? (
              <button
                onClick={() => setAutoSpinsLeft(0)}
                className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-500/50 text-rose-400 text-xs font-bold font-mono-odds flex items-center gap-1"
              >
                <span>Stop ({autoSpinsLeft})</span>
              </button>
            ) : (
              <div className="relative group">
                <button
                  disabled={isSpinning}
                  onClick={() => setAutoSpinsLeft(10)}
                  className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Auto (10)</span>
                </button>
              </div>
            )}

            {/* Big SPIN Button */}
            <button
              disabled={isSpinning || balance < betAmount}
              onClick={handleSpin}
              className="px-8 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm sm:text-base uppercase tracking-wider flex items-center gap-2 shadow-xl shadow-emerald-500/25 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{isSpinning ? 'SPINNING...' : 'SPIN'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
