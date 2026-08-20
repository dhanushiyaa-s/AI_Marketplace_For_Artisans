import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProduct, getProducts, getSimilarProducts, getCategories } from '../services/api';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import { ShoppingCart, Heart, ShieldCheck, ChevronRight, Star, Tag, Loader2, Sparkles } from 'lucide-react';
import axios from 'axios';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [product, setProduct] = useState(null);
  const [similarItems, setSimilarItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [similarLoading, setSimilarLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [showOriginalDesc, setShowOriginalDesc] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const addToCart = useCartStore(state => state.addToCart);

  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProduct(id);
        if (data.success) {
          setProduct(data.data);
          
          // Fetch Reviews
          const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
          const reviewsRes = await axios.get(`${API_BASE}/reviews/product/${id}`);
          if (reviewsRes.data.success) {
            setReviews(reviewsRes.data.data);
          }

          // Check if in wishlist if logged in
          if (isAuthenticated) {
            const wishlistRes = await axios.get(`${API_BASE}/wishlist`, {
              headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            if (wishlistRes.data.success) {
              const inWishlist = wishlistRes.data.data.some(item => item._id === id);
              setIsInWishlist(inWishlist);
            }
          }

          // Fetch Similar Products (Semantic Recommendation)
          setSimilarLoading(true);
          try {
            const allProductsRes = await getProducts();
            if (allProductsRes.success) {
              const candidates = allProductsRes.data
                .filter(p => p._id !== id)
                .map(p => ({
                  id: p._id,
                  text: `${p.title} ${p.description} ${p.craftType} ${p.materials.join(' ')}`
                }));

              if (candidates.length > 0) {
                const currentText = `${data.data.title} ${data.data.description} ${data.data.craftType} ${data.data.materials.join(' ')}`;
                const similarRes = await getSimilarProducts(currentText, candidates);
                if (similarRes.success) {
                  const topMatches = similarRes.results.slice(0, 3).map(match => match.id);
                  const matchedProducts = allProductsRes.data.filter(p => topMatches.includes(p._id));
                  setSimilarItems(matchedProducts);
                }
              }
            }
          } catch (simErr) {
            console.error('Failed to compute similar products:', simErr);
          } finally {
            setSimilarLoading(false);
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Product loading failed.');
      } finally {
        setLoading(false);
      }
    };
    fetchProductData();
  }, [id, isAuthenticated]);

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setWishlistLoading(true);
    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      if (isInWishlist) {
        const res = await axios.delete(`${API_BASE}/wishlist/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setIsInWishlist(false);
        }
      } else {
        const res = await axios.post(`${API_BASE}/wishlist`, { productId: id }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setIsInWishlist(true);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      addToCart(product);
      navigate('/checkout');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center py-20">
        <p className="text-red-650 font-bold">{error || 'Product not found.'}</p>
        <button onClick={() => navigate(-1)} className="mt-4 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs">Go Back</button>
      </div>
    );
  }

  const mainImage = product.images?.[0] || 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600';
  const displayRating = product.averageRating || 'Unrated';
  const hasOriginalLanguage = product.originalDescription && product.originalLanguage !== 'en';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Left: Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <img src={mainImage} alt={product.title} className="w-full h-full object-cover" />
          </div>
          {/* Sub-gallery could be loaded if product.images has multiple entries */}
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <div key={idx} className="aspect-square bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                  <img src={img} alt="craft detail" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info Card */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                {product.craftType}
              </span>
              {product.status === 'out_of_stock' && (
                <span className="bg-red-50 text-red-650 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  Out of Stock
                </span>
              )}
            </div>
            
            <h1 className="text-3xl font-bold text-slate-900 font-serif leading-tight">{product.title}</h1>
            {product.aiTagline && (
              <p className="text-base font-serif italic text-primary-700 font-medium">"{product.aiTagline}"</p>
            )}
            
            <div className="flex items-center space-x-4 pt-1">
              <span className="flex items-center space-x-1 text-slate-800 font-semibold text-sm">
                <Star className="w-4.5 h-4.5 fill-amber-400 text-amber-400 shrink-0" />
                <span>{displayRating}</span>
              </span>
              <span className="text-xs text-slate-400 font-medium">({reviews.length} reviews)</span>
            </div>
          </div>

          <div className="border-t border-b border-slate-200 py-4 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Price (Inclusive of Taxes)</span>
              <span className="text-3xl font-bold font-mono text-slate-950">₹{product.price}</span>
            </div>
            
            <div className="text-right">
              <span className="text-xs text-slate-400 block font-semibold">Listing Status</span>
              <span className={`text-xs font-bold uppercase ${product.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {product.stock > 0 ? `In Stock (${product.stock} items left)` : 'Sold Out'}
              </span>
            </div>
          </div>

          {/* Description with Translation Toggles */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Description</h3>
              {hasOriginalLanguage && (
                <button
                  onClick={() => setShowOriginalDesc(!showOriginalDesc)}
                  className="text-xs font-bold text-primary-650 hover:underline flex items-center space-x-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{showOriginalDesc ? "Show AI Enhanced (English)" : "Show Original Language"}</span>
                </button>
              )}
            </div>
            
            <div className="bg-slate-50 border border-slate-200/50 rounded-xl p-4 leading-relaxed text-sm text-slate-700">
              {showOriginalDesc ? (
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Original Description ({product.originalLanguage})
                  </span>
                  <p>{product.originalDescription}</p>
                </div>
              ) : (
                <p>{product.description}</p>
              )}
            </div>
          </div>

          {/* Materials & Details List */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 border border-slate-200/50 rounded-xl p-3">
              <span className="text-slate-400 font-semibold block uppercase text-[10px]">Materials</span>
              <p className="text-slate-800 font-bold mt-0.5">{product.materials.join(', ')}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200/50 rounded-xl p-3">
              <span className="text-slate-400 font-semibold block uppercase text-[10px]">Category</span>
              <p className="text-slate-800 font-bold mt-0.5">{typeof product.category === 'object' ? product.category.name : 'Handicraft'}</p>
            </div>
          </div>

          {/* Action Buttons */}
          {user?.role !== 'ARTISAN' && (
            <div className="flex space-x-3 pt-4">
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="flex-grow bg-primary-850 hover:bg-primary-950 text-white font-bold py-3.5 rounded-xl transition shadow-md disabled:opacity-50"
              >
                Buy Now
              </button>
              
              <button
                onClick={() => addToCart(product)}
                disabled={product.stock === 0}
                className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-250 px-5 rounded-xl transition flex items-center justify-center shadow-xs"
                title="Add to Cart"
              >
                <ShoppingCart className="w-5 h-5" />
              </button>

              <button
                onClick={handleWishlistToggle}
                disabled={wishlistLoading}
                className={`border p-3.5 rounded-xl transition flex items-center justify-center ${
                  isInWishlist 
                    ? 'bg-red-50 text-red-600 border-red-200' 
                    : 'bg-white text-slate-400 border-slate-250 hover:bg-slate-50'
                }`}
                title={isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
              >
                <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-red-650 text-red-650' : ''}`} />
              </button>
            </div>
          )}

          {/* Guarantee Badges */}
          <div className="flex items-center space-x-2 text-[10px] text-slate-450 font-semibold uppercase tracking-wider pt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>100% Authentic Indian Craftsmanship Sourced Direct</span>
          </div>
        </div>
      </div>

      {/* Artisan info Card */}
      {product.artisan && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
              <img 
                src={product.artisan.profilePicture || 'https://images.unsplash.com/photo-1590156221122-c241e7f3900c?auto=format&fit=crop&q=80&w=200'} 
                alt={product.artisan.name} 
                className="w-full h-full object-cover" 
              />
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Crafted By</span>
              <h3 className="font-serif font-bold text-lg text-slate-900">{product.artisan.name}</h3>
              <p className="text-xs text-slate-500 font-medium">Located in India • Speaks {product.artisan.preferredLanguage === 'hi' ? 'Hindi' : 'English'}</p>
            </div>
          </div>

          <Link 
            to={`/artisans/${product.artisan._id}`}
            className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs py-2.5 px-5 rounded-xl transition inline-flex items-center space-x-1 shadow-xs shrink-0 self-start md:self-auto"
          >
            <span>View Artisan Profile</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Similar products grid */}
      <div className="space-y-4">
        <h3 className="font-serif font-bold text-xl text-slate-900 border-b border-slate-150 pb-2">Similar Creations</h3>
        
        {similarLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
          </div>
        ) : similarItems.length === 0 ? (
          <p className="text-slate-400 text-xs font-medium">No similar products found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {similarItems.map(item => (
              <div key={item._id} className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition flex flex-col group">
                <Link to={`/products/${item._id}`} className="aspect-square block bg-slate-50 overflow-hidden relative">
                  <img src={item.images?.[0] || mainImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-102 transition duration-300" />
                  <span className="absolute top-3 left-3 bg-primary-100 text-primary-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">{item.craftType}</span>
                </Link>
                <div className="p-4 flex-grow flex flex-col justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-serif font-bold text-sm text-slate-900 line-clamp-1">
                      <Link to={`/products/${item._id}`} className="hover:text-primary-750">{item.title}</Link>
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{item.description}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-50 pt-2 mt-3">
                    <span className="text-sm font-bold text-slate-900 font-mono">₹{item.price}</span>
                    <button onClick={() => addToCart(item)} className="text-[10px] font-bold text-primary-600 hover:text-primary-800 uppercase">
                      + Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviews list */}
      <div className="space-y-4">
        <h3 className="font-serif font-bold text-xl text-slate-900 border-b border-slate-150 pb-2">Customer Feedback</h3>
        {reviews.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
            No reviews yet. Be the first to share your thoughts after purchase!
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 shrink-0 border border-slate-150">
                      <img 
                        src={review.customer?.profilePicture || 'https://images.unsplash.com/photo-1590156221122-c241e7f3900c?auto=format&fit=crop&q=80&w=100'} 
                        alt="customer avatar" 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{review.customer?.name || 'Verified Buyer'}</h4>
                      <div className="flex items-center space-x-1 mt-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} className={`w-3 h-3 ${star <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-350'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-slate-650 leading-relaxed pl-11">{review.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default ProductDetails;
