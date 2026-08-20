import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, Award, ArrowRight, Loader2 } from 'lucide-react';
import { getMyOrders, getProducts } from '../services/api';
import useCartStore from '../store/cartStore';

const CustomerDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  const addToCart = useCartStore(state => state.addToCart);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const ordersRes = await getMyOrders();
        if (ordersRes.success) {
          setOrders(ordersRes.data.slice(0, 3)); // show top 3 recent orders
        }

        // Fetch some products as recommendations
        const productsRes = await getProducts();
        if (productsRes.success) {
          setRecommendations(productsRes.data.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Quick stats banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 rounded-2xl p-6 text-white shadow-md flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-primary-200">Active Purchases</span>
            <h3 className="text-3xl font-bold font-mono mt-1">{orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length}</h3>
          </div>
          <ShoppingBag className="w-10 h-10 text-primary-200 opacity-80" />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Total Orders Placed</span>
            <h3 className="text-3xl font-bold font-mono mt-1 text-slate-800">{orders.length}</h3>
          </div>
          <Award className="w-10 h-10 text-primary-600 opacity-80" />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Wishlisted Items</span>
            <h3 className="text-3xl font-bold font-mono mt-1 text-slate-800">Available</h3>
          </div>
          <Heart className="w-10 h-10 text-red-500 opacity-80" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-serif font-bold text-lg text-slate-900">Recent Purchases</h3>
            <Link to="/customer/orders" className="text-xs font-semibold text-primary-600 hover:text-primary-800 flex items-center">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-slate-400 text-sm">You haven't purchased anything yet!</p>
              <Link to="/explore" className="text-xs font-bold text-primary-700 hover:underline mt-2 block">Start Exploring Crafts</Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-150">
              {orders.map(order => (
                <div key={order._id} className="py-4 first:pt-0 last:pb-0 flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 font-mono">Order ID: {order._id.substring(12)}</span>
                    <p className="text-sm font-semibold text-slate-800">
                      {order.orderItems.map(item => `${item.name} (x${item.qty})`).join(', ')}
                    </p>
                    <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full uppercase bg-slate-100 text-slate-600">
                      {order.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900 font-mono">₹{order.totalPrice}</span>
                    <span className="text-[10px] text-slate-400 block">{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Wishlist Preview / Quick Actions */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-serif font-bold text-lg text-slate-900 border-b border-slate-100 pb-3">Quick Navigation</h3>
          <div className="space-y-2">
            <Link to="/explore" className="block text-center bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm py-3 rounded-xl transition shadow-xs">
              Explore Craft Gallery
            </Link>
            <Link to="/customer/wishlist" className="block text-center border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm py-3 rounded-xl transition">
              My Saved Items
            </Link>
          </div>
        </div>
      </div>

      {/* AI Recommendation Cards */}
      <div className="bg-slate-100 rounded-2xl p-6 border border-slate-200/50 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-serif font-bold text-lg text-slate-900">Recommended for You</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Based on community trends and craft matching</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendations.map(product => (
            <div key={product._id} className="bg-white rounded-xl shadow-xs border border-slate-150 overflow-hidden flex flex-col h-full group transition hover:shadow-md">
              <div className="aspect-square relative overflow-hidden bg-slate-50">
                <img 
                  src={product.images && product.images[0] ? product.images[0] : 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600'} 
                  alt={product.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <div className="p-4 flex-grow flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-primary-600 font-bold uppercase tracking-wider">{product.craftType}</span>
                  <h4 className="text-sm font-bold text-slate-900 font-serif line-clamp-1 mt-0.5">{product.title}</h4>
                  <p className="text-xs text-slate-450 line-clamp-2 mt-1">{product.description}</p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-50 pt-2.5 mt-3">
                  <span className="text-sm font-bold text-slate-800 font-mono">₹{product.price}</span>
                  <Link 
                    to={`/products/${product._id}`}
                    className="text-[10px] font-bold text-primary-600 hover:text-primary-800 uppercase tracking-wider"
                  >
                    View details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
