import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Play,
  ArrowLeft,
  Volume2,
  Sparkles,
  Trophy,
  Flame,
} from 'lucide-react';
import { useBetting } from '../../context/BettingContext';
import { sounds } from '../../utils/audioEffects';

// European Roulette Numbers in wheel order
const ROULETTE_WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5,
  24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

const getNumberColor = (num: number): 'green' | 'red' | 'black' => {
  if (num === 0) return 'green';
  return RED_NUMBERS.includes(num) ? 'red' : 'black';
};

interface BetPlacement {
  id: string;
  name: string;
  amount: number;
  multiplier: number;
  condition: (num: number) => boolean;
}

export const RouletteGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { balance, playCasinoBet, creditCasinoWin, addToast } = useBetting();

  const [selectedChip, setSelectedChip] = useState<number>(10);
  const [bets, setBets] = useState<Record<string, BetPlacement>>({});
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winningNumber, setWinningNumber] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([17, 32, 0, 7, 24, 11, 36, 19]);
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [lastTotalWin, setLastTotalWin] = useState<number>(0);

  const betsList: BetPlacement[] = Object.values(bets);
  const totalBetAmount: number = betsList.reduce((sum, b) => sum + b.amount, 0);

  // Add bet to spot
  const placeBetOnSpot = (
    spotId: string,
    name: string,
    multiplier: number,
    condition: (num: number) => boolean
  ) => {
    if (isSpinning) return;
    if (totalBetAmount + selectedChip > balance) {
      addToast('Insufficient Balance', 'Not enough virtual funds for this bet chip.', 'warning');
      return;
    }

    sounds.playClick();
    setBets((prev) => {
      const existing = prev[spotId];
      return {
        ...prev,
        [spotId]: {
          id: spotId,
          name,
          amount: (existing?.amount || 0) + selectedChip,
          multiplier,
          condition,
        },
      };
    });
  };

  const clearAllBets = () => {
    if (isSpinning) return;
    setBets({});
  };

  const doubleAllBets = () => {
    if (isSpinning || totalBetAmount === 0) return;
    if (totalBetAmount * 2 > balance) {
      addToast('Insufficient Balance', 'Not enough balance to double table bets.', 'warning');
      return;
    }
    setBets((prev) => {
      const doubled: Record<string, BetPlacement> = {};
      Object.keys(prev).forEach((k) => {
        doubled[k] = { ...prev[k], amount: prev[k].amount * 2 };
      });
      return doubled;
    });
  };

  const spinWheel = () => {
    if (isSpinning || totalBetAmount === 0) return;

    if (!playCasinoBet(totalBetAmount, 'European Roulette')) {
      return;
    }

    setIsSpinning(true);
    setWinningNumber(null);
    setLastTotalWin(0);
    sounds.playRouletteSpinWheel();

    // Pick random winning number
    const targetNumber = ROULETTE_WHEEL_ORDER[Math.floor(Math.random() * ROULETTE_WHEEL_ORDER.length)];
    const targetIdx = ROULETTE_WHEEL_ORDER.indexOf(targetNumber);

    // Calculate rotation
    const sectorAngle = 360 / 37;
    const spins = 5 * 360;
    const finalRot = wheelRotation + spins + (360 - targetIdx * sectorAngle);
    setWheelRotation(finalRot);

    setTimeout(() => {
      setIsSpinning(false);
      setWinningNumber(targetNumber);
      setHistory((prev) => [targetNumber, ...prev.slice(0, 9)]);

      // Evaluate bets
      let totalPayout = 0;
      betsList.forEach((bet) => {
        if (bet.condition(targetNumber)) {
          totalPayout += bet.amount * bet.multiplier;
        }
      });

      if (totalPayout > 0) {
        setLastTotalWin(totalPayout);
        creditCasinoWin(totalPayout, 'European Roulette', totalPayout / totalBetAmount);
        
        if (totalPayout >= totalBetAmount * 2) {
          sounds.playCoinShower();
          confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
        } else {
          sounds.playWin();
        }
        addToast(
          'Roulette Win! 🎯',
          `Number ${targetNumber} won! Paid out $${totalPayout.toFixed(2)}`,
          'win'
        );
      } else {
        addToast('Ball Landed', `Number was ${targetNumber} (${getNumberColor(targetNumber).toUpperCase()})`, 'info');
      }
    }, 3500);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Casino Lobby</span>
          </button>
          <div>
            <h2 className="text-base font-bold text-white font-display flex items-center gap-1.5">
              <span>European Roulette</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Single Zero 36:1
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">Classic European Casino Table</p>
          </div>
        </div>

        {/* History Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[10px] text-slate-400 font-mono-odds mr-1 hidden sm:inline">HISTORY:</span>
          {history.map((num, i) => {
            const color = getNumberColor(num);
            return (
              <span
                key={i}
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono-odds font-bold text-white ${
                  color === 'green'
                    ? 'bg-emerald-600 ring-1 ring-emerald-400'
                    : color === 'red'
                    ? 'bg-rose-600 ring-1 ring-rose-400'
                    : 'bg-slate-900 ring-1 ring-slate-600'
                }`}
              >
                {num}
              </span>
            );
          })}
        </div>
      </div>

      {/* Wheel Stage & Winning Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-gradient-to-b from-slate-900 via-slate-950 to-[#070a10] border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl">
        {/* Animated Wheel Graphic */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative py-4">
          <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full border-8 border-amber-900/60 shadow-[0_0_40px_rgba(0,0,0,0.8)] flex items-center justify-center overflow-hidden bg-slate-950">
            {/* Outer Rim */}
            <div
              className="absolute inset-0 rounded-full border-4 border-amber-500/40 transition-transform duration-[3500ms] ease-out"
              style={{ transform: `rotate(${wheelRotation}deg)` }}
            >
              <div className="w-full h-full rounded-full border border-dashed border-amber-300/30" />
            </div>

            {/* Pointer Pin at 12 o'clock */}
            <div className="absolute top-1 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[14px] border-t-amber-400 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />

            {/* Center Hub */}
            <div className="relative z-10 w-28 h-28 rounded-full bg-gradient-to-br from-slate-800 via-slate-900 to-black border-4 border-amber-500/50 flex flex-col items-center justify-center shadow-inner">
              {isSpinning ? (
                <div className="text-center animate-pulse">
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest block">
                    SPINNING
                  </span>
                  <div className="w-4 h-4 rounded-full bg-white mx-auto mt-1 animate-ping" />
                </div>
              ) : winningNumber !== null ? (
                <div className="text-center animate-bounce">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider block">WIN NUMBER</span>
                  <span
                    className={`font-mono-odds font-black text-2xl ${
                      getNumberColor(winningNumber) === 'green'
                        ? 'text-emerald-400'
                        : getNumberColor(winningNumber) === 'red'
                        ? 'text-rose-400'
                        : 'text-white'
                    }`}
                  >
                    {winningNumber}
                  </span>
                </div>
              ) : (
                <div className="text-center">
                  <span className="text-2xl">🎯</span>
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider block">READY</span>
                </div>
              )}
            </div>
          </div>

          {lastTotalWin > 0 && (
            <div className="mt-3 text-center animate-bounce">
              <span className="text-xs font-bold text-emerald-400 uppercase">Paid Out: </span>
              <span className="text-base font-mono-odds font-black text-white">
                +${lastTotalWin.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* Roulette Betting Table Felt */}
        <div className="lg:col-span-7 bg-[#0b2818] border-2 border-emerald-900/80 rounded-2xl p-3 sm:p-4 shadow-2xl space-y-3 select-none">
          {/* Numbers Grid: 0 on left, then 1-36 in 3 rows */}
          <div className="flex items-stretch gap-1">
            {/* Zero 0 */}
            <button
              onClick={() => placeBetOnSpot('num-0', '0 (Zero)', 36, (n) => n === 0)}
              className={`w-12 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-mono-odds font-black text-sm flex flex-col items-center justify-center relative border border-emerald-400/40 transition-all ${
                bets['num-0'] ? 'ring-2 ring-amber-400' : ''
              }`}
            >
              <span>0</span>
              {bets['num-0'] && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-slate-950 text-[9px] font-bold flex items-center justify-center shadow-md">
                  ${bets['num-0'].amount}
                </span>
              )}
            </button>

            {/* 12 columns of 3 rows (Row 3, Row 2, Row 1) */}
            <div className="flex-1 grid grid-rows-3 gap-1">
              {[
                [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36],
                [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35],
                [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34],
              ].map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-12 gap-1">
                  {row.map((num) => {
                    const isRed = RED_NUMBERS.includes(num);
                    const betKey = `num-${num}`;
                    const hasBet = bets[betKey];
                    return (
                      <button
                        key={num}
                        onClick={() =>
                          placeBetOnSpot(betKey, `Straight Up ${num}`, 36, (n) => n === num)
                        }
                        className={`h-9 rounded font-mono-odds font-bold text-xs flex items-center justify-center relative transition-all ${
                          isRed
                            ? 'bg-rose-700 hover:bg-rose-600 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        } border border-slate-700/50 ${hasBet ? 'ring-2 ring-amber-400' : ''}`}
                      >
                        <span>{num}</span>
                        {hasBet && (
                          <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[8px] font-bold flex items-center justify-center shadow">
                            ${hasBet.amount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Dozens Bets: 1st 12, 2nd 12, 3rd 12 (3:1 payout) */}
          <div className="grid grid-cols-3 gap-1 pl-13">
            {[
              { id: '1st12', label: '1st 12 (1-12)', cond: (n: number) => n >= 1 && n <= 12 },
              { id: '2nd12', label: '2nd 12 (13-24)', cond: (n: number) => n >= 13 && n <= 24 },
              { id: '3rd12', label: '3rd 12 (25-36)', cond: (n: number) => n >= 25 && n <= 36 },
            ].map((d) => (
              <button
                key={d.id}
                onClick={() => placeBetOnSpot(d.id, d.label, 3, d.cond)}
                className={`py-1.5 rounded bg-emerald-950/80 hover:bg-emerald-900 text-slate-200 text-xs font-bold border border-emerald-700/60 relative ${
                  bets[d.id] ? 'ring-2 ring-amber-400 text-white' : ''
                }`}
              >
                <span>{d.label}</span>
                {bets[d.id] && (
                  <span className="absolute -top-1.5 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[8px] font-bold flex items-center justify-center">
                    ${bets[d.id].amount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Outside Even-Money Bets: 1-18, EVEN, RED, BLACK, ODD, 19-36 */}
          <div className="grid grid-cols-6 gap-1 pl-13">
            {[
              { id: 'low', label: '1 to 18', cond: (n: number) => n >= 1 && n <= 18 },
              { id: 'even', label: 'EVEN', cond: (n: number) => n > 0 && n % 2 === 0 },
              { id: 'red', label: 'RED', isRed: true, cond: (n: number) => RED_NUMBERS.includes(n) },
              { id: 'black', label: 'BLACK', isBlack: true, cond: (n: number) => n > 0 && !RED_NUMBERS.includes(n) },
              { id: 'odd', label: 'ODD', cond: (n: number) => n > 0 && n % 2 !== 0 },
              { id: 'high', label: '19 to 36', cond: (n: number) => n >= 19 && n <= 36 },
            ].map((o) => (
              <button
                key={o.id}
                onClick={() => placeBetOnSpot(o.id, o.label, 2, o.cond)}
                className={`py-2 rounded text-xs font-black relative border transition-all ${
                  o.isRed
                    ? 'bg-rose-700 hover:bg-rose-600 text-white border-rose-500'
                    : o.isBlack
                    ? 'bg-slate-900 hover:bg-slate-800 text-white border-slate-700'
                    : 'bg-emerald-950/80 hover:bg-emerald-900 text-slate-200 border-emerald-700/60'
                } ${bets[o.id] ? 'ring-2 ring-amber-400' : ''}`}
              >
                <span>{o.label}</span>
                {bets[o.id] && (
                  <span className="absolute -top-1.5 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[8px] font-bold flex items-center justify-center">
                    ${bets[o.id].amount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Betting Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-lg">
        {/* Chip Denominations */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">Chip:</span>
          {[1, 5, 10, 25, 50, 100].map((chip) => (
            <button
              key={chip}
              onClick={() => setSelectedChip(chip)}
              className={`w-9 h-9 rounded-full font-mono-odds font-black text-xs transition-all flex items-center justify-center shadow-md ${
                selectedChip === chip
                  ? 'bg-amber-400 text-slate-950 scale-110 ring-2 ring-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              ${chip}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          <div className="text-right mr-2">
            <span className="text-[10px] text-slate-400 uppercase block">Total Bet</span>
            <span className="text-sm font-mono-odds font-black text-white">
              ${totalBetAmount.toFixed(2)}
            </span>
          </div>

          <button
            disabled={isSpinning || totalBetAmount === 0}
            onClick={clearAllBets}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold disabled:opacity-50"
          >
            Clear
          </button>

          <button
            disabled={isSpinning || totalBetAmount === 0}
            onClick={doubleAllBets}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold disabled:opacity-50"
          >
            2x Double
          </button>

          <button
            disabled={isSpinning || totalBetAmount === 0 || totalBetAmount > balance}
            onClick={spinWheel}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isSpinning ? 'BALL IN PLAY...' : 'SPIN'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
