import React, { useState } from 'react';
import {
  Check,
  X,
  HelpCircle,
  Sparkles,
  Boxes,
  Palette,
  Shirt,
  Gem,
  Scissors,
  Layers,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../ui/Button';

interface CategoryOption {
  slug: string;
  name: string;
  icon: React.ReactNode;
  state: string;
}

const CRAFT_GRID: CategoryOption[] = [
  {
    slug: 'channapatna-toys',
    name: 'Channapatna Wooden Toys',
    icon: <Boxes className="w-6 h-6 text-craft-primary" />,
    state: 'Karnataka',
  },
  {
    slug: 'jaipur-blue-pottery',
    name: 'Jaipur Blue Pottery',
    icon: <Flame className="w-6 h-6 text-blue-600" />,
    state: 'Rajasthan',
  },
  {
    slug: 'bidriware',
    name: 'Bidriware Silver Inlay',
    icon: <Gem className="w-6 h-6 text-zinc-700" />,
    state: 'Karnataka',
  },
  {
    slug: 'kashmir-pashmina',
    name: 'Kashmir Pashmina Handloom',
    icon: <Shirt className="w-6 h-6 text-rose-700" />,
    state: 'Jammu & Kashmir',
  },
  {
    slug: 'madhubani-paintings',
    name: 'Madhubani Folk Paintings',
    icon: <Palette className="w-6 h-6 text-amber-700" />,
    state: 'Bihar',
  },
  {
    slug: 'terracotta-craft',
    name: 'Terracotta & Clay Art',
    icon: <Layers className="w-6 h-6 text-orange-800" />,
    state: 'West Bengal',
  },
  {
    slug: 'heritage-jewelry',
    name: 'Tribal & Filigree Jewelry',
    icon: <Gem className="w-6 h-6 text-craft-gold" />,
    state: 'Odisha',
  },
  {
    slug: 'leather-stone-craft',
    name: 'Traditional Leather & Stone',
    icon: <Scissors className="w-6 h-6 text-emerald-800" />,
    state: 'Madhya Pradesh',
  },
];

interface Step3CategoryConfirmProps {
  categoryGuess: string;
  confirmedCategory: string;
  onConfirm: (categoryName: string, originState: string) => void;
  t: any;
}

export const Step3CategoryConfirm: React.FC<Step3CategoryConfirmProps> = ({
  categoryGuess,
  confirmedCategory,
  onConfirm,
  t,
}) => {
  const [showGrid, setShowGrid] = useState(false);
  const [selectedCat, setSelectedCat] = useState(confirmedCategory || categoryGuess);

  const cleanGuess = categoryGuess || 'Channapatna Wooden Toys';

  const handleYes = () => {
    // Find matching state if known
    const matched = CRAFT_GRID.find(
      (c) =>
        c.name.toLowerCase().includes(cleanGuess.toLowerCase()) ||
        cleanGuess.toLowerCase().includes(c.name.toLowerCase())
    );
    onConfirm(cleanGuess, matched?.state || 'Karnataka');
  };

  const handleSelectGrid = (item: CategoryOption) => {
    setSelectedCat(item.name);
    onConfirm(item.name, item.state);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="border-b border-craft-border pb-3">
        <h3 className="font-serif font-bold text-xl text-craft-text">
          {t.studio.step3Category}
        </h3>
        <p className="text-xs text-craft-text-muted mt-1 leading-relaxed">
          The AI verifies your craft heritage. Choose whether the visual guess is accurate.
        </p>
      </div>

      {/* Hero Category Confirmation Card */}
      {!showGrid && (
        <div className="max-w-xl mx-auto p-6 sm:p-8 rounded-craft bg-white border-2 border-craft-border shadow-craft-md text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-craft-primary-light text-craft-primary flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-craft-text-muted font-bold block">
              AI Visual Assessment
            </span>
            <h4 className="text-2xl sm:text-3xl font-serif font-bold text-craft-text leading-tight">
              {t.studio.categoryQuestion}{' '}
              <span className="text-craft-primary underline decoration-craft-gold">
                {cleanGuess}
              </span>
              ?
            </h4>
          </div>

          {/* Large Yes / No Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              type="button"
              onClick={handleYes}
              className="py-4 px-6 rounded-craft bg-craft-secondary text-white hover:bg-craft-secondary/90 font-serif font-bold text-base transition-all flex items-center justify-center gap-2 shadow-craft-sm focus-ring"
            >
              <Check className="w-5 h-5" />
              <span>{t.studio.yesButton}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGrid(true)}
              className="py-4 px-6 rounded-craft bg-white border-2 border-craft-border hover:bg-craft-subtle text-craft-text font-serif font-bold text-base transition-all flex items-center justify-center gap-2 shadow-craft-sm focus-ring"
            >
              <X className="w-5 h-5 text-red-600" />
              <span>{t.studio.noButton}</span>
            </button>
          </div>
        </div>
      )}

      {/* Visual Grid of 8 Craft Category Icons */}
      {showGrid && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif font-bold text-base text-craft-text">
              {t.studio.pickCategoryTitle}
            </h4>
            <button
              type="button"
              onClick={() => setShowGrid(false)}
              className="text-xs text-craft-primary hover:underline font-semibold"
            >
              Back to Guess
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {CRAFT_GRID.map((item) => {
              const isSelected = selectedCat === item.name;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => handleSelectGrid(item)}
                  className={`p-4 rounded-craft border text-left transition-all flex flex-col justify-between h-36 focus-ring ${
                    isSelected
                      ? 'border-craft-primary bg-craft-primary/5 ring-2 ring-craft-primary shadow-craft-sm'
                      : 'border-craft-border bg-white hover:bg-craft-subtle shadow-craft-xs'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="p-2 rounded-full bg-craft-bg">{item.icon}</div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-craft-primary font-bold" />
                    )}
                  </div>
                  <div>
                    <strong className="block text-xs font-serif font-bold text-craft-text leading-snug">
                      {item.name}
                    </strong>
                    <span className="text-[10px] text-craft-text-muted block mt-0.5">
                      {item.state}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
