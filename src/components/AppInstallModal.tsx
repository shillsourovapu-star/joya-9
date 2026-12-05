import React, { useState, useEffect } from 'react';
import {
  Download,
  Smartphone,
  CheckCircle2,
  Share2,
  PlusSquare,
  ShieldCheck,
  Zap,
  Sparkles,
  X,
  ArrowRight,
} from 'lucide-react';
import { useBetting } from '../context/BettingContext';

export const AppInstallModal: React.FC = () => {
  const { activeModal, setActiveModal, language } = useBetting();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'android' | 'ios'>('android');

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  if (activeModal !== 'app_install') return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstalledSuccess(true);
      }
      setDeferredPrompt(null);
    } else {
      // Simulate APK download / Web install
      setIsInstalling(true);
      setTimeout(() => {
        setIsInstalling(false);
        setInstalledSuccess(true);
      }, 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#0b101b] border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-100 overflow-hidden">
        {/* Glowing Ambient Gradient */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={() => setActiveModal(null)}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Content */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 p-0.5 shadow-lg shadow-emerald-500/30 flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <span className="text-2xl">⚡</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white font-display tracking-wide">
                ApeX Bet Pro
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-black uppercase tracking-wider">
                Official App
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {language === 'bn'
                ? 'দ্রুততম মোবাইল বেটিং ও ক্যাসিনো অ্যাপ'
                : 'Superfast Sportsbook & Casino Mobile App'}
            </p>
          </div>
        </div>

        {/* Success Banner */}
        {installedSuccess ? (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-2 mb-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto animate-bounce" />
            <h3 className="font-bold text-white text-sm">
              {language === 'bn' ? 'অ্যাপ সফলভাবে ইনস্টল করা হয়েছে!' : 'App Successfully Installed!'}
            </h3>
            <p className="text-xs text-emerald-300">
              {language === 'bn'
                ? 'আপনার মোবাইলের হোম স্ক্রিন থেকে এখন সরাসরি ওপেন করতে পারবেন।'
                : 'You can now launch ApeX Bet Pro directly from your home screen.'}
            </p>
          </div>
        ) : (
          <>
            {/* Features Highlight Grid */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                <Zap className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                <span className="text-[11px] font-bold block text-slate-200">
                  {language === 'bn' ? '০.১ সেকেন্ড' : '0.1s Fast'}
                </span>
                <span className="text-[9px] text-slate-500 block">
                  {language === 'bn' ? 'ইনস্ট্যান্ট লোডিং' : 'Zero Lag'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                <ShieldCheck className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <span className="text-[11px] font-bold block text-slate-200">
                  {language === 'bn' ? '১০০% নিরাপদ' : '100% Safe'}
                </span>
                <span className="text-[9px] text-slate-500 block">
                  {language === 'bn' ? 'SSL এনক্রিপশন' : 'bKash/Nagad'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                <Sparkles className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <span className="text-[11px] font-bold block text-slate-200">
                  {language === 'bn' ? 'নো ব্রাউজার বার' : 'Full Screen'}
                </span>
                <span className="text-[9px] text-slate-500 block">
                  {language === 'bn' ? 'অ্যাপ এক্সপেরিয়েন্স' : 'App Mode'}
                </span>
              </div>
            </div>

            {/* Platform Selector Tabs */}
            <div className="flex rounded-xl bg-slate-900/90 p-1 border border-slate-800 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('android')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'android'
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🤖 Android / Chrome
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ios')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'ios'
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🍎 iPhone / Safari
              </button>
            </div>

            {/* Platform Specific Guide */}
            {activeTab === 'android' ? (
              <div className="space-y-3 mb-5">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  disabled={isInstalling}
                  className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {isInstalling
                      ? language === 'bn'
                        ? 'ইনস্টল হচ্ছে...'
                        : 'Installing App...'
                      : language === 'bn'
                      ? '📲 সরাসরি অ্যান্ড্রয়েড অ্যাপ ইনস্টল করুন'
                      : '📲 Install Android App (PWA)'}
                  </span>
                </button>
                <p className="text-[11px] text-slate-400 text-center">
                  {language === 'bn'
                    ? 'কোনো ঝামেলা ছাড়াই এক ক্লিকে ইনস্টল হয়ে যাবে।'
                    : '1-tap instant install. No third-party stores needed.'}
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-2.5 mb-5 text-xs text-slate-300">
                <p className="font-bold text-white text-xs flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>{language === 'bn' ? 'আইফোনে অ্যাপ ইনস্টল করার নিয়ম:' : 'How to install on iOS Safari:'}</span>
                </p>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0">1</span>
                  <span>Safari ব্রাউজারে নিচের <Share2 className="w-3.5 h-3.5 inline text-cyan-400 mx-1" /> <strong>Share</strong> বাটনে ট্যাপ করুন।</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0">2</span>
                  <span>মেনু থেকে <PlusSquare className="w-3.5 h-3.5 inline text-amber-400 mx-1" /> <strong>"Add to Home Screen"</strong> নির্বাচন করুন।</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-emerald-400 font-bold flex items-center justify-center text-[10px] shrink-0">3</span>
                  <span>উপরে <strong>"Add"</strong> চাপলেই আইফোনের হোমস্ক্রিনে অ্যাপটি চলে আসবে।</span>
                </div>
              </div>
            )}
          </>
        )}

        <button
          type="button"
          onClick={() => setActiveModal(null)}
          className="w-full py-2 text-center text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
        >
          {language === 'bn' ? 'পরে করব' : 'Maybe Later'}
        </button>
      </div>
    </div>
  );
};
