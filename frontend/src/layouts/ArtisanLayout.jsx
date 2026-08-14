import { Outlet, Link, Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import MultilingualChatbot from '../components/MultilingualChatbot';

const ArtisanLayout = () => {
  const { user, isAuthenticated, logout } = useAuthStore();

  if (!isAuthenticated || user?.role !== 'ARTISAN') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex bg-gray-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <Link to="/" className="text-2xl font-serif font-bold text-primary-800">
            KalaKrit
          </Link>
          <span className="block text-xs text-gray-500 mt-1 uppercase tracking-wider font-semibold">Artisan Portal</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/artisan" className="block px-4 py-2 text-gray-700 hover:bg-primary-50 rounded-md">Dashboard</Link>
          <Link to="/artisan/products" className="block px-4 py-2 text-gray-700 hover:bg-primary-50 rounded-md">My Products</Link>
          <Link to="/artisan/add-product" className="block px-4 py-2 text-primary-700 font-medium hover:bg-primary-50 rounded-md">
            + Add Product (AI)
          </Link>
          <Link to="/artisan/orders" className="block px-4 py-2 text-gray-700 hover:bg-primary-50 rounded-md">Orders</Link>
        </nav>
        <div className="p-4 border-t border-gray-100">
          <button onClick={logout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-md">
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <header className="h-16 bg-white shadow-sm flex items-center justify-end px-8">
           <span className="text-sm font-medium text-gray-700">Welcome, {user.name}</span>
        </header>
        <div className="p-8 flex-1 overflow-auto">
          <Outlet />
        </div>
      </main>

      <MultilingualChatbot />
    </div>
  );
};

export default ArtisanLayout;
