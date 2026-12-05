import React, { useState } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  History,
  Zap,
  Dice5,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBetting } from '../../context/BettingContext';
import { sounds } from '../../utils/audioEffects';

interface DiceResult {
  dice: [number, number, number];
  sum: number;
  isTriple: boolean;
}

interface BetCondition {
  id: string;
  name: string;
  payout: number;
  check: (d1: number, d2: number, d3: number, sum: number, isTriple: boolean) => boolean;
}

const CHIP_VALUES = [1, 5, 10, 25, 50, 100];

const DICE_UNICODE: Record<number, string> = {
  1: '⚀',
  2: '⚁',
  3: '⚂',
  4: '⚃',
  5: '⚄',
  6: '⚅',
};

interface Props {
  onBack: () => void;
}

export const SicBoGame: React.FC<Props> = ({ onBack }) => {
  const { balance, playCasinoBet, creditCasinoWin, addToast, isMuted, toggleMute } = useBetting();

  const [selectedChip, setSelectedChip] = useState<number>(10);
  const [bets, setBets] = useState<Record<string, number>>({});
  const [dice, setDice] = useState<[number, number, number]>([3, 4, 5]);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [lastWin, setLastWin] = useState<number>(0);
  const [lightningSpots, setLightningSpots] = useState<Record<string, number>>({});
  const [rollHistory, setRollHistory] = useState<Array<{ dice: [number, number, number]; sum: number }>>([
    { dice: [4, 5, 2], sum: 11 },
    { dice: [1, 3, 4], sum: 8 },
    { dice: [6, 6, 2], sum: 14 },
    { dice: [3, 3, 3], sum: 9 },
    { dice: [2, 4, 5], sum: 11 },
  ]);

  const totalBetAmount = (Object.values(bets) as number[]).reduce((a: number, b: number) => a + b, 0);

  const placeBet = (spotId: string) => {
    if (isShaking) return;
    if (totalBetAmount + selectedChip > balance) {
      addToast('Insufficient Funds', 'Not enough balance for this chip.', 'warning');
      return;
    }
    sounds.playClick();
    setBets((prev) => ({
      ...prev,
      [spotId]: (prev[spotId] || 0) + selectedChip,
    }));
  };

  const clearBets = () => {
    if (isShaking) return;
    sounds.playClick();
    setBets({});
  };

  const doubleBets = () => {
    if (isShaking) return;
    if (totalBetAmount * 2 > balance) {
      addToast('Insufficient Funds', 'Cannot double: exceeds balance.', 'warning');
      return;
    }
    sounds.playClick();
    const doubled: Record<string, number> = {};
    for (const key in bets) {
      doubled[key] = bets[key] * 2;
    }
    setBets(doubled);
  };

  const rollDice = async () => {
    if (totalBetAmount <= 0) {
      addToast('Place Bets', 'Place at least one wager on the Sic Bo felt.', 'warning');
      return;
    }

    const ok = playCasinoBet(totalBetAmount, 'Lightning Sic Bo & Craps');
    if (!ok) return;

    setIsShaking(true);
    setLastWin(0);

    // Roll random lightning multiplier
    const lightningOptions = ['small', 'big', 'triple_any', 'sum_9', 'sum_12', 'single_6', 'triple_6'];
    const chosenSpot = lightningOptions[Math.floor(Math.random() * lightningOptions.length)];
    const lightningMult = [25, 50, 100, 150][Math.floor(Math.random() * 4)];
    setLightningSpots({ [chosenSpot]: lightningMult });

    sounds.playBetPlaced();

    // Animate dice tumbler shake
    let shakeInterval: any = setInterval(() => {
      setDice([
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
      ]);
    }, 90);

    await new Promise((r) => setTimeout(r, 2200));
    clearInterval(shakeInterval);

    // Final roll
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const d3 = Math.floor(Math.random() * 6) + 1;
    const finalDice: [number, number, number] = [d1, d2, d3];
    const finalSum = d1 + d2 + d3;
    const isTriple = d1 === d2 && d2 === d3;

    setDice(finalDice);
    setIsShaking(false);
    sounds.playCashout();

    setRollHistory((prev) => [{ dice: finalDice, sum: finalSum }, ...prev.slice(0, 14)]);

    // Evaluate payouts
    let totalWin = 0;

    // Small (4-10, no triples): 1:1
    if (bets['small'] && finalSum >= 4 && finalSum <= 10 && !isTriple) {
      const mult = lightningSpots['small'] || 1;
      totalWin += bets['small'] * (1 + mult);
    }
    // Big (11-17, no triples): 1:1
    if (bets['big'] && finalSum >= 11 && finalSum <= 17 && !isTriple) {
      const mult = lightningSpots['big'] || 1;
      totalWin += bets['big'] * (1 + mult);
    }
    // Any Triple: 30:1
    if (bets['triple_any'] && isTriple) {
      const mult = lightningSpots['triple_any'] || 30;
      totalWin += bets['triple_any'] * (1 + mult);
    }
    // Specific Triples: 180:1
    for (let i = 1; i <= 6; i++) {
      if (bets[`triple_${i}`] && isTriple && d1 === i) {
        const mult = lightningSpots[`triple_${i}`] || 180;
        totalWin += bets[`triple_${i}`] * (1 + mult);
      }
    }
    // Doubles: 11:1
    for (let i = 1; i <= 6; i++) {
      const count = [d1, d2, d3].filter((d) => d === i).length;
      if (bets[`double_${i}`] && count >= 2) {
        totalWin += bets[`double_${i}`] * 12;
      }
    }
    // Specific Sums
    const sumPayouts: Record<number, number> = {
      4: 60,
      17: 60,
      5: 30,
      16: 30,
      6: 18,
      15: 18,
      7: 12,
      14: 12,
      8: 8,
      13: 8,
      9: 6,
      10: 6,
      11: 6,
      12: 6,
    };
    if (bets[`sum_${finalSum}`] && sumPayouts[finalSum]) {
      const basePay = sumPayouts[finalSum];
      const mult = lightningSpots[`sum_${finalSum}`] || basePay;
      totalWin += bets[`sum_${finalSum}`] * (1 + mult);
    }
    // Singles: 1 to 6
    for (let i = 1; i <= 6; i++) {
      const count = [d1, d2, d3].filter((d) => d === i).length;
      if (bets[`single_${i}`] && count > 0) {
        const payMult = count === 1 ? 1 : count === 2 ? 2 : 3;
        totalWin += bets[`single_${i}`] * (1 + payMult);
      }
    }

    if (totalWin > 0) {
      setLastWin(totalWin);
      creditCasinoWin(totalWin, 'Lightning Sic Bo & Craps', totalWin / (totalBetAmount || 1));
      sounds.playWin();
      confetti({
        particleCount: 85,
        spread: 80,
        origin: { y: 0.6 },
      });
      addToast('Sic Bo Winner! 🎲', `Won $${totalWin.toFixed(2)} with dice sum ${finalSum}!`, 'win');
    }
  };

  const currentSum = dice[0] + dice[1] + dice[2];

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 p-3 rounded-xl shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-white font-display flex items-center gap-1.5">
                ⚡ Lightning Sic Bo & Dice (London Lounge)
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold border border-amber-500/30">
                UP TO 250x MULTIPLIER
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              3-Dice High-Energy Table • Small/Big (1:1) • Triples (180:1) • Lightning Strikes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Balance</div>
            <div className="font-mono-odds font-black text-emerald-400 text-sm">
              ${balance.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Shaker Glass Dome & Dice Arena */}
      <div className="relative rounded-2xl bg-gradient-to-b from-[#1a0f2e] via-[#100921] to-[#080411] border-2 border-purple-500/40 p-5 sm:p-6 shadow-2xl overflow-hidden">
        {/* Glow & Lighting */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-purple-600/15 blur-3xl pointer-events-none" />

        {/* Dice Dome Centerpiece */}
        <div className="flex flex-col items-center justify-center py-4 relative z-10">
          {/* Glass Dome Shaker Ring */}
          <div
            className={`relative w-48 sm:w-56 h-36 sm:h-40 rounded-full border-4 border-amber-400/60 bg-gradient-to-b from-purple-950/80 to-slate-950/90 shadow-[0_0_40px_rgba(168,85,247,0.25)] flex items-center justify-center p-4 transition-all ${
              isShaking ? 'animate-pulse ring-4 ring-amber-400/50 scale-105' : ''
            }`}
          >
            {/* Shaking Dice */}
            <div className="flex items-center justify-center gap-3">
              {dice.map((d, i) => (
                <div
                  key={i}
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white border-2 border-slate-300 shadow-2xl flex items-center justify-center text-3xl sm:text-4xl text-rose-600 font-bold select-none transform transition-transform ${
                    isShaking
                      ? i === 0
                        ? 'translate-y-2 rotate-12'
                        : i === 1
                        ? '-translate-y-2 -rotate-12'
                        : 'translate-y-1 rotate-6'
                      : 'hover:scale-105'
                  }`}
                >
                  {DICE_UNICODE[d]}
                </div>
              ))}
            </div>

            {/* Dome Reflection Overlay */}
            <div className="absolute inset-2 rounded-full border-t-2 border-white/20 pointer-events-none" />
          </div>

          {/* Sum & Outcome Pill */}
          <div className="mt-3 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-slate-950/90 border border-purple-500/40 text-xs font-mono-odds font-black text-amber-300 shadow-md">
              Total Sum: {isShaking ? '...' : currentSum}
            </span>
            <span className="px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/30 text-xs font-bold text-purple-200 uppercase font-mono-odds">
              {isShaking
                ? 'Shaking Tumbler...'
                : currentSum >= 11
                ? 'BIG (11-17)'
                : 'SMALL (4-10)'}
            </span>
          </div>
        </div>

        {/* Betting Felt Board */}
        <div className="space-y-3 mt-4 relative z-10">
          {/* Main Top Wagers: Small (4-10) & Big (11-17) & Any Triple */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* SMALL SPOT */}
            <button
              disabled={isShaking}
              onClick={() => placeBet('small')}
              className={`p-3.5 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 shadow-md relative ${
                bets['small']
                  ? 'bg-blue-600/30 border-blue-400 ring-2 ring-blue-400/50'
                  : 'bg-slate-950/70 border-blue-500/40 hover:bg-blue-950/50'
              }`}
            >
              {lightningSpots['small'] && (
                <span className="absolute top-1 right-1 px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 text-[10px] font-black animate-pulse flex items-center gap-0.5">
                  <Zap className="w-2.5 h-2.5 fill-slate-950" /> {lightningSpots['small']}x
                </span>
              )}
              <span className="text-base font-black text-blue-300">SMALL (4 - 10)</span>
              <span className="text-xs text-blue-200 font-mono-odds">Pays 1 : 1</span>
              {bets['small'] > 0 && (
                <div className="mt-1 px-3 py-0.5 rounded-full bg-blue-500 text-white font-mono-odds text-xs font-black">
                  ${bets['small']}
                </div>
              )}
            </button>

            {/* ANY TRIPLE */}
            <button
              disabled={isShaking}
              onClick={() => placeBet('triple_any')}
              className={`p-3.5 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 shadow-md relative ${
                bets['triple_any']
                  ? 'bg-amber-600/30 border-amber-400 ring-2 ring-amber-400/50'
                  : 'bg-slate-950/70 border-amber-500/40 hover:bg-amber-950/50'
              }`}
            >
              <span className="text-base font-black text-amber-300">ANY TRIPLE</span>
              <span className="text-xs text-amber-200 font-mono-odds">Pays 30 : 1</span>
              {bets['triple_any'] > 0 && (
                <div className="mt-1 px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono-odds text-xs font-black">
                  ${bets['triple_any']}
                </div>
              )}
            </button>

            {/* BIG SPOT */}
            <button
              disabled={isShaking}
              onClick={() => placeBet('big')}
              className={`p-3.5 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 shadow-md relative ${
                bets['big']
                  ? 'bg-rose-600/30 border-rose-400 ring-2 ring-rose-400/50'
                  : 'bg-slate-950/70 border-rose-500/40 hover:bg-rose-950/50'
              }`}
            >
              {lightningSpots['big'] && (
                <span className="absolute top-1 right-1 px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 text-[10px] font-black animate-pulse flex items-center gap-0.5">
                  <Zap className="w-2.5 h-2.5 fill-slate-950" /> {lightningSpots['big']}x
                </span>
              )}
              <span className="text-base font-black text-rose-300">BIG (11 - 17)</span>
              <span className="text-xs text-rose-200 font-mono-odds">Pays 1 : 1</span>
              {bets['big'] > 0 && (
                <div className="mt-1 px-3 py-0.5 rounded-full bg-rose-500 text-white font-mono-odds text-xs font-black">
                  ${bets['big']}
                </div>
              )}
            </button>
          </div>

          {/* Specific Triples Row (180:1 Jackpot) */}
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-purple-500/30 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-300 px-1">
              <span>Specific Triples (Pays 180:1 Mega Multiplier)</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((num) => {
                const spot = `triple_${num}`;
                const hasBet = bets[spot] > 0;
                return (
                  <button
                    key={num}
                    disabled={isShaking}
                    onClick={() => placeBet(spot)}
                    className={`py-2 px-1 rounded-lg border text-center transition-all ${
                      hasBet
                        ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                        : 'bg-purple-950/30 border-purple-500/30 text-slate-300 hover:bg-purple-900/40'
                    }`}
                  >
                    <div className="text-sm font-bold">{num}-{num}-{num}</div>
                    <div className="text-[10px] text-amber-400 font-mono-odds">180:1</div>
                    {hasBet && (
                      <div className="mt-0.5 text-[10px] font-black font-mono-odds text-white bg-amber-500 rounded px-1">
                        ${bets[spot]}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Specific Total Sums Grid (4 to 17) */}
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-purple-500/30 space-y-1.5">
            <div className="text-[11px] font-bold text-purple-300 px-1">
              Specific Sum Totals
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((sumVal) => {
                const spot = `sum_${sumVal}`;
                const hasBet = bets[spot] > 0;
                const pays =
                  sumVal === 4 || sumVal === 17
                    ? '60:1'
                    : sumVal === 5 || sumVal === 16
                    ? '30:1'
                    : sumVal === 6 || sumVal === 15
                    ? '18:1'
                    : sumVal === 7 || sumVal === 14
                    ? '12:1'
                    : sumVal === 8 || sumVal === 13
                    ? '8:1'
                    : '6:1';
                return (
                  <button
                    key={sumVal}
                    disabled={isShaking}
                    onClick={() => placeBet(spot)}
                    className={`py-1.5 px-1 rounded-lg border text-center transition-all ${
                      hasBet
                        ? 'bg-purple-500/40 border-purple-300 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-black font-mono-odds">{sumVal}</div>
                    <div className="text-[9px] text-purple-300 font-mono-odds">{pays}</div>
                    {hasBet && (
                      <div className="mt-0.5 text-[9px] font-black font-mono-odds text-slate-950 bg-purple-300 rounded">
                        ${bets[spot]}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single Dice Numbers (1 to 6) */}
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-purple-500/30 space-y-1.5">
            <div className="text-[11px] font-bold text-slate-300 px-1">
              Single Number Match (Pays 1:1 single, 2:1 double, 3:1 triple)
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((num) => {
                const spot = `single_${num}`;
                const hasBet = bets[spot] > 0;
                return (
                  <button
                    key={num}
                    disabled={isShaking}
                    onClick={() => placeBet(spot)}
                    className={`py-2 px-1 rounded-lg border text-center transition-all ${
                      hasBet
                        ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xl leading-none text-rose-500">{DICE_UNICODE[num]}</div>
                    <div className="text-[10px] font-bold text-slate-300 mt-1">Die {num}</div>
                    {hasBet && (
                      <div className="mt-0.5 text-[9px] font-black font-mono-odds text-slate-950 bg-emerald-400 rounded">
                        ${bets[spot]}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Win Banner */}
        {lastWin > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-amber-500/20 border border-amber-400/40 text-center animate-bounce">
            <span className="text-sm sm:text-base font-extrabold text-amber-300 font-display">
              🏆 DICE WINNER! WON +${lastWin.toFixed(2)}!
            </span>
          </div>
        )}
      </div>

      {/* Control Strip & Chips */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Chip Denominations */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider hidden sm:inline">
              Chip:
            </span>
            {CHIP_VALUES.map((val) => {
              const isSelected = selectedChip === val;
              return (
                <button
                  key={val}
                  onClick={() => {
                    sounds.playClick();
                    setSelectedChip(val);
                  }}
                  className={`w-10 h-10 rounded-full font-mono-odds font-extrabold text-xs transition-all flex items-center justify-center shadow-md transform ${
                    isSelected
                      ? 'scale-110 ring-2 ring-purple-400 bg-purple-500 text-white shadow-purple-500/30'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                  }`}
                >
                  ${val}
                </button>
              );
            })}
          </div>

          {/* Clear / Double */}
          <div className="flex items-center gap-2">
            <button
              disabled={isShaking || totalBetAmount === 0}
              onClick={clearBets}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-bold transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>

            <button
              disabled={isShaking || totalBetAmount === 0}
              onClick={doubleBets}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-purple-300 text-xs font-bold transition-colors"
            >
              2x Double
            </button>
          </div>
        </div>

        {/* Action Button & Total Stake */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div className="text-xs text-slate-300">
            Total Bet:{' '}
            <span className="font-mono-odds font-extrabold text-white text-sm">
              ${totalBetAmount}
            </span>
          </div>

          <button
            disabled={isShaking || totalBetAmount === 0}
            onClick={rollDice}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-amber-500 hover:from-purple-400 hover:to-amber-400 disabled:opacity-50 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-purple-500/20 transition-all flex items-center gap-2"
          >
            <Dice5 className="w-4 h-4" />
            <span>{isShaking ? 'Rolling Tumbler...' : 'ROLL SHAKER'}</span>
          </button>
        </div>
      </div>

      {/* Roll History Strip */}
      <div className="bg-slate-900/70 border border-slate-800 p-3.5 rounded-xl space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-purple-400" />
            <span>Recent Roll History</span>
          </span>
          <span className="text-[11px] text-slate-400 font-mono-odds">
            Last {rollHistory.length} rounds
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {rollHistory.map((item, i) => (
            <div
              key={i}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2 shrink-0 shadow-sm"
            >
              <span className="text-sm text-rose-500">
                {DICE_UNICODE[item.dice[0]]}{DICE_UNICODE[item.dice[1]]}{DICE_UNICODE[item.dice[2]]}
              </span>
              <span className="font-mono-odds text-xs font-bold text-amber-300">
                {item.sum}
              </span>
              <span className="text-[10px] text-slate-400 uppercase font-mono-odds">
                {item.sum >= 11 ? 'B' : 'S'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
