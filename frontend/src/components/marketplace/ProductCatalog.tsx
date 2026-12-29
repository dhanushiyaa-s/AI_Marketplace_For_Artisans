import React, { useState, useEffect, useRef } from 'react';
import { Search, Sparkles, Filter, AlertCircle, Loader2, Mic } from 'lucide-react';
import { ProductCard } from '../ui/ProductCard';
import { api, getToken } from '../../services/api';
import type { Product, User } from '../../services/api';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';
import { LANGUAGE_LOCALES } from '../../hooks/useVoiceAssistant';

interface ProductCatalogProps {
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  refreshTrigger?: number;
  currentLanguage?: AppLanguage;
  selectedCategorySlug?: string;
  onCategoryChange?: (categorySlug: string) => void;
  currentUser?: User | null;
}

interface RankedProduct extends Product {
  similarity_score?: number;
  relevance_score?: number;
  match_reasons?: string[];
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  onSelectProduct,
  onAddToCart,
  refreshTrigger,
  currentLanguage = 'en',
  selectedCategorySlug,
  onCategoryChange,
  currentUser,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(selectedCategorySlug || 'all');
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [failedImageIds, setFailedImageIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (selectedCategorySlug !== undefined) {
      setSelectedCategory(selectedCategorySlug);
    }
  }, [selectedCategorySlug]);
  const [searchQuery, setSearchQuery] = useState('');
  const [semanticResults, setSemanticResults] = useState<RankedProduct[] | null>(null);
  const [extractedIntent, setExtractedIntent] = useState<any | null>(null);
  const [isSearchingSemantic, setIsSearchingSemantic] = useState(false);
  const [semanticError, setSemanticError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const t = translations[currentLanguage] || translations.en;

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedProducts, fetchedCats] = await Promise.all([
        api.getProducts(),
        api.getCategories(),
      ]);
      setCategories([
        { id: 'all', name: t.catalog.allCrafts, slug: 'all' },
        ...fetchedCats,
      ]);
      setProducts(fetchedProducts);
      setFailedImageIds(new Set());
      if (getToken()) {
        api.getWishlist()
          .then((items) => setWishlistIds(new Set(items.map((i) => i.productId))))
          .catch(() => { });
      }
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const executeSemanticSearch = async (queryText: string) => {
    if (!queryText.trim()) {
      setSemanticResults(null);
      setExtractedIntent(null);
      setSemanticError(null);
      return;
    }

    setIsSearchingSemantic(true);
    setSemanticError(null);
    try {
      const res = await api.semanticSearch(queryText.trim(), products);
      if (res.success && Array.isArray(res.results)) {
        setSemanticResults(res.results);
        setExtractedIntent(res.intent || null);
      } else {
        setSemanticError('Semantic search response invalid.');
        setSemanticResults(null);
        setExtractedIntent(null);
      }
    } catch (err: any) {
      setSemanticError(err?.message || 'Unable to connect to Gemini semantic embedding service.');
      setSemanticResults(null);
      setExtractedIntent(null);
    } finally {
      setIsSearchingSemantic(false);
    }
  };

  useEffect(() => {
    if (!searchQuery.trim() || products.length === 0) {
      setSemanticResults(null);
      setExtractedIntent(null);
      setSemanticError(null);
      return;
    }
    const timer = window.setTimeout(() => { void executeSemanticSearch(searchQuery); }, 450);
    return () => window.clearTimeout(timer);
  }, [searchQuery, products]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setSemanticResults(null);
      setExtractedIntent(null);
      setSemanticError(null);
    }
  };

  const startVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSemanticError('Voice search is not supported in this browser. Please type your search.');
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = LANGUAGE_LOCALES[currentLanguage];
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) setSearchQuery(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const displayList: RankedProduct[] = semanticResults || products;

  const filteredProducts = displayList.filter((p) => {
    const matchesCategory =
      selectedCategory === 'all' ||
      p.category?.slug === selectedCategory ||
      p.category?.id === selectedCategory;

    const matchesSearch =
      semanticResults
        ? true
        : !searchQuery.trim() ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.originState.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.artisan?.user?.fullName && p.artisan.user.fullName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.materials && p.materials.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase())));

    const hasUsableImageUrl = Array.isArray(p.images) &&
      p.images.some((image) => typeof image.imageUrl === 'string' && image.imageUrl.trim().length > 0);

    return matchesCategory && matchesSearch && hasUsableImageUrl && !failedImageIds.has(p.id);
  });

  return (
    <div className="space-y-6">
      {/* Search & Filter Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-craft border border-craft-border shadow-craft-sm">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-craft-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchQuery.trim()) void executeSemanticSearch(searchQuery);
            }}
            placeholder={t.catalog.searchPlaceholder}
            className="w-full pl-10 pr-12 py-2.5 text-xs rounded-craft bg-craft-bg/50 border border-craft-border text-craft-text focus:outline-none focus:border-craft-primary focus-ring"
          />
          <button
            type="button"
            onClick={startVoiceSearch}
            aria-label={isListening ? 'Stop voice search' : 'Search by voice'}
            title={isListening ? 'Stop voice search' : 'Search by voice'}
            className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 transition-colors ${isListening ? 'bg-red-100 text-red-700' : 'text-craft-text-muted hover:bg-craft-subtle hover:text-craft-primary'}`}
          >
            <Mic className="h-4 w-4" />
          </button>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-craft bg-amber-50/70 border border-amber-200/60 text-xs font-medium text-amber-900">
          <Sparkles className="w-3.5 h-3.5 text-craft-gold flex-shrink-0" />
          <span>{t.catalog.semanticToggle || 'Gemini Semantic Search'}</span>
        </div>
      </div>

      {/* Semantic search runs automatically for each query. */}
      {searchQuery.trim() && (isSearchingSemantic || semanticResults) && (
        <div className="space-y-2">
          <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-craft text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-950">
            <div className="flex items-center gap-2.5">
              {isSearchingSemantic ? <Loader2 className="w-4 h-4 animate-spin text-amber-700" /> : <Sparkles className="w-4 h-4 text-amber-700 flex-shrink-0" />}
              <span><strong>{isSearchingSemantic ? 'Finding relevant crafts…' : t.catalog.embeddingActive}</strong></span>
            </div>
            {semanticResults && (
              <span className="text-[11px] font-semibold text-amber-900 bg-amber-200/70 px-2.5 py-0.5 rounded-full">
                {semanticResults.length} relevant crafts found
              </span>
            )}
          </div>

          {/* Extracted Intent & Hard Constraints Active Tags */}
          {extractedIntent && (extractedIntent.budget_max || extractedIntent.recipient || extractedIntent.purpose || extractedIntent.age || extractedIntent.material) && (
            <div className="flex flex-wrap items-center gap-1.5 p-2 bg-amber-100/60 border border-amber-200/80 rounded-craft text-[11px] text-amber-950">
              <span className="font-bold flex items-center gap-1 mr-1 text-amber-900">
                <Sparkles className="w-3 h-3 text-craft-gold" />
                {t.catalog.detectedFilters}:
              </span>
              {extractedIntent.budget_max !== null && extractedIntent.budget_max !== undefined && (
                <span className="px-2 py-0.5 bg-white border border-amber-300 text-amber-900 rounded-full font-semibold">
                  💰 ≤ ₹{extractedIntent.budget_max}
                </span>
              )}
              {extractedIntent.recipient && (
                <span className="px-2 py-0.5 bg-white border border-amber-300 text-amber-900 rounded-full font-semibold capitalize">
                  👤 {extractedIntent.recipient}
                </span>
              )}
              {extractedIntent.purpose && (
                <span className="px-2 py-0.5 bg-white border border-amber-300 text-amber-900 rounded-full font-semibold capitalize">
                  🎯 {extractedIntent.purpose.replace('_', ' ')}
                </span>
              )}
              {extractedIntent.age && (
                <span className="px-2 py-0.5 bg-white border border-amber-300 text-amber-900 rounded-full font-semibold">
                  👶 Age {extractedIntent.age}
                </span>
              )}
              {extractedIntent.material && (
                <span className="px-2 py-0.5 bg-white border border-amber-300 text-amber-900 rounded-full font-semibold capitalize">
                  🪵 {extractedIntent.material}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Semantic Search Error */}
      {semanticError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-craft text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{semanticError}</span>
        </div>
      )}

      {/* Category Pills */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-3 scrollbar-none">
        <Filter className="w-4 h-4 text-primary-600 flex-shrink-0 mr-1" />
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              const nextCat = cat.slug || cat.id;
              setSelectedCategory(nextCat);
              onCategoryChange?.(nextCat);
            }}
            className={`px-4 sm:px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all focus-ring shadow-xs ${selectedCategory === cat.slug || selectedCategory === cat.id
              ? 'bg-primary-800 text-white shadow-craft-sm font-bold'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
          >
            {cat.id === 'all' ? t.catalog.allCrafts : cat.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),260px))] gap-5 items-stretch">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCard
              key={idx}
              id={`skeleton-${idx}`}
              title=""
              artisanName=""
              originState=""
              categoryName=""
              price={0}
              stockQuantity={1}
              isLoading={true}
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-craft border border-craft-border space-y-2">
          <Sparkles className="w-8 h-8 text-craft-gold mx-auto" />
          <h3 className="font-serif font-bold text-craft-text text-base">
            {t.catalog.noResultsTitle}
          </h3>
          <p className="text-xs text-craft-text-muted max-w-md mx-auto">
            {extractedIntent?.budget_max !== null && extractedIntent?.budget_max !== undefined
              ? `${t.catalog.noUnderBudget}${extractedIntent.budget_max}. ${t.catalog.tryAdjustingFilter}`
              : t.catalog.noResultsDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),260px))] gap-5 items-stretch">
          {filteredProducts.map((prod) => (
            <div key={prod.id} className="relative flex flex-col">
              {prod.match_reasons && prod.match_reasons.length > 0 && (
                <div className="mb-1 flex items-center text-[10px]">
                  <span className="text-craft-primary font-medium truncate" title={prod.match_reasons.join(', ')}>
                    ✨ {prod.match_reasons[0]}
                  </span>
                </div>
              )}
              <ProductCard
                id={prod.id}
                title={prod.title}
                artisanName={prod.artisan?.user?.fullName || 'Master Artisan'}
                originState={prod.originState}
                categoryName={prod.category?.name || 'Craft'}
                price={Number(prod.price)}
                stockQuantity={prod.stockQuantity}
                imageUrl={prod.images?.[0]?.imageUrl}
                onImageError={(id) => setFailedImageIds((current) => new Set(current).add(id))}
                isSample={prod.isSample}
                isWishlisted={wishlistIds.has(prod.id)}
                userRole={currentUser?.role}
                onToggleWishlist={async (id) => {
                  try {
                    if (wishlistIds.has(id)) {
                      await api.removeFromWishlist(id);
                      setWishlistIds((prev) => {
                        const next = new Set(prev);
                        next.delete(id);
                        return next;
                      });
                    } else {
                      await api.addToWishlist(id);
                      setWishlistIds((prev) => new Set(prev).add(id));
                    }
                  } catch (err) {
                    console.error('Wishlist toggle error:', err);
                  }
                }}
                onAddToCart={() => onAddToCart(prod)}
                onViewDetails={() => onSelectProduct(prod)}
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
