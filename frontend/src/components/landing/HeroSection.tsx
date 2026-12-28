import React, { useEffect, useState } from 'react';
import { Sparkles, Mic, Compass, Globe, Lock, Award, HeartHandshake } from 'lucide-react';
import type { TranslationDictionary, AppLanguage } from '../../translations/i18n';

interface HeroSectionProps {
  t: TranslationDictionary;
  currentLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  onExplore: () => void;
  onListAsArtisan: () => void;
  onOpenVoiceAssistant: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  t,
  currentLanguage,
  onLanguageChange,
  onExplore,
  onListAsArtisan,
  onOpenVoiceAssistant,
}) => {
  const crafts = [
    { title: 'Channapatna Wooden Toys', origin: 'Karnataka', image: '/assets/demo/channapatna-rocking-horse.jpg' },
    { title: 'Jaipur Blue Pottery', origin: 'Rajasthan', image: '/assets/demo/jaipur-blue-pottery-vase.jpg' },
    { title: 'Bidriware Metalcraft', origin: 'Karnataka', image: '/assets/demo/bidriware-silver-aftaba.jpg' },
    { title: 'Kashmir Pashmina', origin: 'Jammu & Kashmir', image: '/assets/demo/kashmir-pashmina-shawl.jpg' },
    { title: 'Madhubani Folk Art', origin: 'Bihar', image: '/assets/demo/madhubani-tree-of-life.jpg' },
  ];
  const [craftIndex, setCraftIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCraftIndex((index) => (index + 1) % crafts.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const activeCraft = crafts[craftIndex];

  return (
    <section className="relative isolate overflow-hidden border-b border-craft-border py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {crafts.map((craft, index) => <img key={craft.image} src={craft.image} alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${index === craftIndex ? 'opacity-[0.42]' : 'opacity-0'}`} />)}
        <div className="absolute inset-0 bg-gradient-to-r from-craft-bg/68 via-craft-bg/48 to-craft-bg/58" />
        <div className="absolute inset-0 craft-textile-pattern opacity-10" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto space-y-10">
        {/* Up-Front "Choose your language" Native-Script Bar */}
        <div className="inline-flex flex-wrap items-center gap-2 p-1.5 bg-white/90 backdrop-blur-md rounded-craft border border-craft-border shadow-craft-sm max-w-full">
          <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-craft-text-muted">
            <Globe className="w-3.5 h-3.5 text-craft-primary" />
            <span>{t.landing.chooseLanguage}:</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 rounded-craft text-xs font-bold transition-all focus-ring touch-target ${
                currentLanguage === 'en'
                  ? 'bg-craft-primary text-white shadow-craft-xs'
                  : 'text-craft-text hover:bg-craft-subtle'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('kn')}
              className={`px-3 py-1.5 rounded-craft text-xs font-bold font-kannada transition-all focus-ring touch-target ${
                currentLanguage === 'kn'
                  ? 'bg-craft-primary text-white shadow-craft-xs'
                  : 'text-craft-text hover:bg-craft-subtle'
              }`}
            >
              ಕನ್ನಡ
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`px-3 py-1.5 rounded-craft text-xs font-bold font-hindi transition-all focus-ring touch-target ${
                currentLanguage === 'hi'
                  ? 'bg-craft-primary text-white shadow-craft-xs'
                  : 'text-craft-text hover:bg-craft-subtle'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        {/* Hero Narrative Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-100 border border-primary-200 text-primary-800 text-xs font-semibold shadow-craft-sm">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-5.5xl font-bold font-serif text-primary-950 tracking-tight leading-[1.15]">
              {currentLanguage === 'kn' ? (
                <>ಭಾರತೀಯ ಕರಕುಶಲಕರ್ಮಿಗಳ ಕೈಗಳಿಂದ <span className="text-accent">ಜಾಗತಿಕ</span> ಮನೆಗಳಿಗೆ</>
              ) : currentLanguage === 'hi' ? (
                <>भारतीय कारीगरों के हाथों से सीधे <span className="text-accent">वैश्विक</span> घरों तक</>
              ) : (
                <>Discover Authentic <span className="text-accent">Handmade</span> Heritage</>
              )}
            </h1>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-sans max-w-xl">
              {t.hero.subheading}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onExplore}
                className="px-6 py-3 rounded-xl bg-primary-800 text-white text-xs font-semibold hover:bg-primary-900 transition-all shadow-craft-sm flex items-center gap-2 active:translate-y-px focus-ring touch-target"
              >
                <Compass className="w-4 h-4" />
                <span>{t.nav.explore}</span>
              </button>

              <button
                type="button"
                onClick={onListAsArtisan}
                className="px-6 py-3 rounded-xl bg-white border border-slate-200 text-primary-800 text-xs font-semibold hover:bg-slate-50 transition-all shadow-craft-sm active:translate-y-px focus-ring touch-target"
              >
                {t.hero.listAsArtisan}
              </button>

              <button
                type="button"
                onClick={onOpenVoiceAssistant}
                className="px-5 py-3 rounded-xl bg-primary-50 border border-primary-200 text-primary-800 text-xs font-semibold hover:bg-primary-100 transition-all shadow-craft-sm flex items-center gap-2 focus-ring touch-target"
                title="Speak with Sahayak AI"
              >
                <Sparkles className="w-4 h-4 text-accent" />
                <span>{t.hero.tryAssistant}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-end justify-end">
            <div className="rounded-full border border-white/80 bg-white/65 px-4 py-2 text-right shadow-sm backdrop-blur-sm" aria-live="polite">
              <span className="block text-[10px] uppercase tracking-widest text-craft-text-muted">{activeCraft.origin}</span>
              <span className="font-serif text-sm font-semibold text-craft-text">{activeCraft.title}</span>
              <span className="ml-3 inline-flex gap-1 align-middle" aria-label="Featured craft slides">
                {crafts.map((craft, index) => <span key={craft.image} className={`h-1.5 w-1.5 rounded-full ${index === craftIndex ? 'bg-craft-primary' : 'bg-craft-border'}`} />)}
              </span>
            </div>
          </div>
        </div>

        {/* Trust Strip (GI Verified, Secure Payments, Direct from Artisans) */}
        <div className="pt-6 border-t border-craft-border grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-3 bg-white/70 rounded-craft border border-craft-border shadow-craft-xs">
            <div className="w-9 h-9 rounded-full bg-craft-secondary-light text-craft-secondary flex items-center justify-center flex-shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-xs font-bold text-craft-text block font-serif">{t.landing.trustGi}</strong>
              <span className="text-[11px] text-craft-text-muted">
                {currentLanguage === 'kn' ? 'ಪ್ರಮಾಣೀಕೃತ ಭೌಗೋಳಿಕ ಸೂಚ್ಯಂಕ (GI)' : currentLanguage === 'hi' ? 'प्रमाणित भौगोलिक संकेत (GI)' : 'Certified Geographical Indications'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-white/70 rounded-craft border border-craft-border shadow-craft-xs">
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center flex-shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-xs font-bold text-craft-text block font-serif">{t.landing.trustPayments}</strong>
              <span className="text-[11px] text-craft-text-muted">
                {currentLanguage === 'kn' ? 'ರೇಜರ್‌ಪೇ ಮತ್ತು ನೇರ ಬ್ಯಾಂಕ್ ಜಮೆ' : currentLanguage === 'hi' ? 'रेज़रपे और सीधा बैंक भुगतान' : 'Razorpay & Direct Bank Settlement'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-white/70 rounded-craft border border-craft-border shadow-craft-xs">
            <div className="w-9 h-9 rounded-full bg-craft-primary-light text-craft-primary flex items-center justify-center flex-shrink-0">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-xs font-bold text-craft-text block font-serif">{t.landing.trustDirect}</strong>
              <span className="text-[11px] text-craft-text-muted">
                {currentLanguage === 'kn' ? 'ಯಾವುದೇ ಮಧ್ಯವರ್ತಿಗಳ ಶೋಷಣೆಯಿಲ್ಲ' : currentLanguage === 'hi' ? 'शून्य बिचौलिया शोषण' : 'Zero exploitative intermediaries'}
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Soft gradient transition to the watermarked content area below */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-b from-transparent to-[#FAF3E3]/90 pointer-events-none" />
    </section>
  );
};
