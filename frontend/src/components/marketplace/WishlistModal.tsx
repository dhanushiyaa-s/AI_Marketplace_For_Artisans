import React, { useState, useEffect } from 'react';
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import type { Product } from '../../services/api';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  currentLanguage?: AppLanguage;
  onWishlistChange?: () => void;
}

interface WishlistItemData {
  id: string;
  productId: string;
  product: Product;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  isOpen,
  onClose,
  onAddToCart,
  onSelectProduct,
  currentLanguage = 'en',
  onWishlistChange,
}) => {
  const [items, setItems] = useState<WishlistItemData[]>([]);
  const [loading, setLoading] = useState(true);

  const t = translations[currentLanguage] || translations.en;

  const loadWishlist = async () => {
    setLoading(true);
    try {
      const data = await api.getWishlist();
      setItems(data);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadWishlist();
    }
  }, [isOpen]);

  const handleRemove = async (productId: string) => {
    try {
      await api.removeFromWishlist(productId);
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      onWishlistChange?.();
    } catch (err) {
      console.error('Failed to remove from wishlist:', err);
    }
  };

  const handleMoveToCart = async (product: Product) => {
    try {
      onAddToCart(product);
      await api.removeFromWishlist(product.id);
      setItems((prev) => prev.filter((item) => item.productId !== product.id));
      onWishlistChange?.();
    } catch (err) {
      console.error('Failed to move to cart:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-craft border border-craft-border max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-craft-lg relative flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-craft-bg border-b border-craft-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-600 fill-rose-600" />
            <h2 className="font-serif text-lg font-bold text-craft-text">
              {t.wishlist?.title || 'My Wishlist'}
            </h2>
            {items.length > 0 && (
              <span className="text-xs bg-rose-100 text-rose-800 font-semibold px-2 py-0.5 rounded-full ml-1">
                {items.length} {t.wishlist?.itemCount || 'items'}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-craft-border/50 text-craft-text-muted transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 space-y-4">
          {loading ? (
            <div className="text-center py-12 text-xs text-craft-text-muted">
              Loading wishlist items...
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-craft-text-muted space-y-3">
              <Heart className="w-12 h-12 mx-auto text-rose-200" />
              <h3 className="font-serif text-base font-bold text-craft-text">
                {t.wishlist?.emptyTitle || 'Your wishlist is empty'}
              </h3>
              <p className="text-xs max-w-md mx-auto">
                {t.wishlist?.emptySubtitle ||
                  'Explore authentic crafts from certified master artisans and save your favorites here.'}
              </p>
              <div className="pt-2">
                <Button variant="primary" size="sm" onClick={onClose}>
                  {t.wishlist?.exploreCrafts || 'Explore Crafts'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-craft-border">
              {items.map(({ id, product }) => {
                const imageUrl = product.images?.[0]?.imageUrl;
                const isOutOfStock = product.stockQuantity <= 0;

                return (
                  <div key={id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                    {/* Thumbnail */}
                    <div
                      onClick={() => {
                        onSelectProduct(product);
                        onClose();
                      }}
                      className="w-20 h-20 rounded-craft bg-craft-subtle border border-craft-border overflow-hidden flex-shrink-0 cursor-pointer group"
                    >
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-craft-text-muted">
                          Craft
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <h4
                        onClick={() => {
                          onSelectProduct(product);
                          onClose();
                        }}
                        className="font-serif text-sm font-semibold text-craft-text truncate cursor-pointer hover:text-craft-primary"
                      >
                        {product.title}
                      </h4>
                      <p className="text-xs text-craft-text-muted mt-0.5">
                        {product.artisan?.user?.fullName || 'Master Artisan'} • {product.originState}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="font-serif text-sm font-bold text-craft-text">
                          ₹{Number(product.price).toLocaleString('en-IN')}
                        </span>
                        {isOutOfStock ? (
                          <Badge variant="terracotta" size="sm">
                            {t.catalog?.outOfStock || 'Out of Stock'}
                          </Badge>
                        ) : (
                          <Badge variant="forest" size="sm">
                            {t.catalog?.inStock || 'In Stock'}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={isOutOfStock}
                        onClick={() => handleMoveToCart(product)}
                        className="text-xs py-1.5 px-3 flex items-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{t.wishlist?.moveToCart || 'Add to Cart'}</span>
                      </Button>
                      <button
                        onClick={() => handleRemove(product.id)}
                        className="p-2 text-craft-text-muted hover:text-rose-600 rounded-craft hover:bg-rose-50 transition-colors"
                        title={t.wishlist?.remove || 'Remove'}
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

