import React from 'react';
import { Mic, Calculator, Award, ArrowRight } from 'lucide-react';
import type { TranslationDictionary } from '../../translations/i18n';

interface HowItWorksProps {
  t: TranslationDictionary;
  onStartArtisanFlow: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ t, onStartArtisanFlow }) => {
  return (
    <section className="bg-white border-b border-craft-border py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-block px-3 py-1 rounded-full bg-craft-subtle border border-craft-border text-[11px] font-bold uppercase tracking-wider text-craft-text-muted">
            Product-First Empowerment
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-craft-text tracking-tight">
            How KalaKrit Solves Digital Inclusion for Indian Artisans
          </h2>
          <p className="text-xs sm:text-sm text-craft-text-muted leading-relaxed">
            Eliminating technological, linguistic, and pricing barriers so master craftspeople can earn what their heritage is worth.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1: Voice in Mother Tongue */}
          <div className="p-6 rounded-craft bg-craft-bg/50 border border-craft-border shadow-craft-sm space-y-3 hover:border-craft-gold/50 transition-colors">
            <div className="w-10 h-10 rounded-full bg-craft-primary text-white flex items-center justify-center font-serif text-sm font-bold shadow-craft-sm">
              01
            </div>
            <h3 className="font-serif font-bold text-base text-craft-text flex items-center gap-2">
              <Mic className="w-4 h-4 text-craft-primary" />
              <span>Voice in Mother Tongue</span>
            </h3>
            <p className="text-xs text-craft-text-muted leading-relaxed">
              No typing on complex keyboards. Artisans simply describe their wood-turning, clay firing, or handloom weaves in Kannada, Hindi, or English.
            </p>
          </div>

          {/* Pillar 2: Honest Evidence-Based Pricing */}
          <div className="p-6 rounded-craft bg-craft-bg/50 border border-craft-border shadow-craft-sm space-y-3 hover:border-craft-gold/50 transition-colors">
            <div className="w-10 h-10 rounded-full bg-craft-secondary text-white flex items-center justify-center font-serif text-sm font-bold shadow-craft-sm">
              02
            </div>
            <h3 className="font-serif font-bold text-base text-craft-text flex items-center gap-2">
              <Calculator className="w-4 h-4 text-craft-secondary" />
              <span>Evidence-Based Pricing</span>
            </h3>
            <p className="text-xs text-craft-text-muted leading-relaxed">
              Transparent price guidance factoring in raw materials, skilled hours, and GI heritage premiums protects artisans from undercutting middlemen.
            </p>
          </div>

          {/* Pillar 3: Authentic Storytelling with Gemini */}
          <div className="p-6 rounded-craft bg-craft-bg/50 border border-craft-border shadow-craft-sm space-y-3 hover:border-craft-gold/50 transition-colors">
            <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center font-serif text-sm font-bold shadow-craft-sm">
              03
            </div>
            <h3 className="font-serif font-bold text-base text-craft-text flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-700" />
              <span>Zero-Hallucination Heritage</span>
            </h3>
            <p className="text-xs text-craft-text-muted leading-relaxed">
              Google Gemini elevates the artisan's genuine facts into an evocative narrative without fabricating fake GI tags or synthetic origins.
            </p>
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            onClick={onStartArtisanFlow}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-craft-primary hover:text-craft-primary-hover hover:underline focus-ring rounded p-1"
          >
            <span>Learn how to list a craft in under 2 minutes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
