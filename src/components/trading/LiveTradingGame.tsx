import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Zap,
  Activity,
  DollarSign,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  RotateCcw,
  Volume2,
  VolumeX,
  History,
  Users,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBetting } from '../../context/BettingContext';
import { sounds } from '../../utils/audioEffects';
import { GameTopBar } from '../GameTopBar';

interface Asset {
  id: string;
  name: string;
  symbol: string;
  basePrice: number;
  decimals: number;
  change24h: string;
  volatility: number;
  icon: string;
}

const ASSETS: Asset[] = [
  {
    id: 'btc',
    name: 'Bitcoin Turbo',
    symbol: 'BTC/USD',
    basePrice: 68420.5,
    decimals: 2,
    change24h: '+3.84%',
    volatility: 12.5,
    icon: '₿',
  },
  {
    id: 'eth',
    name: 'Ethereum Pulse',
    symbol: 'ETH/USD',
    basePrice: 3512.4,
    decimals: 2,
    change24h: '+5.12%',
    volatility: 1.8,
    icon: 'Ξ',
  },
  {
    id: 'sol',
    name: 'Solana Flash',
    symbol: 'SOL/USD',
    basePrice: 154.8,
    decimals: 2,
    change24h: '+8.45%',
    volatility: 0.45,
    icon: '◎',
  },
  {
    id: 'gold',
    name: 'Gold Spot',
    symbol: 'XAU/USD',
    basePrice: 2418.6,
    decimals: 2,
    change24h: '+0.92%',
    volatility: 0.8,
    icon: '🥇',
  },
];

interface ActiveTrade {
  id: string;
  assetId: string;
  symbol: string;
  type: 'call' | 'put';
  strikePrice: number;
  stake: number;
  durationSeconds: number;
  secondsRemaining: number;
  startTime: number;
  payoutAmount: number;
  status: 'active' | 'won' | 'lost' | 'tie';
}

const EXPIRY_OPTIONS = [
  { label: '5s Flash', seconds: 5 },
  { label: '15s Turbo', seconds: 15 },
  { label: '30s Sprint', seconds: 30 },
  { label: '60s Standard', seconds: 60 },
];

const STAKE_PRESETS = [5, 10, 25, 50, 100, 250, 500];

export const LiveTradingGame: React.FC = () => {
  const { balance, playCasinoBet, creditCasinoWin, addToast, isMuted, toggleMute, language } = useBetting();

  const [selectedAsset, setSelectedAsset] = useState<Asset>(ASSETS[0]);
  const [currentPrice, setCurrentPrice] = useState<number>(ASSETS[0].basePrice);
  const [priceHistory, setPriceHistory] = useState<number[]>(() => {
    const arr: number[] = [];
    let p = ASSETS[0].basePrice;
    for (let i = 0; i < 40; i++) {
      p += (Math.random() - 0.49) * ASSETS[0].volatility;
      arr.push(p);
    }
    return arr;
  });

  const [expirySeconds, setExpirySeconds] = useState<number>(15);
  const [stake, setStake] = useState<number>(25);
  const [activeTrades, setActiveTrades] = useState<ActiveTrade[]>([]);
  const [settledTrades, setSettledTrades] = useState<ActiveTrade[]>([]);
  const [bullPercent, setBullPercent] = useState<number>(64);

  // Live Simulated Global Feed
  const [liveGlobalFeed, setLiveGlobalFeed] = useState<Array<{ user: string; text: string; win: boolean }>>([
    { user: 'AlphaTrader_91', text: 'Won +$97.50 on BTC CALL', win: true },
    { user: 'ViperX', text: 'Won +$195.00 on SOL CALL', win: true },
    { user: 'CryptoWhale_007', text: 'Placed $500 on ETH PUT', win: false },
    { user: 'Satoshi_Dev', text: 'Won +$48.75 on GOLD CALL', win: true },
  ]);

  // Asset switch reset
  const handleSelectAsset = (asset: Asset) => {
    sounds.playClick();
    setSelectedAsset(asset);
    setCurrentPrice(asset.basePrice);
    const arr: number[] = [];
    let p = asset.basePrice;
    for (let i = 0; i < 40; i++) {
      p += (Math.random() - 0.49) * asset.volatility;
      arr.push(p);
    }
    setPriceHistory(arr);
  };

  // Real-time ticking price generator
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPrice((prev) => {
        const delta = (Math.random() - 0.49) * selectedAsset.volatility;
        const nextPrice = parseFloat((prev + delta).toFixed(selectedAsset.decimals));

        setPriceHistory((hist) => [...hist.slice(1), nextPrice]);
        return nextPrice;
      });

      // Fluctuate bull/bear sentiment
      setBullPercent((prev) => Math.min(85, Math.max(35, prev + (Math.random() > 0.5 ? 1 : -1))));
    }, 800);

    return () => clearInterval(interval);
  }, [selectedAsset]);

  // Active trades countdown & settlement
  useEffect(() => {
    if (activeTrades.length === 0) return;

    const timer = setInterval(() => {
      setActiveTrades((prevTrades) => {
        const remainingTrades: ActiveTrade[] = [];

        prevTrades.forEach((trade) => {
          if (trade.secondsRemaining <= 1) {
            // Settle Trade!
            const finalPrice = currentPrice;
            let status: 'won' | 'lost' | 'tie' = 'lost';

            if (trade.type === 'call') {
              if (finalPrice > trade.strikePrice) status = 'won';
              else if (finalPrice === trade.strikePrice) status = 'tie';
            } else {
              if (finalPrice < trade.strikePrice) status = 'won';
              else if (finalPrice === trade.strikePrice) status = 'tie';
            }

            if (status === 'won') {
              creditCasinoWin(trade.payoutAmount, `Live Trading (${trade.symbol})`, 1.95);
              sounds.playWin();
              confetti({
                particleCount: 65,
                spread: 70,
                origin: { y: 0.6 },
              });
              addToast(
                'Trade Won! 📈',
                `${trade.symbol} ${trade.type.toUpperCase()} strike settled in profit! Credited +$${trade.payoutAmount.toFixed(2)}`,
                'win'
              );
            } else if (status === 'tie') {
              creditCasinoWin(trade.stake, `Live Trading (${trade.symbol}) Push`, 1.0);
              addToast('Trade Tied', 'Strike matched close price. Stake returned.', 'info');
            } else {
              addToast('Trade Expired', `${trade.symbol} settled out of the money.`, 'warning');
            }

            setSettledTrades((old) => [{ ...trade, status, secondsRemaining: 0 }, ...old.slice(0, 15)]);
          } else {
            remainingTrades.push({
              ...trade,
              secondsRemaining: trade.secondsRemaining - 1,
            });
          }
        });

        return remainingTrades;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeTrades, currentPrice, creditCasinoWin, addToast]);

  // Place Trade (CALL or PUT)
  const placeTrade = (type: 'call' | 'put') => {
    if (stake <= 0) {
      addToast('Invalid Stake', 'Please enter a valid stake amount.', 'warning');
      return;
    }
    if (stake > balance) {
      addToast('Insufficient Funds', `You need $${stake.toFixed(2)} to place this trade.`, 'warning');
      return;
    }

    const ok = playCasinoBet(stake, `Live Trading ${selectedAsset.symbol} ${type.toUpperCase()}`);
    if (!ok) return;

    sounds.playBetPlaced();

    const payout = parseFloat((stake * 1.95).toFixed(2)); // +95% profit return
    const newTrade: ActiveTrade = {
      id: 'trade-' + Date.now(),
      assetId: selectedAsset.id,
      symbol: selectedAsset.symbol,
      type,
      strikePrice: currentPrice,
      stake,
      durationSeconds: expirySeconds,
      secondsRemaining: expirySeconds,
      startTime: Date.now(),
      payoutAmount: payout,
      status: 'active',
    };

    setActiveTrades((prev) => [newTrade, ...prev]);

    addToast(
      `${type.toUpperCase()} Order Placed!`,
      `Strike at $${currentPrice.toFixed(selectedAsset.decimals)}. Target return: $${payout.toFixed(2)}`,
      'info'
    );
  };

  // Chart Rendering Math
  const minPrice = Math.min(...priceHistory) * 0.9995;
  const maxPrice = Math.max(...priceHistory) * 1.0005;
  const range = maxPrice - minPrice || 1;

  const svgWidth = 700;
  const svgHeight = 260;

  const points = priceHistory.map((p, i) => {
    const x = (i / (priceHistory.length - 1)) * svgWidth;
    const y = svgHeight - ((p - minPrice) / range) * (svgHeight - 40) - 20;
    return `${x},${y}`;
  });
  const pathD = `M ${points.join(' L ')}`;
  const areaD = `${pathD} L ${svgWidth},${svgHeight} L 0,${svgHeight} Z`;

  const lastY =
    svgHeight - ((currentPrice - minPrice) / range) * (svgHeight - 40) - 20;

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Game Top Navigation Bar */}
      <GameTopBar
        currentGameTitle={language === 'bn' ? '১-মিনিট লাইভ ক্রিপ্টো ট্রেডিং' : '60s Binary Trading'}
        gameIcon={<Activity className="w-5 h-5 text-cyan-400" />}
        badge="90% PAYOUT"
      />

      {/* Top Asset & Bar Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-xl shadow-lg">
        {/* Asset Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {ASSETS.map((asset) => {
            const isSelected = selectedAsset.id === asset.id;
            return (
              <button
                key={asset.id}
                onClick={() => handleSelectAsset(asset)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  isSelected
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <span className="text-sm">{asset.icon}</span>
                <span>{asset.symbol}</span>
                <span
                  className={`text-[10px] font-mono-odds ${
                    isSelected ? 'text-slate-950 font-black' : 'text-emerald-400 font-semibold'
                  }`}
                >
                  {asset.change24h}
                </span>
              </button>
            );
          })}
        </div>

        {/* Balance & Audio */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleMute}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Available Wallet</div>
            <div className="font-mono-odds font-black text-emerald-400 text-sm">
              ${balance.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Main Terminal Arena: Live Chart + Trading Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Chart Column (8 cols) */}
        <div className="lg:col-span-8 bg-[#0a0f18] border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col justify-between relative overflow-hidden">
          {/* Chart Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/80 relative z-10">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold text-white font-display">
                  {selectedAsset.name} ({selectedAsset.symbol})
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1 font-mono-odds">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  REAL-TIME FEED
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs mt-0.5">
                <span className="text-2xl font-mono-odds font-black text-white">
                  ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: selectedAsset.decimals })}
                </span>
                <span className="text-emerald-400 font-bold font-mono-odds text-xs">
                  {selectedAsset.change24h}
                </span>
              </div>
            </div>

            {/* Payout & Sentiment */}
            <div className="text-right">
              <div className="text-[11px] text-slate-400 uppercase font-semibold">Standard Fixed Payout</div>
              <div className="text-base font-black text-amber-400 font-mono-odds flex items-center justify-end gap-1">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>+95% PROFIT (1.95x)</span>
              </div>
            </div>
          </div>

          {/* SVG Real-Time Candlestick / Line Chart */}
          <div className="relative w-full h-[280px] my-3 select-none flex items-center justify-center">
            {/* Background Grid Lines */}
            <div className="absolute inset-0 grid grid-rows-4 grid-cols-6 pointer-events-none opacity-10">
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className="border-b border-r border-slate-400" />
              ))}
            </div>

            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area fill under curve */}
              <path d={areaD} fill="url(#chartGradient)" />

              {/* Price Line */}
              <path
                d={pathD}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Active Strike Lines */}
              {activeTrades.map((t) => {
                const strikeY =
                  svgHeight - ((t.strikePrice - minPrice) / range) * (svgHeight - 40) - 20;
                const isCall = t.type === 'call';
                return (
                  <g key={t.id}>
                    <line
                      x1="0"
                      y1={strikeY}
                      x2={svgWidth}
                      y2={strikeY}
                      stroke={isCall ? '#3b82f6' : '#f43f5e'}
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <text
                      x="10"
                      y={strikeY - 6}
                      fill={isCall ? '#60a5fa' : '#fb7185'}
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {t.type.toUpperCase()} STRIKE ${t.strikePrice} ({t.secondsRemaining}s)
                    </text>
                  </g>
                );
              })}

              {/* Current Price Beacon */}
              <circle cx={svgWidth} cy={lastY} r="6" fill="#10b981" className="animate-ping" />
              <circle cx={svgWidth} cy={lastY} r="4" fill="#ffffff" />
            </svg>

            {/* Current Price Label Bar on Right */}
            <div
              className="absolute right-1 px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono-odds font-black text-xs shadow-lg transform -translate-y-1/2 pointer-events-none transition-all duration-300"
              style={{ top: `${(lastY / svgHeight) * 100}%` }}
            >
              ${currentPrice.toFixed(selectedAsset.decimals)}
            </div>
          </div>

          {/* Market Sentiment Gauge */}
          <div className="space-y-1.5 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs font-mono-odds">
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Bullish Buyers ({bullPercent}%)
              </span>
              <span className="text-rose-400 font-bold flex items-center gap-1">
                Bearish Sellers ({100 - bullPercent}%) <TrendingDown className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-rose-500/80 overflow-hidden flex shadow-inner">
              <div
                className="bg-emerald-500 h-full transition-all duration-500"
                style={{ width: `${bullPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Execution Controls Column (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0a0f18] border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-sm font-extrabold text-white font-display flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Turbo Trade Execution</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono-odds font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                95% PAYOUT
              </span>
            </div>

            {/* Expiry Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Expiry Countdown Time</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {EXPIRY_OPTIONS.map((opt) => {
                  const isSelected = expirySeconds === opt.seconds;
                  return (
                    <button
                      key={opt.seconds}
                      onClick={() => {
                        sounds.playClick();
                        setExpirySeconds(opt.seconds);
                      }}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold font-mono-odds transition-all ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stake Input & Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-400">Trade Amount ($)</span>
                <span className="text-slate-400 font-mono-odds">
                  Max: ${balance.toFixed(2)}
                </span>
              </div>
              <div className="relative">
                <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={stake || ''}
                  onChange={(e) => setStake(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono-odds font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Quick Chip Presets */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1">
                {STAKE_PRESETS.map((val) => (
                  <button
                    key={val}
                    onClick={() => {
                      sounds.playClick();
                      setStake(val);
                    }}
                    className={`px-2 py-1 rounded-lg text-xs font-mono-odds font-bold transition-colors ${
                      stake === val
                        ? 'bg-slate-700 text-white'
                        : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                    }`}
                  >
                    ${val}
                  </button>
                ))}
              </div>
            </div>

            {/* Expected Payout Summary */}
            <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800 space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Gross Return (+95%):</span>
                <span className="font-mono-odds font-bold text-white">
                  ${(stake * 1.95).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-emerald-400 font-bold">
                <span>Net Profit:</span>
                <span className="font-mono-odds">+${(stake * 0.95).toFixed(2)}</span>
              </div>
            </div>

            {/* Big Action Buttons: HIGHER (CALL) vs LOWER (PUT) */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => placeTrade('call')}
                disabled={stake <= 0 || stake > balance}
                className="py-4 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 hover:from-emerald-500 hover:to-teal-300 disabled:opacity-40 text-slate-950 font-black text-sm uppercase tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-xl shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-5 h-5 stroke-[3]" />
                  <span>HIGHER</span>
                </div>
                <span className="text-[11px] font-mono-odds opacity-90">CALL ⬆️</span>
              </button>

              <button
                onClick={() => placeTrade('put')}
                disabled={stake <= 0 || stake > balance}
                className="py-4 rounded-xl bg-gradient-to-tr from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 disabled:opacity-40 text-white font-black text-sm uppercase tracking-wider flex flex-col items-center justify-center gap-0.5 shadow-xl shadow-rose-500/20 active:scale-95 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1">
                  <TrendingDown className="w-5 h-5 stroke-[3]" />
                  <span>LOWER</span>
                </div>
                <span className="text-[11px] font-mono-odds opacity-90">PUT ⬇️</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Positions & History Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Active Open Trades (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 font-display">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Live Open Contracts ({activeTrades.length})</span>
            </span>
            <span className="text-[11px] text-slate-400 font-mono-odds">Auto-settles on 0s</span>
          </div>

          {activeTrades.length === 0 ? (
            <div className="p-6 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-lg">
              No active open orders. Choose CALL or PUT to start a turbo position!
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {activeTrades.map((t) => {
                const isCall = t.type === 'call';
                const isInMoney =
                  isCall ? currentPrice > t.strikePrice : currentPrice < t.strikePrice;
                return (
                  <div
                    key={t.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 shadow-md transition-all ${
                      isInMoney
                        ? 'bg-emerald-950/40 border-emerald-500/50 ring-1 ring-emerald-500/30'
                        : 'bg-rose-950/30 border-rose-500/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${
                          isCall
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-rose-500 text-white'
                        }`}
                      >
                        {isCall ? 'CALL' : 'PUT'}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>{t.symbol}</span>
                          <span className="text-slate-400 font-mono-odds">(${t.stake})</span>
                        </div>
                        <div className="text-[11px] font-mono-odds text-slate-400">
                          Strike: ${t.strikePrice} → Now: ${currentPrice}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-4">
                      {/* Live In-Money Status */}
                      <div>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono-odds ${
                            isInMoney
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {isInMoney ? 'IN THE MONEY' : 'OUT OF MONEY'}
                        </span>
                        <div className="text-[11px] font-mono-odds font-bold text-slate-200 mt-0.5">
                          Win Payout: ${t.payoutAmount.toFixed(2)}
                        </div>
                      </div>

                      {/* Countdown Badge */}
                      <div className="w-10 h-10 rounded-full bg-slate-950 border border-amber-500/40 flex flex-col items-center justify-center shadow-inner">
                        <span className="text-xs font-black font-mono-odds text-amber-400">
                          {t.secondsRemaining}s
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Global Live Ticker & Settled Trades (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 font-display">
              <History className="w-4 h-4 text-purple-400" />
              <span>Recent Settled Contracts</span>
            </span>
            <span className="text-[11px] text-slate-400 font-mono-odds">Audit Trail</span>
          </div>

          {settledTrades.length === 0 ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-400 mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                <span>Global Floor Executions:</span>
              </div>
              {liveGlobalFeed.map((item, i) => (
                <div
                  key={i}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-between text-xs font-mono-odds"
                >
                  <span className="text-slate-300 font-medium truncate">{item.user}</span>
                  <span className="text-emerald-400 font-bold">{item.text}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {settledTrades.map((t) => (
                <div
                  key={t.id}
                  className={`p-2.5 rounded-lg border flex items-center justify-between text-xs font-mono-odds ${
                    t.status === 'won'
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold uppercase text-white">{t.symbol}</span>
                    <span className="text-slate-400">({t.type.toUpperCase()})</span>
                  </div>
                  <div className="font-bold">
                    {t.status === 'won' ? (
                      <span className="text-emerald-400">+${t.payoutAmount.toFixed(2)} (WON)</span>
                    ) : (
                      <span className="text-slate-500">-${t.stake.toFixed(2)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
