import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { TranslationDictionary, AppLanguage } from '../../translations/i18n';
import { CATEGORY_TRANSLATIONS, STATE_TRANSLATIONS } from '../../utils/craftLocalization';

interface CategoryTile {
  slug: string;
  image: string;
  titleKey: string;
  stateKey: string;
  tags: Record<AppLanguage, string>;
}

interface CategoryTilesProps {
  t: TranslationDictionary;
  onSelectCategory: (slug: string) => void;
  currentLanguage?: AppLanguage;
}

const CATEGORY_TILES: CategoryTile[] = [
  {
    slug: 'channapatna-toys',
    titleKey: 'Channapatna Wooden Toys',
    stateKey: 'Karnataka',
    image: '/assets/demo/channapatna-rocking-horse.jpg',
    tags: {
      en: 'Lathe Turned • Organic Dyes',
      kn: 'ಲೇತ್ ತಿರುಗಿಸಿದ • ನೈಸರ್ಗಿಕ ಬಣ್ಣಗಳು',
      hi: 'खराद-निर्मित • प्राकृतिक रंग',
    },
  },
  {
    slug: 'jaipur-blue-pottery',
    titleKey: 'Jaipur Blue Pottery',
    stateKey: 'Rajasthan',
    image: '/assets/demo/jaipur-blue-pottery-vase.jpg',
    tags: {
      en: 'Quartz Paste • Persian Cobalt',
      kn: 'ಕ್ವಾರ್ಟ್ಜ್ ಮುದ್ದೆ • ಪರ್ಷಿಯನ್ ಕೋಬಾಲ್ಟ್',
      hi: 'क्वार्ट्ज पेस्ट • फ़ारसी कोबाल्ट',
    },
  },
  {
    slug: 'bidriware',
    titleKey: 'Bidriware Metalcraft',
    stateKey: 'Karnataka',
    image: '/assets/demo/bidriware-silver-aftaba.jpg',
    tags: {
      en: 'Zinc Alloy • Pure Silver Inlay',
      kn: 'ಸತು ಮಿಶ್ರಲೋಹ • ಶುದ್ಧ ಬೆಳ್ಳಿ ಕೆತ್ತನೆ',
      hi: 'जस्ता मिश्र धातु • शुद्ध चाँदी जड़ाई',
    },
  },
  {
    slug: 'kashmir-pashmina',
    titleKey: 'Kashmir Pashmina Shawls',
    stateKey: 'Jammu & Kashmir',
    image: '/assets/demo/kashmir-pashmina-shawl.jpg',
    tags: {
      en: 'Changthangi Cashmere • Sozni',
      kn: 'ಚಾಂಗ್‌ಥಾಂಗಿ ಕ್ಯಾಶ್ಮಿಯರ್ • ಸೋಜನಿ ಕಸೂತಿ',
      hi: 'चांगथांगी कश्मीरी ऊन • सोज़नी कढ़ाई',
    },
  },
  {
    slug: 'madhubani-paintings',
    titleKey: 'Madhubani Folk Paintings',
    stateKey: 'Bihar',
    image: '/assets/demo/madhubani-tree-of-life.jpg',
    tags: {
      en: 'Mineral Pigments • Bamboo Nib',
      kn: 'ಖನಿಜ ಬಣ್ಣಗಳು • ಬಿದಿರಿನ ಕಡ್ಡಿ ಚಿತ್ರ',
      hi: 'प्राकृतिक खनिज रंग • बाँस की निब',
    },
  },
  {
    slug: 'channapatna-toys',
    titleKey: 'Channapatna Wooden Toys',
    stateKey: 'Karnataka',
    image: '/assets/demo/channapatna-nesting-dolls.jpg',
    tags: {
      en: 'Generational Gombe • Non-Toxic',
      kn: 'ಪಾರಂಪರಿಕ ಗೊಂಬೆಗಳು • ವಿಷಕಾರಿಯಲ್ಲದ',
      hi: 'पारंपरिक गोम्बे गुड़िया • सुरक्षित',
    },
  },
];

export const CategoryTiles: React.FC<CategoryTilesProps> = ({
  t,
  onSelectCategory,
  currentLanguage = 'en',
}) => {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 border-b border-craft-border bg-white">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-craft-border/60 pb-3">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-craft-text tracking-tight">
              {t.landing.categoryTilesTitle}
            </h2>
            <p className="text-xs sm:text-sm text-craft-text-muted mt-1 leading-relaxed">
              {t.landing.categoryTilesSubtitle}
            </p>
          </div>
          <span className="text-xs font-semibold text-craft-primary bg-craft-primary-light px-3 py-1 rounded-full self-start sm:self-auto border border-craft-primary/20">
            {currentLanguage === 'kn'
              ? '೬ ಭೌಗೋಳಿಕ ಸೂಚ್ಯಂಕ (GI) ಪರಂಪರೆಗಳು'
              : currentLanguage === 'hi'
              ? '६ भौगोलिक संकेत (GI) परंपराएँ'
              : '6 Geographical Indication Traditions'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORY_TILES.map((cat, idx) => {
            const localizedTitle =
              CATEGORY_TRANSLATIONS[cat.titleKey]?.[currentLanguage] || cat.titleKey;
            const localizedState =
              STATE_TRANSLATIONS[cat.stateKey]?.[currentLanguage] || cat.stateKey;
            const localizedTag = cat.tags[currentLanguage] || cat.tags.en;

            return (
              <div
                key={`${cat.slug}-${idx}`}
                onClick={() => onSelectCategory(cat.slug)}
                className="group relative rounded-craft overflow-hidden border border-craft-border bg-craft-subtle shadow-craft-sm hover:shadow-craft-md transition-all duration-300 cursor-pointer aspect-[16/10] flex flex-col justify-end p-5"
              >
                {/* Background Image with Zoom */}
                <img
                  src={cat.image}
                  alt={localizedTitle}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-106"
                />

                {/* Gradient Scrim for Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent transition-opacity group-hover:from-black/85" />

                {/* Text Overlay */}
                <div className="relative z-10 text-white space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-craft-gold bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm border border-craft-gold/40">
                      {localizedState}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white group-hover:bg-craft-primary group-hover:scale-110 transition-all">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-white group-hover:text-craft-gold-light transition-colors leading-snug">
                    {localizedTitle}
                  </h3>

                  <p className="text-[11px] text-white/80 line-clamp-1">
                    {localizedTag}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
