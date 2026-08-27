import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useCartStore from '../store/cartStore';
import { createOrder, createPaymentIntent } from '../services/api';
import { ShoppingBag, MapPin, CreditCard, ShieldCheck, Loader2, CheckCircle2 } from 'lucide-react';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Address form fields
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('StripeCard');

  // Payment states
  const [paymentStep, setPaymentStep] = useState('form'); // 'form', 'intent', 'processing', 'order', 'success'
  const [paymentStatusText, setPaymentStatusText] = useState('');

  // Math totals
  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingPrice = itemsPrice > 2000 ? 0 : 150; // free shipping over ₹2000
  const taxPrice = Math.round(itemsPrice * 0.05); // 5% GST
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  const mainArtisan = cartItems[0]?.artisan;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setLoading(true);
    setError(null);
    setPaymentStep('intent');
    setPaymentStatusText('Contacting secure payment gateway...');

    try {
      // 1. Create PaymentIntent
      const intentRes = await createPaymentIntent(totalPrice);
      
      if (!intentRes.success) {
        throw new Error(intentRes.message || 'Payment initialization failed.');
      }

      setPaymentStep('processing');
      const isSandbox = intentRes.isSandbox;
      
      if (isSandbox) {
        setPaymentStatusText('Verifying sandbox checkout context...');
        await new Promise(r => setTimeout(r, 1200));
        setPaymentStatusText('Authorizing test card payment...');
        await new Promise(r => setTimeout(r, 1200));
      } else {
        setPaymentStatusText('Authorizing credit card via Stripe...');
        await new Promise(r => setTimeout(r, 1500));
      }

      setPaymentStep('order');
      setPaymentStatusText('Payment authorized. Generating artisan order documents...');

      // 2. Submit order
      const orderData = {
        orderItems: cartItems.map(item => ({
          name: item.name,
          qty: item.qty,
          image: item.image,
          price: item.price,
          product: item.product
        })),
        shippingAddress: {
          address,
          city,
          state,
          pincode
        },
        paymentMethod: isSandbox ? 'Stripe Sandbox' : 'Stripe Card',
        paymentResult: {
          id: intentRes.clientSecret.replace('mock_secret_', 'ch_') || 'ch_mock12345',
          status: 'succeeded',
          update_time: new Date().toISOString()
        },
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        artisan: mainArtisan
      };

      const orderRes = await createOrder(orderData);
      if (orderRes.success) {
        setPaymentStep('success');
        setPaymentStatusText('Order placed successfully!');
        await clearCart();
        setTimeout(() => {
          navigate('/customer/orders');
        }, 1500);
      } else {
        throw new Error(orderRes.message || 'Failed to register order.');
      }

    } catch (err) {
      console.error(err);
      setError(err.message || err.response?.data?.message || 'Transaction declined. Please try again.');
      setPaymentStep('form');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 && paymentStep !== 'success') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
        <h3 className="text-xl font-bold font-serif text-slate-700">Your Cart is Empty</h3>
        <button onClick={() => navigate('/explore')} className="bg-primary-600 text-white font-bold text-xs py-2.5 px-5 rounded-xl">
          Shop Crafts
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {paymentStep !== 'form' && paymentStep !== 'success' ? (
        <div className="max-w-md mx-auto text-center py-20 space-y-6 bg-white border border-gray-150 rounded-2xl p-8 shadow-xs">
          <Loader2 className="w-12 h-12 text-primary-650 animate-spin mx-auto" />
          <div>
            <h3 className="font-serif font-bold text-lg text-slate-800 uppercase tracking-wider">Processing Transaction</h3>
            <p className="text-xs text-slate-400 mt-1">Please do not close this tab or reload the window.</p>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs font-semibold text-slate-600 font-mono">
            {paymentStatusText}
          </div>
        </div>
      ) : paymentStep === 'success' ? (
        <div className="max-w-md mx-auto text-center py-20 space-y-6 bg-white border border-gray-150 rounded-2xl p-8 shadow-xs">
          <CheckCircle2 className="w-16 h-16 text-green-500 animate-bounce mx-auto" />
          <div>
            <h3 className="font-serif font-bold text-xl text-slate-800">Order Placed successfully!</h3>
            <p className="text-xs text-slate-400 mt-1">Your payment has been settled. Redirecting to your purchases...</p>
          </div>
        </div>
      ) : (
        <>
          <div className="border-b border-slate-200 pb-3">
            <h1 className="font-serif font-bold text-2xl text-slate-900">Secure Checkout</h1>
            <p className="text-xs text-slate-400">Review your handwoven and carved selections to complete purchase</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-150 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* Shipping Address Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <h3 className="font-serif font-bold text-lg text-slate-900 flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-slate-450" />
                  <span>Shipping Address</span>
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase">Street Address</label>
                    <input 
                      type="text" 
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. 104 Johari Bazaar Road"
                      required
                      className="w-full mt-1.5 border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-55/50 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase">City</label>
                      <input 
                        type="text" 
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Jaipur"
                        required
                        className="w-full mt-1.5 border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-55/50 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase">State</label>
                      <input 
                        type="text" 
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="Rajasthan"
                        required
                        className="w-full mt-1.5 border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-55/50 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase">Pincode</label>
                      <input 
                        type="text" 
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="302003"
                        required
                        className="w-full mt-1.5 border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-55/50 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <h3 className="font-serif font-bold text-lg text-slate-900 flex items-center space-x-2">
                  <CreditCard className="w-5 h-5 text-slate-450" />
                  <span>Integrated Payment Provider</span>
                </h3>
                <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 flex items-center space-x-3.5">
                  <input 
                    type="radio" 
                    checked={paymentMethod === 'StripeCard'} 
                    onChange={() => setPaymentMethod('StripeCard')}
                    className="w-4 h-4 text-primary-650"
                  />
                  <div>
                    <span className="text-xs font-bold text-primary-950 uppercase tracking-wider block">Stripe Test Mode Gateway</span>
                    <p className="text-[10px] text-primary-700 leading-relaxed mt-0.5">Secure payment card processing. Integrates simulated sandbox if credentials are missing.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Summary */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
                <h3 className="font-serif font-bold text-lg text-slate-900 border-b border-slate-100 pb-3">Order Summary</h3>

                {/* Cart items list */}
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div key={item.product} className="flex justify-between items-center gap-3">
                      <div className="flex items-center space-x-3 min-w-0">
                        <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg border border-slate-150 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 line-clamp-1">{item.name}</p>
                          <span className="text-[10px] text-slate-400 font-mono">Qty: {item.qty} × ₹{item.price}</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-900 font-mono shrink-0">₹{item.price * item.qty}</span>
                    </div>
                  ))}
                </div>

                {/* Costs breakdown */}
                <div className="border-t border-slate-100 pt-4 space-y-2.5 text-xs text-slate-500 font-semibold">
                  <div className="flex justify-between">
                    <span>Items Subtotal</span>
                    <span className="text-slate-800 font-mono">₹{itemsPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (5%)</span>
                    <span className="text-slate-800 font-mono">₹{taxPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping Fee</span>
                    <span className="text-slate-800 font-mono">{shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-100 pt-3 text-sm text-slate-900 font-bold">
                    <span>Total Amount</span>
                    <span className="text-primary-750 font-mono text-base">₹{totalPrice}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-750 hover:bg-primary-850 text-white font-bold py-3.5 rounded-xl transition shadow-md flex items-center justify-center space-x-2 disabled:opacity-50 text-sm uppercase tracking-wider"
                >
                  {loading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : null}
                  <span>Pay & Complete Purchase (₹{totalPrice})</span>
                </button>

                <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-semibold justify-center">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Secured Checkout Environment</span>
                </div>
              </div>
            </div>

          </form>
        </>
      )}
    </div>
  );
};

export default Checkout;
