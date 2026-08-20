import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import useAuthStore from './store/authStore';

// Layouts
import MainLayout from './layouts/MainLayout';
import ArtisanLayout from './layouts/ArtisanLayout';
import CustomerLayout from './layouts/CustomerLayout';

// Guards
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/Explore';
import ProductDetails from './pages/ProductDetails';
import ArtisanProfile from './pages/ArtisanProfile';
import ArtisanDashboard from './pages/ArtisanDashboard';
import MyProducts from './pages/MyProducts';
import AddProduct from './pages/AddProduct';
import ArtisanOrders from './pages/ArtisanOrders';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerOrders from './pages/CustomerOrders';
import Wishlist from './pages/Wishlist';
import Checkout from './pages/Checkout';

const queryClient = new QueryClient();

function App() {
  const loadUser = useAuthStore(state => state.loadUser);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Public Storefront Routes */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="explore" element={<Explore />} />
            <Route path="products/:id" element={<ProductDetails />} />
            <Route path="artisans/:id" element={<ArtisanProfile />} />
          </Route>

          {/* Protected Customer Routes */}
          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
            <Route path="checkout" element={<Checkout />} />
            <Route path="dashboard" element={<Navigate to="/customer/dashboard" replace />} />
            <Route path="customer" element={<CustomerLayout />}>
              <Route path="dashboard" element={<CustomerDashboard />} />
              <Route path="orders" element={<CustomerOrders />} />
              <Route path="wishlist" element={<Wishlist />} />
            </Route>
          </Route>

          {/* Protected Artisan Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ARTISAN']} />}>
            <Route path="artisan" element={<ArtisanLayout />}>
              <Route index element={<ArtisanDashboard />} />
              <Route path="products" element={<MyProducts />} />
              <Route path="add-product" element={<AddProduct />} />
              <Route path="orders" element={<ArtisanOrders />} />
            </Route>
          </Route>

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
