export type SportCategory =
  | 'all'
  | 'soccer'
  | 'basketball'
  | 'tennis'
  | 'cricket'
  | 'esports'
  | 'american_football'
  | 'baseball'
  | 'mma';

export type OddsFormat = 'decimal' | 'fractional' | 'american';

export type MatchStatus = 'upcoming' | 'live' | 'finished';

export interface MarketOutcome {
  id: string;
  name: string;
  odds: number;
  previousOdds?: number;
  trend?: 'up' | 'down' | 'same';
  marketKey: string;
  marketName: string;
  headerLabel?: string; // e.g. "1", "X", "2" or "Over", "Under"
}

export interface Market {
  id: string;
  name: string;
  key: string;
  outcomes: MarketOutcome[];
}

export interface LiveEventLog {
  id: string;
  minute: number;
  type: 'goal' | 'point' | 'card' | 'corner' | 'kill' | 'touchdown' | 'momentum';
  team: 'home' | 'away' | 'neutral';
  description: string;
  timestamp: string;
}

export interface MatchStats {
  possessionPercent: [number, number];
  shotsOnTarget: [number, number];
  cornersOrFouls: [number, number];
  dangerousAttacks: [number, number];
}

export interface AiInsight {
  winProbHome: number;
  winProbDraw?: number;
  winProbAway: number;
  verdict: string;
  confidence: 'High' | 'Medium' | 'Speculative';
  keyStat: string;
  suggestedPick: string;
  boostedOdds?: number;
}

export interface Match {
  id: string;
  sport: SportCategory;
  league: string;
  homeTeam: {
    name: string;
    shortName: string;
    score: number;
    flagOrIcon?: string;
  };
  awayTeam: {
    name: string;
    shortName: string;
    score: number;
    flagOrIcon?: string;
  };
  status: MatchStatus;
  minute: number;
  periodText: string;
  startTime: string;
  isHot?: boolean;
  possession?: 'home' | 'away';
  stats: MatchStats;
  markets: Market[];
  recentEvents: LiveEventLog[];
  aiInsight: AiInsight;
}

export interface BetSelection {
  matchId: string;
  matchTitle: string;
  sport: SportCategory;
  league: string;
  marketName: string;
  outcomeId: string;
  outcomeName: string;
  odds: number;
  currentOdds: number;
}

export interface PlacedBet {
  id: string;
  type: 'single' | 'parlay';
  selections: BetSelection[];
  stake: number;
  totalOdds: number;
  potentialPayout: number;
  placedAt: string;
  status: 'pending' | 'won' | 'lost' | 'cashed_out';
  cashoutValue?: number;
  cashoutAvailable: boolean;
  cashedOutAmount?: number;
}

export interface WalletTransaction {
  id: string;
  date: string;
  type: 'deposit' | 'withdrawal' | 'bet_placed' | 'payout' | 'cashout' | 'bonus' | 'reset';
  amount: number;
  description: string;
  method?: string;
  txId?: string;
  screenshotUrl?: string;
  status?: 'completed' | 'pending' | 'rejected';
}

export interface DepositMethodOption {
  id: string;
  name: string;
  banglaName?: string;
  category: 'mobile_banking' | 'bank_transfer' | 'crypto' | 'card';
  numberOrAddress: string;
  accountType: string; // 'Personal (Send Money)', 'Agent (Cash In)', 'Merchant (Payment)', etc.
  instructions: string;
  minDeposit: number;
  maxDeposit: number;
  bonusPercent: number;
  icon: string;
  badge: string;
  accentColor: string;
}

export interface WithdrawRequest {
  id: string;
  user?: string;
  date: string;
  amount: number;
  method: string;
  accountNumber: string;
  status: 'pending' | 'processing' | 'approved' | 'completed' | 'rejected';
  transactionId?: string;
  payoutTxId?: string;
}

export interface PlayerDepositAudit {
  id: string;
  user: string;
  senderNumber?: string;
  method: string;
  accountNumber: string;
  amount: number;
  bonusAmount?: number;
  ownerCut: number;
  txId: string;
  screenshotUrl?: string;
  time: string;
  status: 'verified' | 'pending' | 'rejected';
  rejectionReason?: string;
  isUserSubmission?: boolean;
}

export interface ResponsibleGamingSettings {
  dailyDepositLimit: number;
  singleBetLimit: number;
  realityCheckMinutes: number;
  selfExclusionActive: boolean;
}

export interface ReferralFriend {
  id: string;
  name: string;
  phoneOrUser: string;
  joinedAt: string;
  status: 'registered' | 'deposited' | 'active_bettor';
  totalDeposited: number;
  totalWagered: number;
  commissionEarned: number;
  ownerProfitGenerated: number;
}

export interface ReferralRewardClaim {
  id: string;
  date: string;
  amount: number;
  description: string;
  status: 'claimed' | 'pending';
}

export interface ReferralStats {
  referralCode: string;
  referralLink: string;
  totalReferred: number;
  activeDepositors: number;
  totalCommissionEarned: number;
  claimableCommission: number;
  commissionRatePercent: number;
  currentTierName?: string;
  friends: ReferralFriend[];
  claimsHistory: ReferralRewardClaim[];
}

export interface OwnerReferralSettings {
  isActive: boolean;
  commissionModel: 'turnover' | 'revenue_share'; // Turnover % or Net RevShare %
  commissionRatePercent: number; // e.g. 1.0% turnover or 25% revenue share
  minFriendDepositRequired: number; // e.g. 500 BDT
  minFriendWagerRequired: number; // e.g. 1000 BDT
  antiFraudStrict: boolean;
  totalReferralCommissionPaid: number;
  totalOwnerProfitFromReferredUsers: number;
}

export type VIPTierLevel = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface VIPTierConfig {
  level: VIPTierLevel;
  nameBn: string;
  nameEn: string;
  icon: string;
  color: string;
  borderGlow: string;
  minTurnover: number; // Cumulative turnover in BDT to achieve
  cashbackPercent: number; // % of net loss returned weekly (e.g. 3%, 5%, 7%, 10%, 12%)
  dailyCashbackPercent: number; // % of net loss returned daily (e.g. 1.5%, 2.5%, 3.5%, 5%, 6%)
  dailyWithdrawLimit: number;
  levelUpBonus: number;
  perksBn: string[];
  perksEn: string[];
}

export interface CashbackClaim {
  id: string;
  date: string;
  weekRange: string;
  claimType?: 'daily' | 'weekly';
  netLossAmount: number;
  cashbackPercent: number;
  amountClaimed: number;
  status: 'claimed' | 'pending';
}

export interface UserVIPStats {
  currentTier: VIPTierLevel;
  lifetimeTurnover: number;
  // Daily Tracking
  dailyWagered: number;
  dailyWins: number;
  dailyLosses: number;
  dailyNetLoss: number;
  claimableDailyCashback: number;
  totalDailyCashbackReceived: number;
  // Weekly Tracking
  weeklyWagered: number;
  weeklyWins: number;
  weeklyLosses: number; // Total amount lost on losing bets
  weeklyNetLoss: number; // Math.max(0, weeklyLosses - weeklyWins)
  claimableCashback: number; // Weekly claimable
  totalCashbackReceived: number;
  claimsHistory: CashbackClaim[];
}

export interface OwnerVIPCashbackSettings {
  isActive: boolean;
  minNetLossRequired: number; // e.g. 500 BDT
  rolloverRequirementMultiplier: number; // 1x rollover
  totalCashbackPaidOut: number;
  totalNetLossCollectedByOwner: number; // Total net player loss that funded this
}

