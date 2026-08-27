import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, CreditCard } from 'lucide-react';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';

const CartModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { cartItems, increaseQty, decreaseQty, removeFromCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  };

  const subtotal = calculateSubtotal();

  const handleCheckoutClick = () => {
    if (!isAuthenticated) {
      setError("Please login to place an order.");
      setTimeout(() => {
        navigate('/login');
        onClose();
      }, 1000);
      return;
    }
    onClose();
    navigate('/checkout');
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
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between">
          <div>
            {cartItems.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center justify-center text-gray-500">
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
                        className="w-20 h-20 object-cover rounded-lg bg-gray-50 border border-gray-100"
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
              </div>
            )}
          </div>

          {cartItems.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-gray-100 bg-white">
              <div className="flex justify-between text-base font-bold text-gray-900">
                <span>Subtotal</span>
                <span className="font-mono text-lg text-primary-700">₹{subtotal}</span>
              </div>
              <p className="text-xs text-gray-400">Taxes and shipping calculated at checkout.</p>
              
              {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-100">
                  {error}
                </div>
              )}

              <button
                onClick={handleCheckoutClick}
                className="w-full bg-primary-600 hover:bg-primary-750 text-white py-3.5 rounded-xl font-bold flex items-center justify-center space-x-2 transition shadow-sm uppercase tracking-wider text-sm"
              >
                <CreditCard className="w-5 h-5" />
                <span>Proceed to Checkout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartModal;
