import React, { useState, useEffect } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, CheckCircle2, ShieldAlert, CreditCard, Lock, Check, AlertTriangle, MapPin, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../services/api';
import type { Product } from '../../services/api';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';

const loadRazorpayCheckoutScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export interface LocalCartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: LocalCartItem[];
  currentUser?: { id: string; email: string; fullName: string; role: string } | null;
  onRequireLogin?: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onOrderSuccess: (orderId: string) => void;
  currentLanguage?: AppLanguage;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  currentUser,
  onRequireLogin,
  onUpdateQuantity,
  onRemoveItem,
  onOrderSuccess,
  currentLanguage = 'en',
}) => {
  const [shippingAddress, setShippingAddress] = useState(
    'Heritage Quarter, 4th Cross, Indiranagar, Bengaluru, Karnataka 560038'
  );
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'razorpay' | 'confirmation'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState<string[]>([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState(false);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDemoPayment, setIsDemoPayment] = useState(false);
  const [rates, setRates] = useState<{ gstRate: number; shippingFlatInr: number; shippingFreeThresholdInr: number } | null>(null);

  useEffect(() => {
    if (isOpen) {
      api.getPublicSettings().then((s) => {
        if (s) setRates(s);
      });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!addressSearchQuery || addressSearchQuery.trim().length < 3) {
      setAddressSuggestions([]);
      setIsSearchingAddress(false);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingAddress(true);
      try {
        const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(addressSearchQuery)}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          const places = (data.features || []).map((f: any) => {
            const p = f.properties || {};
            const parts = [p.name, p.street, p.city, p.state, p.postcode, p.country].filter(Boolean);
            return parts.join(', ');
          }).filter((s: string) => s.length > 0);
          setAddressSuggestions(places);
          setShowAddressDropdown(true);
        }
      } catch {
        setAddressSuggestions([]);
      } finally {
        setIsSearchingAddress(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [addressSearchQuery]);

  const t = translations[currentLanguage] || translations.en;

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );
  const tax = rates ? parseFloat((subtotal * rates.gstRate).toFixed(2)) : 0;
  const shipping = rates ? ((subtotal >= rates.shippingFreeThresholdInr || subtotal === 0) ? 0 : rates.shippingFlatInr) : 0;
  const grandTotal = subtotal + tax + shipping;

  const handleProceedToRazorpay = () => {
    if (items.length === 0) return;
    if (!currentUser) {
      if (onRequireLogin) onRequireLogin();
      return;
    }
    setCheckoutStep('razorpay');
  };

  const handleCompletePayment = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const orderPayload = items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
      }));
      const res = await api.createOrder(orderPayload, shippingAddress, paymentMethod.toUpperCase());

      if (!res.success || !res.data?.order) {
        setErrorMessage(res.error?.message || 'Checkout failed. Please check stock availability.');
        setIsSubmitting(false);
        return;
      }

      const order = res.data.order;
      const razorpayData = res.data.razorpay;

      // CASE A: Live or Test Razorpay gateway configured & user selected online payment
      if (paymentMethod === 'razorpay' && razorpayData && razorpayData.keyId) {
        setIsDemoPayment(false);
        const scriptLoaded = await loadRazorpayCheckoutScript();
        if (!scriptLoaded) {
          setErrorMessage('Unable to load secure Razorpay gateway. Please check internet connection.');
          setIsSubmitting(false);
          return;
        }

        const options = {
          key: razorpayData.keyId,
          amount: razorpayData.amount,
          currency: razorpayData.currency || 'INR',
          name: 'KalaKrit',
          description: `Authentic Craft Order #${order.id.substring(0, 8)}`,
          order_id: razorpayData.orderId,
          prefill: {
            name: currentUser?.fullName || '',
            email: currentUser?.email || '',
            contact: '',
          },
          theme: {
            color: '#c2410c',
          },
          modal: {
            ondismiss: () => {
              setIsSubmitting(false);
              setErrorMessage(t.cart.paymentCancelled);
            },
          },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            setIsSubmitting(true);
            try {
              const verifyRes = await api.verifyRazorpayPayment({
                orderId: order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });

              if (verifyRes.success && verifyRes.data?.order) {
                setConfirmedOrderId(order.id);
                setCheckoutStep('confirmation');
                onOrderSuccess(order.id);
              } else {
                setErrorMessage(verifyRes.error?.message || t.cart.paymentFailed);
              }
            } catch (vErr: any) {
              setErrorMessage(vErr?.message || t.cart.paymentFailed);
            } finally {
              setIsSubmitting(false);
            }
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', (resp: any) => {
          setErrorMessage(`${t.cart.paymentFailed}: ${resp.error?.description || resp.error?.reason || ''}`);
          setIsSubmitting(false);
        });
        rzp.open();
      } else {
        // CASE B: Keys absent (or COD selected) - Demo Payment Mode
        setIsDemoPayment(Boolean(res.data?.isDemo));
        setConfirmedOrderId(order.id);
        setCheckoutStep('confirmation');
        onOrderSuccess(order.id);
        setIsSubmitting(false);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to communicate with commerce backend.');
      setIsSubmitting(false);
    }
  };

  const handleCloseAndReset = () => {
    setCheckoutStep('cart');
    setConfirmedOrderId(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-craft-border shadow-craft-lg flex flex-col">
          {/* Header */}
          <div className="p-4 sm:p-5 bg-craft-bg border-b border-craft-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-craft-primary" />
              <h2 className="font-serif text-lg font-bold text-craft-text">
                {checkoutStep === 'razorpay'
                  ? 'Razorpay Secure Checkout'
                  : checkoutStep === 'confirmation'
                  ? 'Order Confirmed'
                  : t.cart.title}
              </h2>
              {checkoutStep === 'cart' && (
                <span className="text-xs bg-craft-primary/10 text-craft-primary px-2.5 py-0.5 rounded-full font-semibold">
                  {items.reduce((s, i) => s + i.quantity, 0)} {t.cart.itemsCount}
                </span>
              )}
            </div>

            <button
              onClick={handleCloseAndReset}
              className="p-1 rounded-full hover:bg-craft-border/60 text-craft-text-muted transition-colors focus-ring touch-target flex items-center justify-center"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* STEP 3: Order Confirmation Page */}
          {checkoutStep === 'confirmation' ? (
            <div className="p-6 flex-1 flex flex-col items-center justify-center text-center space-y-4 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-craft-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-craft-text">
                {t.cart.orderSuccessTitle}
              </h3>
              <p className="text-xs text-craft-text-muted max-w-xs leading-relaxed">
                {t.cart.orderSuccessDesc}{' '}
                <strong className="text-craft-text block font-mono mt-1 select-all break-all text-sm font-bold bg-craft-subtle p-2 rounded border border-craft-border">
                  #{confirmedOrderId}
                </strong>
              </p>

              {/* Order Receipt Details */}
              <div className="bg-craft-bg p-4 rounded-craft text-xs text-craft-text-muted border border-craft-border w-full text-left space-y-2 shadow-craft-sm">
                <div className="flex justify-between border-b border-craft-border/60 pb-1.5">
                  <span>Delivery Address:</span>
                  <span className="font-medium text-craft-text text-right max-w-[60%] truncate">
                    {shippingAddress}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Inventory Reserved:</span>
                  <span className="font-semibold text-emerald-800">Atomic in PostgreSQL</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Status:</span>
                  <span className="font-semibold text-craft-primary">
                    {isDemoPayment
                      ? 'Demo Recorded'
                      : paymentMethod === 'razorpay'
                      ? 'Razorpay Verified'
                      : 'Cash on Delivery'}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-craft-border/60">
                  <span className="font-bold text-craft-text">Total Paid:</span>
                  <span className="font-serif font-bold text-craft-text text-sm">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {isDemoPayment && (
                <div className="p-3 bg-amber-50 text-amber-900 border border-amber-300 rounded-craft text-xs flex items-center gap-2 w-full text-left">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>{t.cart.demoPaymentNotice}</span>
                </div>
              )}

              <Button
                variant="primary"
                size="lg"
                className="w-full justify-center shadow-craft-sm"
                onClick={handleCloseAndReset}
              >
                {t.cart.continueExploring}
              </Button>
            </div>
          ) : checkoutStep === 'razorpay' ? (
            /* STEP 2: Razorpay Payment Simulation Step */
            <div className="p-6 flex-1 flex flex-col justify-between space-y-6 animate-in fade-in duration-200">
              <div className="space-y-4">
                {/* Razorpay Brand Bar */}
                <div className="bg-blue-900 text-white p-4 rounded-craft flex items-center justify-between shadow-craft-sm">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-blue-200 block">
                      Powered by
                    </span>
                    <strong className="text-base font-bold tracking-tight">Razorpay Gateway</strong>
                  </div>
                  <Lock className="w-5 h-5 text-blue-300" />
                </div>

                <div className="p-3.5 bg-craft-bg rounded-craft border border-craft-border text-xs flex justify-between items-center">
                  <span className="text-craft-text-muted font-medium">Payable Amount:</span>
                  <span className="font-serif text-lg font-bold text-craft-text">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>

                {/* Payment Method Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-craft-text-muted uppercase tracking-wider block">
                    Select Payment Method
                  </label>

                  <div
                    onClick={() => setPaymentMethod('razorpay')}
                    className={`p-3.5 rounded-craft border transition-all cursor-pointer flex items-center justify-between ${
                      paymentMethod === 'razorpay'
                        ? 'border-craft-primary bg-craft-primary-light shadow-craft-xs'
                        : 'border-craft-border bg-white hover:bg-craft-subtle'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-craft-primary" />
                      <div>
                        <strong className="text-xs font-bold text-craft-text block">UPI / NetBanking / Cards</strong>
                        <span className="text-[11px] text-craft-text-muted">Instant direct artisan transfer</span>
                      </div>
                    </div>
                    {paymentMethod === 'razorpay' && <Check className="w-4 h-4 text-craft-primary" />}
                  </div>

                  <div
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-3.5 rounded-craft border transition-all cursor-pointer flex items-center justify-between ${
                      paymentMethod === 'cod'
                        ? 'border-craft-primary bg-craft-primary-light shadow-craft-xs'
                        : 'border-craft-border bg-white hover:bg-craft-subtle'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingBag className="w-5 h-5 text-craft-secondary" />
                      <div>
                        <strong className="text-xs font-bold text-craft-text block">Cash on Delivery (COD)</strong>
                        <span className="text-[11px] text-craft-text-muted">Pay upon artisan parcel arrival</span>
                      </div>
                    </div>
                    {paymentMethod === 'cod' && <Check className="w-4 h-4 text-craft-primary" />}
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-craft text-xs">
                    {errorMessage}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-4 border-t border-craft-border">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full justify-center shadow-craft-sm text-sm"
                  isLoading={isSubmitting}
                  onClick={handleCompletePayment}
                >
                  Pay ₹{grandTotal.toLocaleString('en-IN')} & Confirm Order
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  className="w-full justify-center"
                  onClick={() => setCheckoutStep('cart')}
                  disabled={isSubmitting}
                >
                  Back to Bag
                </Button>
              </div>
            </div>
          ) : (
            /* STEP 1: Item List & Bag Summary */
            <>
              {/* Item List */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                {errorMessage && (
                  <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-craft text-xs">
                    {errorMessage}
                  </div>
                )}

                {items.length === 0 ? (
                  <div className="text-center py-16 text-craft-text-muted space-y-2">
                    <ShoppingBag className="w-10 h-10 mx-auto text-craft-border" />
                    <p className="text-sm font-serif font-bold text-craft-text">{t.cart.emptyTitle}</p>
                    <p className="text-xs">{t.cart.emptyDesc}</p>
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex gap-3 p-3 bg-craft-bg/40 rounded-craft border border-craft-border items-center shadow-craft-sm"
                    >
                      <div className="w-16 h-16 rounded-craft bg-craft-subtle overflow-hidden border border-craft-border flex-shrink-0 flex items-center justify-center">
                        {item.product.images?.[0]?.imageUrl ? (
                          <img
                            src={item.product.images[0].imageUrl}
                            alt={item.product.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-serif text-sm font-bold text-yellow-900 bg-craft-gold-light w-8 h-8 rounded-full flex items-center justify-center border border-craft-gold/40">
                            कला
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-semibold text-craft-text truncate">
                          {item.product.title}
                        </h4>
                        <div className="text-[11px] text-craft-text-muted">
                          Origin: {item.product.originState}
                        </div>
                        <div className="text-xs font-serif font-bold text-craft-primary mt-1">
                          ₹{Number(item.product.price).toLocaleString('en-IN')}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))
                          }
                          className="w-6 h-6 rounded bg-white border border-craft-border text-xs flex items-center justify-center hover:bg-craft-bg focus-ring"
                        >
                          -
                        </button>
                        <span className="text-xs font-semibold w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stockQuantity}
                          className="w-6 h-6 rounded bg-white border border-craft-border text-xs flex items-center justify-center hover:bg-craft-bg disabled:opacity-40 focus-ring"
                        >
                          +
                        </button>
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="p-1 text-red-500 hover:text-red-700 ml-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}

                {/* Shipping Address */}
                {items.length > 0 && (
                  <div className="pt-2 relative">
                    <label className="block text-xs font-semibold text-craft-text uppercase tracking-wider mb-1">
                      {t.cart.deliveryAddress}
                    </label>
                    <div className="relative mb-2">
                      <MapPin className="w-4 h-4 text-craft-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={addressSearchQuery}
                        onChange={(e) => {
                          setAddressSearchQuery(e.target.value);
                          setShowAddressDropdown(true);
                        }}
                        onFocus={() => {
                          if (addressSuggestions.length > 0) setShowAddressDropdown(true);
                        }}
                        placeholder="Search city, area, pincode (e.g. Bengaluru, Indiranagar, 560038)..."
                        className="w-full pl-9 pr-9 py-2 text-xs rounded-craft bg-white border border-craft-border focus:outline-none focus:border-craft-primary focus-ring"
                      />
                      {isSearchingAddress && (
                        <Loader2 className="w-4 h-4 text-craft-primary animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                      )}

                      {/* Autocomplete Suggestions Dropdown */}
                      {showAddressDropdown && addressSearchQuery.trim().length >= 3 && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-craft-border rounded-craft shadow-craft-md z-30 max-h-48 overflow-y-auto">
                          {isSearchingAddress ? (
                            <div className="p-3 text-center text-xs text-craft-text-muted flex items-center justify-center gap-2">
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-craft-primary" />
                              <span>Searching verified places...</span>
                            </div>
                          ) : addressSuggestions.length === 0 ? (
                            <div className="p-3 text-center text-xs text-craft-text-muted">
                              No matching locations found. You can enter your full address below.
                            </div>
                          ) : (
                            addressSuggestions.map((suggestion, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setShippingAddress(suggestion);
                                  setAddressSearchQuery(suggestion);
                                  setShowAddressDropdown(false);
                                }}
                                className="w-full text-left px-3 py-2 text-xs text-craft-text hover:bg-craft-subtle border-b border-craft-border/40 last:border-0 flex items-start gap-2"
                              >
                                <MapPin className="w-3.5 h-3.5 text-craft-primary shrink-0 mt-0.5" />
                                <span className="line-clamp-2">{suggestion}</span>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                    <textarea
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      rows={2}
                      placeholder="Detailed address: Flat/House No., Street, Landmark..."
                      className="w-full p-2.5 text-xs rounded-craft bg-white border border-craft-border focus:outline-none focus:border-craft-primary focus-ring"
                    />
                  </div>
                )}
              </div>

              {/* Order Summary Breakdown & Razorpay Step Trigger */}
              {items.length > 0 && (
                <div className="p-4 sm:p-5 bg-craft-bg border-t border-craft-border space-y-3">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-craft-text-muted">
                      <span>{t.cart.subtotal}</span>
                      <span>₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-craft-text-muted">
                      <span>{t.cart.tax}</span>
                      <span>₹{tax.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-craft-text-muted">
                      <span>{t.cart.shipping}</span>
                      <span>{shipping === 0 ? <strong className="text-emerald-800 font-semibold">{t.cart.freeShipping}</strong> : `₹${shipping}`}</span>
                    </div>
                    <div className="border-t border-craft-border pt-2 flex justify-between font-serif font-bold text-sm text-craft-text">
                      <span>{t.cart.grandTotal}</span>
                      <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-craft-text-muted bg-white/80 p-2.5 rounded-craft border border-craft-border">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>Direct Artisan Guarantee • 100% Verified Authentic Handcrafted Products</span>
                  </div>

                  {!currentUser ? (
                    <div className="space-y-2">
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-craft text-xs text-amber-900 leading-relaxed">
                        {t.cart.signInPrompt}
                      </div>
                      <Button
                        variant="primary"
                        size="lg"
                        className="w-full justify-center shadow-craft-sm text-sm"
                        onClick={onRequireLogin}
                      >
                        {t.cart.signInToCheckout}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full justify-center shadow-craft-sm text-sm"
                      onClick={handleProceedToRazorpay}
                    >
                      {t.cart.confirmOrder} <ArrowRight className="w-4 h-4 ml-1.5" />
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
