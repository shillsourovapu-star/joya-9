export type Language = 'bn' | 'en';

export interface Translations {
  // Navigation & Views
  sportsbook: string;
  aviator: string;
  slots: string;
  casino: string;
  lottery: string;
  trading: string;
  ownerVault: string;
  deposit: string;
  withdraw: string;
  myBets: string;
  balance: string;
  live: string;
  upcoming: string;
  all: string;
  oddsFormat: string;
  soundOn: string;
  soundMuted: string;

  // Sports
  sport_all: string;
  sport_cricket: string;
  sport_soccer: string;
  sport_tennis: string;
  sport_basketball: string;
  sport_esports: string;
  sport_american_football: string;
  sport_baseball: string;
  sport_mma: string;

  // Bet Slip
  betSlip: string;
  singleBet: string;
  multiBet: string;
  emptySlip: string;
  emptySlipDesc: string;
  stake: string;
  totalOdds: string;
  multiBonus: string;
  totalStake: string;
  potentialPayout: string;
  placeBet: string;
  placingBet: string;
  insufficientBalance: string;
  quickAdd: string;
  max: string;
  clearAll: string;
  cashout: string;
  cashoutSuccess: string;

  // Banner & System
  bdSystemBanner: string;
  bdSystemSub: string;
  multiBoostTitle: string;
  multiBoostDesc: string;
}

export const BN_TRANSLATIONS: Translations = {
  sportsbook: 'স্পোর্টসবুক',
  aviator: 'এভিয়েটর (Aviator)',
  slots: 'স্লটস (Slots)',
  casino: 'লাইভ ক্যাসিনো',
  lottery: 'লটারি (Lottery)',
  trading: 'ট্রেডিং (Trading)',
  ownerVault: 'মালিকের ভল্ট',
  deposit: 'ডিপোজিট',
  withdraw: 'উত্তোলন',
  myBets: 'আমার বেটস',
  balance: 'ব্যালেন্স',
  live: 'লাইভ খেলা',
  upcoming: 'আসন্ন ম্যাচ',
  all: 'সব',
  oddsFormat: 'অডস ফরম্যাট',
  soundOn: 'সাউন্ড চালু',
  soundMuted: 'সাউন্ড বন্ধ',

  sport_all: 'সব খেলা',
  sport_cricket: 'ক্রিকেট',
  sport_soccer: 'ফুটবল',
  sport_tennis: 'টেনিস',
  sport_basketball: 'বাস্কেটবল',
  sport_esports: 'ই-স্পোর্টস',
  sport_american_football: 'এনএফএল',
  sport_baseball: 'বেসবল',
  sport_mma: 'এমএমএ / ইউএফসি',

  betSlip: 'বেট স্লিপ (Bet Slip)',
  singleBet: 'একক বাজি',
  multiBet: 'মাল্টি বাজি',
  emptySlip: 'বেট স্লিপ খালি রয়েছে',
  emptySlipDesc: 'যেকোনো খেলার ওপরে ক্লিক করে অডস যোগ করুন এবং বাজি ধরুন',
  stake: 'বাজির পরিমাণ (৳)',
  totalOdds: 'মোট অডস',
  multiBonus: 'মাল্টি বোনাস',
  totalStake: 'মোট বাজি',
  potentialPayout: 'সম্ভাব্য জয় (টাকা)',
  placeBet: 'বাজি নিশ্চিত করুন',
  placingBet: 'যাচাই হচ্ছে...',
  insufficientBalance: 'ব্যালেন্স অপর্যাপ্ত! আগে ডিপোজিট করুন',
  quickAdd: 'কুইক যোগ',
  max: 'সর্বোচ্চ',
  clearAll: 'মুছে ফেলুন',
  cashout: 'ক্যাশ আউট',
  cashoutSuccess: 'ক্যাশআউট সফল হয়েছে',

  bdSystemBanner: '🇧🇩 বাংলাদেশ প্রিমিয়ার স্পোর্টসবুক ও ক্যাসিনো সিস্টেম',
  bdSystemSub: 'বিকাশ, নগদ, রকেট এবং উপায়ের মাধ্যমে তাৎক্ষণিক ০% ফি ডিপোজিট ও উইথড্রয়াল',
  multiBoostTitle: 'মাল্টি-বেট সর্বোচ্চ +২৫% বোনাস সক্রিয়!',
  multiBoostDesc: '২ বা ততোধিক খেলা একসাথে মিলিয়ে বড় জয় নিশ্চিত করুন।',
};

export const EN_TRANSLATIONS: Translations = {
  sportsbook: 'Sportsbook',
  aviator: 'Aviator (Crash)',
  slots: 'Slots Lounge',
  casino: 'Live Casino',
  lottery: 'Lottery Hub',
  trading: 'Live Trading',
  ownerVault: 'Owner Vault',
  deposit: 'Deposit',
  withdraw: 'Withdraw',
  myBets: 'My Bets',
  balance: 'Balance',
  live: 'Live In-Play',
  upcoming: 'Upcoming',
  all: 'All',
  oddsFormat: 'Odds Format',
  soundOn: 'Sound On',
  soundMuted: 'Sound Muted',

  sport_all: 'All Sports',
  sport_cricket: 'Cricket',
  sport_soccer: 'Football',
  sport_tennis: 'Tennis',
  sport_basketball: 'Basketball',
  sport_esports: 'Esports',
  sport_american_football: 'NFL',
  sport_baseball: 'Baseball',
  sport_mma: 'MMA / UFC',

  betSlip: 'Bet Slip',
  singleBet: 'Single Bet',
  multiBet: 'Multi Parlay',
  emptySlip: 'Your Bet Slip is Empty',
  emptySlipDesc: 'Click on any match odds to add selections to your slip',
  stake: 'Stake Amount (৳)',
  totalOdds: 'Total Odds',
  multiBonus: 'Multi Bonus',
  totalStake: 'Total Stake',
  potentialPayout: 'Potential Win',
  placeBet: 'Place Bet Now',
  placingBet: 'Processing...',
  insufficientBalance: 'Insufficient balance! Deposit first',
  quickAdd: 'Quick Add',
  max: 'MAX',
  clearAll: 'Clear Slip',
  cashout: 'Cash Out',
  cashoutSuccess: 'Cashed out successfully',

  bdSystemBanner: '🇧🇩 Bangladesh Premier Sportsbook & Casino System',
  bdSystemSub: 'Instant 0% Fee Deposits & Withdrawals via bKash, Nagad, Rocket & Upay',
  multiBoostTitle: 'Multi-Boost Up to +25% Active!',
  multiBoostDesc: 'Combine 2 or more selections to boost your winning multiplier.',
};

export function formatBDT(amount: number, hideDecimalsIfWhole = false): string {
  if (isNaN(amount)) return '৳0.00';
  if (hideDecimalsIfWhole && Math.floor(amount) === amount) {
    return `৳${amount.toLocaleString('en-IN')}`;
  }
  return `৳${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
