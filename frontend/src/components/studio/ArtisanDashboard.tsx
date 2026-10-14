import React, { useState } from 'react';
import { Volume2, VolumeX, PlusCircle, PackageCheck, IndianRupee, Sparkles, TrendingUp, AlertCircle, Award } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';

interface ArtisanDashboardProps {
  currentLanguage: AppLanguage;
  onStartNewListing: () => void;
}

export const ArtisanDashboard: React.FC<ArtisanDashboardProps> = ({
  currentLanguage = 'en',
  onStartNewListing,
}) => {
  const t = translations[currentLanguage] || translations.en;
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Text summary to read aloud in current language
  const getWeeklySummaryText = () => {
    if (currentLanguage === 'kn') {
      return 'ನಮಸ್ಕಾರ! ಈ ವಾರ ನಿಮ್ಮ ಕರಕುಶಲ ಉತ್ಪನ್ನಗಳಿಂದ ೨,೯೦೦ ರೂಪಾಯಿಗಳ ಮಾರಾಟವಾಗಿದೆ. ಇಂದು ಪ್ಯಾಕ್ ಮಾಡಲು ಒಂದು ಹೊಸ ಆರ್ಡರ್ ಇದೆ. ನಿಮ್ಮ ಎಲ್ಲಾ ಗ್ರಾಹಕರು ೫ ಸ್ಟಾರ್ ರೇಟಿಂಗ್ ನೀಡಿದ್ದಾರೆ.';
    }
    if (currentLanguage === 'hi') {
      return 'नमस्ते! इस सप्ताह आपकी हस्तकला कृतियों की कुल बिक्री ₹२,९०० रही है। आज पैक करने के लिए १ नया ऑर्डर है। सभी ग्राहकों ने ५ स्टार समीक्षा दी है।';
    }
    return 'Welcome back! This week you had 2,900 rupees in craft sales. You have 1 pending order to pack today. All customer reviews are 5 stars.';
  };

  const handleReadAloud = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported on this device/browser.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    const text = getWeeklySummaryText();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Choose appropriate voice or locale
    if (currentLanguage === 'kn') {
      utterance.lang = 'kn-IN';
    } else if (currentLanguage === 'hi') {
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-IN';
    }

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner with Action */}
      <div className="bg-gradient-to-r from-craft-primary/10 via-craft-bg to-craft-secondary/10 border border-craft-border rounded-craft p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-craft-primary text-white text-[11px] font-bold tracking-wide">
            <Award className="w-3.5 h-3.5 text-craft-gold" />
            <span>KalaKrit Artisan Studio</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-craft-text">
            {t.artisanDashboard.title}
          </h2>
          <p className="text-xs text-craft-text-muted">
            {t.artisanDashboard.welcomeMessage}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Read Aloud Button */}
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleReadAloud}
            className={`border-craft-border font-medium text-xs flex items-center gap-2 ${
              isPlayingAudio ? 'bg-craft-primary text-white border-craft-primary animate-pulse' : 'bg-white'
            }`}
          >
            {isPlayingAudio ? (
              <>
                <VolumeX className="w-4 h-4 text-craft-gold" />
                <span>{t.artisanDashboard.listeningSummary}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-craft-primary" />
                <span>{t.artisanDashboard.readAloudSummary}</span>
              </>
            )}
          </Button>

          {/* List New Craft Button */}
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={onStartNewListing}
            className="shadow-craft-sm flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4 text-craft-gold" />
            <span>{t.artisanDashboard.listNewCraftBtn}</span>
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Today's Sales */}
        <Card variant="elevated" className="p-5 border border-craft-border flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-craft-text-muted uppercase tracking-wider">
              {t.artisanDashboard.todaySales}
            </span>
            <div className="text-3xl font-serif font-bold text-craft-text flex items-center">
              <span>₹2,900</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+2 direct sales today</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
            <IndianRupee className="w-6 h-6" />
          </div>
        </Card>

        {/* Orders to Pack */}
        <Card variant="elevated" className="p-5 border border-craft-border flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-craft-text-muted uppercase tracking-wider">
              {t.artisanDashboard.ordersToPack}
            </span>
            <div className="text-3xl font-serif font-bold text-craft-primary flex items-center">
              <span>1</span>
              <span className="text-xs font-normal text-craft-text-muted ml-2">item ready</span>
            </div>
            <div className="text-[11px] text-craft-secondary font-semibold">
              Channapatna Wooden Peacock Toy
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-craft-primary/10 border border-craft-primary/30 flex items-center justify-center text-craft-primary">
            <PackageCheck className="w-6 h-6" />
          </div>
        </Card>

        {/* Weekly Insights Summary */}
        <Card variant="elevated" className="p-5 border border-craft-border sm:col-span-2 lg:col-span-1 flex flex-col justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-craft-text-muted uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
              <span>Weekly Artisan Insight</span>
            </span>
            <p className="text-xs text-craft-text leading-relaxed">
              {t.artisanDashboard.weeklyInsight}
            </p>
          </div>
          <div className="pt-2 text-[11px] text-craft-text-muted">
            0% platform commission retained • 100% direct artisan transfer
          </div>
        </Card>
      </div>

      {/* Pending Order To Pack Card */}
      <div className="bg-white rounded-craft border border-craft-border p-5 shadow-craft-sm space-y-3">
        <div className="flex items-center justify-between border-b border-craft-border pb-2.5">
          <div className="flex items-center gap-2">
            <Badge variant="terracotta">Ready for Packing</Badge>
            <span className="text-xs font-semibold text-craft-text">Order #KK-8924</span>
          </div>
          <span className="text-xs text-craft-text-muted">Destination: Bengaluru, Karnataka</span>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div>
            <strong className="text-craft-text font-serif text-sm block">Channapatna Wooden Peacock Toy</strong>
            <span className="text-craft-text-muted">Qty: 1 • Ivory Wood with Organic Dyes</span>
          </div>
          <div className="text-right">
            <span className="text-sm font-bold text-craft-text font-serif">₹1,450</span>
            <span className="block text-[11px] text-emerald-700 font-semibold">Prepaid</span>
          </div>
        </div>
      </div>
    </div>
  );
};
