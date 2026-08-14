import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Package, DollarSign, Calendar, ArrowRight, Loader2 } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { getProducts, getArtisanOrders } from '../services/api';

const ArtisanDashboard = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    productsCount: 0,
    ordersCount: 0,
    revenue: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const userId = user?.id || user?._id;
        
        // 1. Fetch products
        const productsRes = await getProducts({ artisan: userId });
        const pCount = productsRes.success ? productsRes.data.length : 0;

        // 2. Fetch orders
        const ordersRes = await getArtisanOrders();
        const oCount = ordersRes.success ? ordersRes.data.length : 0;
        
        // Calculate revenue excluding cancelled orders
        const revenue = ordersRes.success
          ? ordersRes.data.reduce((acc, o) => acc + (o.status !== 'CANCELLED' ? o.itemsPrice : 0), 0)
          : 0;

        setStats({
          productsCount: pCount,
          ordersCount: oCount,
          revenue
        });

        if (ordersRes.success) {
          setRecentOrders(ordersRes.data.slice(0, 5));
        }
      } catch (err) {
        console.error("Error loading dashboard metrics:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        <p className="text-gray-500 text-sm mt-3 font-medium">Assembling dashboard analytics...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your products and view your performance.</p>
        </div>
        <Link to="/artisan/add-product" className="bg-primary-600 text-white px-4 py-2.5 rounded-lg hover:bg-primary-700 transition flex items-center space-x-2 font-medium">
          <span>+ New Product</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Products</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2 font-mono">{stats.productsCount}</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Package className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Orders</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2 font-mono">{stats.ordersCount}</p>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-xs border border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Revenue</h3>
            <p className="text-3xl font-bold text-gray-900 mt-2 font-mono">₹{stats.revenue}</p>
          </div>
          <div className="p-3 bg-green-50 text-green-600 rounded-lg">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900 font-serif">Recent Orders</h3>
          <Link to="/artisan/orders" className="text-primary-700 hover:text-primary-800 text-sm font-semibold flex items-center space-x-1">
            <span>All Orders</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        {recentOrders.length === 0 ? (
          <div className="p-6 text-center text-gray-500 py-12">
            <p>No orders received yet. They will appear here once customers purchase your products.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Order ID</th>
                  <th className="py-4 px-6">Customer</th>
                  <th className="py-4 px-6">Items Qty</th>
                  <th className="py-4 px-6">Total Amount</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition">
                    <td className="py-4 px-6 font-mono font-medium text-xs">#{order._id.substring(18)}</td>
                    <td className="py-4 px-6 font-bold text-gray-900">{order.customer?.name || 'Guest'}</td>
                    <td className="py-4 px-6">{order.orderItems.reduce((sum, item) => sum + item.qty, 0)} items</td>
                    <td className="py-4 px-6 font-mono font-bold text-gray-900">₹{order.itemsPrice}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                        order.status === 'DELIVERED' ? 'bg-green-50 text-green-700 border-green-100' :
                        order.status === 'SHIPPED' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                        order.status === 'PROCESSING' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                        order.status === 'CANCELLED' ? 'bg-red-50 text-red-700 border-red-100' :
                        'bg-yellow-50 text-yellow-700 border-yellow-100'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtisanDashboard;
