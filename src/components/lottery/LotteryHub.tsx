import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Trophy,
  Flame,
  RotateCcw,
  Play,
  CheckCircle2,
  Gift,
  Zap,
  Timer,
  Plus,
  Trash2,
} from 'lucide-react';
import { useBetting } from '../../context/BettingContext';
import { sounds } from '../../utils/audioEffects';
import { GameTopBar } from '../GameTopBar';

interface LotteryTicket {
  id: string;
  numbers: number[];
  powerball: number;
  cost: number;
}

interface ScratchTile {
  id: number;
  revealed: boolean;
  value: number;
}

export const LotteryHub: React.FC = () => {
  const { balance, playCasinoBet, creditCasinoWin, addToast, language } = useBetting();

  // Mode: Mega Ball Draw vs Instant Scratch Cards
  const [activeTab, setActiveTab] = useState<'megaball' | 'scratch'>('megaball');

  // Mega Ball State
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [selectedPowerball, setSelectedPowerball] = useState<number>(7);
  const [myTickets, setMyTickets] = useState<LotteryTicket[]>([
    { id: 'TKT-9281', numbers: [4, 12, 23, 31, 38, 45], powerball: 7, cost: 5 },
  ]);
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
  const [drawnPowerball, setDrawnPowerball] = useState<number | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawStep, setDrawStep] = useState<number>(0);
  const [jackpotAmount, setJackpotAmount] = useState<number>(1450820);

  // Scratch Card State
  const [scratchPrice, setScratchPrice] = useState<number>(5);
  const [scratchPurchased, setScratchPurchased] = useState<boolean>(false);
  const [scratchTiles, setScratchTiles] = useState<ScratchTile[]>([]);
  const [scratchWon, setScratchWon] = useState<number>(0);

  // Quick Pick
  const generateQuickPick = () => {
    sounds.playClick();
    const nums: number[] = [];
    while (nums.length < 6) {
      const r = Math.floor(Math.random() * 49) + 1;
      if (!nums.includes(r)) nums.push(r);
    }
    nums.sort((a, b) => a - b);
    setSelectedNumbers(nums);
    setSelectedPowerball(Math.floor(Math.random() * 15) + 1);
  };

  const toggleNumber = (num: number) => {
    sounds.playClick();
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(selectedNumbers.filter((n) => n !== num));
    } else {
      if (selectedNumbers.length < 6) {
        setSelectedNumbers([...selectedNumbers, num].sort((a, b) => a - b));
      } else {
        addToast('Limit Reached', 'You can only pick 6 regular lottery balls.', 'info');
      }
    }
  };

  const buyTicket = () => {
    if (selectedNumbers.length !== 6) {
      addToast('Incomplete Ticket', 'Please pick 6 numbers from the grid or use Quick Pick.', 'warning');
      return;
    }

    const cost = 5;
    if (cost > balance) {
      addToast('Insufficient Funds', 'Not enough balance to purchase lottery ticket.', 'warning');
      return;
    }

    if (!playCasinoBet(cost, 'MegaBall 6/49 Ticket')) {
      return;
    }

    sounds.playBetPlaced();
    const newTicket: LotteryTicket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      numbers: [...selectedNumbers],
      powerball: selectedPowerball,
      cost,
    };

    setMyTickets((prev) => [newTicket, ...prev]);
    setSelectedNumbers([]);
    addToast('Ticket Purchased!', `Ticket #${newTicket.id} added to next draw!`, 'success');
  };

  // Run Live Draw Simulation
  const startLiveDraw = () => {
    if (isDrawing) return;
    if (myTickets.length === 0) {
      addToast('No Tickets', 'Purchase at least one ticket to enter the live draw!', 'warning');
      return;
    }

    setIsDrawing(true);
    setDrawnNumbers([]);
    setDrawnPowerball(null);
    setDrawStep(0);

    const winningPool: number[] = [];
    while (winningPool.length < 6) {
      const r = Math.floor(Math.random() * 49) + 1;
      if (!winningPool.includes(r)) winningPool.push(r);
    }
    const winningPb = Math.floor(Math.random() * 15) + 1;

    // Sequential reveal
    winningPool.forEach((num, index) => {
      setTimeout(() => {
        sounds.playBallDrop();
        setDrawnNumbers((prev) => [...prev, num]);
        setDrawStep(index + 1);
      }, (index + 1) * 700);
    });

    // Reveal Powerball last
    setTimeout(() => {
      sounds.playBallDrop();
      setDrawnPowerball(winningPb);
      setDrawStep(7);
      setIsDrawing(false);

      // Evaluate tickets
      let totalWinnings = 0;
      myTickets.forEach((tkt) => {
        const matches = tkt.numbers.filter((n) => winningPool.includes(n)).length;
        const pbMatch = tkt.powerball === winningPb;

        let prize = 0;
        if (matches === 6) prize += 500000;
        else if (matches === 5) prize += 2500;
        else if (matches === 4) prize += 150;
        else if (matches === 3) prize += 20;

        if (pbMatch) prize += 15;
        totalWinnings += prize;
      });

      if (totalWinnings > 0) {
        creditCasinoWin(totalWinnings, 'MegaBall Lottery Draw', totalWinnings / (myTickets.length * 5));
        sounds.playWin();
        confetti({ particleCount: 100, spread: 80 });
        addToast('LOTTERY WINNER! 🎉', `You won $${totalWinnings.toFixed(2)} in this draw!`, 'win');
      } else {
        addToast('Draw Finished', 'No winning matches this round. Better luck next draw!', 'info');
      }
    }, 7 * 700 + 400);
  };

  // Instant Scratch Card Logic
  const buyScratchCard = () => {
    if (scratchPrice > balance) {
      addToast('Insufficient Funds', 'Not enough balance for scratch card.', 'warning');
      return;
    }

    if (!playCasinoBet(scratchPrice, 'Diamond Scratch & Win')) {
      return;
    }

    sounds.playClick();
    setScratchPurchased(true);
    setScratchWon(0);

    // Generate 9 tiles with hidden prizes
    const prizeOptions = [5, 10, 20, 50, 100, 500];
    const isWinner = Math.random() < 0.45; // 45% win rate
    const chosenWinPrize = prizeOptions[Math.floor(Math.random() * 3)]; // lower prize weighted

    const tiles: ScratchTile[] = [];
    if (isWinner) {
      // 3 tiles match
      for (let i = 0; i < 3; i++) {
        tiles.push({ id: i, revealed: false, value: chosenWinPrize });
      }
      for (let i = 3; i < 9; i++) {
        const otherPrize = prizeOptions.filter((p) => p !== chosenWinPrize)[i % (prizeOptions.length - 1)];
        tiles.push({ id: i, revealed: false, value: otherPrize });
      }
    } else {
      // No 3 matches
      for (let i = 0; i < 9; i++) {
        tiles.push({ id: i, revealed: false, value: prizeOptions[i % prizeOptions.length] });
      }
    }

    // Shuffle tiles
    tiles.sort(() => Math.random() - 0.5);
    setScratchTiles(tiles);
    addToast('Card Ready', 'Click or scratch the tiles to reveal prizes!', 'info');
  };

  const revealTile = (tileId: number) => {
    if (!scratchPurchased) return;
    sounds.playBallDrop();

    const updated = scratchTiles.map((t) => (t.id === tileId ? { ...t, revealed: true } : t));
    setScratchTiles(updated);

    // Check if all revealed
    const revealedTiles = updated.filter((t) => t.revealed);
    if (revealedTiles.length === 9) {
      checkScratchWin(updated);
    }
  };

  const scratchAllTiles = () => {
    if (!scratchPurchased) return;
    sounds.playBallDrop();
    const updated = scratchTiles.map((t) => ({ ...t, revealed: true }));
    setScratchTiles(updated);
    checkScratchWin(updated);
  };

  const checkScratchWin = (tiles: ScratchTile[]) => {
    const counts: Record<number, number> = {};
    tiles.forEach((t) => {
      counts[t.value] = (counts[t.value] || 0) + 1;
    });

    let winPrize = 0;
    Object.entries(counts).forEach(([val, count]) => {
      if (count >= 3) {
        winPrize = Number(val);
      }
    });

    if (winPrize > 0) {
      setScratchWon(winPrize);
      creditCasinoWin(winPrize, 'Diamond Scratch & Win', winPrize / scratchPrice);
      sounds.playWin();
      confetti({ particleCount: 70, spread: 60 });
      addToast('SCRATCH WINNER! 💎', `Matched 3 of $${winPrize}! Paid $${winPrize.toFixed(2)}`, 'win');
    } else {
      addToast('No Match', 'Try another card for the $500 Top Prize!', 'info');
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Game Top Navigation Bar */}
      <GameTopBar
        currentGameTitle={language === 'bn' ? 'ঢাকা কোটিপতি লটারি ও স্ক্র্যাচ' : 'Lottery & Scratch Cards'}
        gameIcon={<span className="text-xl">🎟️</span>}
        badge="INSTANT WIN"
      />

      {/* Top Header & Mode Switcher */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center text-xl shadow-lg shadow-amber-500/20">
            🎟️
          </div>
          <div>
            <h1 className="text-lg font-bold text-white font-display flex items-center gap-2">
              <span>ApexBet Lottery & Instant Wins</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-500/20 text-rose-400 border border-rose-500/30">
                LIVE
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              MegaBall 6/49 Jackpots & Instant Cash Scratch Cards
            </p>
          </div>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('megaball')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'megaball'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            MegaBall 6/49
          </button>
          <button
            onClick={() => setActiveTab('scratch')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'scratch'
                ? 'bg-rose-500 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Instant Scratch & Win
          </button>
        </div>
      </div>

      {activeTab === 'megaball' ? (
        <div className="space-y-4">
          {/* Mega Jackpot Ticker Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-950 via-slate-950 to-rose-950 border-2 border-amber-500/30 p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center md:text-left">
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400 flex items-center justify-center md:justify-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                ESTIMATED MEGA JACKPOT
              </span>
              <div className="text-3xl sm:text-5xl font-extrabold font-mono-odds text-white tracking-tight">
                ${jackpotAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-slate-400">Next Live Simulation Draw: Every 60 seconds</p>
            </div>

            <button
              disabled={isDrawing || myTickets.length === 0}
              onClick={startLiveDraw}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 font-black text-sm uppercase tracking-wider flex items-center gap-2 shadow-xl shadow-rose-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isDrawing ? 'DRAW IN PROGRESS...' : 'START LIVE DRAW'}</span>
            </button>
          </div>

          {/* Live Drawn Balls Display Stage */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {isDrawing ? '🔴 LIVE TUMBLER ROLLING...' : 'LATEST DRAWN NUMBERS'}
            </span>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 min-h-[60px]">
              {drawnNumbers.length === 0 && !drawnPowerball ? (
                <p className="text-xs text-slate-500 italic">
                  Press "Start Live Draw" to spin the tumbler and reveal balls!
                </p>
              ) : (
                <>
                  {drawnNumbers.map((num, i) => (
                    <div
                      key={i}
                      className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 font-mono-odds font-black text-lg flex items-center justify-center shadow-lg ring-2 ring-amber-200 animate-bounce"
                    >
                      {num}
                    </div>
                  ))}
                  {drawnPowerball && (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white font-mono-odds font-black text-lg flex items-center justify-center shadow-lg ring-2 ring-rose-300 animate-bounce">
                      ★ {drawnPowerball}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* 2-Column Grid: Ticket Picker on Left, Active Tickets on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Ticket Picker (8 cols) */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white font-display">
                    Pick 6 Numbers (1 - 49)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Selected: {selectedNumbers.length}/6
                  </p>
                </div>

                <button
                  onClick={generateQuickPick}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <span>🎲</span>
                  <span>Quick Lucky Pick</span>
                </button>
              </div>

              {/* Number Grid 1-49 */}
              <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
                {Array.from({ length: 49 }, (_, i) => i + 1).map((num) => {
                  const isSelected = selectedNumbers.includes(num);
                  return (
                    <button
                      key={num}
                      onClick={() => toggleNumber(num)}
                      className={`h-9 rounded-lg font-mono-odds font-bold text-xs transition-all flex items-center justify-center ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950 ring-2 ring-white scale-105 shadow-md'
                          : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              {/* Mega Powerball Selector */}
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
                    <span>★</span> Pick 1 Mega Powerball (1 - 15)
                  </span>
                  <span className="text-xs font-mono-odds text-slate-400">
                    Ball #{selectedPowerball}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: 15 }, (_, i) => i + 1).map((pb) => (
                    <button
                      key={pb}
                      onClick={() => {
                        sounds.playClick();
                        setSelectedPowerball(pb);
                      }}
                      className={`w-8 h-8 rounded-full font-mono-odds font-bold text-xs transition-all flex items-center justify-center ${
                        selectedPowerball === pb
                          ? 'bg-rose-500 text-white ring-2 ring-white shadow-md scale-105'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {pb}
                    </button>
                  ))}
                </div>
              </div>

              {/* Buy Button */}
              <div className="pt-2 flex items-center justify-between">
                <div className="text-xs text-slate-400">
                  Ticket Price: <span className="font-mono-odds font-bold text-white">$5.00</span>
                </div>

                <button
                  disabled={selectedNumbers.length !== 6 || balance < 5}
                  onClick={buyTicket}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  ADD TICKET ($5.00)
                </button>
              </div>
            </div>

            {/* Active Purchased Tickets (4 cols) */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  My Active Tickets ({myTickets.length})
                </h3>
                {myTickets.length > 0 && (
                  <button
                    onClick={() => setMyTickets([])}
                    className="text-[10px] text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {myTickets.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">
                  No tickets purchased yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                  {myTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono-odds font-bold text-amber-400">
                          {ticket.id}
                        </span>
                        <span>$5.00</span>
                      </div>

                      <div className="flex items-center gap-1 overflow-x-auto">
                        {ticket.numbers.map((n) => {
                          const isMatch = drawnNumbers.includes(n);
                          return (
                            <span
                              key={n}
                              className={`w-6 h-6 rounded-full flex items-center justify-center font-mono-odds font-bold text-[11px] ${
                                isMatch
                                  ? 'bg-emerald-500 text-slate-950 ring-2 ring-emerald-300 animate-pulse'
                                  : 'bg-slate-800 text-slate-200'
                              }`}
                            >
                              {n}
                            </span>
                          );
                        })}
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-mono-odds font-bold text-[11px] ${
                            drawnPowerball === ticket.powerball
                              ? 'bg-rose-500 text-white ring-2 ring-rose-300 animate-pulse'
                              : 'bg-rose-950 text-rose-300 border border-rose-800'
                          }`}
                        >
                          ★{ticket.powerball}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Prize Tier Guide */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[10px] space-y-1 text-slate-400 font-mono-odds">
                <div className="font-bold text-slate-300 uppercase">Payout Tiers:</div>
                <div className="flex justify-between">
                  <span>Match 6 Numbers:</span>
                  <span className="text-amber-400 font-bold">$500,000</span>
                </div>
                <div className="flex justify-between">
                  <span>Match 5 Numbers:</span>
                  <span className="text-amber-400 font-bold">$2,500</span>
                </div>
                <div className="flex justify-between">
                  <span>Match 4 Numbers:</span>
                  <span className="text-slate-200">$150</span>
                </div>
                <div className="flex justify-between">
                  <span>Match 3 Numbers:</span>
                  <span className="text-slate-200">$20</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Instant Scratch & Win View */
        <div className="space-y-4 max-w-2xl mx-auto">
          <div className="bg-gradient-to-b from-rose-950 via-slate-900 to-slate-950 border-2 border-rose-500/30 rounded-3xl p-6 shadow-2xl space-y-6 text-center">
            <div className="space-y-1">
              <span className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold uppercase tracking-wider">
                Instant Win Scratch Card
              </span>
              <h2 className="text-2xl font-black text-white font-display">
                Diamond Fortune 777
              </h2>
              <p className="text-xs text-slate-400">
                Match 3 identical cash values to win instantly! Top Prize: $500.00
              </p>
            </div>

            {/* Scratch Grid: 3x3 */}
            <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto p-4 bg-slate-950/80 rounded-2xl border border-slate-800 shadow-inner">
              {scratchTiles.length === 0 ? (
                Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 rounded-xl bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 border border-amber-500/40 flex items-center justify-center text-amber-200 text-2xl font-bold shadow-lg"
                  >
                    💎
                  </div>
                ))
              ) : (
                scratchTiles.map((tile) => (
                  <button
                    key={tile.id}
                    disabled={tile.revealed}
                    onClick={() => revealTile(tile.id)}
                    className={`h-24 rounded-xl font-mono-odds font-black text-base transition-all flex flex-col items-center justify-center relative shadow-lg ${
                      tile.revealed
                        ? 'bg-gradient-to-b from-slate-800 to-slate-900 text-emerald-400 border border-emerald-500/40'
                        : 'bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 hover:from-amber-500 hover:to-amber-800 text-amber-200 border border-amber-500/40 cursor-pointer active:scale-95'
                    }`}
                  >
                    {tile.revealed ? (
                      <span className="text-lg">${tile.value}</span>
                    ) : (
                      <>
                        <span className="text-2xl">💎</span>
                        <span className="text-[9px] uppercase tracking-wider text-amber-200/70">
                          SCRATCH
                        </span>
                      </>
                    )}
                  </button>
                ))
              )}
            </div>

            {scratchWon > 0 && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-sm animate-bounce">
                🎉 Congratulations! You won ${scratchWon.toFixed(2)}!
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-center gap-3">
              {scratchPurchased ? (
                <button
                  onClick={scratchAllTiles}
                  className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Scratch All Tiles
                </button>
              ) : null}

              <button
                disabled={scratchPrice > balance}
                onClick={buyScratchCard}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {scratchPurchased ? 'BUY NEW CARD ($5.00)' : 'BUY SCRATCH CARD ($5.00)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
