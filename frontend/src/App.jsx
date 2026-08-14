import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import useAuthStore from './store/authStore';

// Layouts
import MainLayout from './layouts/MainLayout';
import ArtisanLayout from './layouts/ArtisanLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Explore from './pages/Explore';
import ArtisanDashboard from './pages/ArtisanDashboard';
import MyProducts from './pages/MyProducts';
import AddProduct from './pages/AddProduct';
import ArtisanOrders from './pages/ArtisanOrders';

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
          {/* Public Routes */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="explore" element={<Explore />} />
          </Route>

          {/* Artisan Routes */}
          <Route path="/artisan" element={<ArtisanLayout />}>
            <Route index element={<ArtisanDashboard />} />
            <Route path="products" element={<MyProducts />} />
            <Route path="add-product" element={<AddProduct />} />
            <Route path="orders" element={<ArtisanOrders />} />
          </Route>
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
