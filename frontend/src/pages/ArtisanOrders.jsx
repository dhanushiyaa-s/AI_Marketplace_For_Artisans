import { useState, useEffect } from 'react';
import { Truck, CheckCircle2, ShoppingBag, Eye, RefreshCw, MapPin } from 'lucide-react';
import { getArtisanOrders, updateOrderStatus } from '../services/api';

const ArtisanOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await getArtisanOrders();
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      setError("Failed to fetch customer orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusUpdate = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const res = await updateOrderStatus(id, newStatus);
      if (res.success) {
        setOrders(prev => prev.map(order => 
          order._id === id ? { ...order, status: newStatus } : order
        ));
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-100',
      CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-100',
      PROCESSING: 'bg-purple-50 text-purple-700 border-purple-100',
      SHIPPED: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      DELIVERED: 'bg-green-50 text-green-700 border-green-100',
      CANCELLED: 'bg-red-50 text-red-700 border-red-100',
    };
    return (
      <span className={`px-2.5 py-1 rounded-md text-xs font-bold border uppercase tracking-wider ${styles[status] || 'bg-gray-50 text-gray-700'}`}>
        {status}
      </span>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">Manage Customer Orders</h1>
          <p className="text-sm text-gray-500 mt-1">Track payments, prepare packagings, and update delivery statuses.</p>
        </div>
        <button 
          onClick={fetchOrders}
          className="p-2 border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-lg transition"
          title="Refresh orders"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 rounded-xl">
          <RefreshCw className="w-8 h-8 text-primary-600 animate-spin" />
          <p className="text-gray-500 text-sm mt-3 font-medium">Fetching active order registry...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-center font-medium">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-xl flex flex-col items-center">
          <ShoppingBag className="w-14 h-14 text-gray-300 mb-3" />
          <h3 className="text-lg font-bold text-gray-800">No orders received yet</h3>
          <p className="text-gray-500 text-sm mt-1 max-w-sm">
            Once customers purchase your crafts from the gallery, they will show up here. Keep listing items!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const customerName = order.customer?.name || 'Customer';
            const customerEmail = order.customer?.email || 'N/A';
            const { address, city, state, pincode } = order.shippingAddress;
            
            return (
              <div 
                key={order._id}
                className="bg-white rounded-xl shadow-xs border border-gray-100 p-6 flex flex-col lg:flex-row gap-6 relative overflow-hidden"
              >
                {/* Visual Status Indicator strip */}
                <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                  order.status === 'DELIVERED' ? 'bg-green-500' :
                  order.status === 'SHIPPED' ? 'bg-indigo-500' :
                  order.status === 'PROCESSING' ? 'bg-purple-500' : 'bg-yellow-500'
                }`} />

                {/* Left Section: Order details & items */}
                <div className="flex-1 space-y-4 pl-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-50 pb-3 gap-2">
                    <div>
                      <span className="text-xs text-gray-400 font-mono block">Order ID: #{order._id.substring(18)}</span>
                      <span className="text-xs text-gray-500 font-medium">Placed on: {new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div>
                      {getStatusBadge(order.status)}
                    </div>
                  </div>

                  {/* Items Ordered */}
                  <div className="space-y-3">
                    {order.orderItems.map((item, idx) => (
                      <div key={idx} className="flex items-center space-x-4">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-12 h-12 rounded-lg object-cover bg-gray-50 border border-gray-100"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-serif font-bold text-gray-900 truncate text-sm">{item.name}</h4>
                          <p className="text-xs text-gray-500">Qty: {item.qty} × ₹{item.price}</p>
                        </div>
                        <span className="font-mono font-bold text-gray-900 text-sm">₹{item.price * item.qty}</span>
                      </div>
                    ))}
                  </div>

                  {/* Totals Summary */}
                  <div className="bg-gray-50/50 rounded-lg p-3 flex justify-between items-center text-xs font-semibold text-gray-700">
                    <span>Order Value (Excl. Tax & Shipping):</span>
                    <span className="font-mono text-gray-900">₹{order.itemsPrice}</span>
                  </div>
                </div>

                {/* Right Section: Customer shipping address & management actions */}
                <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-gray-100 pt-6 lg:pt-0 lg:pl-6 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Customer Details</h4>
                      <p className="text-sm font-bold text-gray-800 mt-1">{customerName}</p>
                      <p className="text-xs text-gray-500">{customerEmail}</p>
                    </div>

                    <div className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 border border-gray-100 flex items-start space-x-2">
                      <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-gray-700 block">Shipping Destination</span>
                        <p className="mt-0.5">{address}</p>
                        <p>{city}, {state} - {pincode}</p>
                      </div>
                    </div>
                  </div>

                  {/* Order Status Action Panel */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fulfillment Actions</h4>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {order.status === 'PENDING' && (
                        <button
                          disabled={updatingId === order._id}
                          onClick={() => handleStatusUpdate(order._id, 'PROCESSING')}
                          className="col-span-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-3 rounded-lg text-xs transition flex items-center justify-center space-x-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Accept & Process</span>
                        </button>
                      )}
                      
                      {order.status === 'PROCESSING' && (
                        <button
                          disabled={updatingId === order._id}
                          onClick={() => handleStatusUpdate(order._id, 'SHIPPED')}
                          className="col-span-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-3 rounded-lg text-xs transition flex items-center justify-center space-x-1"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Dispatch / Ship</span>
                        </button>
                      )}

                      {order.status === 'SHIPPED' && (
                        <button
                          disabled={updatingId === order._id}
                          onClick={() => handleStatusUpdate(order._id, 'DELIVERED')}
                          className="col-span-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-lg text-xs transition flex items-center justify-center space-x-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirm Delivery</span>
                        </button>
                      )}

                      {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                        <button
                          disabled={updatingId === order._id}
                          onClick={() => handleStatusUpdate(order._id, 'CANCELLED')}
                          className="col-span-2 border border-red-200 hover:bg-red-50 text-red-600 font-semibold py-2 px-3 rounded-lg text-xs transition"
                        >
                          Cancel Order
                        </button>
                      )}

                      {order.status === 'DELIVERED' && (
                        <div className="col-span-2 text-center text-xs font-bold text-green-700 py-2 bg-green-50 border border-green-100 rounded-lg flex items-center justify-center space-x-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Fulfilled successfully</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ArtisanOrders;
