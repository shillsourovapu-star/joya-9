import { VIPTierConfig, VIPTierLevel, UserVIPStats, OwnerVIPCashbackSettings } from '../types';

export const VIP_TIERS: VIPTierConfig[] = [
  {
    level: 'bronze',
    nameBn: 'ব্রোঞ্জ ভিআইপি (Bronze)',
    nameEn: 'Bronze VIP',
    icon: '🥉',
    color: 'from-amber-700 to-amber-950',
    borderGlow: 'border-amber-700/50 text-amber-500',
    minTurnover: 0,
    cashbackPercent: 3.0,
    dailyCashbackPercent: 1.5,
    dailyWithdrawLimit: 50000,
    levelUpBonus: 0,
    perksBn: [
      'দৈনিক ১.৫% ও সাপ্তাহিক ৩% নিট লস ক্যাশব্যাক',
      'দৈনিক ৫০,০০০ টাকা উইথড্র লিমিট',
      'স্ট্যান্ডার্ড ২৪/৭ সাপোর্ট',
    ],
    perksEn: [
      '1.5% Daily & 3% Weekly Net Loss Cashback',
      '৳50,000 Daily Withdrawal Limit',
      'Standard 24/7 Support',
    ],
  },
  {
    level: 'silver',
    nameBn: 'সিলভার ভিআইপি (Silver)',
    nameEn: 'Silver VIP',
    icon: '🥈',
    color: 'from-slate-400 to-slate-700',
    borderGlow: 'border-slate-400/60 text-slate-300',
    minTurnover: 5000,
    cashbackPercent: 5.0,
    dailyCashbackPercent: 2.5,
    dailyWithdrawLimit: 150000,
    levelUpBonus: 100,
    perksBn: [
      'দৈনিক ২.৫% ও সাপ্তাহিক ৫% নিট লস ক্যাশব্যাক',
      'দৈনিক ১,৫০,০০০ টাকা উইথড্র লিমিট',
      '১০০ টাকা লেভেল-আপ বোনাস',
      'ফাস্ট-ট্র্যাক উইথড্রল অনুমোদন',
    ],
    perksEn: [
      '2.5% Daily & 5% Weekly Net Loss Cashback',
      '৳150,000 Daily Withdrawal Limit',
      '৳100 Level-up Bonus',
      'Fast-Track Payout Approval',
    ],
  },
  {
    level: 'gold',
    nameBn: 'গোল্ড ভিআইপি (Gold)',
    nameEn: 'Gold VIP',
    icon: '🥇',
    color: 'from-amber-400 to-yellow-700',
    borderGlow: 'border-amber-400/70 text-amber-300',
    minTurnover: 25000,
    cashbackPercent: 7.0,
    dailyCashbackPercent: 3.5,
    dailyWithdrawLimit: 500000,
    levelUpBonus: 500,
    perksBn: [
      'দৈনিক ৩.৫% ও সাপ্তাহিক ৭% নিট লস ক্যাশব্যাক',
      'দৈনিক ৫,০০,০০০ টাকা উইথড্র লিমিট',
      '৫০০ টাকা লেভেল-আপ বোনাস',
      'ব্যক্তিগত ভিআইপি টেলিগ্রাম হোস্ট',
    ],
    perksEn: [
      '3.5% Daily & 7% Weekly Net Loss Cashback',
      '৳500,000 Daily Withdrawal Limit',
      '৳500 Level-up Bonus',
      'Personal VIP Telegram Host',
    ],
  },
  {
    level: 'platinum',
    nameBn: 'প্লাটিনাম এলিট (Platinum)',
    nameEn: 'Platinum Elite',
    icon: '💎',
    color: 'from-cyan-400 to-blue-700',
    borderGlow: 'border-cyan-400/70 text-cyan-300',
    minTurnover: 100000,
    cashbackPercent: 10.0,
    dailyCashbackPercent: 5.0,
    dailyWithdrawLimit: 1500000,
    levelUpBonus: 2000,
    perksBn: [
      'দৈনিক ৫% ও সাপ্তাহিক ১০% নিট লস ক্যাশব্যাক',
      'দৈনিক ১৫,০০,০০০ টাকা উইথড্র লিমিট',
      '২,০০০ টাকা ইনস্ট্যান্ট লেভেল-আপ রিওয়ার্ড',
      'ইনস্ট্যান্ট অটো-উইথড্রল গ্যারান্টি',
    ],
    perksEn: [
      '5% Daily & 10% Weekly Net Loss Cashback',
      '৳1,500,000 Daily Withdrawal Limit',
      '৳2,000 Instant Level-up Bonus',
      'Instant Auto-Withdrawal Guarantee',
    ],
  },
  {
    level: 'diamond',
    nameBn: 'ডায়মন্ড কিং ভিআইপি (Diamond King)',
    nameEn: 'Diamond King VIP',
    icon: '👑',
    color: 'from-fuchsia-500 to-purple-800',
    borderGlow: 'border-fuchsia-400/80 text-fuchsia-300',
    minTurnover: 500000,
    cashbackPercent: 12.0,
    dailyCashbackPercent: 6.0,
    dailyWithdrawLimit: 5000000,
    levelUpBonus: 10000,
    perksBn: [
      'দৈনিক ৬% ও সর্বোচ্চ ১২% নিট লস ক্যাশব্যাক',
      'আনলিমিটেড দৈনিক ক্যাশআউট',
      '১০,০০০ টাকা রয়্যাল গিফট',
      'ভিআইপি লাক্সারি ট্রিপ ও এক্সক্লুসিভ ইভেন্ট অ্যাক্সেস',
    ],
    perksEn: [
      '6% Daily & Highest 12% Weekly Net Loss Cashback',
      'Unlimited Daily Withdrawals',
      '৳10,000 Royal Gift',
      'VIP Luxury Trips & Event Hospitality',
    ],
  },
];

export const getVIPTierConfig = (tier: VIPTierLevel): VIPTierConfig => {
  return VIP_TIERS.find((t) => t.level === tier) || VIP_TIERS[0];
};

export const calculateVIPTier = (lifetimeTurnover: number): VIPTierLevel => {
  if (lifetimeTurnover >= 500000) return 'diamond';
  if (lifetimeTurnover >= 100000) return 'platinum';
  if (lifetimeTurnover >= 25000) return 'gold';
  if (lifetimeTurnover >= 5000) return 'silver';
  return 'bronze';
};

export const getNextVIPTier = (
  currentLevel: VIPTierLevel
): { nextTier: VIPTierConfig | null; turnoverNeeded: number } => {
  const currentIndex = VIP_TIERS.findIndex((t) => t.level === currentLevel);
  if (currentIndex === -1 || currentIndex === VIP_TIERS.length - 1) {
    return { nextTier: null, turnoverNeeded: 0 };
  }
  const nextTier = VIP_TIERS[currentIndex + 1];
  return { nextTier, turnoverNeeded: nextTier.minTurnover };
};

export const INITIAL_USER_VIP_STATS: UserVIPStats = {
  currentTier: 'silver',
  lifetimeTurnover: 7800,
  dailyWagered: 1400,
  dailyWins: 600,
  dailyLosses: 1100,
  dailyNetLoss: 500, // 1100 - 600 = 500
  claimableDailyCashback: 12.5, // 2.5% of 500 = 12.50
  totalDailyCashbackReceived: 45,
  weeklyWagered: 4200,
  weeklyWins: 2200,
  weeklyLosses: 3400,
  weeklyNetLoss: 1200, // 3400 - 2200 = 1200
  claimableCashback: 60, // 5% of 1200 = 60
  totalCashbackReceived: 180,
  claimsHistory: [
    {
      id: 'cb-prev-1',
      date: 'গত সোমবার রাত ১২:০০',
      weekRange: 'Week #36 (Sep 01 - Sep 07)',
      claimType: 'weekly',
      netLossAmount: 3600,
      cashbackPercent: 5.0,
      amountClaimed: 180,
      status: 'claimed',
    },
    {
      id: 'cb-prev-2',
      date: 'গতকাল রাত ১১:৩০',
      weekRange: 'Daily Loss Refund',
      claimType: 'daily',
      netLossAmount: 1800,
      cashbackPercent: 2.5,
      amountClaimed: 45,
      status: 'claimed',
    },
  ],
};

export const INITIAL_OWNER_VIP_SETTINGS: OwnerVIPCashbackSettings = {
  isActive: true,
  minNetLossRequired: 500,
  rolloverRequirementMultiplier: 1.0,
  totalCashbackPaidOut: 180,
  totalNetLossCollectedByOwner: 3600,
};
