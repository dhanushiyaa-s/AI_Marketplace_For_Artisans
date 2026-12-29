import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  PlusCircle,
  PackageCheck,
  IndianRupee,
  Sparkles,
  TrendingUp,
  Award,
  Clock,
  ShoppingBag,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Edit3,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { api, type ArtisanDashboardStats, type Product } from '../../services/api';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';
import logoIcon from '../brand/logo-icon.png';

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
  const [stats, setStats] = useState<ArtisanDashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productFilter, setProductFilter] = useState<'ALL' | 'PUBLISHED' | 'NEEDS_REVIEW' | 'REJECTED'>('ALL');

  const loadDashboardData = () => {
    api
      .getArtisanDashboardStats()
      .then((data) => {
        if (data) setStats(data);
      })
      .catch(() => {});

    setProductsLoading(true);
    api
      .getArtisanProducts()
      .then((prods) => {
        setProducts(prods || []);
      })
      .catch(() => {
        setProducts([]);
      })
      .finally(() => {
        setProductsLoading(false);
      });
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const filteredProducts = products.filter((p) => {
    if (productFilter === 'ALL') return true;
    if (productFilter === 'PUBLISHED') return p.status === 'PUBLISHED' && p.moderationStatus === 'APPROVED';
    if (productFilter === 'NEEDS_REVIEW') return p.moderationStatus === 'NEEDS_REVIEW' || p.moderationStatus === 'FLAGGED';
    if (productFilter === 'REJECTED') return p.moderationStatus === 'REJECTED' || p.status === 'ARCHIVED';
    return true;
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isEditingAppeal, setIsEditingAppeal] = useState(false);
  const [appealTitle, setAppealTitle] = useState('');
  const [appealDesc, setAppealDesc] = useState('');
  const [appealMaterials, setAppealMaterials] = useState('');
  const [appealPrice, setAppealPrice] = useState('');
  const [isSubmittingAppeal, setIsSubmittingAppeal] = useState(false);
  const [appealError, setAppealError] = useState<string | null>(null);
  const [appealSuccess, setAppealSuccess] = useState<string | null>(null);

  const handleOpenProductModal = (p: Product) => {
    setSelectedProduct(p);
    setIsEditingAppeal(false);
    setAppealTitle(p.title);
    setAppealPrice(String(p.price));
    setAppealMaterials(p.materials?.join(', ') || '');
    let d = p.description || '';
    try {
      if (d.startsWith('{')) {
        const parsed = JSON.parse(d);
        d = parsed[currentLanguage] || parsed.en || d;
      }
    } catch {}
    setAppealDesc(d);
    setAppealError(null);
    setAppealSuccess(null);
  };

  const handleSubmitAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setIsSubmittingAppeal(true);
    setAppealError(null);
    setAppealSuccess(null);
    try {
      const mats = appealMaterials
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean);

      const res = await api.updateProduct(selectedProduct.id, {
        title: appealTitle.trim(),
        description: appealDesc.trim(),
        materials: mats,
        price: parseFloat(appealPrice) || Number(selectedProduct.price),
      });

      if (res.success && res.data) {
        const updated = res.data;
        const autoApproved = updated.status === 'PUBLISHED' && updated.moderationStatus === 'APPROVED';
        if (autoApproved) {
          setAppealSuccess('Listing updated & automatically approved for the live marketplace! 🎉');
        } else {
          setAppealSuccess('Listing updated & submitted for review. Updated in verification queue.');
        }
        setSelectedProduct(updated);
        setIsEditingAppeal(false);
        loadDashboardData();
      } else {
        setAppealError(res.error?.message || 'Failed to update listing. Please try again.');
      }
    } catch (err: any) {
      setAppealError(err?.message || 'Network error updating listing.');
    } finally {
      setIsSubmittingAppeal(false);
    }
  };

  // Text summary to read aloud in current language with live database metrics
  const getWeeklySummaryText = () => {
    const weeklyAmount = stats?.weeklySales ?? 0;
    const ordersCount = stats?.ordersToPackCount ?? 0;
    const totalEarnings = stats?.totalRevenue ?? 0;

    if (currentLanguage === 'kn') {
      return `ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಕರಕುಶಲ ಕೃತಿಗಳಿಂದ ಈವರೆಗೆ ₹${totalEarnings.toLocaleString('en-IN')} ಮಾರಾಟವಾಗಿದೆ. ಈ ವಾರ ₹${weeklyAmount.toLocaleString('en-IN')} ಮಾರಾಟವಾಗಿದೆ. ಪ್ಯಾಕ್ ಮಾಡಲು ${ordersCount} ಆರ್ಡರ್ ಕಾಯುತ್ತಿದೆ.`;
    }
    if (currentLanguage === 'hi') {
      return `नमस्ते! इस सप्ताह आपकी हस्तकला कृतियों की बिक्री ₹${weeklyAmount.toLocaleString('en-IN')} रही है। आज पैक करने के लिए ${ordersCount} ऑर्डर तैयार हैं।`;
    }
    return `Welcome back! This week you had ₹${weeklyAmount.toLocaleString('en-IN')} in craft sales. You have ${ordersCount} pending order(s) ready to pack.`;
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
      <div className="relative overflow-hidden bg-gradient-to-r from-craft-primary/10 via-craft-bg to-craft-secondary/10 border border-craft-border rounded-craft p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Subtle Watermark Emblem in Banner */}
        <div
          aria-hidden="true"
          className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none select-none z-0"
          style={{
            backgroundImage: `url(${logoIcon})`,
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'contain',
            width: '180px',
            height: '180px',
            opacity: 0.08,
          }}
        />

        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-craft-primary text-white text-[11px] font-bold tracking-wide">
            <Award className="w-3.5 h-3.5 text-craft-gold" />
            <span>KalaKrit Artisan Studio • {stats?.region || stats?.state || 'Heritage Cluster'}</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-craft-text">
            {stats?.artisanName ? `${stats.artisanName} — ${t.artisanDashboard.title}` : t.artisanDashboard.title}
          </h2>
          <p className="text-xs text-craft-text-muted">
            {t.artisanDashboard.welcomeMessage}
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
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
              <span>₹{(stats?.todaySales ?? 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>
                {stats?.todaySalesCount
                  ? `+${stats.todaySalesCount} direct sale${stats.todaySalesCount > 1 ? 's' : ''} today`
                  : '0 sales recorded today'}
              </span>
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
              <span>{stats?.ordersToPackCount ?? 0}</span>
              <span className="text-xs font-normal text-craft-text-muted ml-2">
                {stats?.ordersToPackCount === 1 ? 'item ready' : 'items ready'}
              </span>
            </div>
            <div className="text-[11px] text-craft-secondary font-semibold truncate max-w-[200px]">
              {stats?.ordersToPack && stats.ordersToPack.length > 0
                ? stats.ordersToPack[0].productTitle
                : 'All orders fulfilled'}
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-craft-primary/10 border border-craft-primary/30 flex items-center justify-center text-craft-primary">
            <PackageCheck className="w-6 h-6" />
          </div>
        </Card>

        {/* Active Catalogue & Platform Insights */}
        <Card variant="elevated" className="p-5 border border-craft-border sm:col-span-2 lg:col-span-1 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-craft-text-muted uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
                <span>Catalogue & Sales</span>
              </span>
              <span className="text-[11px] font-bold text-craft-primary">
                {stats?.activeListingsCount ?? 0} Live Listings
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-craft-border/60">
              <div>
                <span className="text-[10px] uppercase text-craft-text-muted block">Weekly Sales</span>
                <span className="text-sm font-bold text-craft-text font-serif">
                  ₹{(stats?.weeklySales ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-craft-text-muted block">Total Revenue</span>
                <span className="text-sm font-bold text-emerald-700 font-serif">
                  ₹{(stats?.totalRevenue ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
          <div className="pt-2 text-[11px] text-craft-text-muted border-t border-craft-border/40 mt-2">
            0% platform commission retained • 100% direct artisan transfer
          </div>
        </Card>
      </div>

      {/* Orders To Pack List Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-craft-text font-serif flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-craft-primary" />
            <span>Fulfilment & Packing Queue</span>
          </h3>
          <span className="text-xs text-craft-text-muted">
            {stats?.ordersToPackCount ?? 0} pending fulfilment
          </span>
        </div>

        {stats?.ordersToPack && stats.ordersToPack.length > 0 ? (
          <div className="space-y-3">
            {stats.ordersToPack.map((order) => (
              <div
                key={order.orderId}
                className="bg-white rounded-craft border border-craft-border p-5 shadow-craft-sm space-y-3"
              >
                <div className="flex items-center justify-between border-b border-craft-border pb-2.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="terracotta">Ready for Packing</Badge>
                    <span className="text-xs font-semibold text-craft-text">
                      Order #{order.orderShortId}
                    </span>
                  </div>
                  <span className="text-xs text-craft-text-muted">
                    Destination: {order.shippingAddress || 'India'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <strong className="text-craft-text font-serif text-sm block">
                      {order.productTitle}
                    </strong>
                    <span className="text-craft-text-muted">Qty: {order.quantity}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-craft-text font-serif">
                      ₹{order.subtotal.toLocaleString('en-IN')}
                    </span>
                    <span className="block text-[11px] text-emerald-700 font-semibold">
                      {order.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-craft border border-craft-border p-8 shadow-craft-sm text-center space-y-2">
            <PackageCheck className="w-8 h-8 text-craft-secondary mx-auto" />
            <h4 className="text-sm font-bold text-craft-text font-serif">All Orders Fulfilled</h4>
            <p className="text-xs text-craft-text-muted max-w-md mx-auto">
              You are all caught up! When a customer purchases your craft creations, new packing orders will appear here automatically.
            </p>
          </div>
        )}
      </div>

      {/* SECTION: My Published Craft Listings & Review Status */}
      <div className="space-y-4 pt-5 border-t border-craft-border">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-craft-text font-serif flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-craft-primary" />
              <span>My Craft Listings & Verification Status</span>
            </h3>
            <p className="text-xs text-craft-text-muted mt-0.5">
              Live status, trust & safety risk scores, and admin approval for your creations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadDashboardData}
              className="text-xs h-8 px-2.5"
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Refresh
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onStartNewListing}
              className="text-xs h-8 px-3 shadow-craft-xs"
            >
              <PlusCircle className="w-3.5 h-3.5 mr-1" />
              New Craft
            </Button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {[
            { id: 'ALL', label: `All (${products.length})` },
            { id: 'PUBLISHED', label: `Live (${products.filter((p) => p.status === 'PUBLISHED' && p.moderationStatus === 'APPROVED').length})` },
            { id: 'NEEDS_REVIEW', label: `In Review (${products.filter((p) => p.moderationStatus === 'NEEDS_REVIEW' || p.moderationStatus === 'FLAGGED').length})` },
            { id: 'REJECTED', label: `Rejected (${products.filter((p) => p.moderationStatus === 'REJECTED' || p.status === 'ARCHIVED').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setProductFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-full font-medium transition-all ${
                productFilter === tab.id
                  ? 'bg-craft-primary text-white shadow-craft-xs'
                  : 'bg-white border border-craft-border text-craft-text-muted hover:text-craft-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Product Cards List */}
        {productsLoading ? (
          <div className="p-8 text-center text-xs text-craft-text-muted bg-white border border-craft-border rounded-craft">
            Loading your craft listings...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 text-center bg-white border border-craft-border rounded-craft space-y-2">
            <ShoppingBag className="w-8 h-8 text-craft-text-muted opacity-30 mx-auto" />
            <p className="text-sm font-semibold text-craft-text">No listings found in this tab</p>
            <p className="text-xs text-craft-text-muted">
              {productFilter === 'ALL'
                ? 'You have not submitted any craft products yet.'
                : `No listings with status "${productFilter.toLowerCase().replace('_', ' ')}".`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredProducts.map((p) => {
              const isLive = p.status === 'PUBLISHED' && p.moderationStatus === 'APPROVED';
              const isUnderReview = p.moderationStatus === 'NEEDS_REVIEW' || p.moderationStatus === 'FLAGGED';
              const isRejected = p.moderationStatus === 'REJECTED';
              const isArchived = p.status === 'ARCHIVED' && !isRejected;
              const primaryImg = p.images?.find((img) => img.isPrimary)?.imageUrl || p.images?.[0]?.imageUrl;

              return (
                <div
                  key={p.id}
                  onClick={() => handleOpenProductModal(p)}
                  className="bg-white rounded-craft border border-craft-border p-4 shadow-craft-sm flex gap-3.5 items-start transition-all hover:border-craft-primary/50 hover:shadow-craft-md cursor-pointer group"
                >
                  {/* Thumbnail */}
                  <div className="w-18 h-18 rounded-craft bg-craft-subtle border border-craft-border flex-shrink-0 overflow-hidden flex items-center justify-center">
                    {primaryImg ? (
                      <img
                        src={primaryImg}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-1 text-center">
                        <span className="font-serif text-sm font-bold text-craft-gold">कला</span>
                        <span className="text-[9px] text-craft-text-muted">No photo</span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-craft-text truncate block group-hover:text-craft-primary transition-colors">
                        {p.title}
                      </h4>
                      <strong className="text-xs font-serif text-craft-primary whitespace-nowrap">
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </strong>
                    </div>

                    <div className="text-[11px] text-craft-text-muted truncate">
                      {p.category?.name || 'Craft'} • Stock: {p.stockQuantity}
                    </div>

                    {/* Status Badge */}
                    <div className="pt-1 flex flex-wrap items-center gap-1.5">
                      {isLive && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Live in Marketplace</span>
                        </span>
                      )}
                      {isUnderReview && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[10px] font-bold">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          <span>Under Admin Review {p.riskScore ? `(${Math.round(p.riskScore * 100)}% Risk)` : ''}</span>
                        </span>
                      )}
                      {isRejected && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 border border-red-300 text-red-900 text-[10px] font-bold">
                          <XCircle className="w-3 h-3 text-red-600" />
                          <span>Listing Rejected / Needs Update</span>
                        </span>
                      )}
                      {isArchived && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 border border-stone-300 text-stone-700 text-[10px] font-bold">
                          <Clock className="w-3 h-3 text-stone-500" />
                          <span>Archived / Delisted</span>
                        </span>
                      )}
                    </div>

                    {/* Click prompt */}
                    <div className="text-[10px] text-craft-primary font-semibold flex items-center gap-1 pt-0.5">
                      <span>{isUnderReview || isRejected ? 'Click to see full reason & appeal →' : 'Click to inspect listing →'}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Details & Appeal Modal */}
      {selectedProduct && (
        <Modal
          isOpen={!!selectedProduct}
          onClose={() => {
            setSelectedProduct(null);
            setIsEditingAppeal(false);
          }}
          title={
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-lg text-craft-text">
                {isEditingAppeal ? 'Fix & Appeal Listing' : selectedProduct.title}
              </span>
            </div>
          }
          subtitle={
            <span>
              {selectedProduct.category?.name || 'Craft'} • ₹{Number(selectedProduct.price).toLocaleString('en-IN')}
            </span>
          }
          maxWidth="3xl"
        >
          <div className="space-y-4">
            {selectedProduct.images?.[0]?.imageUrl && (
              <div className="w-full rounded-craft border border-craft-border bg-craft-subtle p-2 flex justify-center">
                <img
                  src={selectedProduct.images[0].imageUrl}
                  alt={selectedProduct.title}
                  className="max-h-64 w-auto max-w-full object-contain rounded"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
            {/* Feedback Notifications */}
            {appealSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-craft text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{appealSuccess}</span>
              </div>
            )}
            {appealError && (
              <div className="p-3 bg-red-50 border border-red-300 text-red-900 rounded-craft text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <span>{appealError}</span>
              </div>
            )}

            {/* Status & Complete Moderation Feedback */}
            <div className="rounded-craft border p-4 space-y-2 bg-craft-subtle">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-craft-text-muted uppercase tracking-wider">
                  Listing Status & Verification
                </span>
                {selectedProduct.status === 'PUBLISHED' && selectedProduct.moderationStatus === 'APPROVED' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Live in Marketplace</span>
                  </span>
                ) : selectedProduct.moderationStatus === 'REJECTED' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-xs font-bold">
                    <XCircle className="w-3.5 h-3.5 text-red-700" />
                    <span>Listing Rejected / Needs Update</span>
                  </span>
                ) : selectedProduct.status === 'ARCHIVED' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800 text-xs font-bold">
                    <Clock className="w-3.5 h-3.5 text-stone-700" />
                    <span>Listing Archived / Delisted</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                    <span>Under Review {selectedProduct.riskScore ? `(${Math.round(selectedProduct.riskScore * 100)}% Risk)` : ''}</span>
                  </span>
                )}
              </div>

              {/* UNTRUNCATED REASONS */}
              {selectedProduct.moderationReasons && selectedProduct.moderationReasons.length > 0 && (
                <div className="pt-2 border-t border-craft-border/60 space-y-1.5">
                  <span className="text-xs font-bold text-craft-text block">
                    Complete Feedback & Guidelines:
                  </span>
                  <div className="space-y-1.5">
                    {selectedProduct.moderationReasons.map((reason, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded bg-white border border-craft-border text-xs text-craft-text leading-relaxed flex items-start gap-2"
                      >
                        <span className="text-craft-primary font-bold mt-0.5">•</span>
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* EDIT / APPEAL FORM OR VIEW DETAILS */}
            {isEditingAppeal ? (
              <form onSubmit={handleSubmitAppeal} className="space-y-3.5 pt-2 border-t border-craft-border">
                <Input
                  label="Product Title"
                  value={appealTitle}
                  onChange={(e) => setAppealTitle(e.target.value)}
                  required
                />

                <Input
                  label="Craft Materials (comma separated)"
                  value={appealMaterials}
                  onChange={(e) => setAppealMaterials(e.target.value)}
                  placeholder="e.g. Hale wood, Wrightia tinctoria, vegetable dyes"
                  required
                />

                <Input
                  label="Price (₹)"
                  type="number"
                  value={appealPrice}
                  onChange={(e) => setAppealPrice(e.target.value)}
                  required
                />

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-craft-text">
                    Product Story & Description
                  </label>
                  <textarea
                    rows={4}
                    value={appealDesc}
                    onChange={(e) => setAppealDesc(e.target.value)}
                    className="w-full p-2.5 text-xs rounded-craft bg-white border border-craft-border text-craft-text focus:outline-none focus:border-craft-primary focus-ring shadow-craft-sm"
                    required
                  />
                  <p className="text-[11px] text-craft-text-muted">
                    Make sure the materials mentioned match the title and craft origin.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditingAppeal(false)}
                    disabled={isSubmittingAppeal}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    isLoading={isSubmittingAppeal}
                  >
                    Submit Updates & Re-verify
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3 pt-2 border-t border-craft-border">
                <div>
                  <span className="text-[11px] text-craft-text-muted uppercase tracking-wider block font-semibold">
                    Description
                  </span>
                  <p className="text-xs text-craft-text leading-relaxed whitespace-pre-line mt-1 bg-craft-subtle/50 p-3 rounded-craft border border-craft-border/60">
                    {appealDesc || selectedProduct.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[11px] text-craft-text-muted uppercase tracking-wider block font-semibold">
                      Materials
                    </span>
                    <span className="font-medium text-craft-text">
                      {selectedProduct.materials?.join(', ') || 'Traditional materials'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-craft-text-muted uppercase tracking-wider block font-semibold">
                      Stock Quantity
                    </span>
                    <span className="font-medium text-craft-text">
                      {selectedProduct.stockQuantity} units available
                    </span>
                  </div>
                </div>

                {/* Appeal / Edit Action Button */}
                {(selectedProduct.moderationStatus === 'REJECTED' ||
                  selectedProduct.moderationStatus === 'NEEDS_REVIEW' ||
                  selectedProduct.status === 'ARCHIVED') && (
                  <div className="pt-3 flex justify-end">
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => setIsEditingAppeal(true)}
                      className="shadow-craft-sm flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Fix Listing & Request Appeal</span>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
