export interface AffiliateTier {
  id: string;
  level: number;
  nameBn: string;
  nameEn: string;
  icon: string;
  minActivePlayers: number;
  turnoverRatePercent: number; // e.g. 1.0% of turnover
  revShareRatePercent: number; // e.g. 25% of net gaming revenue
  badgeColor: string;
  tagColor: string;
  descriptionBn: string;
  descriptionEn: string;
}

export const AFFILIATE_TIERS: AffiliateTier[] = [
  {
    id: 'bronze',
    level: 1,
    nameBn: 'ব্রোঞ্জ পার্টনার',
    nameEn: 'Bronze Partner',
    icon: '🥉',
    minActivePlayers: 1,
    turnoverRatePercent: 1.0,
    revShareRatePercent: 20,
    badgeColor: 'from-amber-700 to-amber-900',
    tagColor: 'border-amber-700/50 text-amber-300 bg-amber-950/40',
    descriptionBn: '১ থেকে ৫ জন সক্রিয় প্লেয়ার • ১.০% টার্নওভার / ২০% রেভিনিউ শেয়ার',
    descriptionEn: '1-5 Active Bettors • 1.0% Turnover / 20% RevShare',
  },
  {
    id: 'silver',
    level: 2,
    nameBn: 'সিলভার পার্টনার',
    nameEn: 'Silver Partner',
    icon: '🥈',
    minActivePlayers: 6,
    turnoverRatePercent: 1.4,
    revShareRatePercent: 25,
    badgeColor: 'from-slate-400 to-slate-600',
    tagColor: 'border-slate-500/50 text-slate-200 bg-slate-800/60',
    descriptionBn: '৬ থেকে ১৫ জন সক্রিয় প্লেয়ার • ১.৪% টার্নওভার / ২৫% রেভিনিউ শেয়ার',
    descriptionEn: '6-15 Active Bettors • 1.4% Turnover / 25% RevShare',
  },
  {
    id: 'gold',
    level: 3,
    nameBn: 'গোল্ড পার্টনার',
    nameEn: 'Gold Partner',
    icon: '🥇',
    minActivePlayers: 16,
    turnoverRatePercent: 1.8,
    revShareRatePercent: 30,
    badgeColor: 'from-amber-400 to-yellow-600',
    tagColor: 'border-amber-400/50 text-amber-300 bg-amber-950/50',
    descriptionBn: '১৬ থেকে ৩০ জন সক্রিয় প্লেয়ার • ১.৮% টার্নওভার / ৩০% রেভিনিউ শেয়ার',
    descriptionEn: '16-30 Active Bettors • 1.8% Turnover / 30% RevShare',
  },
  {
    id: 'diamond',
    level: 4,
    nameBn: 'ডায়মন্ড মাস্টার অ্যাফিলিয়েট',
    nameEn: 'Diamond Master Partner',
    icon: '💎',
    minActivePlayers: 31,
    turnoverRatePercent: 2.2,
    revShareRatePercent: 35,
    badgeColor: 'from-cyan-400 via-blue-500 to-purple-600',
    tagColor: 'border-cyan-400/50 text-cyan-300 bg-cyan-950/50',
    descriptionBn: '৩১+ জন সক্রিয় প্লেয়ার • ২.২% টার্নওভার / ৩৫% রেভিনিউ শেয়ার',
    descriptionEn: '31+ Active Bettors • 2.2% Turnover / 35% RevShare',
  },
];

export interface ZeroLossProofItem {
  id: string;
  ruleTitleBn: string;
  ruleTitleEn: string;
  howItProtectsBn: string;
  howItProtectsEn: string;
  ownerAdvantageBn: string;
  ownerAdvantageEn: string;
}

export const ZERO_LOSS_PILLARS: ZeroLossProofItem[] = [
  {
    id: 'zero_reg_cost',
    ruleTitleBn: '১. সাইন-আপে ০ টাকা খরচ (Zero Registration Bonus Cost)',
    ruleTitleEn: '1. Zero Registration Payout Cost',
    howItProtectsBn:
      'কেউ শুধু রেফারেল লিংকে ক্লিক করে একাউন্ট খুললেই কোনো টাকা পায় না। তাই হাজার হাজার বট বা ফেক একাউন্ট খুললেও মালিকের ১ পয়সাও অপচয় হয় না।',
    howItProtectsEn:
      'No commission is paid on registrations alone. Creating 10,000 fake accounts costs the owner $0.00.',
    ownerAdvantageBn: '১০০% স্প্যাম ও ভুয়া একাউন্ট থেকে সুরক্ষিত',
    ownerAdvantageEn: 'Zero cost for fake sign-ups',
  },
  {
    id: 'real_turnover_margin',
    ruleTitleBn: '২. ক্যাসিনো হাউজ মার্জিন (House Edge) থেকেই কমিশন পরিশোধ',
    ruleTitleEn: '2. Funded Exclusively from Real House Margin',
    howItProtectsBn:
      'ক্যাসিনো গেমস (স্লট, এভিয়েটর, রুলেট) ও স্পোর্টসে প্ল্যাটফর্মের অন্তর্নির্মিত হাউজ এজ রয়েছে প্রায় ৫% থেকে ৮%। খেলোয়াড়রা যখন ১,০০,০০০ টাকার বাজি খেলে, তখন প্ল্যাটফর্ম ৫,০০০ টাকা গ্রস হাউজ আয় করে। সেখান থেকে মাত্র ১,০০০ টাকা (১%) অ্যাফিলিয়েটকে দেওয়া হয় এবং বাকি ৪,০০০ টাকা সরাসরি মালিকের নিট প্রফিট হিসেবে থাকে!',
    howItProtectsEn:
      'The platform maintains a built-in 5%-8% mathematical house edge. From ৳100,000 turnover, the house earns ৳5,000 edge. The ৳1,000 (1%) affiliate cut leaves ৳4,000 directly as net owner profit.',
    ownerAdvantageBn: 'প্রতি ১০০ টাকায় মালিকের নিট লাভ ৮০% থেকে ৯০%',
    ownerAdvantageEn: 'Owner retains 75%-85%+ of all edge revenue',
  },
  {
    id: 'min_deposit_turnover',
    ruleTitleBn: '৩. ন্যূনতম বিকাশ/নগদ ডিপোজিট ও টার্নওভার কোয়ালিফিকেশন',
    ruleTitleEn: '3. Real Deposit & Turnover Qualification Threshold',
    howItProtectsBn:
      'আমন্ত্রিত বন্ধুকে অবশ্যই বিকাশ বা নগদে ন্যূনতম ৳৫০০ রিয়েল ডিপোজিট করতে হবে এবং প্ল্যাটফর্মে ৳১,০০০+ গেম খেলা (টার্নওভার) সম্পন্ন করতে হবে। অর্থাৎ মালিকের ক্যাশইন আসার পরই কেবল কমিশন সক্রিয় হয়।',
    howItProtectsEn:
      'Referred user must make a genuine verified deposit (৳500+) and wager (৳1,000+) before unlocking eligibility. Guaranteed pre-funded.',
    ownerAdvantageBn: 'আগে টাকা ক্যাশইন হবে, পরে কমিশন জেনারেট হবে',
    ownerAdvantageEn: 'Cash-in precedes any payout obligation',
  },
  {
    id: 'no_negative_carryover',
    ruleTitleBn: '৪. নেগেটিভ ক্যারিওভার প্রটেকশন (No Negative Carryover)',
    ruleTitleEn: '4. Zero Negative Carryover Liability',
    howItProtectsBn:
      'কোন খেলোয়াড় সাময়িকভাবে বড় জ্যাকপট জিতে গেলেও সাইট মালিককে পকেট থেকে কোনো ঋণ বা অতিরিক্ত কমিশন শোধ করতে হয় না। কমিশন হিসাব স্বয়ংক্রিয়ভাবে ০ টাকায় লক থাকে।',
    howItProtectsEn:
      'If a referred player has a hot streak, the owner never pays out of pocket. Commission remains locked at zero until positive edge resumes.',
    ownerAdvantageBn: 'কোনো অবস্থাতেই মালিকের পকেট থেকে মাইনাস হবে না',
    ownerAdvantageEn: 'Owner balances are mathematically insulated',
  },
  {
    id: 'anti_fraud_device_lock',
    ruleTitleBn: '৫. অ্যান্টি-ফ্রড ডিভাইস ও আইপি লক (Self-Referral Shield)',
    ruleTitleEn: '5. Anti-Fraud & Self-Referral Device Shield',
    howItProtectsBn:
      'একই ফোন, একই ব্রাউজার বা একই বিকাশ নম্বর ব্যবহার করে নিজের একাউন্টে নিজে রেফার করা সম্পূর্ণ স্বয়ংক্রিয়ভাবে ব্লক করা হয়। ফলে বোনাস অপব্যবহারের কোনো সুযোগ থাকে না।',
    howItProtectsEn:
      'Identical device fingerprints, IP addresses, and payout mobile numbers are automatically detected and blocked.',
    ownerAdvantageBn: 'বোনাস ট্র্যাকিং ও মাল্টি-অ্যাকাউন্ট প্রতারণা শূন্য',
    ownerAdvantageEn: 'Zero loophole exploitation',
  },
];

export function getAffiliateTier(activeBettors: number): AffiliateTier {
  if (activeBettors >= 31) return AFFILIATE_TIERS[3];
  if (activeBettors >= 16) return AFFILIATE_TIERS[2];
  if (activeBettors >= 6) return AFFILIATE_TIERS[1];
  return AFFILIATE_TIERS[0];
}

export function calculateAffiliateSplit(
  turnoverAmount: number,
  model: 'turnover' | 'revenue_share' = 'turnover',
  commissionPercent: number = 1.0,
  houseEdgePercent: number = 5.0
) {
  // 1. Gross edge earned by house
  const houseGrossRevenue = parseFloat((turnoverAmount * (houseEdgePercent / 100)).toFixed(2));

  // 2. Affiliate Commission
  let affiliatePayout = 0;
  if (model === 'turnover') {
    affiliatePayout = parseFloat((turnoverAmount * (commissionPercent / 100)).toFixed(2));
  } else {
    // Revenue share is % of house gross revenue (e.g. 25% of the 5% edge)
    affiliatePayout = parseFloat((houseGrossRevenue * (commissionPercent / 100)).toFixed(2));
  }

  // 3. Owner Net Profit (Always guaranteed > 0)
  const ownerNetProfit = parseFloat(Math.max(0, houseGrossRevenue - affiliatePayout).toFixed(2));
  const ownerMarginPercent =
    houseGrossRevenue > 0
      ? parseFloat(((ownerNetProfit / houseGrossRevenue) * 100).toFixed(1))
      : 80;

  return {
    turnoverAmount,
    houseGrossRevenue,
    affiliatePayout,
    ownerNetProfit,
    ownerMarginPercent,
  };
}
