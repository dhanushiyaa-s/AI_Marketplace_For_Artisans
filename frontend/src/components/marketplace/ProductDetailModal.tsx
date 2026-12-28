import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, MapPin, Layers, Star, ShoppingBag, Send, Award, Heart, CheckCircle2, Flag, AlertTriangle, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import type { Product, Review } from '../../services/api';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  currentUser: { role: string; fullName: string } | null;
  currentLanguage?: AppLanguage;
  onSelectSimilarProduct?: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  currentUser,
  currentLanguage = 'en',
  onSelectSimilarProduct,
}) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState({ count: 0, averageRating: 0 });
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [storyLanguage, setStoryLanguage] = useState<AppLanguage>(currentLanguage);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [buyQuantity, setBuyQuantity] = useState(1);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);

  // User Reporting state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ type: 'PRODUCT' | 'REVIEW'; id: string } | null>(null);
  const [reportReason, setReportReason] = useState('INAPPROPRIATE');
  const [reportDetails, setReportDetails] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const t = translations[currentLanguage] || translations.en;

  // Extract multilingual translations if description is stored as JSON
  let displayedStoryText = product?.description || '';
  if (product?.description) {
    const raw = product.description.trim();
    if (raw.startsWith('{') && raw.endsWith('}')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed[storyLanguage]) {
          displayedStoryText = parsed[storyLanguage];
        } else if (parsed.translations?.[storyLanguage]) {
          displayedStoryText = parsed.translations[storyLanguage]?.description || parsed.translations[storyLanguage]?.story;
        } else if (parsed.en) {
          displayedStoryText = parsed.en;
        }
      } catch {
        // plaintext description fallback
      }
    }
  }

  useEffect(() => {
    if (product) {
      setSelectedImageIndex(0);
      setBuyQuantity(1);

      api.getProductReviews(product.id).then((res) => {
        setReviews(res.reviews);
        setStats(res.stats);
      });

      api.getProducts().then((all: Product[]) => {
        const matching = all.filter(
          (p: Product) =>
            p.id !== product.id &&
            (Boolean(p.category?.id && product.category?.id && p.category.id === product.category.id) ||
              p.originState === product.originState)
        );
        setSimilarProducts(matching.slice(0, 3));
      }).catch(() => setSimilarProducts([]));
    }
  }, [product]);

  if (!product) return null;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingReview(true);
    setReviewError(null);
    try {
      await api.submitReview(product.id, newRating, newComment);
      const res = await api.getProductReviews(product.id);
      setReviews(res.reviews);
      setStats(res.stats);
      setNewComment('');
    } catch (err: any) {
      console.error('Failed to submit review', err);
      setReviewError(err?.message || 'Only verified purchasers of this item are eligible to submit reviews.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    setReportLoading(true);
    try {
      await api.submitReport(reportTarget.type, reportTarget.id, reportReason, reportDetails);
      setReportSuccess(true);
      setTimeout(() => {
        setShowReportModal(false);
        setReportSuccess(false);
        setReportDetails('');
        setReportTarget(null);
      }, 1800);
    } catch (err) {
      console.error('Failed to submit report', err);
    } finally {
      setReportLoading(false);
    }
  };

  // Build image gallery list (with fallback gallery angles)
  const productImages = (product.images && product.images.length > 0)
    ? product.images.map((img) => img.imageUrl)
    : [];

  const activeImage = productImages[selectedImageIndex] || productImages[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-craft border border-craft-border max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-craft-lg relative flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-white text-craft-text shadow-craft-sm transition-colors focus-ring touch-target flex items-center justify-center"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          {/* Left Column: Gallery & Details */}
          <div className="space-y-4">
            {/* Primary Image View with Zoom */}
            <div className="aspect-square rounded-craft overflow-hidden bg-craft-subtle border border-craft-border relative flex items-center justify-center shadow-craft-sm">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-craft-gold-light border border-craft-gold/40 flex items-center justify-center shadow-craft-sm">
                    <span className="font-serif text-2xl font-bold text-yellow-900">कला</span>
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-craft-text text-sm">Authentic Handcrafted Piece</h4>
                    <p className="text-[11px] text-craft-text-muted mt-0.5">Generational Indian Craft • Verified Heritage</p>
                  </div>
                </div>
              )}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {product.isSample && (
                  <Badge variant="gold" className="bg-amber-100 text-amber-900 border border-amber-300 backdrop-blur-sm font-semibold shadow-craft-xs">
                    {t.productModal.sampleBadge || 'Sample image'}
                  </Badge>
                )}
                {product.stockQuantity > 0 ? (
                  <Badge variant="terracotta">{t.productModal.inStock} ({product.stockQuantity})</Badge>
                ) : (
                  <Badge variant="neutral">{t.productModal.soldOut}</Badge>
                )}
              </div>
            </div>

            {/* Thumbnail Gallery Strip */}
            {productImages.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {productImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-16 h-16 rounded-craft overflow-hidden border-2 transition-all flex-shrink-0 ${
                      selectedImageIndex === idx
                        ? 'border-craft-primary shadow-craft-xs scale-105'
                        : 'border-craft-border/70 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Cultural Origin Badges */}
            <div className="bg-craft-bg/50 p-4 rounded-craft border border-craft-border space-y-2 text-xs">
              <div className="flex items-center gap-2 text-craft-text-muted">
                <MapPin className="w-4 h-4 text-craft-primary flex-shrink-0" />
                <span>{t.productModal.origin}: <strong className="text-craft-text">{product.originState}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-craft-text-muted">
                <Layers className="w-4 h-4 text-craft-secondary flex-shrink-0" />
                <span>{t.productModal.materials}: <strong className="text-craft-text">{product.materials.join(', ')}</strong></span>
              </div>
              {product.dimensions && (
                <div className="flex items-center gap-2 text-craft-text-muted">
                  <ShieldCheck className="w-4 h-4 text-craft-gold flex-shrink-0" />
                  <span>{t.productModal.dimensions}: <strong className="text-craft-text">{product.dimensions}</strong></span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Title, Sticky Buy Panel, Story */}
          <div className="flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-craft-primary font-semibold block mb-1">
                  {product.category?.name || 'Handcrafted Heritage'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold font-serif text-craft-text leading-tight mb-2">
                  {product.title}
                </h2>

                {/* Artisan attribution & Trust/Safety Report button */}
                <div className="flex items-center justify-between">
                  <p className="text-xs text-craft-text-muted">
                    Created with pride by{' '}
                    <strong className="text-craft-text">{product.artisan?.user?.fullName || 'Master Artisan'}</strong>
                    {product.artisan?.region ? ` (${product.artisan.region}, ${product.originState})` : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReportTarget({ type: 'PRODUCT', id: product.id });
                      setShowReportModal(true);
                    }}
                    className="text-[11px] text-craft-text-muted hover:text-craft-primary flex items-center gap-1 transition-colors px-2 py-0.5 rounded border border-craft-border/60 hover:border-craft-primary/50"
                    title="Report listing for misleading content or policy violation"
                  >
                    <Flag className="w-3 h-3 text-craft-text-muted hover:text-craft-primary" />
                    <span>Report Listing</span>
                  </button>
                </div>
              </div>

              {/* Price & Rating */}
              <div className="flex items-baseline gap-4 py-3 border-y border-craft-border">
                <div className="text-3xl font-bold font-serif text-craft-text">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </div>
                <div className="flex items-center gap-1 text-xs text-craft-text-muted">
                  {stats.count > 0 ? (
                    <>
                      <Star className="w-4 h-4 text-craft-gold fill-craft-gold" />
                      <span className="font-semibold text-craft-text">{stats.averageRating.toFixed(1)}</span>
                      <span>({stats.count} {stats.count === 1 ? 'review' : 'reviews'})</span>
                    </>
                  ) : (
                    <span>No customer reviews yet</span>
                  )}
                </div>
              </div>

              {/* Description / Craft Story with Multilingual Toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs uppercase font-semibold text-craft-text-muted tracking-wider">
                    {t.productModal.craftStoryTitle}
                  </h4>
                  {/* Language Toggle */}
                  <div className="inline-flex rounded-craft bg-craft-bg p-0.5 border border-craft-border text-[11px]">
                    <button
                      type="button"
                      onClick={() => setStoryLanguage('en')}
                      className={`px-2.5 py-0.5 rounded-sm font-semibold transition-all ${
                        storyLanguage === 'en'
                          ? 'bg-white text-craft-primary shadow-craft-xs'
                          : 'text-craft-text-muted hover:text-craft-text'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoryLanguage('kn')}
                      className={`px-2.5 py-0.5 rounded-sm font-semibold transition-all ${
                        storyLanguage === 'kn'
                          ? 'bg-white text-craft-primary shadow-craft-xs'
                          : 'text-craft-text-muted hover:text-craft-text'
                      }`}
                    >
                      ಕನ್ನಡ
                    </button>
                    <button
                      type="button"
                      onClick={() => setStoryLanguage('hi')}
                      className={`px-2.5 py-0.5 rounded-sm font-semibold transition-all ${
                        storyLanguage === 'hi'
                          ? 'bg-white text-craft-primary shadow-craft-xs'
                          : 'text-craft-text-muted hover:text-craft-text'
                      }`}
                    >
                      हिन्दी
                    </button>
                  </div>
                </div>

                <p className="text-xs text-craft-text leading-relaxed whitespace-pre-line bg-craft-bg/30 p-3.5 rounded-craft border border-craft-border/50 max-h-44 overflow-y-auto">
                  {displayedStoryText}
                </p>
              </div>
            </div>

            {/* Sticky Buy Panel - Strictly hidden for Artisans and Admins */}
            {currentUser?.role !== 'ARTISAN' && currentUser?.role !== 'ADMIN' ? (
            <div className="sticky bottom-0 bg-white pt-4 pb-2 border-t border-craft-border space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-craft-text-muted">Quantity:</span>
                  <div className="flex items-center border border-craft-border rounded-craft">
                    <button
                      type="button"
                      onClick={() => setBuyQuantity((q) => Math.max(1, q - 1))}
                      disabled={buyQuantity <= 1 || product.stockQuantity <= 0}
                      className="w-8 h-8 flex items-center justify-center hover:bg-craft-subtle disabled:opacity-40 text-sm font-bold"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-craft-text">{buyQuantity}</span>
                    <button
                      type="button"
                      onClick={() => setBuyQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                      disabled={buyQuantity >= product.stockQuantity || product.stockQuantity <= 0}
                      className="w-8 h-8 flex items-center justify-center hover:bg-craft-subtle disabled:opacity-40 text-sm font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-craft-text-muted uppercase block font-semibold">Total Price</span>
                  <span className="font-serif text-lg font-bold text-craft-text">
                    ₹{(Number(product.price) * buyQuantity).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="w-full justify-center shadow-craft-sm text-sm"
                disabled={product.stockQuantity <= 0}
                onClick={() => {
                  onAddToCart(product, buyQuantity);
                  onClose();
                }}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                {product.stockQuantity > 0 ? t.productModal.addCartBtn : t.productModal.soldOut}
              </Button>

              <div className="text-[11px] text-center text-emerald-800 font-semibold flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>100% Direct Payout to {product.artisan?.user?.fullName || 'Artisan'}</span>
              </div>
            </div>
            ) : (
            <div className="sticky bottom-0 bg-white pt-4 pb-2 border-t border-craft-border flex items-center justify-between">
              <div>
                <span className="text-[10px] text-craft-text-muted uppercase block font-semibold">Catalog Price</span>
                <span className="font-serif text-lg font-bold text-craft-text">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
              </div>
              <span className="text-xs font-semibold text-craft-text-muted">
                {product.stockQuantity > 0 ? `${product.stockQuantity} units available` : 'Out of stock'}
              </span>
            </div>
            )}
          </div>
        </div>

        {/* Similar Handcrafted Products Section */}
        {similarProducts.length > 0 && (
          <div className="p-6 bg-craft-bg/40 border-t border-craft-border space-y-3">
            <h3 className="font-serif text-base font-bold text-craft-text">
              Similar Handcrafted Treasures
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {similarProducts.map((sim) => (
                <div
                  key={sim.id}
                  onClick={() => onSelectSimilarProduct?.(sim)}
                  className="bg-white p-3 rounded-craft border border-craft-border shadow-craft-xs hover:shadow-craft-sm hover:border-craft-primary/50 cursor-pointer transition-all flex items-center gap-3"
                >
                  <div className="w-14 h-14 rounded-craft bg-craft-subtle overflow-hidden flex-shrink-0 border border-craft-border">
                    {sim.images?.[0]?.imageUrl ? (
                      <img src={sim.images[0].imageUrl} alt={sim.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-serif text-xs font-bold text-yellow-900 bg-craft-gold-light">
                        कला
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-semibold text-craft-text truncate">{sim.title}</h5>
                    <span className="text-[11px] text-craft-text-muted block">{sim.originState}</span>
                    <strong className="text-xs font-serif text-craft-primary font-bold">
                      ₹{Number(sim.price).toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customer Reviews Section */}
        <div className="p-6 bg-white border-t border-craft-border space-y-4">
          <h3 className="font-serif text-base font-bold text-craft-text">
            {t.productModal.reviewsTitle}
          </h3>

          {/* Review submission form - Strictly restricted to Customers */}
          {currentUser?.role === 'CUSTOMER' && (
            <form onSubmit={handleReviewSubmit} className="bg-craft-bg/30 p-4 rounded-craft border border-craft-border space-y-3 shadow-craft-xs">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-craft-text">{t.productModal.yourRating}:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setNewRating(s)}
                      className="p-1 text-craft-gold focus:outline-none"
                    >
                      <Star className={`w-4 h-4 ${s <= newRating ? 'fill-craft-gold' : 'text-craft-border'}`} />
                    </button>
                  ))}
                </div>
              </div>
              {reviewError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-craft text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{reviewError}</span>
                </div>
              )}
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your experience with this handcrafted treasure..."
                className="w-full p-2.5 text-xs rounded-craft border border-craft-border bg-white focus:outline-none focus:border-craft-primary focus-ring"
                rows={2}
                required
              />
              <Button type="submit" variant="secondary" size="sm" isLoading={submittingReview}>
                <Send className="w-3.5 h-3.5 mr-1.5" />
                {t.productModal.submitReviewBtn}
              </Button>
            </form>
          )}

          {/* Reviews List */}
          <div className="space-y-3 max-h-48 overflow-y-auto">
            {reviews.length === 0 ? (
              <p className="text-xs text-craft-text-muted italic">
                {t.productModal.noReviews}
              </p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="bg-white p-3 rounded-craft border border-craft-border text-xs space-y-1 shadow-craft-xs">
                  <div className="flex items-center justify-between">
                    <strong className="text-craft-text">{r.customer.fullName}</strong>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 text-craft-gold fill-craft-gold" />
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setReportTarget({ type: 'REVIEW', id: r.id });
                          setShowReportModal(true);
                        }}
                        className="text-craft-text-muted hover:text-craft-primary p-1 ml-1"
                        title="Report review"
                      >
                        <Flag className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-craft-text-muted leading-relaxed">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* User Content Reporting Modal Dialog */}
        {showReportModal && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-craft border border-craft-border shadow-craft-lg max-w-md w-full p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-craft-border pb-3">
                <div className="flex items-center gap-2 text-craft-text font-serif font-bold">
                  <AlertTriangle className="w-4 h-4 text-craft-primary" />
                  <span>Report Marketplace Content</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="p-1 rounded-full text-craft-text-muted hover:text-craft-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {reportSuccess ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-craft text-center space-y-2">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-sm text-emerald-900">Report Submitted</h4>
                  <p className="text-xs text-emerald-800">
                    Thank you for helping protect KalaKrit's craft community. Platform governance will review this incident.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} className="space-y-3">
                  <p className="text-xs text-craft-text-muted">
                    Reporting {reportTarget?.type === 'PRODUCT' ? 'Product Listing' : 'Customer Review'} for policy or quality violation.
                  </p>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-craft-text">Reason for Report</label>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full p-2 text-xs rounded-craft border border-craft-border bg-white focus:outline-none focus:border-craft-primary"
                    >
                      <option value="MISMATCH">Image or description does not match product</option>
                      <option value="SCAM">Off-platform payment or contact leak</option>
                      <option value="INAPPROPRIATE">Abusive, profane, or inappropriate content</option>
                      <option value="COPYRIGHT">Non-handmade or mass-produced counterfeit</option>
                      <option value="OTHER">Other marketplace policy violation</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-craft-text">Additional Details (Optional)</label>
                    {reviewError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-craft text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{reviewError}</span>
                </div>
              )}
              <textarea
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Explain what seems suspicious or inappropriate..."
                      className="w-full p-2.5 text-xs rounded-craft border border-craft-border bg-white focus:outline-none focus:border-craft-primary"
                      rows={3}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-craft-border">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowReportModal(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      isLoading={reportLoading}
                    >
                      Submit Report
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
