import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import useAuthStore from '../store/authStore';
import useCartStore from '../store/cartStore';
import CartModal from '../components/CartModal';

const MainLayout = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { cartItems } = useCartStore();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <header className="bg-white shadow-sm border-b border-primary-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-serif font-bold text-primary-800">
              KalaKrit
            </Link>
          </div>
          <nav className="flex items-center space-x-6">
            <Link to="/explore" className="text-gray-600 hover:text-primary-600 font-medium">Explore</Link>
            {isAuthenticated ? (
              <div className="flex items-center space-x-5">
                <Link to={user?.role === 'ARTISAN' ? '/artisan' : '/dashboard'} className="text-gray-600 hover:text-primary-600 font-medium">
                  Dashboard
                </Link>
                {user?.role !== 'ARTISAN' && (
                  <button 
                    onClick={() => setIsCartOpen(true)}
                    className="relative text-gray-600 hover:text-primary-600 p-1 flex items-center transition"
                  >
                    <ShoppingCart className="w-5.5 h-5.5" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1.5 -right-2 bg-primary-600 text-white font-bold text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white font-mono">
                        {cartCount}
                      </span>
                    )}
                  </button>
                )}
                <button onClick={logout} className="text-red-600 hover:text-red-800 font-semibold text-sm">Logout</button>
              </div>
            ) : (
              <div className="flex items-center space-x-5">
                <button 
                  onClick={() => setIsCartOpen(true)}
                  className="relative text-gray-600 hover:text-primary-600 p-1 flex items-center transition"
                >
                  <ShoppingCart className="w-5.5 h-5.5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-primary-600 text-white font-bold text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white font-mono">
                      {cartCount}
                    </span>
                  )}
                </button>
                <Link to="/login" className="text-gray-600 hover:text-primary-600 font-medium">Login</Link>
                <Link to="/register" className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition font-medium">
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>
      
      <main className="flex-grow">
        <Outlet />
      </main>

      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <footer className="bg-primary-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-primary-200">© 2026 KalaKrit Artisan Marketplace. Built with AI.</p>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
