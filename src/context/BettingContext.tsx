import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Match,
  SportCategory,
  OddsFormat,
  BetSelection,
  PlacedBet,
  WalletTransaction,
  ResponsibleGamingSettings,
  DepositMethodOption,
  PlayerDepositAudit,
  WithdrawRequest,
  ReferralStats,
  ReferralFriend,
  ReferralRewardClaim,
  OwnerReferralSettings,
  UserVIPStats,
  OwnerVIPCashbackSettings,
  CashbackClaim,
  VIPTierLevel,
  VIPTierConfig,
} from '../types';
import {
  VIP_TIERS,
  calculateVIPTier,
  getVIPTierConfig,
  getNextVIPTier,
  INITIAL_USER_VIP_STATS,
  INITIAL_OWNER_VIP_SETTINGS,
} from '../data/vipData';
import { getAffiliateTier, calculateAffiliateSplit } from '../data/affiliateData';
import { INITIAL_MATCHES } from '../data/mockMatches';
import { INITIAL_DEPOSIT_METHODS } from '../data/depositMethods';
import { calculateParlayBonus } from '../utils/oddsFormatter';
import { sounds } from '../utils/audioEffects';
import {
  Language,
  Translations,
  BN_TRANSLATIONS,
  EN_TRANSLATIONS,
  formatBDT,
} from '../utils/bangladeshTranslations';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'win';
}

export type PlatformView = 'sportsbook' | 'trading' | 'aviator' | 'slots' | 'casino' | 'lottery';

interface BettingContextType {
  currentView: PlatformView;
  setCurrentView: (view: PlatformView) => void;
  playCasinoBet: (amount: number, gameName: string) => boolean;
  creditCasinoWin: (winAmount: number, gameName: string, multiplier?: number) => void;

  // Language & Bangladesh System
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  currency: 'BDT' | 'USD';
  setCurrency: (curr: 'BDT' | 'USD') => void;
  currencySymbol: string;
  formatMoney: (amount: number, hideDecimalsIfWhole?: boolean) => string;

  matches: Match[];
  selectedSport: SportCategory;
  setSelectedSport: (sport: SportCategory) => void;
  activeFilter: 'all' | 'live' | 'upcoming';
  setActiveFilter: (filter: 'all' | 'live' | 'upcoming') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedMatch: Match | null;
  setSelectedMatch: (match: Match | null) => void;

  // Wallet & Banking
  balance: number;
  transactions: WalletTransaction[];
  deposit: (amount: number, methodName?: string, txId?: string, bonusAmount?: number) => void;
  withdraw: (amount: number, method: string, accountNumber: string) => boolean;
  submitDepositRequest: (
    amount: number,
    methodName: string,
    senderNumber: string,
    txId: string,
    bonusAmount?: number,
    screenshotUrl?: string
  ) => void;
  submitWithdrawRequest: (amount: number, method: string, accountNumber: string) => boolean;
  resetWallet: () => void;
  depositMethods: DepositMethodOption[];
  updateDepositMethodNumber: (id: string, newNumber: string) => void;

  // Admin & Approval Management
  withdrawRequests: WithdrawRequest[];
  approveDepositRequest: (id: string) => void;
  rejectDepositRequest: (id: string, reason?: string) => void;
  approveWithdrawalRequest: (id: string, payoutTxId?: string) => void;
  rejectWithdrawalRequest: (id: string, reason?: string) => void;
  approveAllPendingDeposits: () => void;
  approveAllPendingWithdrawals: () => void;
  autoApproveDeposits: boolean;
  setAutoApproveDeposits: (val: boolean) => void;
  updateCommissionRate: (ratePercent: number) => void;
  pendingActionsCount: number;

  // Site Owner Revenue & Vault
  ownerVault: {
    totalDepositsVolume: number;
    totalWithdrawalsVolume: number;
    totalTurnoverVolume: number;
    houseProfitBalance: number;
    commissionRatePercent: number;
    recentPlayerDeposits: PlayerDepositAudit[];
  };
  withdrawOwnerProfits: (amount: number, destination: string) => boolean;

  // Odds formatting
  oddsFormat: OddsFormat;
  setOddsFormat: (fmt: OddsFormat) => void;

  // Bet Slip
  selections: BetSelection[];
  toggleSelection: (selection: BetSelection) => void;
  removeSelection: (outcomeId: string) => void;
  clearSlip: () => void;
  placedBets: PlacedBet[];
  placeBet: (
    type: 'single' | 'parlay',
    options: { parlayStake?: number; singleStakes?: Record<string, number> }
  ) => boolean;
  cashOutBet: (betId: string) => void;

  // Live Simulation
  isSimulating: boolean;
  setIsSimulating: (running: boolean) => void;
  simulateTick: () => void;
  fastForwardMatch: (matchId: string) => void;

  // Toasts
  toasts: ToastItem[];
  removeToast: (id: string) => void;
  addToast: (title: string, message: string, type?: ToastItem['type']) => void;

  // Audio
  isMuted: boolean;
  toggleMute: () => void;

  // Modals & Sliders
  openBetSlipMobile: boolean;
  setOpenBetSlipMobile: (open: boolean) => void;
  activeModal: 'wallet' | 'withdraw' | 'owner_vault' | 'admin_panel' | 'my_bets' | 'ai_insights' | 'responsible' | 'referral' | 'vip' | 'app_install' | null;
  setActiveModal: (modal: 'wallet' | 'withdraw' | 'owner_vault' | 'admin_panel' | 'my_bets' | 'ai_insights' | 'responsible' | 'referral' | 'vip' | 'app_install' | null) => void;
  modalMatch: Match | null;
  setModalMatch: (match: Match | null) => void;

  // Referral & Zero-Loss Affiliate System
  referralStats: ReferralStats;
  ownerReferralSettings: OwnerReferralSettings;
  claimReferralCommission: () => boolean;
  simulateFriendReferral: (friendName: string, depositAmount: number, wagerAmount: number) => void;
  updateOwnerReferralSettings: (settings: Partial<OwnerReferralSettings>) => void;

  // VIP Tier & Zero-Loss Daily and Weekly Cashback System
  vipStats: UserVIPStats;
  ownerVIPSettings: OwnerVIPCashbackSettings;
  claimDailyCashback: () => boolean;
  claimWeeklyCashback: () => boolean;
  simulateTestLoss: (lossAmount?: number) => void;
  updateOwnerVIPSettings: (settings: Partial<OwnerVIPCashbackSettings>) => void;
  recordTurnoverAndLoss: (wagerAmount: number, winPayoutAmount: number) => void;

  // Responsible Gaming
  responsibleSettings: ResponsibleGamingSettings;
  updateResponsibleSettings: (settings: Partial<ResponsibleGamingSettings>) => void;

  // Mobile Mode & Touch Experience
  isMobileMode: boolean;
  setIsMobileMode: (val: boolean) => void;
  toggleMobileMode: () => void;
  isPhoneFrame: boolean;
  setIsPhoneFrame: (val: boolean) => void;
  isMobileDrawerOpen: boolean;
  setIsMobileDrawerOpen: (val: boolean) => void;
}

const BettingContext = createContext<BettingContextType | undefined>(undefined);

const STORAGE_KEY_BALANCE = 'apexbet_balance_zero_v1';
const STORAGE_KEY_BETS = 'apexbet_bets_zero_v1';
const STORAGE_KEY_TXS = 'apexbet_txs_zero_v1';
const STORAGE_KEY_METHODS = 'apexbet_deposit_methods_v1';
const STORAGE_KEY_OWNER_VAULT = 'apexbet_owner_vault_v1';
const STORAGE_KEY_WITHDRAW_REQUESTS = 'apexbet_withdraw_requests_v1';
const STORAGE_KEY_AUTO_APPROVE = 'apexbet_auto_approve_v1';
const STORAGE_KEY_REFERRAL_STATS = 'apexbet_referral_stats_v1';
const STORAGE_KEY_OWNER_REFERRAL = 'apexbet_owner_referral_v1';
const STORAGE_KEY_VIP_STATS = 'apexbet_vip_stats_v1';
const STORAGE_KEY_OWNER_VIP = 'apexbet_owner_vip_v1';

export const BettingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<PlatformView>('sportsbook');
  const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);
  const [selectedSport, setSelectedSport] = useState<SportCategory>('all');
  const [activeFilter, setActiveFilter] = useState<'all' | 'live' | 'upcoming'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(INITIAL_MATCHES[0]);

  // Bangladesh System: Language & Currency
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('apexbet_bd_lang') as Language) || 'bn';
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('apexbet_bd_lang', lang);
  }, []);

  const t = language === 'bn' ? BN_TRANSLATIONS : EN_TRANSLATIONS;

  const [currency, setCurrencyState] = useState<'BDT' | 'USD'>('BDT');
  const setCurrency = useCallback((curr: 'BDT' | 'USD') => {
    setCurrencyState(curr);
  }, []);

  const currencySymbol = currency === 'BDT' ? '৳' : '$';

  const formatMoney = useCallback(
    (amount: number, hideDecimalsIfWhole = false) => {
      if (currency === 'BDT') {
        return formatBDT(amount, hideDecimalsIfWhole);
      }
      return `$${amount.toLocaleString('en-US', {
        minimumFractionDigits: hideDecimalsIfWhole && Number.isInteger(amount) ? 0 : 2,
        maximumFractionDigits: 2,
      })}`;
    },
    [currency]
  );

  // Wallet - Starts strictly at 0.00 as requested!
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_BALANCE);
    return saved !== null ? parseFloat(saved) : 0.0;
  });

  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_TXS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  // 10 Deposit Methods Configuration (Owner editable)
  const [depositMethods, setDepositMethods] = useState<DepositMethodOption[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_METHODS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_DEPOSIT_METHODS;
      }
    }
    return INITIAL_DEPOSIT_METHODS;
  });

  // Site Owner Vault & Revenue Pool (Configured for Bangladesh System BDT)
  const [ownerVault, setOwnerVault] = useState<{
    totalDepositsVolume: number;
    totalWithdrawalsVolume: number;
    totalTurnoverVolume: number;
    houseProfitBalance: number;
    commissionRatePercent: number;
    recentPlayerDeposits: PlayerDepositAudit[];
  }>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_OWNER_VAULT);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          totalTurnoverVolume: parsed.totalTurnoverVolume || 1845200.0,
        };
      } catch {}
    }
    return {
      totalDepositsVolume: 428500.0,
      totalWithdrawalsVolume: 124000.0,
      totalTurnoverVolume: 1845200.0,
      houseProfitBalance: 42850.0, // 10% commission on platform volume
      commissionRatePercent: 10,
      recentPlayerDeposits: [
        {
          id: 'dep-seed-1',
          user: 'Player #8921 (Chittagong)',
          method: 'bKash Personal',
          accountNumber: '01712-884920',
          amount: 5000,
          ownerCut: 500,
          txId: '9K28FN0911',
          time: '1 min ago',
          status: 'verified',
        },
        {
          id: 'dep-seed-2',
          user: 'Player #3301 (Dhaka)',
          method: 'Nagad Personal',
          accountNumber: '01928-334912',
          amount: 10000,
          ownerCut: 1000,
          txId: '8HN93KL410',
          time: '3 mins ago',
          status: 'verified',
        },
        {
          id: 'dep-seed-3',
          user: 'VIP Trader #770 (Sylhet)',
          method: 'USDT TRC-20',
          accountNumber: 'TQn9Y2kh...F11',
          amount: 25000,
          ownerCut: 2500,
          txId: '0x8fba3819c9e',
          time: '6 mins ago',
          status: 'verified',
        },
      ],
    };
  });

  // Bets
  const [selections, setSelections] = useState<BetSelection[]>([]);
  const [placedBets, setPlacedBets] = useState<PlacedBet[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_BETS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  // Settings
  const [oddsFormat, setOddsFormat] = useState<OddsFormat>('decimal');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  // Admin & Approval Management States
  const [withdrawRequests, setWithdrawRequests] = useState<WithdrawRequest[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_WITHDRAW_REQUESTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return [
      {
        id: 'wd-req-1',
        user: 'Player #4490 (Dhaka)',
        date: '10 mins ago',
        amount: 2500,
        method: 'bKash Personal',
        accountNumber: '01819-223344',
        status: 'pending',
        transactionId: 'WD-REQ-9811',
      },
      {
        id: 'wd-req-2',
        user: 'Player #1209 (Sylhet)',
        date: '25 mins ago',
        amount: 1500,
        method: 'Nagad Personal',
        accountNumber: '01799-334455',
        status: 'completed',
        transactionId: 'WD-REQ-8820',
        payoutTxId: 'NGD98231012',
      },
    ];
  });

  const [autoApproveDeposits, setAutoApproveDepositsState] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_AUTO_APPROVE);
    return saved !== null ? saved === 'true' : false; // Default manual approval so owner has full control
  });

  const setAutoApproveDeposits = useCallback((val: boolean) => {
    setAutoApproveDepositsState(val);
    localStorage.setItem(STORAGE_KEY_AUTO_APPROVE, val ? 'true' : 'false');
  }, []);

  // Modals
  const [openBetSlipMobile, setOpenBetSlipMobile] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<
    'wallet' | 'withdraw' | 'owner_vault' | 'admin_panel' | 'my_bets' | 'ai_insights' | 'responsible' | 'referral' | 'vip' | 'app_install' | null
  >(null);
  const [modalMatch, setModalMatch] = useState<Match | null>(null);

  // Mobile Mode & Touch Navigation
  const [isMobileMode, setIsMobileModeState] = useState<boolean>(() => {
    const saved = localStorage.getItem('apexbet_mobile_mode');
    if (saved !== null) {
      return saved === 'true';
    }
    // Default to true as user explicitly requested mobile mode!
    return true;
  });

  const setIsMobileMode = useCallback((val: boolean) => {
    setIsMobileModeState(val);
    localStorage.setItem('apexbet_mobile_mode', String(val));
  }, []);

  const toggleMobileMode = useCallback(() => {
    setIsMobileModeState((prev) => {
      const next = !prev;
      localStorage.setItem('apexbet_mobile_mode', String(next));
      return next;
    });
  }, []);

  const [isPhoneFrame, setIsPhoneFrameState] = useState<boolean>(() => {
    const saved = localStorage.getItem('apexbet_phone_frame');
    return saved !== null ? saved === 'true' : true;
  });

  const setIsPhoneFrame = useCallback((val: boolean) => {
    setIsPhoneFrameState(val);
    localStorage.setItem('apexbet_phone_frame', String(val));
  }, []);

  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);

  // Referral & Zero-Loss Affiliate System State
  const [referralStats, setReferralStats] = useState<ReferralStats>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_REFERRAL_STATS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return {
      referralCode: 'APEX-BD778',
      referralLink: 'https://apexbet.live/?ref=APEX-BD778',
      totalReferred: 3,
      activeDepositors: 2,
      totalCommissionEarned: 50.0,
      claimableCommission: 50.0,
      commissionRatePercent: 1.0,
      friends: [
        {
          id: 'ref-1',
          name: 'সাকিব আল হাসান',
          phoneOrUser: '01711-***490',
          joinedAt: '২ দিন আগে',
          status: 'active_bettor',
          totalDeposited: 2000,
          totalWagered: 3500,
          commissionEarned: 35.0,
          ownerProfitGenerated: 175.0,
        },
        {
          id: 'ref-2',
          name: 'রাকিবুল ইসলাম',
          phoneOrUser: '01912-***821',
          joinedAt: 'গতকাল',
          status: 'active_bettor',
          totalDeposited: 1000,
          totalWagered: 1500,
          commissionEarned: 15.0,
          ownerProfitGenerated: 75.0,
        },
        {
          id: 'ref-3',
          name: 'মেহেদী হাসান',
          phoneOrUser: '01823-***104',
          joinedAt: 'আজ সকাল ১০:২০',
          status: 'deposited',
          totalDeposited: 500,
          totalWagered: 300,
          commissionEarned: 0.0, // Needs ৳1,000 turnover to unlock commission!
          ownerProfitGenerated: 25.0,
        },
      ],
      claimsHistory: [
        {
          id: 'claim-seed-1',
          date: 'গতকাল রাত ৯:১৫',
          amount: 40.0,
          description: 'রেফারেল টার্নওভার কমিশন উত্তোলন (৳৪,০০০ বেটিং ভলিউম)',
          status: 'claimed',
        },
      ],
    };
  });

  const [ownerReferralSettings, setOwnerReferralSettings] = useState<OwnerReferralSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_OWNER_REFERRAL);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return {
      isActive: true,
      commissionModel: 'turnover',
      commissionRatePercent: 1.0,
      minFriendDepositRequired: 500,
      minFriendWagerRequired: 1000,
      antiFraudStrict: true,
      totalReferralCommissionPaid: 40.0,
      totalOwnerProfitFromReferredUsers: 275.0,
    };
  });

  // VIP Tier & Zero-Loss Weekly Cashback States
  const [vipStats, setVipStats] = useState<UserVIPStats>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_VIP_STATS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return INITIAL_USER_VIP_STATS;
  });

  const [ownerVIPSettings, setOwnerVIPSettings] = useState<OwnerVIPCashbackSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_OWNER_VIP);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return INITIAL_OWNER_VIP_SETTINGS;
  });

  // Responsible settings
  const [responsibleSettings, setResponsibleSettings] = useState<ResponsibleGamingSettings>({
    dailyDepositLimit: 5000,
    singleBetLimit: 1000,
    realityCheckMinutes: 60,
    selfExclusionActive: false,
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (title: string, message: string, type: ToastItem['type'] = 'info') => {
      const id = 'toast_' + Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev.slice(-4), { id, title, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleMute = () => {
    const muted = sounds.toggleMute();
    setIsMuted(muted);
    addToast('Audio Setting', muted ? 'Sound muted' : 'Sound enabled', 'info');
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_BALANCE, balance.toString());
  }, [balance]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_BETS, JSON.stringify(placedBets));
  }, [placedBets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TXS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_METHODS, JSON.stringify(depositMethods));
  }, [depositMethods]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_OWNER_VAULT, JSON.stringify(ownerVault));
  }, [ownerVault]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_WITHDRAW_REQUESTS, JSON.stringify(withdrawRequests));
  }, [withdrawRequests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_REFERRAL_STATS, JSON.stringify(referralStats));
  }, [referralStats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_OWNER_REFERRAL, JSON.stringify(ownerReferralSettings));
  }, [ownerReferralSettings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_VIP_STATS, JSON.stringify(vipStats));
  }, [vipStats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_OWNER_VIP, JSON.stringify(ownerVIPSettings));
  }, [ownerVIPSettings]);

  // Periodic incoming deposits simulation from global platform players (Site Revenue Generator)
  useEffect(() => {
    if (!isSimulating) return;
    const interval = setInterval(() => {
      // Simulate random platform player deposit
      const samplePlayers = [
        'Player #4829 (Dhaka)',
        'VIP #1024 (Sylhet)',
        'Player #7731 (Chittagong)',
        'Player #9012 (Rajshahi)',
        'High Roller #550 (Khulna)',
        'Crypto Trader #89 (Barisal)',
        'Player #6214 (Gazipur)',
      ];
      const randomPlayer = samplePlayers[Math.floor(Math.random() * samplePlayers.length)];
      const randomMethod = depositMethods[Math.floor(Math.random() * depositMethods.length)];
      const randomAmount = [20, 50, 100, 150, 250, 500, 800, 1200][Math.floor(Math.random() * 8)];
      const cut = parseFloat((randomAmount * (ownerVault.commissionRatePercent / 100)).toFixed(2));
      const simulatedTxId = (randomMethod.category === 'crypto' ? '0x' : 'TXN') + Math.random().toString(36).substring(2, 10).toUpperCase();

      setOwnerVault((prev) => ({
        ...prev,
        totalDepositsVolume: prev.totalDepositsVolume + randomAmount,
        houseProfitBalance: parseFloat((prev.houseProfitBalance + cut).toFixed(2)),
        recentPlayerDeposits: [
          {
            id: 'dep-live-' + Date.now(),
            user: randomPlayer,
            method: randomMethod.name,
            accountNumber: randomMethod.numberOrAddress,
            amount: randomAmount,
            ownerCut: cut,
            txId: simulatedTxId,
            time: 'Just now',
            status: 'verified',
          },
          ...prev.recentPlayerDeposits.slice(0, 29),
        ],
      }));
    }, 18000);

    return () => clearInterval(interval);
  }, [isSimulating, depositMethods, ownerVault.commissionRatePercent]);

  // Toggle Bet Slip Selection
  const toggleSelection = (sel: BetSelection) => {
    sounds.playClick();
    setSelections((prev) => {
      const exists = prev.some((s) => s.outcomeId === sel.outcomeId);
      if (exists) {
        return prev.filter((s) => s.outcomeId !== sel.outcomeId);
      } else {
        // If same match and market, replace previous selection in that market
        const filtered = prev.filter(
          (s) => !(s.matchId === sel.matchId && s.marketName === sel.marketName)
        );
        return [...filtered, sel];
      }
    });
  };

  const removeSelection = (outcomeId: string) => {
    sounds.playClick();
    setSelections((prev) => prev.filter((s) => s.outcomeId !== outcomeId));
  };

  const clearSlip = () => {
    sounds.playClick();
    setSelections([]);
  };

  // Deposit funds with method, TrxID, bonus, and site owner cut
  const deposit = (
    amount: number,
    methodName: string = 'bKash/Nagad Deposit',
    txId?: string,
    bonusAmount: number = 0
  ) => {
    if (amount <= 0) return;
    const totalCredit = amount + bonusAmount;
    setBalance((prev) => prev + totalCredit);
    const actualTxId = txId || 'TXN' + Math.floor(10000000 + Math.random() * 90000000);
    const newTx: WalletTransaction = {
      id: 'tx-' + Date.now(),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'deposit',
      amount: totalCredit,
      description: `Deposit via ${methodName}${bonusAmount > 0 ? ` (+${formatMoney(bonusAmount)} Bonus)` : ''}`,
      method: methodName,
      txId: actualTxId,
      status: 'completed',
    };
    setTransactions((prev) => [newTx, ...prev]);

    // Calculate site owner revenue (10% platform deposit cut)
    const ownerProfitCut = parseFloat((amount * (ownerVault.commissionRatePercent / 100)).toFixed(2));
    setOwnerVault((prev) => ({
      ...prev,
      totalDepositsVolume: prev.totalDepositsVolume + amount,
      houseProfitBalance: parseFloat((prev.houseProfitBalance + ownerProfitCut).toFixed(2)),
      recentPlayerDeposits: [
        {
          id: 'dep-' + Date.now(),
          user: 'Player (You)',
          method: methodName,
          accountNumber: depositMethods.find((m) => m.name === methodName)?.numberOrAddress || 'Official Number',
          amount,
          ownerCut: ownerProfitCut,
          txId: actualTxId,
          time: 'Just now',
          status: 'verified',
        },
        ...prev.recentPlayerDeposits.slice(0, 29),
      ],
    }));

    sounds.playCashout();
    addToast(
      language === 'bn' ? 'ডিপোজিট সফল হয়েছে! 💰' : 'Deposit Successful! 💰',
      language === 'bn'
        ? `আপনার অ্যাকাউন্টে ${formatMoney(totalCredit)} যুক্ত হয়েছে (TrxID: ${actualTxId})`
        : `Added ${formatMoney(totalCredit)} to your balance (TrxID: ${actualTxId}).`,
      'success'
    );
  };

  // Withdraw funds
  const withdraw = (amount: number, method: string, accountNumber: string): boolean => {
    if (amount <= 0) {
      addToast('Invalid Amount', 'Please enter a valid withdrawal amount.', 'warning');
      return false;
    }
    if (amount > balance) {
      addToast(
        language === 'bn' ? 'ব্যালেন্স অপর্যাপ্ত' : 'Insufficient Funds',
        language === 'bn' ? `আপনার অ্যাকাউন্টে ${formatMoney(balance)} রয়েছে।` : `You have ${formatMoney(balance)} available.`,
        'warning'
      );
      return false;
    }
    const minWd = currency === 'BDT' ? 200 : 10;
    if (amount < minWd) {
      addToast(
        language === 'bn' ? 'ন্যূনতম উত্তোলন' : 'Minimum Withdrawal',
        language === 'bn' ? `ন্যূনতম উত্তোলন পরিমাণ ${formatMoney(minWd)}` : `Minimum withdrawal amount is ${formatMoney(minWd)}.`,
        'warning'
      );
      return false;
    }

    setBalance((prev) => prev - amount);
    const txId = 'WD' + Math.floor(10000000 + Math.random() * 90000000);
    const newTx: WalletTransaction = {
      id: 'tx-wd-' + Date.now(),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'withdrawal',
      amount: -amount,
      description: `Withdrawal to ${method} (${accountNumber})`,
      method,
      txId,
      status: 'completed',
    };
    setTransactions((prev) => [newTx, ...prev]);

    setOwnerVault((prev) => ({
      ...prev,
      totalWithdrawalsVolume: prev.totalWithdrawalsVolume + amount,
    }));

    sounds.playClick();
    addToast(
      language === 'bn' ? 'উত্তোলন সফল হয়েছে! 🏧' : 'Withdrawal Approved! 🏧',
      language === 'bn'
        ? `${method} (${accountNumber}) এ ${formatMoney(amount)} পাঠানো হয়েছে। TrxID: ${txId}`
        : `Sent ${formatMoney(amount)} to ${method} (${accountNumber}). TrxID: ${txId}`,
      'success'
    );
    return true;
  };

  // Submit Deposit Request (Supports both instant auto-approval or manual admin verification)
  const submitDepositRequest = (
    amount: number,
    methodName: string = 'bKash Personal',
    senderNumber: string,
    txId: string,
    bonusAmount: number = 0,
    screenshotUrl?: string
  ) => {
    if (amount <= 0) return;
    const actualTxId = txId || 'TXN' + Math.floor(10000000 + Math.random() * 90000000);
    const ownerProfitCut = parseFloat((amount * (ownerVault.commissionRatePercent / 100)).toFixed(2));

    if (autoApproveDeposits) {
      deposit(amount, methodName, actualTxId, bonusAmount);
      return;
    }

    // Manual Admin Approval Mode:
    const newDeposit: PlayerDepositAudit = {
      id: 'dep-' + Date.now(),
      user: 'Player (You)',
      senderNumber: senderNumber || '017XXXXXXXX',
      method: methodName,
      accountNumber: depositMethods.find((m) => m.name === methodName)?.numberOrAddress || 'Official Number',
      amount,
      bonusAmount,
      ownerCut: ownerProfitCut,
      txId: actualTxId,
      screenshotUrl: screenshotUrl || undefined,
      time: 'Just now',
      status: 'pending',
      isUserSubmission: true,
    };

    setOwnerVault((prev) => ({
      ...prev,
      recentPlayerDeposits: [newDeposit, ...prev.recentPlayerDeposits],
    }));

    const newTx: WalletTransaction = {
      id: 'tx-dep-pending-' + Date.now(),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'deposit',
      amount: amount + bonusAmount,
      description: `Pending Deposit via ${methodName} (TrxID: ${actualTxId})`,
      method: methodName,
      txId: actualTxId,
      screenshotUrl: screenshotUrl || undefined,
      status: 'pending',
    };
    setTransactions((prev) => [newTx, ...prev]);

    sounds.playClick();
    addToast(
      language === 'bn' ? 'ডিপোজিট অনুরোধ জমা হয়েছে! ⏳' : 'Deposit Request Submitted! ⏳',
      language === 'bn'
        ? `${formatMoney(amount)} জমার অনুরোধ সফলভাবে জমা হয়েছে। অ্যাডমিন TrxID: ${actualTxId} যাচাই করে দ্রুত ব্যালেন্স অনুমোদন করবেন।`
        : `Submitted deposit of ${formatMoney(amount)}. Admin will verify TrxID: ${actualTxId} and credit your balance.`,
      'info'
    );
  };

  // Admin approves a pending deposit
  const approveDepositRequest = (id: string) => {
    const depositItem = ownerVault.recentPlayerDeposits.find((d) => d.id === id);
    if (!depositItem) return;

    // Mark verified
    setOwnerVault((prev) => ({
      ...prev,
      totalDepositsVolume: prev.totalDepositsVolume + depositItem.amount,
      houseProfitBalance: parseFloat((prev.houseProfitBalance + depositItem.ownerCut).toFixed(2)),
      recentPlayerDeposits: prev.recentPlayerDeposits.map((d) =>
        d.id === id ? { ...d, status: 'verified' as const } : d
      ),
    }));

    // If it was player's own submission, credit user balance
    if (depositItem.isUserSubmission) {
      const creditAmt = depositItem.amount + (depositItem.bonusAmount || 0);
      setBalance((prev) => prev + creditAmt);
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.txId === depositItem.txId
            ? { ...tx, status: 'completed', description: `Approved Deposit via ${depositItem.method}` }
            : tx
        )
      );
    }

    sounds.playCashout();
    confetti({ particleCount: 60, spread: 60 });
    addToast(
      language === 'bn' ? 'ডিপোজিট অনুমোদিত! ✅' : 'Deposit Approved! ✅',
      language === 'bn'
        ? `TrxID: ${depositItem.txId} (${formatMoney(depositItem.amount)}) সফলভাবে অনুমোদন করা হয়েছে। মালিকের ভল্টে +${formatMoney(depositItem.ownerCut)} যোগ হয়েছে।`
        : `TrxID: ${depositItem.txId} approved. Added +${formatMoney(depositItem.ownerCut)} to Owner Vault.`,
      'success'
    );
  };

  // Admin rejects a pending deposit
  const rejectDepositRequest = (id: string, reason: string = 'Invalid TrxID or funds not received') => {
    const depositItem = ownerVault.recentPlayerDeposits.find((d) => d.id === id);
    if (!depositItem) return;

    setOwnerVault((prev) => ({
      ...prev,
      recentPlayerDeposits: prev.recentPlayerDeposits.map((d) =>
        d.id === id ? { ...d, status: 'rejected' as const, rejectionReason: reason } : d
      ),
    }));

    if (depositItem.isUserSubmission) {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.txId === depositItem.txId ? { ...tx, status: 'rejected', description: `Deposit Rejected: ${reason}` } : tx
        )
      );
    }

    addToast(
      language === 'bn' ? 'ডিপোজিট বাতিল করা হয়েছে ❌' : 'Deposit Request Rejected ❌',
      language === 'bn'
        ? `TrxID: ${depositItem.txId} বাতিল করা হয়েছে। কারণ: ${reason}`
        : `Deposit request rejected. Reason: ${reason}`,
      'warning'
    );
  };

  // Submit withdrawal request
  const submitWithdrawRequest = (amount: number, method: string, accountNumber: string): boolean => {
    if (amount <= 0) {
      addToast('Invalid Amount', 'Please enter a valid withdrawal amount.', 'warning');
      return false;
    }
    if (amount > balance) {
      addToast(
        language === 'bn' ? 'ব্যালেন্স অপর্যাপ্ত' : 'Insufficient Funds',
        language === 'bn' ? `আপনার অ্যাকাউন্টে ${formatMoney(balance)} রয়েছে।` : `You have ${formatMoney(balance)} available.`,
        'warning'
      );
      return false;
    }
    const minWd = currency === 'BDT' ? 200 : 10;
    if (amount < minWd) {
      addToast(
        language === 'bn' ? 'ন্যূনতম উত্তোলন' : 'Minimum Withdrawal',
        language === 'bn' ? `ন্যূনতম উত্তোলন পরিমাণ ${formatMoney(minWd)}` : `Minimum withdrawal amount is ${formatMoney(minWd)}.`,
        'warning'
      );
      return false;
    }

    // Deduct player balance immediately
    setBalance((prev) => prev - amount);
    const txId = 'WD' + Math.floor(10000000 + Math.random() * 90000000);

    const newWdRequest: WithdrawRequest = {
      id: 'wd-req-' + Date.now(),
      user: 'Player (You)',
      date: 'Just now',
      amount,
      method,
      accountNumber,
      status: 'pending',
      transactionId: txId,
    };

    setWithdrawRequests((prev) => [newWdRequest, ...prev]);

    const newTx: WalletTransaction = {
      id: 'tx-wd-' + Date.now(),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'withdrawal',
      amount: -amount,
      description: `Withdrawal Request to ${method} (${accountNumber})`,
      method,
      txId,
      status: 'pending',
    };
    setTransactions((prev) => [newTx, ...prev]);

    sounds.playClick();
    addToast(
      language === 'bn' ? 'উত্তোলন অনুরোধ গৃহীত হয়েছে! 🏧' : 'Withdrawal Request Submitted! 🏧',
      language === 'bn'
        ? `${method} (${accountNumber}) এ ${formatMoney(amount)} উত্তোলনের অনুরোধ জমা হয়েছে। অ্যাডমিন প্যানেল থেকে টাকা পাঠানো হবে।`
        : `Requested ${formatMoney(amount)} to ${method} (${accountNumber}). Awaiting admin processing.`,
      'info'
    );
    return true;
  };

  // Admin approves / marks withdrawal as paid
  const approveWithdrawalRequest = (id: string, payoutTxId?: string) => {
    const wdItem = withdrawRequests.find((w) => w.id === id);
    if (!wdItem) return;

    const actualPayoutTrx = payoutTxId || ('BKASH-PAY-' + Math.floor(10000000 + Math.random() * 90000000));

    setWithdrawRequests((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, status: 'completed' as const, payoutTxId: actualPayoutTrx } : w
      )
    );

    // Update transactions if matching
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.txId === wdItem.transactionId
          ? { ...tx, status: 'completed', description: `Withdrawal Paid via ${wdItem.method} (${actualPayoutTrx})` }
          : tx
      )
    );

    setOwnerVault((prev) => ({
      ...prev,
      totalWithdrawalsVolume: prev.totalWithdrawalsVolume + wdItem.amount,
    }));

    sounds.playCashout();
    addToast(
      language === 'bn' ? 'উইথড্রল পরিশোধ সম্পন্ন! 💸' : 'Withdrawal Completed! 💸',
      language === 'bn'
        ? `${wdItem.user} কে ${formatMoney(wdItem.amount)} সফলভাবে পরিশোধ করা হয়েছে (${actualPayoutTrx})`
        : `Paid out ${formatMoney(wdItem.amount)} to ${wdItem.user} (${actualPayoutTrx})`,
      'success'
    );
  };

  // Admin rejects withdrawal and refunds player
  const rejectWithdrawalRequest = (id: string, reason: string = 'Account details mismatched') => {
    const wdItem = withdrawRequests.find((w) => w.id === id);
    if (!wdItem) return;

    setWithdrawRequests((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: 'rejected' as const } : w))
    );

    // Refund player balance
    if (wdItem.user === 'Player (You)') {
      setBalance((prev) => prev + wdItem.amount);
    }

    setTransactions((prev) =>
      prev.map((tx) =>
        tx.txId === wdItem.transactionId
          ? { ...tx, status: 'rejected', description: `Withdrawal Declined & Refunded (${reason})` }
          : tx
      )
    );

    addToast(
      language === 'bn' ? 'উইথড্রল বাতিল ও রিফান্ড সম্পন্ন' : 'Withdrawal Declined & Refunded',
      language === 'bn'
        ? `${formatMoney(wdItem.amount)} প্লেয়ারের মূল ব্যালেন্সে রিফান্ড করা হয়েছে। কারণ: ${reason}`
        : `Refunded ${formatMoney(wdItem.amount)} to player balance. Reason: ${reason}`,
      'warning'
    );
  };

  // 1-Click Approve All Pending Deposits
  const approveAllPendingDeposits = () => {
    const pendingList = ownerVault.recentPlayerDeposits.filter((d) => d.status === 'pending');
    if (pendingList.length === 0) {
      addToast(language === 'bn' ? 'কোনো অপেক্ষমান ডিপোজিট নেই' : 'No Pending Deposits', '', 'info');
      return;
    }

    pendingList.forEach((dep) => {
      approveDepositRequest(dep.id);
    });

    sounds.playCashout();
    addToast(
      language === 'bn' ? '⚡ ১-ক্লিকে সব ডিপোজিট অনুমোদিত!' : '⚡ All Deposits Approved in 1-Click!',
      language === 'bn'
        ? `মোট ${pendingList.length}টি অপেক্ষমান ডিপোজিট অনুমোদন এবং ব্যালেন্সে ক্রেডিট করা হয়েছে!`
        : `Successfully approved and credited all ${pendingList.length} pending deposits!`,
      'success'
    );
  };

  // 1-Click Approve All Pending Withdrawals
  const approveAllPendingWithdrawals = () => {
    const pendingList = withdrawRequests.filter((w) => w.status === 'pending');
    if (pendingList.length === 0) {
      addToast(language === 'bn' ? 'কোনো অপেক্ষমান উইথড্রল নেই' : 'No Pending Withdrawals', '', 'info');
      return;
    }

    pendingList.forEach((w) => {
      approveWithdrawalRequest(w.id);
    });

    sounds.playCashout();
    addToast(
      language === 'bn' ? '⚡ ১-ক্লিকে সব উইথড্রল পরিশোধ সম্পন্ন!' : '⚡ All Withdrawals Paid in 1-Click!',
      language === 'bn'
        ? `মোট ${pendingList.length}টি উইথড্রল অনুরোধ সফলভাবে পরিশোধ করা হয়েছে!`
        : `Successfully marked all ${pendingList.length} pending withdrawals as paid!`,
      'success'
    );
  };

  // Update commission rate
  const updateCommissionRate = (ratePercent: number) => {
    if (ratePercent < 1 || ratePercent > 50) return;
    setOwnerVault((prev) => ({
      ...prev,
      commissionRatePercent: ratePercent,
    }));
    addToast(
      language === 'bn' ? 'কমিশন রেট আপডেট হয়েছে' : 'Commission Rate Updated',
      language === 'bn'
        ? `সাইট মালিকের ডিপোজিট কমিশন ${ratePercent}% সেট করা হয়েছে।`
        : `Site owner deposit commission set to ${ratePercent}%.`,
      'success'
    );
  };

  const pendingActionsCount =
    (ownerVault.recentPlayerDeposits?.filter((d) => d.status === 'pending').length || 0) +
    (withdrawRequests?.filter((w) => w.status === 'pending').length || 0);

  // Site Owner updates a deposit number
  const updateDepositMethodNumber = (id: string, newNumber: string) => {
    setDepositMethods((prev) =>
      prev.map((m) => (m.id === id ? { ...m, numberOrAddress: newNumber } : m))
    );
    addToast('Number Updated', `Deposit method channel number updated.`, 'success');
  };

  // Site Owner withdraws accumulated profit
  const withdrawOwnerProfits = (amount: number, destination: string): boolean => {
    if (amount <= 0 || amount > ownerVault.houseProfitBalance) {
      addToast('Invalid Amount', 'Cannot withdraw more than available Owner Profit Balance.', 'warning');
      return false;
    }
    setOwnerVault((prev) => ({
      ...prev,
      houseProfitBalance: parseFloat((prev.houseProfitBalance - amount).toFixed(2)),
    }));
    sounds.playCashout();
    addToast(
      'Owner Profit Withdrawn! 👑',
      `$${amount.toFixed(2)} sent to site owner account: ${destination}`,
      'success'
    );
    return true;
  };

  const resetWallet = () => {
    setBalance(0.0);
    const newTx: WalletTransaction = {
      id: 'tx-' + Date.now(),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'reset',
      amount: 0.0,
      description: 'Bankroll balance reset to $0.00',
    };
    setTransactions((prev) => [newTx, ...prev]);
    addToast('Bankroll Reset', 'Your wallet has been reset to $0.00.', 'info');
  };

  // Referral & Zero-Loss Affiliate System Handlers
  const claimReferralCommission = useCallback((): boolean => {
    if (referralStats.claimableCommission <= 0) {
      addToast(
        language === 'bn' ? 'কোনো কমিশন জমা নেই' : 'No Commission Available',
        language === 'bn'
          ? 'আপনার কোনো ক্লেইমযোগ্য রেফারেল কমিশন নেই।'
          : 'You have no claimable referral commission at this time.',
        'warning'
      );
      return false;
    }

    const amountToClaim = referralStats.claimableCommission;

    // 1. Credit to user's real balance
    setBalance((prev) => parseFloat((prev + amountToClaim).toFixed(2)));

    // 2. Add transaction record
    const newTx: WalletTransaction = {
      id: 'tx-ref-' + Date.now(),
      date: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      type: 'bonus',
      amount: amountToClaim,
      description:
        language === 'bn'
          ? `রেফারেল কমিশন উত্তোলন (0% ঝুঁকিহীন টার্নওভার বোনাস - ${formatMoney(amountToClaim, true)})`
          : `Referral Commission Claim (Turnover Reward - ${formatMoney(amountToClaim, true)})`,
      status: 'completed',
    };
    setTransactions((prev) => [newTx, ...prev]);

    // 3. Add to claims history and reset claimable commission
    const claimRecord: ReferralRewardClaim = {
      id: 'claim-' + Date.now(),
      date: 'আজ মাত্র',
      amount: amountToClaim,
      description:
        language === 'bn'
          ? `রেফারেল কমিশন মেইন ওয়ালেটে স্থানান্তর`
          : `Referral commission transferred to main wallet`,
      status: 'claimed',
    };

    setReferralStats((prev) => ({
      ...prev,
      claimableCommission: 0,
      claimsHistory: [claimRecord, ...prev.claimsHistory],
    }));

    // 4. Update owner referral paid ledger
    setOwnerReferralSettings((prev) => ({
      ...prev,
      totalReferralCommissionPaid: parseFloat(
        (prev.totalReferralCommissionPaid + amountToClaim).toFixed(2)
      ),
    }));

    sounds.playWin();
    confetti({ particleCount: 90, spread: 70 });
    addToast(
      language === 'bn' ? '🎉 কমিশন ক্লেইম সফল!' : '🎉 Commission Claimed!',
      language === 'bn'
        ? `${formatMoney(amountToClaim, true)} আপনার মেইন অ্যাকাউন্টে যোগ হয়েছে।`
        : `${formatMoney(amountToClaim, true)} credited to your main balance.`,
      'win'
    );
    return true;
  }, [referralStats.claimableCommission, language, formatMoney, addToast]);

  const simulateFriendReferral = useCallback(
    (friendName: string, depositAmount: number, wagerAmount: number) => {
      if (!ownerReferralSettings.isActive) {
        addToast(
          language === 'bn' ? 'রেফারেল প্রোগ্রাম সাময়িক বন্ধ' : 'Referral Program Paused',
          language === 'bn'
            ? 'সাইট মালিক বর্তমানে রেফারেল বোনাস বন্ধ রেখেছেন।'
            : 'Site owner has currently paused the referral program.',
          'info'
        );
        return;
      }

      // Check Zero-Loss Eligibility (friend must deposit real money & wager required amount)
      const meetsDeposit = depositAmount >= ownerReferralSettings.minFriendDepositRequired;
      const meetsWager = wagerAmount >= ownerReferralSettings.minFriendWagerRequired;
      const isEligible = meetsDeposit && meetsWager;

      // Mathematical split from house edge (Guaranteed zero loss for owner)
      const split = calculateAffiliateSplit(
        wagerAmount,
        ownerReferralSettings.commissionModel || 'turnover',
        ownerReferralSettings.commissionRatePercent,
        5.0 // 5% casino/sports average house margin
      );

      const earnedCommission = isEligible ? split.affiliatePayout : 0;
      const ownerGrossHouseCut = split.houseGrossRevenue;
      const ownerNetGain = isEligible ? split.ownerNetProfit : ownerGrossHouseCut;

      const newFriend: ReferralFriend = {
        id: 'ref-' + Date.now(),
        name: friendName,
        phoneOrUser:
          '01' +
          Math.floor(300000000 + Math.random() * 600000000)
            .toString()
            .substring(0, 3) +
          '-***' +
          Math.floor(100 + Math.random() * 900),
        joinedAt: 'এইমাত্র',
        status: isEligible ? 'active_bettor' : depositAmount > 0 ? 'deposited' : 'registered',
        totalDeposited: depositAmount,
        totalWagered: wagerAmount,
        commissionEarned: earnedCommission,
        ownerProfitGenerated: ownerGrossHouseCut,
      };

      // Update Referrer's Stats
      setReferralStats((prev) => {
        const nextActive = isEligible ? prev.activeDepositors + 1 : prev.activeDepositors;
        const currentTier = getAffiliateTier(nextActive);
        return {
          ...prev,
          totalReferred: prev.totalReferred + 1,
          activeDepositors: nextActive,
          currentTierName: language === 'bn' ? currentTier.nameBn : currentTier.nameEn,
          totalCommissionEarned: parseFloat(
            (prev.totalCommissionEarned + earnedCommission).toFixed(2)
          ),
          claimableCommission: parseFloat(
            (prev.claimableCommission + earnedCommission).toFixed(2)
          ),
          friends: [newFriend, ...prev.friends],
        };
      });

      // Update Owner Vault with the house profit earned from this friend
      setOwnerVault((prev) => ({
        ...prev,
        totalDepositsVolume: prev.totalDepositsVolume + depositAmount,
        houseProfitBalance: parseFloat((prev.houseProfitBalance + ownerGrossHouseCut).toFixed(2)),
      }));

      // Update Owner Referral Audit Ledger
      setOwnerReferralSettings((prev) => ({
        ...prev,
        totalOwnerProfitFromReferredUsers: parseFloat(
          (prev.totalOwnerProfitFromReferredUsers + ownerGrossHouseCut).toFixed(2)
        ),
      }));

      if (isEligible) {
        sounds.playWin();
        confetti({ particleCount: 70, spread: 60 });
        addToast(
          language === 'bn' ? '🎉 নতুন রেফারেল কমিশন আনলক!' : '🎉 Referral Commission Unlocked!',
          language === 'bn'
            ? `${friendName} ডিপোজিট ও টার্নওভার সম্পন্ন করেছেন। আপনার কমিশন: ${formatMoney(earnedCommission, true)} (মালিকের নিশ্চিত লাভ: +${formatMoney(ownerNetGain, true)})`
            : `${friendName} deposited & wagered. Your cut: ${formatMoney(earnedCommission, true)} (Owner Net Profit: +${formatMoney(ownerNetGain, true)})`,
          'win'
        );
      } else {
        addToast(
          language === 'bn' ? 'বন্ধু যুক্ত হয়েছে!' : 'Friend Registered!',
          language === 'bn'
            ? `${friendName} যুক্ত হয়েছেন। কমিশন আনলক করতে ৳${ownerReferralSettings.minFriendWagerRequired} টার্নওভার প্রয়োজন (মালিকের জিরো-লস শর্ত)।`
            : `${friendName} joined. Needs ৳${ownerReferralSettings.minFriendWagerRequired} turnover to unlock reward.`,
          'info'
        );
      }
    },
    [ownerReferralSettings, language, formatMoney, addToast]
  );

  const updateOwnerReferralSettings = useCallback(
    (settings: Partial<OwnerReferralSettings>) => {
      setOwnerReferralSettings((prev) => {
        const updated = { ...prev, ...settings };
        localStorage.setItem(STORAGE_KEY_OWNER_REFERRAL, JSON.stringify(updated));
        return updated;
      });
      addToast(
        language === 'bn' ? 'রেফারেল সেটিংস আপডেট' : 'Referral Settings Updated',
        language === 'bn'
          ? 'মালিকের রেফারেল কমিশন ও সুরক্ষানীতি সফলভাবে সেভ হয়েছে।'
          : 'Referral commission & safety rules updated.',
        'success'
      );
    },
    [language, addToast]
  );

  // VIP Tier & Zero-Loss Daily and Weekly Cashback Handlers
  const recordTurnoverAndLoss = useCallback(
    (wagerAmount: number, winPayoutAmount: number) => {
      if (wagerAmount <= 0 && winPayoutAmount <= 0) return;

      // Update total site turnover in owner vault
      if (wagerAmount > 0) {
        setOwnerVault((ov) => ({
          ...ov,
          totalTurnoverVolume: parseFloat(((ov.totalTurnoverVolume || 1845200.0) + wagerAmount).toFixed(2)),
        }));
      }

      setVipStats((prev) => {
        const nextLifetimeTurnover = parseFloat((prev.lifetimeTurnover + wagerAmount).toFixed(2));
        
        // Daily tracking
        const nextDailyWagered = parseFloat((prev.dailyWagered + wagerAmount).toFixed(2));
        const nextDailyWins = parseFloat((prev.dailyWins + winPayoutAmount).toFixed(2));
        const addedLoss = winPayoutAmount < wagerAmount ? wagerAmount - winPayoutAmount : 0;
        const nextDailyLosses = parseFloat((prev.dailyLosses + addedLoss).toFixed(2));
        const nextDailyNetLoss = Math.max(0, parseFloat((nextDailyLosses - nextDailyWins).toFixed(2)));

        // Weekly tracking
        const nextWeeklyWagered = parseFloat((prev.weeklyWagered + wagerAmount).toFixed(2));
        const nextWeeklyWins = parseFloat((prev.weeklyWins + winPayoutAmount).toFixed(2));
        const nextWeeklyLosses = parseFloat((prev.weeklyLosses + addedLoss).toFixed(2));
        const nextWeeklyNetLoss = Math.max(0, parseFloat((nextWeeklyLosses - nextWeeklyWins).toFixed(2)));

        // Calculate VIP tier based on cumulative turnover
        const newTier = calculateVIPTier(nextLifetimeTurnover);
        const tierConfig = getVIPTierConfig(newTier);

        // Weekly Cashback: Paid strictly out of house edge ONLY if min net loss requirement met
        let nextWeeklyCashback = 0;
        if (ownerVIPSettings.isActive && nextWeeklyNetLoss >= ownerVIPSettings.minNetLossRequired) {
          nextWeeklyCashback = parseFloat((nextWeeklyNetLoss * (tierConfig.cashbackPercent / 100)).toFixed(2));
        }

        // Daily Cashback: Paid daily with lower threshold (e.g. 1/5th of weekly minimum)
        let nextDailyCashback = 0;
        const minDailyLossReq = Math.max(50, Math.round(ownerVIPSettings.minNetLossRequired / 5));
        if (ownerVIPSettings.isActive && nextDailyNetLoss >= minDailyLossReq) {
          nextDailyCashback = parseFloat((nextDailyNetLoss * (tierConfig.dailyCashbackPercent / 100)).toFixed(2));
        }

        // Celebrate promotion if player reaches next VIP tier
        if (newTier !== prev.currentTier) {
          const prevIdx = VIP_TIERS.findIndex((t) => t.level === prev.currentTier);
          const newIdx = VIP_TIERS.findIndex((t) => t.level === newTier);
          if (newIdx > prevIdx) {
            setTimeout(() => {
              sounds.playWin();
              confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
              addToast(
                language === 'bn' ? '👑 অভিনন্দন! নতুন ভিআইপি লেভেল আনলক!' : '👑 VIP Level Up Promotion!',
                language === 'bn'
                  ? `আপনি এখন ${tierConfig.nameBn}! সাপ্তাহিক ক্যাশব্যাক ${tierConfig.cashbackPercent}% ও দৈনিক ক্যাশব্যাক ${tierConfig.dailyCashbackPercent}% হয়েছে।`
                  : `You are now ${tierConfig.nameEn}! Weekly cashback ${tierConfig.cashbackPercent}% and Daily cashback ${tierConfig.dailyCashbackPercent}%.`,
                'win'
              );
            }, 400);
          }
        }

        return {
          ...prev,
          currentTier: newTier,
          lifetimeTurnover: nextLifetimeTurnover,
          dailyWagered: nextDailyWagered,
          dailyWins: nextDailyWins,
          dailyLosses: nextDailyLosses,
          dailyNetLoss: nextDailyNetLoss,
          claimableDailyCashback: nextDailyCashback,
          weeklyWagered: nextWeeklyWagered,
          weeklyWins: nextWeeklyWins,
          weeklyLosses: nextWeeklyLosses,
          weeklyNetLoss: nextWeeklyNetLoss,
          claimableCashback: nextWeeklyCashback,
        };
      });

      // Update owner VIP tracking of total net losses collected by the house
      if (wagerAmount > winPayoutAmount) {
        const houseLossCut = wagerAmount - winPayoutAmount;
        setOwnerVIPSettings((prev) => ({
          ...prev,
          totalNetLossCollectedByOwner: parseFloat(
            (prev.totalNetLossCollectedByOwner + houseLossCut).toFixed(2)
          ),
        }));
      }
    },
    [ownerVIPSettings, language, addToast]
  );

  // Claim Daily Loss Cashback
  const claimDailyCashback = useCallback((): boolean => {
    if (!ownerVIPSettings.isActive) {
      addToast(
        language === 'bn' ? 'ক্যাশব্যাক স্থগিত' : 'Cashback Paused',
        language === 'bn'
          ? 'সাইট অ্যাডমিন সাময়িকভাবে ক্যাশব্যাক বিতরণ বন্ধ রেখেছেন।'
          : 'Cashback program is currently paused by site owner.',
        'warning'
      );
      return false;
    }

    if (vipStats.claimableDailyCashback <= 0) {
      const minDailyLossReq = Math.max(50, Math.round(ownerVIPSettings.minNetLossRequired / 5));
      addToast(
        language === 'bn' ? 'কোনো দৈনিক ক্যাশব্যাক জমা নেই' : 'No Daily Cashback Available',
        language === 'bn'
          ? `দৈনিক ক্যাশব্যাক পেতে দিনে ন্যূনতম ৳${minDailyLossReq} নিট লস প্রয়োজন।`
          : `Minimum daily net loss of ৳${minDailyLossReq} required to claim daily cashback.`,
        'warning'
      );
      return false;
    }

    const amountToClaim = vipStats.claimableDailyCashback;
    const tierConfig = getVIPTierConfig(vipStats.currentTier);

    // 1. Credit to user's real balance
    setBalance((prev) => parseFloat((prev + amountToClaim).toFixed(2)));

    // 2. Add transaction record
    const newTx: WalletTransaction = {
      id: 'tx-cb-daily-' + Date.now(),
      date: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      type: 'bonus',
      amount: amountToClaim,
      description:
        language === 'bn'
          ? `দৈনিক ভিআইপি ক্যাশব্যাক (${tierConfig.dailyCashbackPercent}% রিওয়ার্ড - ${formatMoney(amountToClaim, true)})`
          : `Daily VIP Cashback (${tierConfig.dailyCashbackPercent}% - ${formatMoney(amountToClaim, true)})`,
      status: 'completed',
    };
    setTransactions((prev) => [newTx, ...prev]);

    // 3. Add to claims history and reset daily loss stats
    const newClaim: CashbackClaim = {
      id: 'cb-daily-' + Date.now(),
      date: 'আজ মাত্র',
      weekRange: 'দৈনিক লস রিফান্ড',
      claimType: 'daily',
      netLossAmount: vipStats.dailyNetLoss,
      cashbackPercent: tierConfig.dailyCashbackPercent,
      amountClaimed: amountToClaim,
      status: 'claimed',
    };

    setVipStats((prev) => ({
      ...prev,
      claimableDailyCashback: 0,
      dailyNetLoss: 0,
      dailyLosses: 0,
      dailyWins: 0,
      totalDailyCashbackReceived: parseFloat((prev.totalDailyCashbackReceived + amountToClaim).toFixed(2)),
      claimsHistory: [newClaim, ...prev.claimsHistory],
    }));

    // 4. Update owner paid out ledger
    setOwnerVIPSettings((prev) => ({
      ...prev,
      totalCashbackPaidOut: parseFloat((prev.totalCashbackPaidOut + amountToClaim).toFixed(2)),
    }));

    sounds.playCoinShower();
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    addToast(
      language === 'bn' ? '🎁 দৈনিক ক্যাশব্যাক ক্লেইম সফল!' : '🎁 Daily Cashback Claimed!',
      language === 'bn'
        ? `${formatMoney(amountToClaim, true)} দৈনিক ক্যাশব্যাক আপনার মেইন অ্যাকাউন্টে জমা হয়েছে!`
        : `${formatMoney(amountToClaim, true)} daily cashback credited to your account!`,
      'win'
    );
    return true;
  }, [vipStats, ownerVIPSettings, language, formatMoney, addToast]);

  // Claim Weekly Loss Cashback
  const claimWeeklyCashback = useCallback((): boolean => {
    if (!ownerVIPSettings.isActive) {
      addToast(
        language === 'bn' ? 'ক্যাশব্যাক স্থগিত' : 'Cashback Paused',
        language === 'bn'
          ? 'সাইট অ্যাডমিন সাময়িকভাবে ক্যাশব্যাক বিতরণ বন্ধ রেখেছেন।'
          : 'Cashback program is currently paused by site owner.',
        'warning'
      );
      return false;
    }

    if (vipStats.claimableCashback <= 0) {
      addToast(
        language === 'bn' ? 'কোনো ক্যাশব্যাক জমা নেই' : 'No Cashback Available',
        language === 'bn'
          ? `ক্যাশব্যাক পেতে সপ্তাহে ন্যূনতম ৳${ownerVIPSettings.minNetLossRequired} নিট লস প্রয়োজন (মালিকের জিরো-লস সুরক্ষানীতি)।`
          : `Minimum weekly net loss of ৳${ownerVIPSettings.minNetLossRequired} required to claim cashback.`,
        'warning'
      );
      return false;
    }

    const amountToClaim = vipStats.claimableCashback;
    const tierConfig = getVIPTierConfig(vipStats.currentTier);

    // 1. Credit to user's real balance
    setBalance((prev) => parseFloat((prev + amountToClaim).toFixed(2)));

    // 2. Add transaction record
    const newTx: WalletTransaction = {
      id: 'tx-cb-' + Date.now(),
      date: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      type: 'bonus',
      amount: amountToClaim,
      description:
        language === 'bn'
          ? `সাপ্তাহিক ভিআইপি ক্যাশব্যাক (${tierConfig.cashbackPercent}% রিওয়ার্ড - ${formatMoney(amountToClaim, true)})`
          : `Weekly VIP Cashback (${tierConfig.cashbackPercent}% - ${formatMoney(amountToClaim, true)})`,
      status: 'completed',
    };
    setTransactions((prev) => [newTx, ...prev]);

    // 3. Add to claims history and reset current week's net loss
    const newClaim: CashbackClaim = {
      id: 'cb-claim-' + Date.now(),
      date: 'আজ মাত্র',
      weekRange: 'চলতি সপ্তাহ',
      netLossAmount: vipStats.weeklyNetLoss,
      cashbackPercent: tierConfig.cashbackPercent,
      amountClaimed: amountToClaim,
      status: 'claimed',
    };

    setVipStats((prev) => ({
      ...prev,
      claimableCashback: 0,
      weeklyNetLoss: 0,
      weeklyLosses: 0,
      weeklyWins: 0,
      totalCashbackReceived: parseFloat((prev.totalCashbackReceived + amountToClaim).toFixed(2)),
      claimsHistory: [newClaim, ...prev.claimsHistory],
    }));

    // 4. Update owner paid out ledger
    setOwnerVIPSettings((prev) => ({
      ...prev,
      totalCashbackPaidOut: parseFloat((prev.totalCashbackPaidOut + amountToClaim).toFixed(2)),
    }));

    sounds.playWin();
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    addToast(
      language === 'bn' ? '🎁 ক্যাশব্যাক ক্লেইম সফল!' : '🎁 Cashback Claimed!',
      language === 'bn'
        ? `${formatMoney(amountToClaim, true)} ক্যাশব্যাক আপনার মেইন অ্যাকাউন্টে জমা হয়েছে!`
        : `${formatMoney(amountToClaim, true)} weekly cashback credited to your account!`,
      'win'
    );
    return true;
  }, [vipStats, ownerVIPSettings, language, formatMoney, addToast]);

  const updateOwnerVIPSettings = useCallback(
    (settings: Partial<OwnerVIPCashbackSettings>) => {
      setOwnerVIPSettings((prev) => {
        const updated = { ...prev, ...settings };
        localStorage.setItem(STORAGE_KEY_OWNER_VIP, JSON.stringify(updated));
        return updated;
      });
      addToast(
        language === 'bn' ? 'ভিআইপি ও ক্যাশব্যাক সেটিংস আপডেট' : 'VIP & Cashback Settings Updated',
        language === 'bn'
          ? 'মালিকের ০% লস ক্যাশব্যাক নীতিমালা সফলভাবে সেভ হয়েছে।'
          : 'Zero-Loss VIP & Cashback policy saved.',
        'success'
      );
    },
    [language, addToast]
  );

  // Quick loss simulation helper for instant UI testing of both daily & weekly cashback
  const simulateTestLoss = useCallback(
    (lossAmount: number = 1000) => {
      recordTurnoverAndLoss(lossAmount, 0);
      sounds.playCoinShower();
      addToast(
        language === 'bn' ? '🧪 টেস্ট লস রেকর্ড হয়েছে!' : '🧪 Test Loss Tracked!',
        language === 'bn'
          ? `৳${lossAmount} টেস্ট লস রেকর্ড করা হয়েছে। আপনার দৈনিক ও সাপ্তাহিক ক্যাশব্যাক এখন ক্লেইমের জন্য প্রস্তুত!`
          : `Recorded ৳${lossAmount} test loss. Both daily and weekly cashback are now ready to claim!`,
        'info'
      );
    },
    [recordTurnoverAndLoss, sounds, language, addToast]
  );

  // Place bet
  const placeBet = (
    type: 'single' | 'parlay',
    options: { parlayStake?: number; singleStakes?: Record<string, number> }
  ): boolean => {
    if (selections.length === 0) {
      addToast('Empty Bet Slip', 'Select at least one odd to place a bet.', 'warning');
      return false;
    }

    if (type === 'parlay') {
      const stake = options.parlayStake || 0;
      if (stake <= 0) {
        addToast('Invalid Stake', 'Please enter a valid stake amount.', 'warning');
        return false;
      }
      if (stake > balance) {
        addToast('Insufficient Funds', `You need $${stake.toFixed(2)} but have $${balance.toFixed(2)}.`, 'warning');
        return false;
      }
      if (stake > responsibleSettings.singleBetLimit) {
        addToast('Bet Limit Reached', `Single bet limit is $${responsibleSettings.singleBetLimit}.`, 'warning');
        return false;
      }

      // Calculate total multiplier
      const baseOdds = selections.reduce((acc, sel) => acc * sel.odds, 1);
      const bonusMultiplier = 1 + calculateParlayBonus(selections.length);
      const finalOdds = parseFloat((baseOdds * bonusMultiplier).toFixed(2));
      const potentialPayout = parseFloat((stake * finalOdds).toFixed(2));

      const newBet: PlacedBet = {
        id: 'bet-' + Date.now(),
        type: 'parlay',
        selections: [...selections],
        stake,
        totalOdds: finalOdds,
        potentialPayout,
        placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'pending',
        cashoutValue: parseFloat((stake * 0.95).toFixed(2)),
        cashoutAvailable: true,
      };

      setBalance((prev) => prev - stake);
      setPlacedBets((prev) => [newBet, ...prev]);
      setTransactions((prev) => [
        {
          id: 'tx-bet-' + Date.now(),
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'bet_placed',
          amount: -stake,
          description: `${selections.length}-Leg Parlay Bet Placed (@${finalOdds})`,
        },
        ...prev,
      ]);

      sounds.playBetPlaced();
      addToast(
        'Parlay Bet Placed! 🎯',
        `${selections.length} legs @ ${finalOdds}x for $${stake.toFixed(2)} (Potential: $${potentialPayout.toFixed(2)})`,
        'success'
      );
      recordTurnoverAndLoss(stake, 0);
      setSelections([]);
      return true;
    } else {
      // Single bets
      const singleStakes = options.singleStakes || {};
      let totalStake = 0;
      const validBets: PlacedBet[] = [];

      for (const sel of selections) {
        const stake = singleStakes[sel.outcomeId] || 0;
        if (stake > 0) {
          totalStake += stake;
          validBets.push({
            id: 'bet-' + Math.random().toString(36).substring(2, 9),
            type: 'single',
            selections: [sel],
            stake,
            totalOdds: sel.odds,
            potentialPayout: parseFloat((stake * sel.odds).toFixed(2)),
            placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: 'pending',
            cashoutValue: parseFloat((stake * 0.94).toFixed(2)),
            cashoutAvailable: true,
          });
        }
      }

      if (validBets.length === 0 || totalStake <= 0) {
        addToast('No Stake Entered', 'Please enter a stake for at least one selection.', 'warning');
        return false;
      }

      if (totalStake > balance) {
        addToast('Insufficient Funds', `Total stakes $${totalStake.toFixed(2)} exceeds balance $${balance.toFixed(2)}.`, 'warning');
        return false;
      }

      setBalance((prev) => prev - totalStake);
      setPlacedBets((prev) => [...validBets, ...prev]);
      setTransactions((prev) => [
        {
          id: 'tx-bet-' + Date.now(),
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'bet_placed',
          amount: -totalStake,
          description: `${validBets.length} Single Bet(s) Placed`,
        },
        ...prev,
      ]);

      sounds.playBetPlaced();
      addToast('Bets Placed!', `${validBets.length} single bet(s) placed for $${totalStake.toFixed(2)}.`, 'success');
      recordTurnoverAndLoss(totalStake, 0);
      setSelections([]);
      return true;
    }
  };

  // Cashout
  const cashOutBet = (betId: string) => {
    const bet = placedBets.find((b) => b.id === betId);
    if (!bet || bet.status !== 'pending' || !bet.cashoutAvailable) {
      addToast('Cashout Unavailable', 'This bet cannot be cashed out.', 'warning');
      return;
    }

    const cashAmount = bet.cashoutValue || parseFloat((bet.stake * 0.9).toFixed(2));

    setBalance((prev) => prev + cashAmount);
    setPlacedBets((prev) =>
      prev.map((b) =>
        b.id === betId
          ? {
              ...b,
              status: 'cashed_out',
              cashoutAvailable: false,
              cashedOutAmount: cashAmount,
            }
          : b
      )
    );

    setTransactions((prev) => [
      {
        id: 'tx-co-' + Date.now(),
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'cashout',
        amount: cashAmount,
        description: `Early Cashout for Bet #${betId.slice(-4)}`,
      },
      ...prev,
    ]);

    sounds.playCashout();
    addToast('Cashout Accepted! 💰', `Successfully cashed out $${cashAmount.toFixed(2)}.`, 'success');
    recordTurnoverAndLoss(0, cashAmount);
  };

  // Fast forward match to finished state and settle bets
  const fastForwardMatch = (matchId: string) => {
    const targetMatch = matches.find((m) => m.id === matchId);
    if (!targetMatch) return;

    sounds.playClick();
    const isHomeWinner = targetMatch.homeTeam.score > targetMatch.awayTeam.score;
    const isDraw = targetMatch.homeTeam.score === targetMatch.awayTeam.score;
    const winningOutcomeName = isDraw
      ? 'Draw'
      : isHomeWinner
      ? targetMatch.homeTeam.name
      : targetMatch.awayTeam.name;

    // Mark match as finished
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? {
              ...m,
              status: 'finished',
              minute: 90,
              periodText: 'Full Time (Ended)',
              recentEvents: [
                {
                  id: 'final-' + Date.now(),
                  minute: 90,
                  type: 'momentum',
                  team: 'neutral',
                  description: `Match Finished! Final Score: ${m.homeTeam.name} ${m.homeTeam.score} - ${m.awayTeam.score} ${m.awayTeam.name}`,
                  timestamp: 'Just now',
                },
                ...m.recentEvents,
              ],
            }
          : m
      )
    );

    // Settle pending bets on this match
    let totalWonAmount = 0;
    let wonCount = 0;

    setPlacedBets((prev) =>
      prev.map((bet) => {
        if (bet.status !== 'pending') return bet;

        const hasMatch = bet.selections.some((s) => s.matchId === matchId);
        if (!hasMatch) return bet;

        if (bet.type === 'single') {
          const sel = bet.selections[0];
          // Check if selection matches winning outcome or general pick
          const won =
            sel.outcomeName === winningOutcomeName ||
            (sel.outcomeName.includes('Over') && targetMatch.homeTeam.score + targetMatch.awayTeam.score >= 3);

          if (won) {
            totalWonAmount += bet.potentialPayout;
            wonCount++;
            return { ...bet, status: 'won', cashoutAvailable: false };
          } else {
            return { ...bet, status: 'lost', cashoutAvailable: false };
          }
        } else {
          // Parlay
          const parlayLegWon = bet.selections.every((sel) => {
            if (sel.matchId !== matchId) return true; // pending other matches
            return (
              sel.outcomeName === winningOutcomeName ||
              (sel.outcomeName.includes('Over') && targetMatch.homeTeam.score + targetMatch.awayTeam.score >= 3)
            );
          });

          if (parlayLegWon) {
            totalWonAmount += bet.potentialPayout;
            wonCount++;
            return { ...bet, status: 'won', cashoutAvailable: false };
          } else {
            return { ...bet, status: 'lost', cashoutAvailable: false };
          }
        }
      })
    );

    if (totalWonAmount > 0) {
      setBalance((prev) => prev + totalWonAmount);
      setTransactions((prev) => [
        {
          id: 'tx-win-' + Date.now(),
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'payout',
          amount: totalWonAmount,
          description: `Payout for ${wonCount} winning bet(s)!`,
        },
        ...prev,
      ]);
      sounds.playWin();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
      addToast(
        'YOU WON! 🏆',
        `Congratulations! Credited $${totalWonAmount.toFixed(2)} to your bankroll.`,
        'win'
      );
      recordTurnoverAndLoss(0, totalWonAmount);
    } else {
      addToast('Match Settled', `${targetMatch.homeTeam.name} vs ${targetMatch.awayTeam.name} marked as Full Time.`, 'info');
    }
  };

  // Live simulation tick (every 5-6s)
  const simulateTick = useCallback(() => {
    setMatches((prevMatches) => {
      const liveMatches = prevMatches.filter((m) => m.status === 'live');
      if (liveMatches.length === 0) return prevMatches;

      // Pick a random live match
      const randIdx = Math.floor(Math.random() * liveMatches.length);
      const targetMatch = liveMatches[randIdx];

      const shouldScore = Math.random() < 0.22; // 22% chance of excitement
      const isHome = Math.random() > 0.48;
      const teamScoring = isHome ? 'home' : 'away';

      return prevMatches.map((m) => {
        if (m.id !== targetMatch.id) return m;

        let newMinute = m.minute + (m.sport === 'soccer' ? 1 : 1);
        if (newMinute >= 90 && m.sport === 'soccer') {
          newMinute = 90;
        }

        let newHomeScore = m.homeTeam.score;
        let newAwayScore = m.awayTeam.score;
        let newEvents = [...m.recentEvents];
        let alertMessage = '';

        if (shouldScore) {
          if (m.sport === 'soccer') {
            if (isHome) newHomeScore += 1;
            else newAwayScore += 1;
            const scorerName = isHome ? m.homeTeam.name : m.awayTeam.name;
            const eventDesc = `GOAL! ${scorerName} finds the back of the net in minute ${newMinute}!`;
            newEvents = [
              {
                id: 'evt-' + Date.now(),
                minute: newMinute,
                type: 'goal',
                team: teamScoring,
                description: eventDesc,
                timestamp: 'Just now',
              },
              ...newEvents.slice(0, 9),
            ];
            alertMessage = `⚽ ${eventDesc}`;
          } else if (m.sport === 'basketball') {
            const pts = Math.random() > 0.4 ? 3 : 2;
            if (isHome) newHomeScore += pts;
            else newAwayScore += pts;
            const eventDesc = `${pts}-pointer scored by ${isHome ? m.homeTeam.shortName : m.awayTeam.shortName}!`;
            newEvents = [
              {
                id: 'evt-' + Date.now(),
                minute: newMinute,
                type: 'point',
                team: teamScoring,
                description: eventDesc,
                timestamp: 'Just now',
              },
              ...newEvents.slice(0, 9),
            ];
          } else if (m.sport === 'cricket') {
            if (isHome) newHomeScore += Math.floor(Math.random() * 4) + 1;
            else newAwayScore += Math.floor(Math.random() * 4) + 1;
          }
        }

        // Slight odds fluctuation simulation
        const updatedMarkets = m.markets.map((market) => {
          const updatedOutcomes = market.outcomes.map((outcome) => {
            const drift = (Math.random() - 0.5) * 0.08;
            let nextOdds = parseFloat(Math.max(1.05, outcome.odds + drift).toFixed(2));
            if (shouldScore) {
              if (isHome && outcome.id.includes('home')) {
                nextOdds = parseFloat(Math.max(1.1, outcome.odds * 0.85).toFixed(2));
              } else if (!isHome && outcome.id.includes('away')) {
                nextOdds = parseFloat(Math.max(1.1, outcome.odds * 0.85).toFixed(2));
              }
            }
            const trend = nextOdds > outcome.odds ? 'up' : nextOdds < outcome.odds ? 'down' : 'same';
            return {
              ...outcome,
              previousOdds: outcome.odds,
              odds: nextOdds,
              trend,
            };
          });
          return { ...market, outcomes: updatedOutcomes };
        });

        // Trigger toast if big event occurred
        if (alertMessage) {
          addToast('Live Match Event', alertMessage, 'info');
        }

        return {
          ...m,
          minute: newMinute,
          homeTeam: { ...m.homeTeam, score: newHomeScore },
          awayTeam: { ...m.awayTeam, score: newAwayScore },
          possession: Math.random() > 0.5 ? 'home' : 'away',
          markets: updatedMarkets,
          recentEvents: newEvents,
        };
      });
    });

    // Update dynamic cashout on pending bets
    setPlacedBets((prevBets) =>
      prevBets.map((b) => {
        if (b.status !== 'pending') return b;
        const fluctuation = (Math.random() - 0.48) * (b.stake * 0.05);
        const currentVal = b.cashoutValue ?? b.stake * 0.9;
        const nextCashout = Math.max(b.stake * 0.2, Math.min(b.potentialPayout * 0.92, currentVal + fluctuation));
        return {
          ...b,
          cashoutValue: parseFloat(nextCashout.toFixed(2)),
        };
      })
    );
  }, [addToast]);

  // Simulation timer
  useEffect(() => {
    if (!isSimulating) return;
    const interval = setInterval(() => {
      simulateTick();
    }, 6000);
    return () => clearInterval(interval);
  }, [isSimulating, simulateTick]);

  const playCasinoBet = (amount: number, gameName: string): boolean => {
    if (amount <= 0) return false;
    if (amount > balance) {
      addToast('Insufficient Funds', `You need $${amount.toFixed(2)} to play ${gameName}.`, 'warning');
      return false;
    }
    setBalance((prev) => prev - amount);
    setTransactions((prev) => [
      {
        id: 'tx-' + Date.now(),
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'bet_placed',
        amount: -amount,
        description: `Wager on ${gameName}`,
      },
      ...prev,
    ]);
    recordTurnoverAndLoss(amount, 0);
    return true;
  };

  const creditCasinoWin = (winAmount: number, gameName: string, multiplier?: number) => {
    if (winAmount <= 0) return;
    setBalance((prev) => prev + winAmount);
    setTransactions((prev) => [
      {
        id: 'tx-win-' + Date.now(),
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'payout',
        amount: winAmount,
        description: `Payout from ${gameName}${multiplier ? ` (${multiplier.toFixed(2)}x)` : ''}`,
      },
      ...prev,
    ]);
    recordTurnoverAndLoss(0, winAmount);
  };

  const updateResponsibleSettings = (newSettings: Partial<ResponsibleGamingSettings>) => {
    setResponsibleSettings((prev) => ({ ...prev, ...newSettings }));
    addToast('Settings Saved', 'Responsible gaming limits updated.', 'info');
  };

  return (
    <BettingContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currency,
        setCurrency,
        currencySymbol,
        formatMoney,
        currentView,
        setCurrentView,
        playCasinoBet,
        creditCasinoWin,
        matches,
        selectedSport,
        setSelectedSport,
        activeFilter,
        setActiveFilter,
        searchQuery,
        setSearchQuery,
        selectedMatch,
        setSelectedMatch,
        balance,
        transactions,
        deposit,
        withdraw,
        submitDepositRequest,
        submitWithdrawRequest,
        resetWallet,
        depositMethods,
        updateDepositMethodNumber,
        withdrawRequests,
        approveDepositRequest,
        rejectDepositRequest,
        approveWithdrawalRequest,
        rejectWithdrawalRequest,
        approveAllPendingDeposits,
        approveAllPendingWithdrawals,
        autoApproveDeposits,
        setAutoApproveDeposits,
        updateCommissionRate,
        pendingActionsCount,
        ownerVault,
        withdrawOwnerProfits,
        oddsFormat,
        setOddsFormat,
        selections,
        toggleSelection,
        removeSelection,
        clearSlip,
        placedBets,
        placeBet,
        cashOutBet,
        isSimulating,
        setIsSimulating,
        simulateTick,
        fastForwardMatch,
        toasts,
        removeToast,
        addToast,
        isMuted,
        toggleMute,
        openBetSlipMobile,
        setOpenBetSlipMobile,
        activeModal,
        setActiveModal,
        modalMatch,
        setModalMatch,
        responsibleSettings,
        updateResponsibleSettings,
        referralStats,
        ownerReferralSettings,
        claimReferralCommission,
        simulateFriendReferral,
        updateOwnerReferralSettings,
        vipStats,
        ownerVIPSettings,
        claimDailyCashback,
        claimWeeklyCashback,
        simulateTestLoss,
        updateOwnerVIPSettings,
        recordTurnoverAndLoss,
        isMobileMode,
        setIsMobileMode,
        toggleMobileMode,
        isPhoneFrame,
        setIsPhoneFrame,
        isMobileDrawerOpen,
        setIsMobileDrawerOpen,
      }}
    >
      {children}
    </BettingContext.Provider>
  );
};

export const useBetting = () => {
  const context = useContext(BettingContext);
  if (!context) {
    throw new Error('useBetting must be used within a BettingProvider');
  }
  return context;
};
