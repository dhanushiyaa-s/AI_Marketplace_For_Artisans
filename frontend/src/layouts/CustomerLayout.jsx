import { Outlet, Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import MultilingualChatbot from '../components/MultilingualChatbot';
import { Home, ShoppingBag, Heart, LogOut, User } from 'lucide-react';

const CustomerLayout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-sm border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-100 flex flex-col">
          <Link to="/" className="text-2xl font-serif font-bold text-primary-850">
            KalaKrit
          </Link>
          <span className="block text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-semibold">Customer Account</span>
        </div>
        
        <nav className="flex-grow p-4 space-y-1">
          <Link to="/customer/dashboard" className="flex items-center space-x-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-primary-700 rounded-xl transition font-medium">
            <Home className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
          <Link to="/customer/orders" className="flex items-center space-x-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-primary-700 rounded-xl transition font-medium">
            <ShoppingBag className="w-4 h-4" />
            <span>My Orders</span>
          </Link>
          <Link to="/customer/wishlist" className="flex items-center space-x-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-primary-700 rounded-xl transition font-medium">
            <Heart className="w-4 h-4" />
            <span>Wishlist</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <button 
            onClick={() => navigate('/')} 
            className="w-full flex items-center space-x-3 px-4 py-2.5 text-slate-600 hover:bg-slate-50 rounded-xl transition font-semibold text-sm"
          >
            <span>Back to Store</span>
          </button>
          <button 
            onClick={logout} 
            className="w-full flex items-center space-x-3 px-4 py-2.5 text-red-650 hover:bg-red-50 rounded-xl transition font-semibold text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-grow flex flex-col min-w-0">
        <header className="h-16 bg-white shadow-xs border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <h2 className="font-serif font-bold text-lg text-slate-900">Member Space</h2>
          <div className="flex items-center space-x-2 text-slate-700">
            <User className="w-4.5 h-4.5 text-slate-400" />
            <span className="text-sm font-semibold">{user?.name}</span>
          </div>
        </header>
        
        <main className="p-8 flex-grow overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <MultilingualChatbot />
    </div>
  );
};

export default CustomerLayout;
