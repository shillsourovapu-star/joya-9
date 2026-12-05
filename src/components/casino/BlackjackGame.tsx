import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Trophy,
  ShieldAlert,
  Flame,
} from 'lucide-react';
import { useBetting } from '../../context/BettingContext';
import { sounds } from '../../utils/audioEffects';

interface Card {
  suit: '♠' | '♥' | '♦' | '♣';
  value: string;
  num: number;
}

const SUITS: ('♠' | '♥' | '♦' | '♣')[] = ['♠', '♥', '♦', '♣'];
const VALUES = [
  { value: '2', num: 2 },
  { value: '3', num: 3 },
  { value: '4', num: 4 },
  { value: '5', num: 5 },
  { value: '6', num: 6 },
  { value: '7', num: 7 },
  { value: '8', num: 8 },
  { value: '9', num: 9 },
  { value: '10', num: 10 },
  { value: 'J', num: 10 },
  { value: 'Q', num: 10 },
  { value: 'K', num: 10 },
  { value: 'A', num: 11 },
];

const drawRandomCard = (): Card => {
  const suit = SUITS[Math.floor(Math.random() * SUITS.length)];
  const item = VALUES[Math.floor(Math.random() * VALUES.length)];
  return { suit, value: item.value, num: item.num };
};

const calculateHandScore = (hand: Card[]): { score: number; isBust: boolean; isBlackjack: boolean } => {
  let total = 0;
  let aces = 0;

  for (const card of hand) {
    if (card.value === 'A') {
      aces += 1;
      total += 11;
    } else {
      total += card.num;
    }
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  const isBlackjack = hand.length === 2 && total === 21;
  const isBust = total > 21;

  return { score: total, isBust, isBlackjack };
};

export const BlackjackGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { balance, playCasinoBet, creditCasinoWin, addToast } = useBetting();

  const [stake, setStake] = useState<number>(20);
  const [gameState, setGameState] = useState<'betting' | 'playing' | 'dealer_turn' | 'ended'>('betting');
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [resultMessage, setResultMessage] = useState<string>('');
  const [winPayout, setWinPayout] = useState<number>(0);

  const startNewDeal = () => {
    if (stake > balance) {
      addToast('Insufficient Balance', 'Not enough balance to deal.', 'warning');
      return;
    }

    if (!playCasinoBet(stake, 'Blackjack 21')) {
      return;
    }

    sounds.playCardDeal();
    const p1 = drawRandomCard();
    const d1 = drawRandomCard();
    const p2 = drawRandomCard();
    const d2 = drawRandomCard();

    const pHand = [p1, p2];
    const dHand = [d1, d2];

    setPlayerHand(pHand);
    setDealerHand(dHand);
    setResultMessage('');
    setWinPayout(0);

    const pCalc = calculateHandScore(pHand);
    const dCalc = calculateHandScore(dHand);

    if (pCalc.isBlackjack) {
      // Natural Blackjack!
      setGameState('ended');
      if (dCalc.isBlackjack) {
        setResultMessage('Push (Both Blackjack)');
        creditCasinoWin(stake, 'Blackjack 21', 1);
        addToast('Push', 'Both got Blackjack! Stake returned.', 'info');
      } else {
        const payout = stake * 2.5; // 3:2 blackjack payout
        setWinPayout(payout);
        setResultMessage('NATURAL BLACKJACK! (3:2 PAYOUT)');
        creditCasinoWin(payout, 'Blackjack 21', 2.5);
        sounds.playWin();
        confetti({ particleCount: 80, spread: 70 });
        addToast('Blackjack!', `Natural 21! Won $${payout.toFixed(2)}`, 'win');
      }
    } else {
      setGameState('playing');
    }
  };

  const handleHit = () => {
    if (gameState !== 'playing') return;
    sounds.playCardDeal();

    const newCard = drawRandomCard();
    const updatedHand = [...playerHand, newCard];
    setPlayerHand(updatedHand);

    const calc = calculateHandScore(updatedHand);
    if (calc.isBust) {
      setGameState('ended');
      setResultMessage('BUST! Over 21');
      addToast('Bust!', `Your hand totaled ${calc.score}`, 'warning');
    } else if (calc.score === 21) {
      handleStand(updatedHand);
    }
  };

  const handleStand = (currentHand = playerHand) => {
    if (gameState !== 'playing') return;
    setGameState('dealer_turn');

    let curDealer = [...dealerHand];
    let dCalc = calculateHandScore(curDealer);

    // Dealer hits on soft 16, stands on 17+
    const dealerDrawInterval = setInterval(() => {
      if (dCalc.score < 17) {
        sounds.playCardDeal();
        const nextCard = drawRandomCard();
        curDealer = [...curDealer, nextCard];
        dCalc = calculateHandScore(curDealer);
        setDealerHand([...curDealer]);
      } else {
        clearInterval(dealerDrawInterval);
        resolveRound(currentHand, curDealer);
      }
    }, 600);
  };

  const handleDoubleDown = () => {
    if (gameState !== 'playing' || playerHand.length !== 2) return;
    if (stake > balance) {
      addToast('Insufficient Balance', 'Not enough balance to double down.', 'warning');
      return;
    }

    if (!playCasinoBet(stake, 'Blackjack Double Down')) {
      return;
    }

    // Double stake, take exactly 1 card, then stand
    sounds.playCardDeal();
    const oneCard = drawRandomCard();
    const updatedHand = [...playerHand, oneCard];
    setPlayerHand(updatedHand);

    const currentTotalStake = stake * 2;
    const calc = calculateHandScore(updatedHand);

    if (calc.isBust) {
      setGameState('ended');
      setResultMessage('DOUBLE DOWN BUST!');
      addToast('Bust!', `Your hand totaled ${calc.score}`, 'warning');
    } else {
      setGameState('dealer_turn');
      let curDealer = [...dealerHand];
      let dCalc = calculateHandScore(curDealer);

      const interval = setInterval(() => {
        if (dCalc.score < 17) {
          sounds.playCardDeal();
          const nextCard = drawRandomCard();
          curDealer = [...curDealer, nextCard];
          dCalc = calculateHandScore(curDealer);
          setDealerHand([...curDealer]);
        } else {
          clearInterval(interval);
          resolveRound(updatedHand, curDealer, currentTotalStake);
        }
      }, 600);
    }
  };

  const resolveRound = (pHand: Card[], dHand: Card[], effectiveStake = stake) => {
    setGameState('ended');
    const pCalc = calculateHandScore(pHand);
    const dCalc = calculateHandScore(dHand);

    if (dCalc.isBust) {
      const win = effectiveStake * 2;
      setWinPayout(win);
      setResultMessage('DEALER BUSTS! YOU WIN!');
      creditCasinoWin(win, 'Blackjack 21', 2);
      sounds.playWin();
      confetti({ particleCount: 50 });
      addToast('Winner!', `Dealer busted with ${dCalc.score}! Won $${win.toFixed(2)}`, 'win');
    } else if (pCalc.score > dCalc.score) {
      const win = effectiveStake * 2;
      setWinPayout(win);
      setResultMessage(`YOU WIN! (${pCalc.score} vs ${dCalc.score})`);
      creditCasinoWin(win, 'Blackjack 21', 2);
      sounds.playWin();
      confetti({ particleCount: 60 });
      addToast('Winner!', `You beat dealer ${pCalc.score} to ${dCalc.score}`, 'win');
    } else if (pCalc.score < dCalc.score) {
      setResultMessage(`DEALER WINS (${dCalc.score} vs ${pCalc.score})`);
      addToast('Dealer Won', `Dealer has ${dCalc.score}, you have ${pCalc.score}`, 'info');
    } else {
      setResultMessage(`PUSH! (${pCalc.score} TIE)`);
      creditCasinoWin(effectiveStake, 'Blackjack 21', 1);
      addToast('Push', `Hand tied at ${pCalc.score}. Bet returned.`, 'info');
    }
  };

  const playerScore = calculateHandScore(playerHand);
  const dealerScore = calculateHandScore(
    gameState === 'playing' ? dealerHand.slice(0, 1) : dealerHand
  );

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Header */}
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
              <span>Classic Blackjack 21</span>
              <span className="px-1.5 py-0.2 rounded text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30">
                Pays 3:2
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">Dealer stands on 17 • Double Down available</p>
          </div>
        </div>

        {gameState === 'ended' && resultMessage && (
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-amber-300 animate-pulse">
            {resultMessage}
          </div>
        )}
      </div>

      {/* Blackjack Green Felt Table */}
      <div className="bg-gradient-to-b from-[#083018] via-[#0b3d1f] to-[#062412] border-4 border-amber-800/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8 min-h-[420px] flex flex-col justify-between relative overflow-hidden">
        {/* Table Felt Arch Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
          <span className="text-6xl sm:text-8xl font-black font-display text-white tracking-widest uppercase">
            BLACKJACK 21
          </span>
        </div>

        {/* Dealer Section */}
        <div className="relative z-10 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">
              Dealer's Hand
            </span>
            {dealerHand.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-slate-950/70 border border-slate-700 text-xs font-mono-odds font-black text-amber-400">
                {gameState === 'playing' ? `${dealerScore.score}+?` : dealerScore.score}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 min-h-[96px]">
            {dealerHand.length === 0 ? (
              <div className="w-16 h-24 rounded-lg border-2 border-dashed border-emerald-600/40 flex items-center justify-center text-xs text-emerald-500">
                Empty
              </div>
            ) : (
              dealerHand.map((card, idx) => {
                const isHiddenHoleCard = gameState === 'playing' && idx === 1;
                return (
                  <div
                    key={idx}
                    className={`w-16 h-24 rounded-xl shadow-xl border flex flex-col justify-between p-1.5 transition-all transform hover:-translate-y-1 ${
                      isHiddenHoleCard
                        ? 'bg-gradient-to-br from-indigo-900 to-slate-950 border-indigo-700 text-indigo-300 items-center justify-center'
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  >
                    {isHiddenHoleCard ? (
                      <div className="text-center font-bold text-xs tracking-wider">
                        <span>🂠</span>
                        <span className="text-[9px] block">HOLE</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between items-center text-xs font-black">
                          <span
                            className={
                              card.suit === '♥' || card.suit === '♦' ? 'text-rose-600' : 'text-slate-900'
                            }
                          >
                            {card.value}
                          </span>
                          <span
                            className={
                              card.suit === '♥' || card.suit === '♦' ? 'text-rose-600' : 'text-slate-900'
                            }
                          >
                            {card.suit}
                          </span>
                        </div>
                        <div
                          className={`text-2xl text-center ${
                            card.suit === '♥' || card.suit === '♦' ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {card.suit}
                        </div>
                        <div className="flex justify-end text-[10px] font-bold text-slate-500">
                          {card.value}
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Center Banner / Table Rules */}
        <div className="text-center relative z-10">
          <div className="inline-block px-4 py-1 rounded-full bg-slate-950/40 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 uppercase tracking-widest">
            BLACKJACK PAYS 3 TO 2 • DEALER MUST DRAW TO 16
          </div>
        </div>

        {/* Player Section */}
        <div className="relative z-10 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">
              Player's Hand
            </span>
            {playerHand.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-slate-950/70 border border-slate-700 text-xs font-mono-odds font-black text-amber-400">
                {playerScore.score} {playerScore.isBust && '(BUST)'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 min-h-[96px]">
            {playerHand.length === 0 ? (
              <div className="w-16 h-24 rounded-lg border-2 border-dashed border-emerald-600/40 flex items-center justify-center text-xs text-emerald-500">
                Empty
              </div>
            ) : (
              playerHand.map((card, idx) => (
                <div
                  key={idx}
                  className="w-16 h-24 rounded-xl bg-white border border-slate-200 text-slate-900 shadow-xl flex flex-col justify-between p-1.5 transition-all transform hover:-translate-y-1"
                >
                  <div className="flex justify-between items-center text-xs font-black">
                    <span
                      className={
                        card.suit === '♥' || card.suit === '♦' ? 'text-rose-600' : 'text-slate-900'
                      }
                    >
                      {card.value}
                    </span>
                    <span
                      className={
                        card.suit === '♥' || card.suit === '♦' ? 'text-rose-600' : 'text-slate-900'
                      }
                    >
                      {card.suit}
                    </span>
                  </div>
                  <div
                    className={`text-2xl text-center ${
                      card.suit === '♥' || card.suit === '♦' ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {card.suit}
                  </div>
                  <div className="flex justify-end text-[10px] font-bold text-slate-500">
                    {card.value}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Control Console */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-lg">
        {/* Stake Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase text-slate-400">Stake:</span>
          {[5, 10, 20, 50, 100].map((amt) => (
            <button
              key={amt}
              disabled={gameState === 'playing' || gameState === 'dealer_turn'}
              onClick={() => setStake(amt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-odds font-bold transition-all ${
                stake === amt
                  ? 'bg-amber-400 text-slate-950 ring-2 ring-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50'
              }`}
            >
              ${amt}
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {gameState === 'playing' ? (
            <>
              <button
                onClick={handleHit}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
              >
                + HIT
              </button>
              <button
                onClick={() => handleStand()}
                className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-500/20 active:scale-95 transition-all"
              >
                STAND
              </button>
              {playerHand.length === 2 && balance >= stake && (
                <button
                  onClick={handleDoubleDown}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider active:scale-95 transition-all"
                >
                  2x DOUBLE
                </button>
              )}
            </>
          ) : (
            <button
              disabled={stake > balance || gameState === 'dealer_turn'}
              onClick={startNewDeal}
              className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {gameState === 'ended' ? 'DEAL AGAIN' : 'DEAL CARDS'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
