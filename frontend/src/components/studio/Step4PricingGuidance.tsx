import React from 'react';
import { Calculator, TrendingUp, Info, Check } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface Step4PricingGuidanceProps {
  rawMaterialCost: string;
  setRawMaterialCost: (v: string) => void;
  craftingHours: string;
  setCraftingHours: (v: string) => void;
  hourlyWage: string;
  setHourlyWage: (v: string) => void;
  heritagePremium: string;
  setHeritagePremium: (v: string) => void;
  price: string;
  setPrice: (v: string) => void;
  stockQuantity: string;
  setStockQuantity: (v: string) => void;
  dimensions: string;
  setDimensions: (v: string) => void;
  categoryName: string;
  labels: {
    fairPricingTitle: string;
    fairPricingDesc: string;
    materialCostLabel: string;
    laborHoursLabel: string;
    hourlyWageLabel: string;
    heritagePremiumLabel: string;
    calculatedPrice: string;
    applyPriceBtn: string;
  };
}

export const Step4PricingGuidance: React.FC<Step4PricingGuidanceProps> = ({
  rawMaterialCost,
  setRawMaterialCost,
  craftingHours,
  setCraftingHours,
  hourlyWage,
  setHourlyWage,
  heritagePremium,
  setHeritagePremium,
  price,
  setPrice,
  stockQuantity,
  setStockQuantity,
  dimensions,
  setDimensions,
  categoryName,
  labels,
}) => {
  const mat = parseFloat(rawMaterialCost) || 0;
  const hours = parseFloat(craftingHours) || 0;
  const wage = parseFloat(hourlyWage) || 0;
  const premium = parseFloat(heritagePremium) || 0;
  const recommendedPrice = Math.round(mat + (hours * wage) + premium);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <div className="border-b border-craft-border/60 pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-craft-secondary" />
          <h3 className="font-serif font-bold text-lg text-craft-text">
            {labels.fairPricingTitle}
          </h3>
        </div>
        <p className="text-xs text-craft-text-muted mt-1 leading-relaxed">
          {labels.fairPricingDesc}
        </p>
      </div>

      {/* Cost Breakdown Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-craft-bg/40 p-4 rounded-craft border border-craft-border shadow-craft-sm">
        <Input
          label={labels.materialCostLabel}
          type="number"
          value={rawMaterialCost}
          onChange={(e) => setRawMaterialCost(e.target.value)}
          helperText="Wood, clay, pure silver wire, natural pigments"
        />

        <Input
          label={labels.laborHoursLabel}
          type="number"
          value={craftingHours}
          onChange={(e) => setCraftingHours(e.target.value)}
          helperText="Time turning on lathe, carving, firing, weaving"
        />

        <Input
          label={labels.hourlyWageLabel}
          type="number"
          value={hourlyWage}
          onChange={(e) => setHourlyWage(e.target.value)}
          helperText="Fair dignified wage for skilled artisanal mastery"
        />

        <Input
          label={labels.heritagePremiumLabel}
          type="number"
          value={heritagePremium}
          onChange={(e) => setHeritagePremium(e.target.value)}
          helperText="GI certified recognition & generational lineage value"
        />
      </div>

      {/* Evidence-Based Recommendation Banner */}
      <div className="p-4 sm:p-5 rounded-craft bg-craft-secondary-light border border-craft-secondary/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-craft-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-craft-secondary uppercase tracking-wider">
            <TrendingUp className="w-4 h-4" />
            <span>{labels.calculatedPrice}</span>
          </div>
          <div className="font-serif text-3xl font-bold text-craft-secondary">
            ₹{recommendedPrice.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-craft-text-muted">
            Formula: ₹{mat} (materials) + ({hours}h × ₹{wage}/h) + ₹{premium} (GI heritage)
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setPrice(recommendedPrice.toString())}
          className="self-stretch sm:self-auto shadow-craft-sm"
        >
          <Check className="w-3.5 h-3.5 mr-1" />
          {labels.applyPriceBtn}
        </Button>
      </div>

      {/* Final Listing Parameters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <Input
          label="Confirmed Listing Price (₹ INR)"
          type="number"
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <Input
          label="Available Inventory Quantity"
          type="number"
          required
          value={stockQuantity}
          onChange={(e) => setStockQuantity(e.target.value)}
        />
        <Input
          label="Physical Dimensions (cm)"
          value={dimensions}
          onChange={(e) => setDimensions(e.target.value)}
          placeholder="e.g. 18 x 12 x 8 cm"
        />
      </div>
    </div>
  );
};
