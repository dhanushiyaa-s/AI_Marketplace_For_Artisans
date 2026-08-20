import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, Loader2 } from 'lucide-react';
import api from '../services/api';
import useCartStore from '../store/cartStore';

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const addToCart = useCartStore(state => state.addToCart);

  const fetchWishlist = async () => {
    try {
      const res = await api.get('/wishlist');
      if (res.success) {
        setWishlistItems(res.data);
      }
    } catch (err) {
      setError('Failed to load wishlist.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId) => {
    try {
      const res = await api.delete(`/wishlist/${productId}`);
      if (res.success) {
        setWishlistItems(prev => prev.filter(item => item._id !== productId));
      }
    } catch (err) {
      console.error(err);
      alert('Failed to remove item from wishlist.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="font-serif font-bold text-2xl text-slate-900">Your Wishlist</h1>
        <p className="text-xs text-slate-400 font-medium">Keep track of heritage crafts you love</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-150 text-xs">
          {error}
        </div>
      )}

      {wishlistItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/60 shadow-xs">
          <Heart className="w-12 h-12 text-slate-350 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700 font-serif">Wishlist is empty</h3>
          <p className="text-slate-450 text-xs mt-1">Explore our catalog and click the heart icon on any craft to save it here.</p>
          <Link to="/explore" className="mt-5 inline-block bg-primary-650 hover:bg-primary-750 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-xs">
            Start Exploring
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((product) => (
            <div key={product._id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition duration-200 flex flex-col h-full group">
              {/* Product Image */}
              <div className="aspect-square bg-slate-50 relative overflow-hidden">
                <img 
                  src={product.images && product.images[0] ? product.images[0] : 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600'} 
                  alt={product.title} 
                  className="w-full h-full object-cover group-hover:scale-102 transition duration-300"
                />
                <span className="absolute top-3 left-3 bg-primary-100 text-primary-850 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {product.craftType}
                </span>
              </div>

              {/* Details */}
              <div className="p-5 flex-grow flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <h3 className="font-serif font-bold text-lg text-slate-900 leading-snug line-clamp-1">
                    <Link to={`/products/${product._id}`} className="hover:text-primary-700">{product.title}</Link>
                  </h3>
                  {product.aiTagline && (
                    <span className="text-xs italic text-primary-650 block">"{product.aiTagline}"</span>
                  )}
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{product.description}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">Price</span>
                    <span className="text-xl font-bold font-mono text-slate-900">₹{product.price}</span>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => addToCart(product)}
                      className="bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-xl transition shadow-xs"
                      title="Add to Cart"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRemove(product._id)}
                      className="bg-red-50 hover:bg-red-100 text-red-650 border border-red-100 p-2 rounded-xl transition"
                      title="Remove from Saved"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
