import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Award, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';
import type { TranslationDictionary } from '../../translations/i18n';

interface ArtisanProfile {
  id: string;
  name: string;
  lineage: string;
  craft: string;
  region: string;
  state: string;
  experienceYears: number;
  image: string;
  quote: string;
  giTag: string;
}

interface FeaturedArtisansProps {
  t: TranslationDictionary;
  onExploreArtisanCrafts?: (artisanName: string) => void;
}

const FEATURED_ARTISANS: ArtisanProfile[] = [
  {
    id: 'a1',
    name: 'Master Basavaraj Gowda',
    lineage: '4th Generation Wood Turner',
    craft: 'Channapatna Lacquerware Toys',
    region: 'Channapatna',
    state: 'Karnataka',
    experienceYears: 38,
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    quote: 'Our toys carry the natural scent of Hale wood and the safety of turmeric. KalaKrit lets us speak in Kannada and sell to families who value our heritage.',
    giTag: 'GI Registry No. 23',
  },
  {
    id: 'a2',
    name: 'Ramdev Sharma',
    lineage: 'Padma Shri Lineage Potter',
    craft: 'Jaipur Persian Cobalt Blue Pottery',
    region: 'Kot Jewar',
    state: 'Rajasthan',
    experienceYears: 42,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    quote: 'No clay is used in our craft — only ground quartz, glass, and Fuller’s earth. Direct fair trade gives my apprentices dignity and livelihood.',
    giTag: 'GI Registry No. 41',
  },
  {
    id: 'a3',
    name: 'Fatima Bano',
    lineage: 'Sozni Needlework Master Guild',
    craft: 'Kashmir Pashmina Needlework',
    region: 'Kanihama',
    state: 'Jammu & Kashmir',
    experienceYears: 29,
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    quote: 'Each floral jali shawl requires up to five months of microscopic needlework. Fair earnings honor the patience woven into every thread.',
    giTag: 'GI Registry No. 46',
  },
  {
    id: 'a4',
    name: 'Sita Devi Kumari',
    lineage: 'Mithila Folk Painting Collective',
    craft: 'Madhubani Natural Pigment Art',
    region: 'Ranti, Madhubani',
    state: 'Bihar',
    experienceYears: 34,
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    quote: 'We grind soot, madder root, and turmeric to celebrate the Ramayana folklore. No computer can replicate what the hand and soul render.',
    giTag: 'GI Registry No. 105',
  },
];

export const FeaturedArtisans: React.FC<FeaturedArtisansProps> = ({ t, onExploreArtisanCrafts }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? FEATURED_ARTISANS.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === FEATURED_ARTISANS.length - 1 ? 0 : prev + 1));
  };

  const activeArtisan = FEATURED_ARTISANS[currentIndex];

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 border-b border-craft-border bg-craft-bg/40 craft-textile-pattern">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-craft-border/60 pb-3">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-craft-text tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-craft-gold" />
              <span>{t.landing.featuredArtisansTitle}</span>
            </h2>
            <p className="text-xs sm:text-sm text-craft-text-muted mt-1 leading-relaxed">
              {t.landing.featuredArtisansSubtitle}
            </p>
          </div>

          {/* Carousel Arrows */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous featured artisan"
              className="p-2 rounded-craft border border-craft-border bg-white text-craft-text hover:bg-craft-subtle transition-all focus-ring shadow-craft-xs touch-target flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next featured artisan"
              className="p-2 rounded-craft border border-craft-border bg-white text-craft-text hover:bg-craft-subtle transition-all focus-ring shadow-craft-xs touch-target flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Featured Artisan Active Carousel Card */}
        <div className="bg-white rounded-craft border border-craft-border shadow-craft-md overflow-hidden grid grid-cols-1 md:grid-cols-3 gap-6 p-6 sm:p-8">
          {/* Portrait & Badges */}
          <div className="space-y-3">
            <div className="aspect-[4/5] rounded-craft overflow-hidden border border-craft-border bg-craft-subtle relative shadow-craft-sm">
              <img
                src={activeArtisan.image}
                alt={activeArtisan.name}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-craft-secondary text-white px-2.5 py-1 rounded-full shadow-craft-xs">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>{t.landing.verifiedMaster}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-craft-text-muted px-1">
              <span className="inline-flex items-center gap-1 font-semibold text-craft-text">
                <Award className="w-3.5 h-3.5 text-craft-gold" />
                {activeArtisan.experienceYears} Years Crafting
              </span>
              <span className="text-[11px] font-mono text-craft-primary font-bold">
                {activeArtisan.giTag}
              </span>
            </div>
          </div>

          {/* Narrative & Craft Lineage */}
          <div className="md:col-span-2 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-craft-text-muted">
                <MapPin className="w-3.5 h-3.5 text-craft-primary" />
                <span>{activeArtisan.region}, <strong className="text-craft-text">{activeArtisan.state}</strong></span>
                <span>•</span>
                <span className="font-semibold text-craft-secondary">{activeArtisan.lineage}</span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-craft-text leading-tight">
                {activeArtisan.name}
              </h3>

              <div className="inline-block text-xs font-bold text-craft-primary uppercase tracking-wider bg-craft-primary-light px-3 py-1 rounded-full border border-craft-primary/20">
                {activeArtisan.craft}
              </div>

              {/* Quote */}
              <blockquote className="text-xs sm:text-sm text-craft-text bg-craft-bg/50 p-4 rounded-craft border border-craft-border/70 italic leading-relaxed font-serif mt-3">
                "{activeArtisan.quote}"
              </blockquote>
            </div>

            <div className="pt-4 border-t border-craft-border flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-emerald-800 font-semibold flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>100% Direct Payout to {activeArtisan.name}</span>
              </div>

              <button
                type="button"
                onClick={() => onExploreArtisanCrafts?.(activeArtisan.name)}
                className="px-4 py-2 rounded-craft bg-craft-primary text-white text-xs font-semibold hover:bg-craft-primary-hover transition-all shadow-craft-xs focus-ring touch-target"
              >
                {t.landing.viewArtisanShop}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
