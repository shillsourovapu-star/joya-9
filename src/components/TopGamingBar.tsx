import React, { useRef, useState, useEffect } from 'react';
import {
  Trophy,
  Rocket,
  Activity,
  Flame,
  Sparkles,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useBetting, PlatformView } from '../context/BettingContext';
import { sounds } from '../utils/audioEffects';

interface CategoryItem {
  id: PlatformView;
  labelBn: string;
  labelEn: string;
  subBn: string;
  subEn: string;
  icon: React.ReactNode;
  iconBg: string;
  badge?: string;
  badgeColor?: string;
  activeGradient: string;
  glowColor: string;
}

export const TopGamingBar: React.FC = () => {
  const { currentView, setCurrentView, language } = useBetting();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // Exact requested order: Sports, Aviator, Live Casino, Slots, Trading, Lottery
  const categories: CategoryItem[] = [
    {
      id: 'sportsbook',
      labelBn: 'স্পোর্টস',
      labelEn: 'Sports',
      subBn: 'লাইভ বেটিং',
      subEn: 'In-Play Odds',
      icon: <Trophy className="w-3.5 h-3.5" />,
      iconBg: 'bg-emerald-500/20 text-emerald-400',
      activeGradient: 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black shadow-md shadow-emerald-500/20 border-emerald-300',
      glowColor: 'bg-emerald-400',
    },
    {
      id: 'aviator',
      labelBn: 'এভিয়েটর',
      labelEn: 'Aviator',
      subBn: 'ক্র্যাশ গেম',
      subEn: 'Crash Game',
      icon: <Rocket className="w-3.5 h-3.5" />,
      iconBg: 'bg-rose-500/20 text-rose-400',
      badge: 'HOT 🔥',
      badgeColor: 'bg-rose-500 text-white',
      activeGradient: 'bg-gradient-to-r from-rose-600 to-amber-500 text-white font-black shadow-md shadow-rose-500/25 border-rose-400',
      glowColor: 'bg-rose-400',
    },
    {
      id: 'casino',
      labelBn: 'লাইভ ক্যাসিনো',
      labelEn: 'Casino',
      subBn: 'রুলেট • টেবিল',
      subEn: 'Roulette',
      icon: <span className="text-xs leading-none">🎯</span>,
      iconBg: 'bg-amber-500/20 text-amber-400',
      badge: 'VIP 👑',
      badgeColor: 'bg-amber-400 text-slate-950 font-black',
      activeGradient: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black shadow-md shadow-amber-500/25 border-amber-300',
      glowColor: 'bg-amber-400',
    },
    {
      id: 'slots',
      labelBn: 'স্লটস',
      labelEn: 'Slots',
      subBn: 'জ্যাকপট',
      subEn: 'Jackpot',
      icon: <span className="text-xs leading-none">🎰</span>,
      iconBg: 'bg-purple-500/20 text-purple-400',
      badge: '777 💎',
      badgeColor: 'bg-purple-500 text-white font-black',
      activeGradient: 'bg-gradient-to-r from-purple-600 to-pink-500 text-white font-black shadow-md shadow-purple-500/25 border-purple-400',
      glowColor: 'bg-purple-400',
    },
    {
      id: 'trading',
      labelBn: 'ট্রেডিং',
      labelEn: 'Trading',
      subBn: 'বাইনারি',
      subEn: 'Binary',
      icon: <Activity className="w-3.5 h-3.5" />,
      iconBg: 'bg-cyan-500/20 text-cyan-400',
      badge: '60s ⚡',
      badgeColor: 'bg-cyan-500 text-slate-950 font-black',
      activeGradient: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black shadow-md shadow-cyan-500/25 border-cyan-400',
      glowColor: 'bg-cyan-400',
    },
    {
      id: 'lottery',
      labelBn: 'লটারি',
      labelEn: 'Lottery',
      subBn: 'ডেইলি ড্র',
      subEn: 'Daily',
      icon: <span className="text-xs leading-none">🎟️</span>,
      iconBg: 'bg-teal-500/20 text-teal-400',
      badge: 'WIN 🎁',
      badgeColor: 'bg-teal-400 text-slate-950 font-black',
      activeGradient: 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-black shadow-md shadow-teal-500/25 border-teal-300',
      glowColor: 'bg-teal-400',
    },
  ];

  const checkScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 5);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 5);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const handleSelect = (id: PlatformView) => {
    sounds.playClick();
    setCurrentView(id);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = direction === 'left' ? -180 : 180;
    scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(checkScroll, 300);
  };

  return (
    <nav
      aria-label="Gaming Platforms"
      className="sticky top-11 sm:top-12 z-20 bg-[#080c14]/95 backdrop-blur-md border-b border-slate-800/80 px-2 sm:px-3 py-1.5 transition-all shadow-sm select-none"
    >
      <div className="max-w-7xl mx-auto relative flex items-center">
        {/* Optional Left Scroll Arrow for Desktop/Tablet */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            aria-label="Scroll left"
            className="hidden sm:flex absolute left-0 z-30 w-6 h-6 -ml-1 rounded-full bg-slate-900/90 border border-slate-700 text-slate-200 items-center justify-center hover:bg-slate-800 shadow-md cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Scrollable Container with COMPLETELY HIDDEN SCROLLBAR */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-0.5 py-0.5 justify-start sm:justify-center"
        >
          {categories.map((cat) => {
            const isActive = currentView === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelect(cat.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1 rounded-xl text-xs font-bold shrink-0 transition-all border cursor-pointer active:scale-95 ${
                  isActive
                    ? `${cat.activeGradient} border-current`
                    : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span className="shrink-0">{cat.icon}</span>
                <span className="whitespace-nowrap tracking-tight">
                  {language === 'bn' ? cat.labelBn : cat.labelEn}
                </span>
                {cat.badge && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[8px] font-black leading-none whitespace-nowrap ${
                      isActive ? 'bg-black/30 text-white' : cat.badgeColor
                    }`}
                  >
                    {cat.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Optional Right Scroll Arrow for Desktop/Tablet */}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            aria-label="Scroll right"
            className="hidden sm:flex absolute right-0 z-30 w-6 h-6 -mr-1 rounded-full bg-slate-900/90 border border-slate-700 text-slate-200 items-center justify-center hover:bg-slate-800 shadow-md cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </nav>
  );
};
