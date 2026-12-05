export interface SlotGameDef {
  id: string;
  name: string;
  category: 'mythology' | 'sweets' | 'classic' | 'adventure' | 'asian';
  volatility: 'High' | 'Very High' | 'Medium';
  rtp: string;
  maxWin: string;
  jackpotAmount: number;
  coverGradient: string;
  badge?: string;
  icon: string;
  symbols: {
    name: string;
    char: string;
    multiplier3: number;
    multiplier4: number;
    multiplier5: number;
    isWild?: boolean;
    isScatter?: boolean;
  }[];
  themeColor: string;
  description: string;
}

export const SLOT_GAMES: SlotGameDef[] = [
  {
    id: 'gates-of-olympus',
    name: 'Gates of Olympus',
    category: 'mythology',
    volatility: 'Very High',
    rtp: '96.50%',
    maxWin: '5,000x',
    jackpotAmount: 184500.0,
    coverGradient: 'from-amber-600 via-purple-900 to-slate-950',
    badge: 'HOT 🔥',
    icon: '⚡',
    themeColor: 'emerald',
    description: 'Zeus strikes random lightning multipliers up to 500x on tumbling divine reels.',
    symbols: [
      { name: 'Zeus Crown', char: '👑', multiplier3: 5, multiplier4: 15, multiplier5: 50 },
      { name: 'Lightning Orb', char: '⚡', multiplier3: 4, multiplier4: 10, multiplier5: 35, isWild: true },
      { name: 'Golden Chalice', char: '🏆', multiplier3: 3, multiplier4: 8, multiplier5: 25 },
      { name: 'Ruby Gem', char: '💎', multiplier3: 2, multiplier4: 5, multiplier5: 15 },
      { name: 'Sapphire Ring', char: '💍', multiplier3: 1.5, multiplier4: 4, multiplier5: 10 },
      { name: 'Olympian Hourglass', char: '⏳', multiplier3: 1, multiplier4: 2.5, multiplier5: 8 },
      { name: 'Scatter Portal', char: '🌀', multiplier3: 3, multiplier4: 10, multiplier5: 100, isScatter: true },
    ],
  },
  {
    id: 'sweet-bonanza',
    name: 'Sweet Bonanza 1000',
    category: 'sweets',
    volatility: 'High',
    rtp: '96.48%',
    maxWin: '21,100x',
    jackpotAmount: 245000.0,
    coverGradient: 'from-pink-600 via-rose-900 to-slate-950',
    badge: 'POPULAR ⭐',
    icon: '🍭',
    themeColor: 'rose',
    description: 'Sugar tumbling action with exploding rainbow candy bombs and sweet multiplier drops.',
    symbols: [
      { name: 'Heart Candy', char: '💖', multiplier3: 6, multiplier4: 20, multiplier5: 60 },
      { name: 'Purple Plum', char: '🍇', multiplier3: 4, multiplier4: 12, multiplier5: 35 },
      { name: 'Green Apple', char: '🍏', multiplier3: 3, multiplier4: 8, multiplier5: 25 },
      { name: 'Banana Sweet', char: '🍌', multiplier3: 2, multiplier4: 5, multiplier5: 15 },
      { name: 'Watermelon', char: '🍉', multiplier3: 1.5, multiplier4: 4, multiplier5: 10 },
      { name: 'Rainbow Lollipop', char: '🍭', multiplier3: 5, multiplier4: 25, multiplier5: 150, isScatter: true },
      { name: 'Sugar Bomb', char: '💣', multiplier3: 4, multiplier4: 15, multiplier5: 50, isWild: true },
    ],
  },
  {
    id: 'fortune-tiger',
    name: 'Fortune Tiger 777',
    category: 'asian',
    volatility: 'Medium',
    rtp: '96.81%',
    maxWin: '2,500x',
    jackpotAmount: 98200.0,
    coverGradient: 'from-amber-500 via-red-950 to-slate-950',
    badge: 'TOP WIN 💰',
    icon: '🐯',
    themeColor: 'amber',
    description: 'The auspicious golden tiger awards full-screen multipliers and golden respin streaks.',
    symbols: [
      { name: 'Golden Tiger', char: '🐯', multiplier3: 10, multiplier4: 30, multiplier5: 100, isWild: true },
      { name: 'Gold Sycee Ingot', char: '🪙', multiplier3: 5, multiplier4: 15, multiplier5: 45 },
      { name: 'Jade Ornament', char: '🟢', multiplier3: 3, multiplier4: 10, multiplier5: 30 },
      { name: 'Red Envelope', char: '🧧', multiplier3: 2, multiplier4: 6, multiplier5: 20 },
      { name: 'Lucky Oranges', char: '🍊', multiplier3: 1.5, multiplier4: 4, multiplier5: 12 },
      { name: 'Firecracker', char: '🧨', multiplier3: 1, multiplier4: 3, multiplier5: 8 },
    ],
  },
  {
    id: 'book-of-dead',
    name: 'Book of Dead & Pharaoh',
    category: 'adventure',
    volatility: 'High',
    rtp: '96.21%',
    maxWin: '5,000x',
    jackpotAmount: 142000.0,
    coverGradient: 'from-amber-700 via-stone-900 to-slate-950',
    badge: 'CLASSIC 📜',
    icon: '📜',
    themeColor: 'yellow',
    description: 'Explore ancient pyramids with mystical expanding symbols in free spins.',
    symbols: [
      { name: 'Rich Explorer', char: '🤠', multiplier3: 8, multiplier4: 25, multiplier5: 100 },
      { name: 'Pharaoh Mask', char: '👑', multiplier3: 5, multiplier4: 18, multiplier5: 60 },
      { name: 'Anubis God', char: '🐺', multiplier3: 4, multiplier4: 12, multiplier5: 40 },
      { name: 'Golden Scarab', char: '🪲', multiplier3: 3, multiplier4: 8, multiplier5: 25 },
      { name: 'Golden Book', char: '📖', multiplier3: 5, multiplier4: 20, multiplier5: 80, isWild: true, isScatter: true },
      { name: 'Ankh Cross', char: '☥', multiplier3: 1.5, multiplier4: 4, multiplier5: 12 },
    ],
  },
  {
    id: 'big-bass-splash',
    name: 'Big Bass Splash Megaways',
    category: 'adventure',
    volatility: 'High',
    rtp: '96.71%',
    maxWin: '5,000x',
    jackpotAmount: 112000.0,
    coverGradient: 'from-teal-600 via-blue-950 to-slate-950',
    icon: '🎣',
    themeColor: 'teal',
    description: 'Cast your line to reel in big cash fish prizes with the veteran fisherman wild.',
    symbols: [
      { name: 'Monster Bass', char: '🐟', multiplier3: 6, multiplier4: 20, multiplier5: 75 },
      { name: 'Fisherman Wild', char: '🧔', multiplier3: 5, multiplier4: 15, multiplier5: 50, isWild: true },
      { name: 'Speedboat', char: '🚤', multiplier3: 4, multiplier4: 12, multiplier5: 35 },
      { name: 'Fishing Reel', char: '🎣', multiplier3: 3, multiplier4: 8, multiplier5: 25 },
      { name: 'Tackle Box', char: '🧰', multiplier3: 2, multiplier4: 5, multiplier5: 15 },
      { name: 'Dragonfly', char: '🪰', multiplier3: 1, multiplier4: 3, multiplier5: 10 },
    ],
  },
  {
    id: 'neon-777-cyber',
    name: 'Neon Cyber 777 Deluxe',
    category: 'classic',
    volatility: 'Medium',
    rtp: '97.00%',
    maxWin: '3,000x',
    jackpotAmount: 85000.0,
    coverGradient: 'from-cyan-600 via-indigo-950 to-slate-950',
    badge: '97% RTP ⚡',
    icon: '🎰',
    themeColor: 'cyan',
    description: 'High octane retro synthwave casino classic featuring triple lucky sevens & bars.',
    symbols: [
      { name: 'Neon 777', char: '7️⃣', multiplier3: 12, multiplier4: 40, multiplier5: 150, isWild: true },
      { name: 'Gold Bell', char: '🔔', multiplier3: 5, multiplier4: 15, multiplier5: 50 },
      { name: 'Triple BAR', char: '⬛', multiplier3: 4, multiplier4: 12, multiplier5: 35 },
      { name: 'Cherry Neon', char: '🍒', multiplier3: 2.5, multiplier4: 7, multiplier5: 20 },
      { name: 'Lemon Glow', char: '🍋', multiplier3: 1.5, multiplier4: 4, multiplier5: 12 },
      { name: 'Horseshoe', char: '🧲', multiplier3: 1, multiplier4: 3, multiplier5: 8 },
    ],
  },
];
