import { useState } from 'react';
import { X, Trash2, Plus, Minus, CreditCard, CheckCircle } from 'lucide-react';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import { createOrder } from '../services/api';

const CartModal = ({ isOpen, onClose }) => {
  const { cartItems, increaseQty, decreaseQty, removeFromCart, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  
  const [shippingAddress, setShippingAddress] = useState({
    address: '',
    city: '',
    pincode: '',
    state: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress(prev => ({ ...prev, [name]: value }));
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  };

  const subtotal = calculateSubtotal();
  const tax = Math.round(subtotal * 0.18); // 18% GST
  const shipping = subtotal > 1500 || subtotal === 0 ? 0 : 120;
  const total = subtotal + tax + shipping;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError("Please login to place an order.");
      return;
    }

    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.pincode || !shippingAddress.state) {
      setError("Please fill out all address fields.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Group items by artisan to create individual orders
      const groups = {};
      cartItems.forEach(item => {
        const artisanId = item.artisan;
        if (!groups[artisanId]) {
          groups[artisanId] = [];
        }
        groups[artisanId].push(item);
      });

      // Submit each order
      for (const artisanId in groups) {
        const groupItems = groups[artisanId];
        const groupSubtotal = groupItems.reduce((acc, item) => acc + item.price * item.qty, 0);
        const groupTax = Math.round(groupSubtotal * 0.18);
        const groupShipping = groupSubtotal > 1500 ? 0 : 120;
        const groupTotal = groupSubtotal + groupTax + groupShipping;

        await createOrder({
          orderItems: groupItems,
          shippingAddress,
          paymentMethod: 'MockPayment',
          itemsPrice: groupSubtotal,
          taxPrice: groupTax,
          shippingPrice: groupShipping,
          totalPrice: groupTotal,
          artisan: artisanId
        });
      }

      setCheckoutSuccess(true);
      clearCart();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to complete checkout. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col z-10 animate-slide-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-900 font-serif">Shopping Bag</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {checkoutSuccess ? (
            <div className="text-center py-12 flex flex-col items-center justify-center h-full">
              <CheckCircle className="w-16 h-16 text-green-500 mb-4 animate-bounce" />
              <h3 className="text-2xl font-bold text-gray-900 font-serif mb-2">Order Confirmed!</h3>
              <p className="text-gray-600 mb-6 max-w-sm">
                Thank you for supporting traditional Indian artisans. Your payment was processed successfully.
              </p>
              <button 
                onClick={() => { setCheckoutSuccess(false); onClose(); }}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition"
              >
                Continue Shopping
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="text-center py-16 flex flex-col items-center justify-center h-full text-gray-500">
              <span className="text-5xl mb-4">🛍️</span>
              <p className="text-lg font-semibold">Your bag is empty</p>
              <p className="text-sm text-gray-400 mt-1">Start adding beautiful traditional items to checkout.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Product List */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Items ({cartItems.length})</h4>
                {cartItems.map((item) => (
                  <div key={item.product} className="flex space-x-4 pb-4 border-b border-gray-100">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-20 h-20 object-cover rounded-lg bg-gray-50"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif font-bold text-gray-900 truncate text-base">{item.name}</h4>
                      <p className="text-sm font-mono text-gray-900 font-semibold mt-1">₹{item.price}</p>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-gray-200 rounded-lg">
                          <button 
                            onClick={() => decreaseQty(item.product)}
                            className="p-1.5 text-gray-600 hover:bg-gray-50"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-sm font-medium">{item.qty}</span>
                          <button 
                            onClick={() => increaseQty(item.product)}
                            className="p-1.5 text-gray-600 hover:bg-gray-50"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.product)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-4 pt-4">
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-2">
                  Shipping Information
                </h4>
                
                {error && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-100">
                    {error}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase">Street Address</label>
                    <input 
                      type="text" 
                      name="address"
                      required
                      value={shippingAddress.address}
                      onChange={handleInputChange}
                      placeholder="e.g. 12, Johari Bazaar Road"
                      className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase">City</label>
                      <input 
                        type="text" 
                        name="city"
                        required
                        value={shippingAddress.city}
                        onChange={handleInputChange}
                        placeholder="Jaipur"
                        className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase">Pincode</label>
                      <input 
                        type="text" 
                        name="pincode"
                        required
                        value={shippingAddress.pincode}
                        onChange={handleInputChange}
                        placeholder="302003"
                        className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase">State</label>
                      <input 
                        type="text" 
                        name="state"
                        required
                        value={shippingAddress.state}
                        onChange={handleInputChange}
                        placeholder="Rajasthan"
                        className="w-full mt-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Bill Breakdown */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-2.5 mt-6 border border-gray-100">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Items Subtotal</span>
                    <span className="font-mono">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>GST (18%)</span>
                    <span className="font-mono">₹{tax}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Shipping Charges</span>
                    <span className="font-mono">{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-gray-900 border-t border-gray-200 pt-2.5">
                    <span>Grand Total</span>
                    <span className="font-mono text-lg text-primary-700">₹{total}</span>
                  </div>
                </div>

                {!isAuthenticated ? (
                  <div className="text-center py-2 text-sm text-amber-700 font-medium">
                    ⚠️ You must be logged in to complete payment.
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-4 bg-primary-600 hover:bg-primary-700 text-white py-3.5 rounded-xl font-bold flex items-center justify-center space-x-2 transition shadow-sm disabled:opacity-50"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>{isSubmitting ? "Processing Payment..." : `Pay ₹${total} & Place Order`}</span>
                  </button>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartModal;
