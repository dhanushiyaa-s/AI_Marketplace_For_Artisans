import React, { useState } from 'react';
import { MapPin, ShoppingBag, Eye, Heart } from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';
import { ProductCardSkeleton } from './Skeleton';

export interface ProductCardProps {
  id: string;
  title: string;
  artisanName: string;
  originState: string;
  categoryName: string;
  price: number;
  imageUrl?: string;
  stockQuantity: number;
  isLoading?: boolean;
  isWishlisted?: boolean;
  isSample?: boolean;
  userRole?: string;
  onToggleWishlist?: (id: string) => void;
  onAddToCart?: (id: string) => void;
  onViewDetails?: (id: string) => void;
  labels?: {
    by?: string;
    price?: string;
    add?: string;
    view?: string;
    outOfStock?: string;
    inStock?: string;
    sampleBadge?: string;
  };
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  title,
  artisanName,
  originState,
  categoryName,
  price,
  imageUrl,
  stockQuantity,
  isLoading = false,
  isWishlisted: initialWishlisted = false,
  isSample = false,
  userRole,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
  labels = {
    by: 'By',
    price: 'Price',
    add: 'Add',
    view: 'View',
    outOfStock: 'Out of Stock',
    inStock: 'In Stock',
    sampleBadge: 'Sample image',
  },
}) => {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const isOutOfStock = stockQuantity <= 0;
  const isArtisanOrAdmin = userRole === 'ARTISAN' || userRole === 'ADMIN';

  if (isLoading) {
    return <ProductCardSkeleton />;
  }

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !wishlisted;
    setWishlisted(nextState);
    onToggleWishlist?.(id);
  };

  return (
    <div className="group bg-white rounded-craft border border-craft-border shadow-craft-sm hover:shadow-craft-md transition-all duration-300 flex flex-col overflow-hidden hover:border-craft-gold/60 focus-within:ring-2 focus-within:ring-craft-primary">
      {/* Image-First Container with 4:3 Aspect Ratio and Hover Zoom */}
      <div className="relative aspect-[4/3] w-full bg-craft-subtle overflow-hidden flex items-center justify-center">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
          />
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-craft-gold-light border border-craft-gold/40 flex items-center justify-center shadow-craft-sm">
              <span className="font-serif text-lg font-bold text-yellow-900">कला</span>
            </div>
            <span className="text-[11px] font-semibold text-craft-text-muted uppercase tracking-wider">
              Authentic Indian Craft
            </span>
          </div>
        )}

        {/* Heritage & Stock Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10 pointer-events-none">
          <Badge variant="neutral" className="bg-white/95 backdrop-blur-sm border-craft-border text-craft-text font-semibold shadow-craft-xs">
            {categoryName}
          </Badge>
          {isSample && (
            <Badge variant="gold" className="bg-amber-100 text-amber-900 border border-amber-300 backdrop-blur-sm font-semibold shadow-craft-xs">
              {labels.sampleBadge || 'Sample image'}
            </Badge>
          )}
          {isOutOfStock && (
            <Badge variant="terracotta" className="backdrop-blur-sm font-semibold">
              {labels.outOfStock || 'Out of Stock'}
            </Badge>
          )}
        </div>

        {/* Wishlist Heart Button - Strictly hidden for Artisans and Admins */}
        {!isArtisanOrAdmin && (
          <button
            type="button"
            onClick={handleHeartClick}
            aria-label={wishlisted ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`}
            className="absolute top-2.5 right-2.5 z-10 p-2 rounded-full bg-white/90 hover:bg-white text-craft-text shadow-craft-sm hover:scale-110 active:scale-95 transition-all focus-ring touch-target flex items-center justify-center"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${wishlisted
                ? 'fill-red-600 text-red-600'
                : 'text-craft-text-muted hover:text-red-500'
                }`}
            />
          </button>
        )}
      </div>

      {/* Card Content & Artisan Attribution */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Artisan Lineage & Region */}
          <div className="flex items-center justify-between text-xs text-craft-text-muted mb-1.5">
            <span className="font-medium truncate max-w-[65%]" title={artisanName}>
              {(labels.by ? `${labels.by} ` : 'By ') + artisanName}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-craft-text-muted">
              <MapPin className="w-3 h-3 text-craft-primary flex-shrink-0" />
              <span>{originState}</span>
            </span>
          </div>

          {/* Title */}
          <h3 className="font-serif text-base font-bold text-craft-text line-clamp-2 leading-snug group-hover:text-craft-primary transition-colors">
            {title}
          </h3>
        </div>

        {/* Price & Primary Call-to-Actions */}
        <div className="pt-3 border-t border-craft-border/60 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-craft-text-muted block">
              {labels.price || 'Price'}
            </span>
            <span className="text-lg font-bold font-serif text-craft-text">
              ₹{price.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewDetails?.(id)}
              aria-label={`View details for ${title}`}
              title="View craft details"
              className="touch-target"
            >
              <Eye className="w-3.5 h-3.5" />
              {isArtisanOrAdmin && <span className="ml-1 text-xs">{labels.view || 'View'}</span>}
            </Button>
            {!isArtisanOrAdmin && (
              <Button
                variant="primary"
                size="sm"
                disabled={isOutOfStock}
                onClick={() => onAddToCart?.(id)}
                aria-label={`Add ${title} to cart`}
                className="touch-target"
              >
                <ShoppingBag className="w-3.5 h-3.5 mr-1" />
                <span>{labels.add || 'Add'}</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
