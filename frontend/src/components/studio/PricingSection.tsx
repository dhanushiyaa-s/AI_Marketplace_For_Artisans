import React, { useState, useEffect } from 'react';
import {
  IndianRupee,
  Clock,
  Package,
  Layers,
  Calculator,
  Info,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../services/api';

interface PricingSectionProps {
  price: string;
  setPrice: (p: string) => void;
  stockQuantity: string;
  setStockQuantity: (s: string) => void;
  dimensions: string;
  setDimensions: (d: string) => void;
  category: string;
  materials: string[];
  currentLanguage: 'en' | 'kn' | 'hi';
  t: any;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  price,
  setPrice,
  stockQuantity,
  setStockQuantity,
  dimensions,
  setDimensions,
  category,
  materials,
  currentLanguage,
  t,
}) => {
  const [craftingHours, setCraftingHours] = useState<number>(3.5);
  const [materialCost, setMaterialCost] = useState<number>(350);
  const [hourlyWage, setHourlyWage] = useState<number>(150);
  const packagingBuffer = 75;

  useEffect(() => {
    api.getPricingConfig()
      .then((cfg) => {
        if (cfg?.labourRateInr) setHourlyWage(cfg.labourRateInr);
      })
      .catch(() => {});
  }, []);

  // Calculate production cost foundation
  const laborCost = Math.round(craftingHours * hourlyWage);
  const totalProductionCost = materialCost + laborCost + packagingBuffer;
  const suggestedFairPrice = Math.round(totalProductionCost * 1.25); // 25% fair trade margin

  const handleApplySuggested = () => {
    setPrice(String(suggestedFairPrice));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-craft-border pb-3">
        <h3 className="font-serif font-bold text-lg text-craft-text flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-craft-primary" />
          <span>{t.studio.sectionPricing || 'Fair Pricing & Inventory'}</span>
        </h3>
        <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
          {t.studio.pricingNotice ||
            'Production-cost foundation calculated from genuine raw materials, centralized living wage rates, and category catalogue market benchmarks.'}
        </p>
      </div>

      {/* Production Cost Inputs */}
      <div className="bg-white p-5 rounded-craft border border-craft-border shadow-craft-sm space-y-4">
        <div className="flex items-center justify-between border-b border-craft-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-craft-text flex items-center gap-1.5">
            <Calculator className="w-4 h-4 text-craft-primary" />
            <span>Production Cost Calculator</span>
          </span>
          <span className="text-[11px] text-craft-text-muted font-medium">
            100% direct artisan payout
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Crafting Time */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-craft-text flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-craft-primary" />
              <span>{t.studio.hoursSpentLabel || 'Hours Spent Crafting'}</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCraftingHours((h) => Math.max(0.5, Number((h - 0.5).toFixed(1))))}
                className="w-8 h-8 rounded border border-craft-border bg-craft-bg text-craft-text font-bold text-sm hover:bg-craft-subtle"
              >
                -
              </button>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={craftingHours}
                onChange={(e) => setCraftingHours(Math.max(0.5, parseFloat(e.target.value) || 1))}
                className="w-16 text-center py-1.5 text-xs rounded border border-craft-border font-bold text-craft-text"
              />
              <button
                type="button"
                onClick={() => setCraftingHours((h) => Number((h + 0.5).toFixed(1)))}
                className="w-8 h-8 rounded border border-craft-border bg-craft-bg text-craft-text font-bold text-sm hover:bg-craft-subtle"
              >
                +
              </button>
              <span className="text-xs text-craft-text-muted">hrs</span>
            </div>
          </div>

          {/* Raw Materials Cost */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-craft-text flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-craft-secondary" />
              <span>Raw Materials Cost (₹)</span>
            </label>
            <input
              type="number"
              min="0"
              value={materialCost}
              onChange={(e) => setMaterialCost(Math.max(0, parseInt(e.target.value, 10) || 0))}
              className="w-full px-3 py-1.5 text-xs rounded border border-craft-border bg-white text-craft-text font-bold"
            />
          </div>

          {/* Hourly Wage */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-craft-text flex items-center gap-1.5">
              <IndianRupee className="w-3.5 h-3.5 text-craft-gold" />
              <span>Artisan Hourly Wage (₹/hr)</span>
            </label>
            <input
              type="number"
              min="100"
              value={hourlyWage}
              onChange={(e) => setHourlyWage(Math.max(100, parseInt(e.target.value, 10) || 150))}
              className="w-full px-3 py-1.5 text-xs rounded border border-craft-border bg-white text-craft-text font-bold"
            />
          </div>
        </div>

        {/* Cost-Plus Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-center text-xs">
          <div className="p-2.5 rounded bg-craft-bg border border-craft-border/60">
            <span className="text-[10px] text-craft-text-muted block">Materials</span>
            <strong className="text-xs font-bold text-craft-text">₹{materialCost}</strong>
          </div>
          <div className="p-2.5 rounded bg-craft-bg border border-craft-border/60">
            <span className="text-[10px] text-craft-text-muted block">Labor ({craftingHours}h)</span>
            <strong className="text-xs font-bold text-craft-text">₹{laborCost}</strong>
          </div>
          <div className="p-2.5 rounded bg-craft-bg border border-craft-border/60">
            <span className="text-[10px] text-craft-text-muted block">Packaging Prep</span>
            <strong className="text-xs font-bold text-craft-text">₹{packagingBuffer}</strong>
          </div>
          <div className="p-2.5 rounded bg-craft-primary/10 border border-craft-primary/30">
            <span className="text-[10px] text-craft-primary font-semibold block">Suggested Fair Price</span>
            <strong className="text-sm font-bold text-craft-primary">₹{suggestedFairPrice}</strong>
          </div>
        </div>

        <div className="flex items-center justify-end pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleApplySuggested}
            className="text-xs text-craft-primary border-craft-primary hover:bg-craft-primary hover:text-white"
          >
            Apply Suggested Price (₹{suggestedFairPrice})
          </Button>
        </div>
      </div>

      {/* Listing Price & Inventory Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 bg-white p-5 rounded-craft border border-craft-border shadow-craft-sm">
        {/* Final Price Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-craft-text flex items-center justify-between">
            <span>Final Listed Price (₹) *</span>
            <span className="text-[10px] text-craft-text-muted">Artisan controlled</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-2 text-xs font-bold text-craft-text-muted">₹</span>
            <input
              type="number"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full pl-7 pr-3 py-2 text-sm font-bold rounded-craft border border-craft-border bg-white text-craft-text focus-ring"
            />
          </div>
        </div>

        {/* Stock Quantity */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-craft-text flex items-center justify-between">
            <span>Initial Stock Quantity *</span>
            <span className="text-[10px] text-craft-text-muted">Available units</span>
          </label>
          <input
            type="number"
            min="1"
            value={stockQuantity}
            onChange={(e) => setStockQuantity(e.target.value)}
            className="w-full px-3 py-2 text-sm font-bold rounded-craft border border-craft-border bg-white text-craft-text focus-ring"
          />
        </div>

        {/* Dimensions */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-craft-text flex items-center justify-between">
            <span>Dimensions (Optional)</span>
            <span className="text-[10px] text-craft-text-muted">L x W x H</span>
          </label>
          <input
            type="text"
            value={dimensions}
            onChange={(e) => setDimensions(e.target.value)}
            placeholder="e.g. 18 x 12 x 8 cm"
            className="w-full px-3 py-2 text-xs rounded-craft border border-craft-border bg-white text-craft-text focus-ring"
          />
        </div>
      </div>

      {/* Future Market Comparison Banner (Clean Distinction, No Fake Data) */}
      <div className="p-4 rounded-craft bg-craft-subtle border border-craft-border flex items-start gap-3 text-xs text-craft-text-muted">
        <Info className="w-4 h-4 text-craft-text-muted flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <strong className="block text-craft-text font-semibold">
            Market-Aware Historical Pricing (Upcoming)
          </strong>
          <p className="leading-relaxed text-[11px]">
            KalaKrit is currently using transparent production-cost economics based on your actual inputs. In a future update, market-aware pricing based on verified historical craft sales and regional datasets will be integrated.
          </p>
        </div>
      </div>
    </div>
  );
};
