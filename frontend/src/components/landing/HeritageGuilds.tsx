import React from 'react';
import { Compass, Sparkles } from 'lucide-react';
import type { TranslationDictionary } from '../../translations/i18n';

interface HeritageGuildsProps {
  t: TranslationDictionary;
  onSelectCraftCategory?: (categorySlug: string) => void;
}

export const HeritageGuilds: React.FC<HeritageGuildsProps> = ({ t, onSelectCraftCategory }) => {
  const guilds = [
    {
      title: 'Channapatna Wooden Toys',
      origin: 'Karnataka',
      slug: 'channapatna-toys',
      desc: t.heritageShowcase.channapatnaDesc,
      materials: 'Hale Wood • Vegetable Lacquer • Turmeric Dyes',
    },
    {
      title: 'Jaipur Blue Pottery',
      origin: 'Rajasthan',
      slug: 'jaipur-pottery',
      desc: t.heritageShowcase.jaipurDesc,
      materials: 'Quartz Paste • Cobalt Glaze • Multani Mitti',
    },
    {
      title: 'Bidriware Metalcraft',
      origin: 'Karnataka',
      slug: 'bidriware',
      desc: t.heritageShowcase.bidriwareDesc,
      materials: 'Zinc-Copper Alloy • Pure Silver Wire • Bidar Soil',
    },
    {
      title: 'Kashmir Pashmina',
      origin: 'Jammu & Kashmir',
      slug: 'pashmina',
      desc: t.heritageShowcase.pashminaDesc,
      materials: 'Changthangi Cashmere • Sozni Hand-Needlework',
    },
    {
      title: 'Madhubani Folk Art',
      origin: 'Bihar',
      slug: 'madhubani',
      desc: t.heritageShowcase.madhubaniDesc,
      materials: 'Tussar Silk • Bamboo Nib • Mineral Pigments',
    },
  ];

  return (
    <section className="bg-craft-subtle/80 border-b border-craft-border py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-craft-border/60 pb-3">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-craft-text flex items-center gap-2">
              <Compass className="w-5 h-5 text-craft-primary" />
              <span>{t.heritageShowcase.title}</span>
            </h2>
            <p className="text-xs text-craft-text-muted mt-0.5">
              {t.heritageShowcase.subtitle}
            </p>
          </div>
          <span className="text-xs font-semibold text-craft-secondary bg-craft-secondary-light px-2.5 py-1 rounded-full border border-craft-secondary/30 self-start sm:self-auto">
            GI Tagged & Fair Trade Verified
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {guilds.map((g) => (
            <div
              key={g.slug}
              onClick={() => onSelectCraftCategory?.(g.slug)}
              className="bg-white p-4 rounded-craft border border-craft-border shadow-craft-sm hover:shadow-craft-md hover:border-craft-primary/50 transition-all flex flex-col justify-between cursor-pointer group"
            >
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-craft-primary tracking-wider block">
                  {g.origin}
                </span>
                <strong className="text-xs font-serif font-bold text-craft-text block group-hover:text-craft-primary transition-colors">
                  {g.title}
                </strong>
                <p className="text-[11px] text-craft-text-muted leading-relaxed">
                  {g.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-craft-border/60 mt-3 text-[10px] text-craft-secondary font-medium">
                {g.materials}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
