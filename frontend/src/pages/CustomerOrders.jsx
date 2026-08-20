import { useState, useEffect } from 'react';
import { getMyOrders } from '../services/api';
import { ShoppingBag, Calendar, CheckCircle2, ChevronDown, ChevronUp, Star, Loader2, MessageSquare } from 'lucide-react';
import axios from 'axios';

const CustomerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  // Review Form States
  const [reviewingProductId, setReviewingProductId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewedProducts, setReviewedProducts] = useState({}); // mapping productId -> true

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await getMyOrders();
        if (res.success) {
          setOrders(res.data);
        }
      } catch (err) {
        setError('Failed to fetch order history.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const toggleExpand = (id) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const handleReviewSubmit = async (e, productId) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setReviewSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await axios.post(`${API_BASE}/reviews`, {
        product: productId,
        rating: reviewRating,
        text: reviewText
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setReviewedProducts(prev => ({ ...prev, [productId]: true }));
        setReviewingProductId(null);
        setReviewText('');
        setReviewRating(5);
        alert('Thank you! Your review has been submitted.');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to submit review. You can only review purchased products once.');
    } finally {
      setReviewSubmitting(false);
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
        <h1 className="font-serif font-bold text-2xl text-slate-900">Your Purchases</h1>
        <p className="text-xs text-slate-400">Track shipping updates and review your purchased crafts</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-150 text-xs">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/60 shadow-xs">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700 font-serif">No orders yet</h3>
          <p className="text-slate-400 text-xs mt-1">Explore our marketplace to buy direct from local artisans.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order._id;
            const itemsCount = order.orderItems.reduce((acc, item) => acc + item.qty, 0);
            
            return (
              <div key={order._id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs transition duration-200">
                {/* Header Summary */}
                <div 
                  onClick={() => toggleExpand(order._id)}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/50 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2.5">
                      <span className="text-xs font-bold text-slate-900 font-mono">Order ID: #{order._id.substring(12).toUpperCase()}</span>
                      <span className={`text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-full uppercase ${
                        order.status === 'DELIVERED' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : order.status === 'CANCELLED'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-slate-400 font-medium">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                      </span>
                      <span>{itemsCount} {itemsCount === 1 ? 'item' : 'items'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end space-x-6">
                    <div className="text-left sm:text-right">
                      <span className="text-xs text-slate-450 block font-semibold">Total Price</span>
                      <span className="text-lg font-bold text-slate-900 font-mono">₹{order.totalPrice}</span>
                    </div>
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/30 p-5 space-y-5">
                    {/* Items List */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Order Items</h4>
                      <div className="divide-y divide-slate-150">
                        {order.orderItems.map((item) => (
                          <div key={item._id || item.product} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                            <div className="flex items-center space-x-3.5 min-w-0">
                              <img 
                                src={item.image} 
                                alt={item.name} 
                                className="w-12 h-12 object-cover rounded-lg border border-slate-200 shrink-0" 
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-800 line-clamp-1">{item.name}</p>
                                <p className="text-xs text-slate-400 font-mono mt-0.5">
                                  ₹{item.price} × {item.qty}
                                </p>
                              </div>
                            </div>
                            
                            {/* Review Button */}
                            {order.status === 'DELIVERED' && (
                              <div className="shrink-0">
                                {reviewedProducts[item.product] ? (
                                  <span className="text-xs text-emerald-600 font-semibold flex items-center space-x-1">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Reviewed</span>
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => setReviewingProductId(reviewingProductId === item.product ? null : item.product)}
                                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition shadow-xs"
                                  >
                                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Write Review</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Review Form Area (inline toggle) */}
                    {reviewingProductId && (
                      <form 
                        onSubmit={(e) => handleReviewSubmit(e, reviewingProductId)}
                        className="bg-white border border-primary-100 rounded-xl p-4 space-y-3.5 shadow-sm"
                      >
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <h5 className="text-xs font-bold text-primary-900 uppercase">Write Product Review</h5>
                          <button 
                            type="button" 
                            onClick={() => setReviewingProductId(null)} 
                            className="text-slate-400 hover:text-slate-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {/* Star Rating select */}
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-semibold text-slate-500">Your Rating:</span>
                          <div className="flex space-x-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                className="p-0.5 hover:scale-110 transition"
                              >
                                <Star className={`w-5 h-5 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Review text */}
                        <textarea
                          rows="3"
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="What did you like or dislike about this craft? Highlight the details..."
                          className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 bg-slate-50"
                          required
                        />

                        <button
                          type="submit"
                          disabled={reviewSubmitting}
                          className="bg-primary-700 hover:bg-primary-800 text-white font-bold text-xs py-2 px-4 rounded-lg transition flex items-center space-x-1.5 disabled:opacity-55"
                        >
                          {reviewSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                          <span>Submit Review</span>
                        </button>
                      </form>
                    )}

                    {/* Delivery & Shipping Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-100 text-xs">
                      <div className="space-y-1.5">
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Shipping Address</span>
                        <p className="text-slate-800 font-semibold leading-relaxed">
                          {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Payment Details</span>
                        <p className="text-slate-800 font-semibold">
                          Method: <span className="font-mono">{order.paymentMethod}</span>
                        </p>
                        <p className="text-slate-850 font-semibold mt-0.5">
                          Paid status: <span className="text-emerald-600 font-bold">{order.isPaid ? 'PAID' : 'PENDING'}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// SVG helper mapping
const X = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

export default CustomerOrders;
