import React, { useState } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Trophy,
  History,
  ShieldCheck,
  ChevronRight,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBetting } from '../../context/BettingContext';
import { sounds } from '../../utils/audioEffects';

interface Card {
  rank: string;
  suit: '♠' | '♥' | '♦' | '♣';
  value: number;
}

const SUITS: ('♠' | '♥' | '♦' | '♣')[] = ['♠', '♥', '♦', '♣'];
const RANKS = [
  { rank: 'A', value: 1 },
  { rank: '2', value: 2 },
  { rank: '3', value: 3 },
  { rank: '4', value: 4 },
  { rank: '5', value: 5 },
  { rank: '6', value: 6 },
  { rank: '7', value: 7 },
  { rank: '8', value: 8 },
  { rank: '9', value: 9 },
  { rank: '10', value: 0 },
  { rank: 'J', value: 0 },
  { rank: 'Q', value: 0 },
  { rank: 'K', value: 0 },
];

function drawCard(): Card {
  const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
  const item = RANKS[Math.floor(Math.random() * RANKS.length)];
  return { rank: item.rank, suit, value: item.value };
}

function calculateScore(cards: Card[]): number {
  const sum = cards.reduce((acc, c) => acc + c.value, 0);
  return sum % 10;
}

type BetArea = 'player' | 'banker' | 'tie' | 'p_pair' | 'b_pair';

interface Props {
  onBack: () => void;
}

const CHIP_VALUES = [1, 5, 25, 50, 100, 500];

export const BaccaratGame: React.FC<Props> = ({ onBack }) => {
  const { balance, playCasinoBet, creditCasinoWin, addToast, isMuted, toggleMute } = useBetting();

  const [selectedChip, setSelectedChip] = useState<number>(25);
  const [bets, setBets] = useState<Record<BetArea, number>>({
    player: 0,
    banker: 0,
    tie: 0,
    p_pair: 0,
    b_pair: 0,
  });

  const [playerCards, setPlayerCards] = useState<Card[]>([]);
  const [bankerCards, setBankerCards] = useState<Card[]>([]);
  const [gameStage, setGameStage] = useState<'betting' | 'dealing' | 'settled'>('betting');
  const [statusMessage, setStatusMessage] = useState<string>('Place your bets on Player, Banker or Tie');
  const [lastWinAmount, setLastWinAmount] = useState<number>(0);
  const [historyRoadmap, setHistoryRoadmap] = useState<Array<'P' | 'B' | 'T'>>([
    'B', 'B', 'P', 'B', 'P', 'P', 'T', 'B', 'P', 'B', 'B', 'P'
  ]);

  const totalBetAmount = (Object.values(bets) as number[]).reduce((a: number, b: number) => a + b, 0);

  const placeBet = (area: BetArea) => {
    if (gameStage === 'dealing') return;
    if (totalBetAmount + selectedChip > balance) {
      addToast('Insufficient Funds', 'Not enough balance for this chip.', 'warning');
      return;
    }
    sounds.playClick();
    setBets((prev) => ({
      ...prev,
      [area]: (prev[area] || 0) + selectedChip,
    }));
  };

  const clearBets = () => {
    if (gameStage === 'dealing') return;
    sounds.playClick();
    setBets({ player: 0, banker: 0, tie: 0, p_pair: 0, b_pair: 0 });
  };

  const doubleBets = () => {
    if (gameStage === 'dealing') return;
    if (totalBetAmount * 2 > balance) {
      addToast('Insufficient Balance', 'Cannot double: exceeds balance.', 'warning');
      return;
    }
    sounds.playClick();
    setBets((prev) => ({
      player: prev.player * 2,
      banker: prev.banker * 2,
      tie: prev.tie * 2,
      p_pair: prev.p_pair * 2,
      b_pair: prev.b_pair * 2,
    }));
  };

  const dealHand = async () => {
    if (totalBetAmount <= 0) {
      addToast('Place a Bet', 'Place at least one bet on Player, Banker or Tie to deal.', 'warning');
      return;
    }

    const ok = playCasinoBet(totalBetAmount, 'Speed Baccarat VIP');
    if (!ok) return;

    setGameStage('dealing');
    setStatusMessage('Dealing initial cards...');
    setLastWinAmount(0);

    // Initial 2 cards each
    const p1 = drawCard();
    const b1 = drawCard();
    const p2 = drawCard();
    const b2 = drawCard();

    setPlayerCards([p1]);
    setBankerCards([]);
    sounds.playBetPlaced();

    await new Promise((r) => setTimeout(r, 450));
    setBankerCards([b1]);
    sounds.playBetPlaced();

    await new Promise((r) => setTimeout(r, 450));
    setPlayerCards([p1, p2]);
    sounds.playBetPlaced();

    await new Promise((r) => setTimeout(r, 450));
    const initialBanker = [b1, b2];
    setBankerCards(initialBanker);
    sounds.playBetPlaced();

    await new Promise((r) => setTimeout(r, 550));

    let pHand = [p1, p2];
    let bHand = [b1, b2];

    const pScoreInitial = calculateScore(pHand);
    const bScoreInitial = calculateScore(bHand);

    // Check Naturals (8 or 9)
    if (pScoreInitial >= 8 || bScoreInitial >= 8) {
      setStatusMessage(
        pScoreInitial >= 8 && bScoreInitial >= 8
          ? 'Dual Natural 8/9!'
          : pScoreInitial >= 8
          ? `Natural ${pScoreInitial} for Player!`
          : `Natural ${bScoreInitial} for Banker!`
      );
    } else {
      // Third Card Rules
      let playerDrewThird = false;
      let playerThirdCard: Card | null = null;

      // Player rules: 0-5 draws, 6-7 stands
      if (pScoreInitial <= 5) {
        setStatusMessage('Player draws 3rd card...');
        await new Promise((r) => setTimeout(r, 600));
        playerThirdCard = drawCard();
        pHand = [...pHand, playerThirdCard];
        setPlayerCards(pHand);
        playerDrewThird = true;
        sounds.playBetPlaced();
        await new Promise((r) => setTimeout(r, 600));
      }

      // Banker rules
      const bScoreCurrent = calculateScore(bHand);
      let bankerMustDraw = false;

      if (!playerDrewThird) {
        // Player stood on 6 or 7
        if (bScoreCurrent <= 5) {
          bankerMustDraw = true;
        }
      } else if (playerThirdCard) {
        // Standard tableau
        const p3Val = playerThirdCard.value;
        if (bScoreCurrent <= 2) bankerMustDraw = true;
        else if (bScoreCurrent === 3 && p3Val !== 8) bankerMustDraw = true;
        else if (bScoreCurrent === 4 && p3Val >= 2 && p3Val <= 7) bankerMustDraw = true;
        else if (bScoreCurrent === 5 && p3Val >= 4 && p3Val <= 7) bankerMustDraw = true;
        else if (bScoreCurrent === 6 && (p3Val === 6 || p3Val === 7)) bankerMustDraw = true;
      }

      if (bankerMustDraw) {
        setStatusMessage('Banker draws 3rd card...');
        await new Promise((r) => setTimeout(r, 600));
        const b3 = drawCard();
        bHand = [...bHand, b3];
        setBankerCards(bHand);
        sounds.playBetPlaced();
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    // Final Outcome Evaluation
    const finalPlayer = calculateScore(pHand);
    const finalBanker = calculateScore(bHand);

    let roundOutcome: 'P' | 'B' | 'T';
    let summaryText = '';

    if (finalPlayer > finalBanker) {
      roundOutcome = 'P';
      summaryText = `PLAYER WINS with ${finalPlayer} vs ${finalBanker}!`;
    } else if (finalBanker > finalPlayer) {
      roundOutcome = 'B';
      summaryText = `BANKER WINS with ${finalBanker} vs ${finalPlayer}!`;
    } else {
      roundOutcome = 'T';
      summaryText = `TIE HAND! Both hold ${finalPlayer}!`;
    }

    // Pair checks on first 2 cards
    const isPPair = p1.rank === p2.rank;
    const isBPair = b1.rank === b2.rank;

    // Payout calculation
    let totalWin = 0;
    if (roundOutcome === 'P' && bets.player > 0) {
      totalWin += bets.player * 2; // 1:1
    }
    if (roundOutcome === 'B' && bets.banker > 0) {
      totalWin += bets.banker * 1.95; // 0.95:1 (5% commission)
    }
    if (roundOutcome === 'T' && bets.tie > 0) {
      totalWin += bets.tie * 9; // 8:1 payout + original stake
    } else if (roundOutcome === 'T') {
      // In Baccarat, if Tie occurs, Player and Banker bets push (returned)
      totalWin += bets.player + bets.banker;
    }

    if (isPPair && bets.p_pair > 0) {
      totalWin += bets.p_pair * 12; // 11:1
    }
    if (isBPair && bets.b_pair > 0) {
      totalWin += bets.b_pair * 12; // 11:1
    }

    setHistoryRoadmap((prev) => [roundOutcome, ...prev.slice(0, 19)]);
    setStatusMessage(summaryText);
    setGameStage('settled');

    if (totalWin > 0) {
      setLastWinAmount(totalWin);
      creditCasinoWin(totalWin, 'Speed Baccarat VIP', totalWin / (totalBetAmount || 1));
      sounds.playWin();
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 },
      });
      addToast('Baccarat Winner! 👑', `Credited $${totalWin.toFixed(2)} to balance!`, 'win');
    }
  };

  const pScore = calculateScore(playerCards);
  const bScore = calculateScore(bankerCards);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Bar */}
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
                👑 Speed Baccarat VIP (Macau Studio)
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                LIVE DEALER
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Natural 8/9 rules • 5% Banker Commission • 8:1 Tie • 11:1 Pairs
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

      {/* Main Felt Arena */}
      <div className="relative rounded-2xl bg-gradient-to-b from-[#0b3323] via-[#082419] to-[#04120c] border-2 border-amber-500/40 p-4 sm:p-6 shadow-2xl overflow-hidden">
        {/* Decorative Macau Velvet Felt Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px]" />

        {/* Live Dealer Indicator & Status Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-emerald-500/20 relative z-10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono-odds">
              Table #BC-8 • Chloe T. Dealing
            </span>
          </div>
          <div className="px-3 py-1 rounded-full bg-slate-950/80 border border-amber-500/30 text-xs font-bold text-center text-amber-300 shadow-md">
            {statusMessage}
          </div>
        </div>

        {/* Card Hands Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6 relative z-10">
          {/* PLAYER HAND */}
          <div className="bg-blue-950/40 border border-blue-500/40 rounded-xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />
                <span className="text-sm font-black text-blue-300 tracking-wider">PLAYER</span>
              </div>
              <div className="px-2.5 py-0.5 rounded-full bg-blue-900/60 border border-blue-400/40 text-xs font-mono-odds font-extrabold text-blue-200">
                Score: {playerCards.length > 0 ? pScore : '-'}
              </div>
            </div>

            {/* Cards Container */}
            <div className="flex items-center justify-center gap-3 min-h-[110px]">
              {playerCards.length === 0 ? (
                <div className="text-xs text-blue-400/60 font-medium">Waiting for deal...</div>
              ) : (
                playerCards.map((card, idx) => {
                  const isRed = card.suit === '♥' || card.suit === '♦';
                  return (
                    <div
                      key={idx}
                      className="w-16 h-24 rounded-lg bg-white border border-slate-300 shadow-xl flex flex-col justify-between p-2 transform hover:-translate-y-1 transition-transform animate-fadeIn select-none"
                    >
                      <div className={`text-xs font-extrabold ${isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                        {card.rank}
                      </div>
                      <div className={`text-2xl text-center ${isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                        {card.suit}
                      </div>
                      <div className={`text-xs font-extrabold text-right ${isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                        {card.rank}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* BANKER HAND */}
          <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                <span className="text-sm font-black text-rose-300 tracking-wider">BANKER</span>
              </div>
              <div className="px-2.5 py-0.5 rounded-full bg-rose-900/60 border border-rose-400/40 text-xs font-mono-odds font-extrabold text-rose-200">
                Score: {bankerCards.length > 0 ? bScore : '-'}
              </div>
            </div>

            {/* Cards Container */}
            <div className="flex items-center justify-center gap-3 min-h-[110px]">
              {bankerCards.length === 0 ? (
                <div className="text-xs text-rose-400/60 font-medium">Waiting for deal...</div>
              ) : (
                bankerCards.map((card, idx) => {
                  const isRed = card.suit === '♥' || card.suit === '♦';
                  return (
                    <div
                      key={idx}
                      className="w-16 h-24 rounded-lg bg-white border border-slate-300 shadow-xl flex flex-col justify-between p-2 transform hover:-translate-y-1 transition-transform animate-fadeIn select-none"
                    >
                      <div className={`text-xs font-extrabold ${isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                        {card.rank}
                      </div>
                      <div className={`text-2xl text-center ${isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                        {card.suit}
                      </div>
                      <div className={`text-xs font-extrabold text-right ${isRed ? 'text-rose-600' : 'text-slate-900'}`}>
                        {card.rank}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Betting Felt Layout */}
        <div className="space-y-3 relative z-10">
          {/* Main 3 spots: Player (1:1), Tie (8:1), Banker (0.95:1) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* PLAYER SPOT */}
            <button
              disabled={gameStage === 'dealing'}
              onClick={() => placeBet('player')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 shadow-md relative overflow-hidden ${
                bets.player > 0
                  ? 'bg-blue-600/30 border-blue-400 ring-2 ring-blue-400/50'
                  : 'bg-blue-950/40 border-blue-600/40 hover:bg-blue-900/40'
              }`}
            >
              <span className="text-base font-black text-blue-300 tracking-wider">PLAYER</span>
              <span className="text-xs font-bold text-blue-200 font-mono-odds">Pays 1 : 1</span>
              {bets.player > 0 && (
                <div className="mt-1 px-3 py-0.5 rounded-full bg-blue-500 text-white font-mono-odds text-xs font-black shadow-lg">
                  ${bets.player}
                </div>
              )}
            </button>

            {/* TIE SPOT */}
            <button
              disabled={gameStage === 'dealing'}
              onClick={() => placeBet('tie')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 shadow-md relative overflow-hidden ${
                bets.tie > 0
                  ? 'bg-emerald-600/30 border-emerald-400 ring-2 ring-emerald-400/50'
                  : 'bg-emerald-950/40 border-emerald-600/40 hover:bg-emerald-900/40'
              }`}
            >
              <span className="text-base font-black text-emerald-300 tracking-wider">TIE</span>
              <span className="text-xs font-bold text-emerald-200 font-mono-odds">Pays 8 : 1</span>
              {bets.tie > 0 && (
                <div className="mt-1 px-3 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-mono-odds text-xs font-black shadow-lg">
                  ${bets.tie}
                </div>
              )}
            </button>

            {/* BANKER SPOT */}
            <button
              disabled={gameStage === 'dealing'}
              onClick={() => placeBet('banker')}
              className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 shadow-md relative overflow-hidden ${
                bets.banker > 0
                  ? 'bg-rose-600/30 border-rose-400 ring-2 ring-rose-400/50'
                  : 'bg-rose-950/40 border-rose-600/40 hover:bg-rose-900/40'
              }`}
            >
              <span className="text-base font-black text-rose-300 tracking-wider">BANKER</span>
              <span className="text-xs font-bold text-rose-200 font-mono-odds">Pays 0.95 : 1</span>
              {bets.banker > 0 && (
                <div className="mt-1 px-3 py-0.5 rounded-full bg-rose-500 text-white font-mono-odds text-xs font-black shadow-lg">
                  ${bets.banker}
                </div>
              )}
            </button>
          </div>

          {/* Side Bets: Player Pair & Banker Pair */}
          <div className="grid grid-cols-2 gap-3">
            <button
              disabled={gameStage === 'dealing'}
              onClick={() => placeBet('p_pair')}
              className={`p-2.5 rounded-lg border transition-all flex items-center justify-between px-4 ${
                bets.p_pair > 0
                  ? 'bg-blue-900/40 border-blue-400 text-blue-200'
                  : 'bg-slate-950/60 border-slate-700/60 text-slate-300 hover:bg-slate-900/60'
              }`}
            >
              <div className="text-left">
                <div className="text-xs font-bold">Player Pair</div>
                <div className="text-[10px] text-blue-400 font-mono-odds font-semibold">11 : 1 Payout</div>
              </div>
              {bets.p_pair > 0 && (
                <span className="px-2 py-0.5 rounded bg-blue-500 text-white font-mono-odds text-xs font-black">
                  ${bets.p_pair}
                </span>
              )}
            </button>

            <button
              disabled={gameStage === 'dealing'}
              onClick={() => placeBet('b_pair')}
              className={`p-2.5 rounded-lg border transition-all flex items-center justify-between px-4 ${
                bets.b_pair > 0
                  ? 'bg-rose-900/40 border-rose-400 text-rose-200'
                  : 'bg-slate-950/60 border-slate-700/60 text-slate-300 hover:bg-slate-900/60'
              }`}
            >
              <div className="text-left">
                <div className="text-xs font-bold">Banker Pair</div>
                <div className="text-[10px] text-rose-400 font-mono-odds font-semibold">11 : 1 Payout</div>
              </div>
              {bets.b_pair > 0 && (
                <span className="px-2 py-0.5 rounded bg-rose-500 text-white font-mono-odds text-xs font-black">
                  ${bets.b_pair}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Win Banner */}
        {lastWinAmount > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-amber-500/20 via-emerald-500/20 to-amber-500/20 border border-amber-400/40 text-center animate-bounce">
            <span className="text-sm sm:text-base font-extrabold text-amber-300 font-display">
              🏆 CONGRATULATIONS! WON +${lastWinAmount.toFixed(2)}!
            </span>
          </div>
        )}
      </div>

      {/* Control Strip & Chip Selector */}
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
                      ? 'scale-110 ring-2 ring-amber-400 bg-amber-500 text-slate-950 shadow-amber-500/30'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                  }`}
                >
                  ${val}
                </button>
              );
            })}
          </div>

          {/* Quick Clear / Double */}
          <div className="flex items-center gap-2">
            <button
              disabled={gameStage === 'dealing' || totalBetAmount === 0}
              onClick={clearBets}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-bold transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>

            <button
              disabled={gameStage === 'dealing' || totalBetAmount === 0}
              onClick={doubleBets}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 text-xs font-bold transition-colors"
            >
              2x Double
            </button>
          </div>
        </div>

        {/* Action Button & Total Stake */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div className="text-xs text-slate-300">
            Total Wager:{' '}
            <span className="font-mono-odds font-extrabold text-white text-sm">
              ${totalBetAmount}
            </span>
          </div>

          <button
            disabled={gameStage === 'dealing' || totalBetAmount === 0}
            onClick={dealHand}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500 hover:from-amber-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{gameStage === 'dealing' ? 'Dealing...' : 'DEAL HAND'}</span>
          </button>
        </div>
      </div>

      {/* Macau Bead Plate Shoe History */}
      <div className="bg-slate-900/70 border border-slate-800 p-3.5 rounded-xl space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span>Shoe Bead Plate Roadmap</span>
          </span>
          <div className="flex items-center gap-3 text-[11px] font-mono-odds">
            <span className="text-blue-400 font-bold">
              Player: {historyRoadmap.filter((r) => r === 'P').length}
            </span>
            <span className="text-rose-400 font-bold">
              Banker: {historyRoadmap.filter((r) => r === 'B').length}
            </span>
            <span className="text-emerald-400 font-bold">
              Tie: {historyRoadmap.filter((r) => r === 'T').length}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {historyRoadmap.map((item, i) => {
            const isP = item === 'P';
            const isB = item === 'B';
            return (
              <div
                key={i}
                className={`w-7 h-7 rounded-full flex items-center justify-center font-mono-odds text-xs font-black shrink-0 shadow-sm ${
                  isP
                    ? 'bg-blue-600 text-white'
                    : isB
                    ? 'bg-rose-600 text-white'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {item}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
