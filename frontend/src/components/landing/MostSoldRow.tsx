import React from 'react';
import { Flame, Sparkles } from 'lucide-react';
import { ProductCard } from '../ui/ProductCard';
import type { Product } from '../../services/api';
import type { TranslationDictionary } from '../../translations/i18n';

interface MostSoldRowProps {
  t: TranslationDictionary;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export const MostSoldRow: React.FC<MostSoldRowProps> = ({
  t,
  products,
  onSelectProduct,
  onAddToCart,
}) => {
  // Take top 4 most in-demand products or fallback
  const topProducts = products.slice(0, 4);

  if (topProducts.length === 0) return null;

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 border-b border-craft-border bg-white">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-craft-border/60 pb-3">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-craft-text tracking-tight flex items-center gap-2">
              <Flame className="w-5 h-5 text-craft-primary" />
              <span>{t.landing.mostSoldTitle}</span>
            </h2>
            <p className="text-xs sm:text-sm text-craft-text-muted mt-1 leading-relaxed">
              {t.landing.mostSoldSubtitle}
            </p>
          </div>
          <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 self-start sm:self-auto flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
            <span>High Patron Demand</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topProducts.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              artisanName={p.artisan?.user?.fullName || 'Master Artisan'}
              originState={p.originState}
              categoryName={p.category?.name || 'Traditional Craft'}
              price={Number(p.price)}
              imageUrl={p.images?.[0]?.imageUrl}
              stockQuantity={p.stockQuantity}
              isSample={p.isSample}
              onAddToCart={() => onAddToCart(p)}
              onViewDetails={() => onSelectProduct(p)}
              labels={{
                by: t.catalog.byArtisan,
                price: t.catalog.price,
                add: t.catalog.addToCart,
                view: t.catalog.viewDetails,
                outOfStock: t.catalog.outOfStock,
                inStock: t.catalog.inStock,
                sampleBadge: t.catalog.sampleBadge,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
