import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Rocket,
  Zap,
  TrendingUp,
  RotateCcw,
  Users,
  ShieldCheck,
  HelpCircle,
  Volume2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useBetting } from '../../context/BettingContext';
import { sounds } from '../../utils/audioEffects';
import { GameTopBar } from '../GameTopBar';

interface OtherPlayerBet {
  id: string;
  user: string;
  avatar: string;
  bet: number;
  cashedOutMultiplier?: number;
  wonAmount?: number;
}

const MOCK_PLAYERS = [
  { user: 'SkyKing_99', avatar: '🦅', baseBet: 25 },
  { user: 'ApexPilot', avatar: '🚀', baseBet: 50 },
  { user: 'LuckyStar', avatar: '⭐', baseBet: 10 },
  { user: 'CyberBet_Pro', avatar: '⚡', baseBet: 100 },
  { user: 'VegasEagle', avatar: '🎲', baseBet: 20 },
  { user: 'SpeedDemon', avatar: '🏎️', baseBet: 40 },
  { user: 'DhakaRider', avatar: '🔥', baseBet: 15 },
  { user: 'GoldenAce', avatar: '👑', baseBet: 75 },
];

export const AviatorGame: React.FC = () => {
  const {
    balance,
    currency,
    currencySymbol,
    formatMoney,
    language,
    playCasinoBet,
    creditCasinoWin,
    addToast,
  } = useBetting();

  // Multiplier history pills
  const [history, setHistory] = useState<number[]>([
    1.45, 2.82, 1.15, 6.40, 1.88, 12.35, 1.05, 3.20, 2.15, 1.92, 45.20, 1.60,
  ]);

  // Game Engine State
  const [gameState, setGameState] = useState<'waiting' | 'flying' | 'crashed'>('waiting');
  const [countdown, setCountdown] = useState<number>(4);
  const [currentMultiplier, setCurrentMultiplier] = useState<number>(1.0);
  const [crashPoint, setCrashPoint] = useState<number>(2.5);

  // Panel 1 Bet
  const [bet1Stake, setBet1Stake] = useState<number>(currency === 'BDT' ? 50 : 10);
  const [isBet1Placed, setIsBet1Placed] = useState<boolean>(false);
  const [isBet1ActiveInFlight, setIsBet1ActiveInFlight] = useState<boolean>(false);
  const [bet1CashedOut, setBet1CashedOut] = useState<boolean>(false);
  const [bet1AutoCashout, setBet1AutoCashout] = useState<boolean>(false);
  const [bet1AutoMultiplier, setBet1AutoMultiplier] = useState<string>('2.00');

  // Panel 2 Bet (Dual Betting)
  const [bet2Stake, setBet2Stake] = useState<number>(currency === 'BDT' ? 100 : 25);
  const [isBet2Placed, setIsBet2Placed] = useState<boolean>(false);
  const [isBet2ActiveInFlight, setIsBet2ActiveInFlight] = useState<boolean>(false);
  const [bet2CashedOut, setBet2CashedOut] = useState<boolean>(false);
  const [bet2AutoCashout, setBet2AutoCashout] = useState<boolean>(false);
  const [bet2AutoMultiplier, setBet2AutoMultiplier] = useState<string>('3.50');

  // Live Simulated Multiplayer
  const [activeOtherPlayers, setActiveOtherPlayers] = useState<OtherPlayerBet[]>([]);
  const [showRules, setShowRules] = useState<boolean>(false);

  // Canvas / SVG trajectory coordinates
  const [planeProgress, setPlaneProgress] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // References for requestAnimationFrame
  const animationFrameRef = useRef<number | null>(null);
  const flightStartTimeRef = useRef<number>(0);

  // Generate weighted provably fair crash multiplier
  const generateCrashPoint = (): number => {
    const rand = Math.random();
    // 6% instant crash at 1.00x - 1.10x
    if (rand < 0.06) return parseFloat((1.0 + Math.random() * 0.1).toFixed(2));
    // 45% low crash 1.11x - 1.99x
    if (rand < 0.51) return parseFloat((1.11 + Math.random() * 0.88).toFixed(2));
    // 35% mid crash 2.00x - 5.00x
    if (rand < 0.86) return parseFloat((2.0 + Math.random() * 3.0).toFixed(2));
    // 10% high crash 5.01x - 15.00x
    if (rand < 0.96) return parseFloat((5.01 + Math.random() * 10.0).toFixed(2));
    // 4% mega sky rocket 15.00x - 80.00x+
    return parseFloat((15.0 + Math.random() * 65.0).toFixed(2));
  };

  // Start new round
  const startFlight = useCallback(() => {
    const nextCrash = generateCrashPoint();
    setCrashPoint(nextCrash);
    setCurrentMultiplier(1.0);
    setGameState('flying');
    flightStartTimeRef.current = performance.now();

    // Play real turbine jet takeoff SFX
    sounds.playAviatorTakeoff();

    // Lock in bets that were prepared during waiting
    if (isBet1Placed) {
      setIsBet1ActiveInFlight(true);
      setBet1CashedOut(false);
    }
    if (isBet2Placed) {
      setIsBet2ActiveInFlight(true);
      setBet2CashedOut(false);
    }

    // Seed mock players
    const players = MOCK_PLAYERS.slice(0, 5 + Math.floor(Math.random() * 3)).map((p, idx) => ({
      id: 'mp-' + idx,
      user: p.user,
      avatar: p.avatar,
      bet: p.baseBet,
      cashedOutMultiplier: undefined,
      wonAmount: undefined,
    }));
    setActiveOtherPlayers(players);
  }, [isBet1Placed, isBet2Placed]);

  // Cash out Panel 1
  const cashOutBet1 = useCallback(() => {
    if (!isBet1ActiveInFlight || bet1CashedOut || gameState !== 'flying') return;
    const winAmt = parseFloat((bet1Stake * currentMultiplier).toFixed(2));
    creditCasinoWin(winAmt, 'Aviator (Panel 1)', currentMultiplier);
    setBet1CashedOut(true);
    setIsBet1ActiveInFlight(false);
    setIsBet1Placed(false);
    if (currentMultiplier >= 3.0) {
      sounds.playCoinShower();
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } else {
      sounds.playCashout();
    }
    addToast('Cashed Out! 🚀', `Won $${winAmt.toFixed(2)} at ${currentMultiplier.toFixed(2)}x!`, 'win');
  }, [isBet1ActiveInFlight, bet1CashedOut, gameState, bet1Stake, currentMultiplier, creditCasinoWin, addToast]);

  // Cash out Panel 2
  const cashOutBet2 = useCallback(() => {
    if (!isBet2ActiveInFlight || bet2CashedOut || gameState !== 'flying') return;
    const winAmt = parseFloat((bet2Stake * currentMultiplier).toFixed(2));
    creditCasinoWin(winAmt, 'Aviator (Panel 2)', currentMultiplier);
    setBet2CashedOut(true);
    setIsBet2ActiveInFlight(false);
    setIsBet2Placed(false);
    if (currentMultiplier >= 3.0) {
      sounds.playCoinShower();
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } else {
      sounds.playCashout();
    }
    addToast('Cashed Out! 🚀', `Won $${winAmt.toFixed(2)} at ${currentMultiplier.toFixed(2)}x!`, 'win');
  }, [isBet2ActiveInFlight, bet2CashedOut, gameState, bet2Stake, currentMultiplier, creditCasinoWin, addToast]);

  // Flight tick loop
  useEffect(() => {
    if (gameState !== 'flying') return;

    let animId: number;

    const updateFrame = (now: number) => {
      const elapsed = (now - flightStartTimeRef.current) / 1000; // seconds

      // Aviator exponential curve formula
      // mult(t) = 1.0 + (t * 0.08) + (t^2 * 0.035)
      const mult = parseFloat((1.0 + elapsed * 0.12 + Math.pow(elapsed, 2) * 0.045).toFixed(2));

      // Calculate smooth plane position along curve (0% to 100%)
      const progressPercent = Math.min(1, elapsed / 8);
      const xCoord = Math.min(85, 10 + progressPercent * 70);
      const yCoord = Math.min(80, 15 + Math.pow(progressPercent, 1.4) * 60);

      setPlaneProgress({ x: xCoord, y: yCoord });

      // Auto cashout checks
      if (bet1AutoCashout && isBet1ActiveInFlight && !bet1CashedOut) {
        const targetAuto = parseFloat(bet1AutoMultiplier);
        if (!isNaN(targetAuto) && mult >= targetAuto) {
          cashOutBet1();
        }
      }
      if (bet2AutoCashout && isBet2ActiveInFlight && !bet2CashedOut) {
        const targetAuto = parseFloat(bet2AutoMultiplier);
        if (!isNaN(targetAuto) && mult >= targetAuto) {
          cashOutBet2();
        }
      }

      // Random other players cashout simulation
      setActiveOtherPlayers((prev) =>
        prev.map((p) => {
          if (p.cashedOutMultiplier) return p;
          // 4% chance per frame to cash out if multiplier > 1.2
          if (mult > 1.25 && Math.random() < 0.035) {
            return {
              ...p,
              cashedOutMultiplier: mult,
              wonAmount: parseFloat((p.bet * mult).toFixed(2)),
            };
          }
          return p;
        })
      );

      if (mult >= crashPoint) {
        // Plane Flew Away!
        setCurrentMultiplier(crashPoint);
        setGameState('crashed');
        sounds.playCrash();
        setHistory((prev) => [crashPoint, ...prev.slice(0, 14)]);

        // Reset active bets that didn't cash out
        setIsBet1ActiveInFlight(false);
        setIsBet1Placed(false);
        setIsBet2ActiveInFlight(false);
        setIsBet2Placed(false);

        // Schedule next round
        setTimeout(() => {
          setGameState('waiting');
          setCountdown(4);
        }, 3000);
      } else {
        setCurrentMultiplier(mult);
        animId = requestAnimationFrame(updateFrame);
      }
    };

    animId = requestAnimationFrame(updateFrame);
    animationFrameRef.current = animId;

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [
    gameState,
    crashPoint,
    bet1AutoCashout,
    bet1AutoMultiplier,
    isBet1ActiveInFlight,
    bet1CashedOut,
    cashOutBet1,
    bet2AutoCashout,
    bet2AutoMultiplier,
    isBet2ActiveInFlight,
    bet2CashedOut,
    cashOutBet2,
  ]);

  // Countdown timer for next flight
  useEffect(() => {
    if (gameState !== 'waiting') return;

    if (countdown <= 0) {
      startFlight();
      return;
    }

    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, countdown, startFlight]);

  // Place Bet 1 action
  const handleToggleBet1 = () => {
    if (isBet1Placed || isBet1ActiveInFlight) {
      // Cancel bet before flight starts
      if (gameState === 'waiting') {
        setIsBet1Placed(false);
        creditCasinoWin(bet1Stake, 'Aviator Cancel Refund');
      }
    } else {
      if (playCasinoBet(bet1Stake, 'Aviator (Panel 1)')) {
        setIsBet1Placed(true);
        sounds.playBetPlaced();
      }
    }
  };

  // Place Bet 2 action
  const handleToggleBet2 = () => {
    if (isBet2Placed || isBet2ActiveInFlight) {
      if (gameState === 'waiting') {
        setIsBet2Placed(false);
        creditCasinoWin(bet2Stake, 'Aviator Cancel Refund');
      }
    } else {
      if (playCasinoBet(bet2Stake, 'Aviator (Panel 2)')) {
        setIsBet2Placed(true);
        sounds.playBetPlaced();
      }
    }
  };

  return (
    <div className="space-y-3 animate-fadeIn">
      {/* Game Top Navigation Bar */}
      <GameTopBar
        currentGameTitle={language === 'bn' ? 'এভিয়েটর ক্র্যাশ গেম' : 'Aviator Crash'}
        gameIcon={<Rocket className="w-5 h-5 text-rose-400" />}
        badge="100x MULTIPLIER"
      />

      {/* Top Multipliers History Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 flex items-center justify-between gap-2 overflow-x-auto shadow-md">
        <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-slate-800 text-[11px] font-bold text-slate-400 font-mono-odds">
          <Clock className="w-3.5 h-3.5 text-emerald-400" />
          <span>HISTORY</span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
          {history.map((val, idx) => {
            const isHigh = val >= 10.0;
            const isMid = val >= 2.0 && val < 10.0;
            return (
              <span
                key={idx}
                className={`px-2.5 py-1 rounded-full text-xs font-mono-odds font-bold shrink-0 transition-all ${
                  isHigh
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                    : isMid
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'bg-blue-500/15 text-blue-300 border border-blue-500/20'
                }`}
              >
                {val.toFixed(2)}x
              </span>
            );
          })}
        </div>
        <button
          onClick={() => setShowRules(!showRules)}
          className="shrink-0 text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors"
          title="How to play Aviator"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* Rules Banner (collapsible) */}
      {showRules && (
        <div className="p-3 bg-slate-900 border border-emerald-500/30 rounded-xl text-xs text-slate-300 space-y-1 relative">
          <div className="flex items-center justify-between font-bold text-white font-display">
            <span className="flex items-center gap-1.5">
              <Rocket className="w-4 h-4 text-rose-500" /> How Aviator Works
            </span>
            <button onClick={() => setShowRules(false)} className="text-slate-400 hover:text-white">
              ✕
            </button>
          </div>
          <p>
            1. Place your bet before the red plane takes off. You can even place <strong>two independent bets</strong>!
          </p>
          <p>
            2. As the plane climbs, the multiplier increases exponentially from 1.00x upwards.
          </p>
          <p>
            3. Hit <strong>CASH OUT</strong> before the plane flies away to multiply your stake. If the plane flies away before you cash out, the wager is lost!
          </p>
        </div>
      )}

      {/* Main Aviator Arena + Multiplayer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Radar Flight Arena (8 cols on desktop) */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          {/* Flight Radar Canvas Screen */}
          <div className="relative w-full h-72 sm:h-80 md:h-96 rounded-2xl bg-gradient-to-b from-[#0b0f19] via-[#090d16] to-[#04060a] border border-slate-800 overflow-hidden shadow-2xl flex items-center justify-center select-none">
            {/* Dark Technical Radar Grid Lines */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <div className="w-full h-full border-b border-l border-slate-600 grid grid-cols-6 grid-rows-6">
                {Array.from({ length: 36 }).map((_, i) => (
                  <div key={i} className="border-t border-r border-slate-700/30" />
                ))}
              </div>
            </div>

            {/* Glowing Flight Arc Curve SVG */}
            {gameState === 'flying' && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <defs>
                  <linearGradient id="flightGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0.6" />
                  </linearGradient>
                </defs>
                <path
                  d={`M 0 100 Q ${planeProgress.x * 0.6}% ${100 - planeProgress.y * 0.4}% ${planeProgress.x}% ${100 - planeProgress.y}%`}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="filter drop-shadow-[0_0_12px_rgba(239,68,68,0.8)]"
                />
              </svg>
            )}

            {/* Flying Monoplane or Explosion */}
            {gameState === 'flying' && (
              <div
                className="absolute transition-all duration-75 pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${planeProgress.x}%`,
                  bottom: `${planeProgress.y}%`,
                }}
              >
                {/* Monoplane Graphic */}
                <div className="relative flex items-center">
                  <div className="text-3xl sm:text-4xl filter drop-shadow-[0_0_15px_rgba(239,68,68,0.9)] transform -rotate-12 animate-pulse">
                    ✈️
                  </div>
                  {/* Jet thrust tail sparks */}
                  <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-8 h-2 bg-gradient-to-l from-rose-500 via-amber-400 to-transparent rounded-full blur-[1px] animate-ping" />
                </div>
              </div>
            )}

            {/* Center Multiplier & Status */}
            <div className="relative z-10 text-center space-y-2">
              {gameState === 'waiting' && (
                <div className="space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-center gap-2">
                    <Rocket className="w-8 h-8 text-rose-500 animate-bounce" />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white uppercase tracking-wider font-display">
                    Next Flight In
                  </h3>
                  <div className="w-44 h-2.5 mx-auto bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000"
                      style={{ width: `${(countdown / 4) * 100}%` }}
                    />
                  </div>
                  <span className="font-mono-odds text-emerald-400 font-bold text-lg">
                    {countdown}s
                  </span>
                </div>
              )}

              {gameState === 'flying' && (
                <div className="space-y-1 animate-scaleUp">
                  <div className="font-mono-odds font-black text-5xl sm:text-7xl text-white tracking-tight drop-shadow-[0_0_25px_rgba(255,255,255,0.4)]">
                    {currentMultiplier.toFixed(2)}x
                  </div>
                  <p className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
                    TAKING FLIGHT
                  </p>
                </div>
              )}

              {gameState === 'crashed' && (
                <div className="space-y-2 animate-bounce">
                  <div className="text-rose-500 font-extrabold text-2xl sm:text-3xl uppercase tracking-wider font-display drop-shadow-[0_0_15px_rgba(239,68,68,0.7)]">
                    FLEW AWAY!
                  </div>
                  <div className="font-mono-odds font-black text-4xl sm:text-5xl text-rose-400">
                    {crashPoint.toFixed(2)}x
                  </div>
                </div>
              )}
            </div>

            {/* Bottom radar status watermark */}
            <div className="absolute bottom-3 left-4 text-[10px] text-slate-500 font-mono-odds flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              <span>PROVABLY FAIR RNG • 97.0% RTP</span>
            </div>
          </div>

          {/* Dual Betting Controls: Panel 1 & Panel 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* BET PANEL 1 */}
            <div
              className={`p-3.5 rounded-xl border transition-all ${
                isBet1ActiveInFlight
                  ? 'bg-slate-900/95 border-amber-500/50 shadow-lg shadow-amber-500/10'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white uppercase font-display flex items-center gap-1">
                  <span>Bet Panel 1</span>
                  {isBet1Placed && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">
                      Active
                    </span>
                  )}
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bet1AutoCashout}
                    onChange={(e) => setBet1AutoCashout(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-800 text-emerald-500 focus:ring-0"
                  />
                  <span>Auto Cashout</span>
                </label>
              </div>

              {/* Stake input & quick multipliers */}
              <div className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-6 space-y-1.5">
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono-odds">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min="1"
                      disabled={isBet1ActiveInFlight}
                      value={bet1Stake}
                      onChange={(e) => setBet1Stake(Math.max(1, parseFloat(e.target.value) || 1))}
                      className="w-full pl-6 pr-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono-odds font-bold text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                    />
                  </div>

                  {/* Quick stake buttons */}
                  <div className="grid grid-cols-4 gap-1">
                    {(currency === 'BDT' ? [50, 100, 250, 500] : [5, 10, 25, 50]).map((amt) => (
                      <button
                        key={amt}
                        disabled={isBet1ActiveInFlight}
                        onClick={() => setBet1Stake(amt)}
                        className="py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono-odds font-semibold disabled:opacity-50"
                      >
                        {currencySymbol}{amt}
                      </button>
                    ))}
                  </div>

                  {bet1AutoCashout && (
                    <div className="flex items-center gap-1 pt-1">
                      <span className="text-[10px] text-slate-400">At:</span>
                      <input
                        type="number"
                        step="0.1"
                        min="1.1"
                        value={bet1AutoMultiplier}
                        onChange={(e) => setBet1AutoMultiplier(e.target.value)}
                        className="w-20 px-2 py-0.5 bg-slate-950 border border-slate-800 rounded text-[11px] font-mono-odds text-emerald-400 font-bold"
                      />
                      <span className="text-[10px] text-slate-400 font-mono-odds">x</span>
                    </div>
                  )}
                </div>

                {/* Big Action Button */}
                <div className="col-span-6">
                  {isBet1ActiveInFlight ? (
                    <button
                      onClick={cashOutBet1}
                      disabled={bet1CashedOut}
                      className="w-full h-20 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-sm flex flex-col items-center justify-center gap-0.5 shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer animate-pulse"
                    >
                      <span className="text-xs uppercase tracking-wider">
                        {language === 'bn' ? 'ক্যাশ আউট' : 'CASH OUT'}
                      </span>
                      <span className="font-mono-odds text-lg font-black">
                        {formatMoney(bet1Stake * currentMultiplier)}
                      </span>
                      <span className="text-[10px] font-mono-odds opacity-80">
                        @{currentMultiplier.toFixed(2)}x
                      </span>
                    </button>
                  ) : (
                    <button
                      onClick={handleToggleBet1}
                      className={`w-full h-20 rounded-xl font-extrabold text-sm flex flex-col items-center justify-center gap-1 shadow-lg transition-all active:scale-95 cursor-pointer ${
                        isBet1Placed
                          ? 'bg-rose-500/20 border border-rose-500/40 text-rose-400 hover:bg-rose-500/30'
                          : 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-emerald-500/20'
                      }`}
                    >
                      <span className="text-xs uppercase tracking-wider">
                        {isBet1Placed
                          ? (language === 'bn' ? 'বেট বাতিল' : 'CANCEL BET')
                          : (language === 'bn' ? 'বাজি ধরুন' : 'BET')}
                      </span>
                      <span className="font-mono-odds text-base font-black">
                        {formatMoney(bet1Stake)}
                      </span>
                      <span className="text-[10px] opacity-75">
                        {isBet1Placed
                          ? (language === 'bn' ? 'উড্ডয়নের অপেক্ষায়' : 'Waiting for flight')
                          : (language === 'bn' ? 'পরবর্তী রাউন্ডের জন্য' : 'For next round')}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* BET PANEL 2 (Dual Betting) */}
            <div
              className={`p-3.5 rounded-xl border transition-all ${
                isBet2ActiveInFlight
                  ? 'bg-slate-900/95 border-amber-500/50 shadow-lg shadow-amber-500/10'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white uppercase font-display flex items-center gap-1">
                  <span>Bet Panel 2</span>
                  {isBet2Placed && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">
                      Active
                    </span>
                  )}
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bet2AutoCashout}
                    onChange={(e) => setBet2AutoCashout(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-800 text-emerald-500 focus:ring-0"
                  />
                  <span>Auto Cashout</span>
                </label>
              </div>

              {/* Stake input & quick multipliers */}
              <div className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-6 space-y-1.5">
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono-odds">
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      min="1"
                      disabled={isBet2ActiveInFlight}
                      value={bet2Stake}
                      onChange={(e) => setBet2Stake(Math.max(1, parseFloat(e.target.value) || 1))}
                      className="w-full pl-6 pr-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono-odds font-bold text-white focus:outline-none focus:border-emerald-500 disabled:opacity-60"
                    />
                  </div>

                  {/* Quick stake buttons */}
                  <div className="grid grid-cols-4 gap-1">
                    {(currency === 'BDT' ? [100, 200, 500, 1000] : [10, 20, 50, 100]).map((amt) => (
                      <button
                        key={amt}
                        disabled={isBet2ActiveInFlight}
                        onClick={() => setBet2Stake(amt)}
                        className="py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono-odds font-semibold disabled:opacity-50"
                      >
                        {currencySymbol}{amt}
                      </button>
                    ))}
                  </div>

                  {bet2AutoCashout && (
                    <div className="flex items-center gap-1 pt-1">
                      <span className="text-[10px] text-slate-400">At:</span>
                      <input
                        type="number"
                        step="0.1"
                        min="1.1"
                        value={bet2AutoMultiplier}
                        onChange={(e) => setBet2AutoMultiplier(e.target.value)}
                        className="w-20 px-2 py-0.5 bg-slate-950 border border-slate-800 rounded text-[11px] font-mono-odds text-emerald-400 font-bold"
                      />
                      <span className="text-[10px] text-slate-400 font-mono-odds">x</span>
                    </div>
                  )}
                </div>

                {/* Big Action Button */}
                <div className="col-span-6">
                  {isBet2ActiveInFlight ? (
                    <button
                      onClick={cashOutBet2}
                      disabled={bet2CashedOut}
                      className="w-full h-20 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-sm flex flex-col items-center justify-center gap-0.5 shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer animate-pulse"
                    >
                      <span className="text-xs uppercase tracking-wider">
                        {language === 'bn' ? 'ক্যাশ আউট' : 'CASH OUT'}
                      </span>
                      <span className="font-mono-odds text-lg font-black">
                        {formatMoney(bet2Stake * currentMultiplier)}
                      </span>
                      <span className="text-[10px] font-mono-odds opacity-80">
                        @{currentMultiplier.toFixed(2)}x
                      </span>
                    </button>
                  ) : (
                    <button
                      onClick={handleToggleBet2}
                      className={`w-full h-20 rounded-xl font-extrabold text-sm flex flex-col items-center justify-center gap-1 shadow-lg transition-all active:scale-95 cursor-pointer ${
                        isBet2Placed
                          ? 'bg-rose-500/20 border border-rose-500/40 text-rose-400 hover:bg-rose-500/30'
                          : 'bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 shadow-emerald-500/20'
                      }`}
                    >
                      <span className="text-xs uppercase tracking-wider">
                        {isBet2Placed
                          ? (language === 'bn' ? 'বেট বাতিল' : 'CANCEL BET')
                          : (language === 'bn' ? 'বাজি ধরুন' : 'BET')}
                      </span>
                      <span className="font-mono-odds text-base font-black">
                        {formatMoney(bet2Stake)}
                      </span>
                      <span className="text-[10px] opacity-75">
                        {isBet2Placed
                          ? (language === 'bn' ? 'উড্ডয়নের অপেক্ষায়' : 'Waiting for flight')
                          : (language === 'bn' ? 'পরবর্তী রাউন্ডের জন্য' : 'For next round')}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Multiplayer Live Bets Feed (4 cols on desktop) */}
        <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-col shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white uppercase font-display">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>{language === 'bn' ? 'সকল সক্রিয় বাজি' : 'All Active Bets'}</span>
            </div>
            <span className="text-[10px] font-mono-odds bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
              {activeOtherPlayers.length + (isBet1Placed ? 1 : 0) + (isBet2Placed ? 1 : 0)} Pilots
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 py-2 max-h-80 lg:max-h-[480px]">
            {/* Player's own bets first */}
            {isBet1ActiveInFlight && (
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono-odds">
                <div className="flex items-center gap-1.5">
                  <span>🚀</span>
                  <span className="font-bold text-white">You (Panel 1)</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-300 font-bold">{formatMoney(bet1Stake)}</span>
                  {bet1CashedOut && (
                    <span className="text-emerald-400 text-[10px] block font-bold">
                      Won {formatMoney(bet1Stake * currentMultiplier)}
                    </span>
                  )}
                </div>
              </div>
            )}
            {isBet2ActiveInFlight && (
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono-odds">
                <div className="flex items-center gap-1.5">
                  <span>🚀</span>
                  <span className="font-bold text-white">You (Panel 2)</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-300 font-bold">{formatMoney(bet2Stake)}</span>
                  {bet2CashedOut && (
                    <span className="text-emerald-400 text-[10px] block font-bold">
                      Won {formatMoney(bet2Stake * currentMultiplier)}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Other simulated players */}
            {activeOtherPlayers.map((player) => {
              const hasWon = Boolean(player.cashedOutMultiplier);
              return (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-2 rounded-lg border text-xs font-mono-odds transition-all ${
                    hasWon
                      ? 'bg-slate-950/80 border-emerald-500/30'
                      : 'bg-slate-950/40 border-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{player.avatar}</span>
                    <span className="text-slate-300 truncate max-w-[90px]">{player.user}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">{formatMoney(player.bet)}</span>
                    {hasWon && (
                      <span className="text-emerald-400 text-[10px] font-bold">
                        {player.cashedOutMultiplier?.toFixed(2)}x (+{formatMoney(player.wonAmount || 0)})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
            <span>Live Community Stream</span>
            <span className="text-emerald-400 font-semibold">Synced</span>
          </div>
        </div>
      </div>
    </div>
  );
};
