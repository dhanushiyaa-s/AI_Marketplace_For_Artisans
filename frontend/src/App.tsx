import React, { useState, useEffect, useCallback } from 'react';
import { ShieldAlert, PackageCheck, ShoppingBag } from 'lucide-react';
import { Header } from './components/layout/Header';
import { HeroSection } from './components/landing/HeroSection';
import { FeaturedArtisans } from './components/landing/FeaturedArtisans';
import { ProductCatalog } from './components/marketplace/ProductCatalog';
import { ProductDetailModal } from './components/marketplace/ProductDetailModal';
import { ArtisanStudio } from './components/marketplace/ArtisanStudio';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CartDrawer } from './components/marketplace/CartDrawer';
import type { LocalCartItem } from './components/marketplace/CartDrawer';
import { OrderHistoryModal } from './components/marketplace/OrderHistoryModal';
import { WishlistModal } from './components/marketplace/WishlistModal';
import { LoginForm } from './components/ui/LoginForm';
import { ChatbotWidget } from './components/chat/ChatbotWidget';
import { Button } from './components/ui/Button';
import { SplashScreen } from './components/brand/SplashScreen';
import { BrandBackground } from './components/brand/BrandBackground';
import { RoleTransition } from './components/brand/RoleTransition';
import { getStoredUser, clearAuthData, setAuthData, getToken, isTokenValid, api } from './services/api';
import type { Product, User } from './services/api';
import { useLanguage } from './hooks/useLanguage';

export const App: React.FC = () => {
  const { language: currentLanguage, setLanguage: setCurrentLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'catalog' | 'artisan-studio' | 'orders' | 'admin'>('catalog');
  const [accessDenied, setAccessDenied] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<LocalCartItem[]>([]);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register_customer' | 'register_artisan' | 'admin_login'>('login');
  const [studioViewMode, setStudioViewMode] = useState<'dashboard' | 'wizard'>('dashboard');
  const [catalogRefresh, setCatalogRefresh] = useState(0);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [isAppReady, setIsAppReady] = useState(false);
  const [pendingTransition, setPendingTransition] = useState<{
    user: User | null;
    mode: 'login' | 'logout';
    targetPath: string;
  } | null>(null);

  const routeTo = useCallback((pathname: string, user: User | null, replace = false) => {
    if (typeof window === 'undefined') return;

    if (replace) {
      window.history.replaceState(null, '', pathname);
    } else if (window.location.pathname !== pathname) {
      window.history.pushState(null, '', pathname);
    }

    if (user?.role === 'ADMIN') {
      // ADMIN session renders ONLY the admin portal! Redirect from all other views to /admin
      setAccessDenied(false);
      setActiveTab('admin');
      if (pathname !== '/admin') {
        window.history.replaceState(null, '', '/admin');
      }
      return;
    }

    if (pathname.startsWith('/admin')) {
      if (user) {
        // Authenticated non-admin user trying to access admin portal: 403 Access Denied
        setAccessDenied(true);
        setActiveTab('catalog');
      } else {
        // Unauthenticated access to admin portal: show dedicated admin sign in
        setAccessDenied(false);
        setAuthInitialMode('admin_login');
        setIsLoginOpen(true);
      }
    } else if (pathname.startsWith('/artisan')) {
      setAccessDenied(false);
      if (user?.role === 'ARTISAN') {
        setActiveTab('artisan-studio');
        if (pathname === '/artisan/create' || pathname === '/artisan/studio') {
          setStudioViewMode('wizard');
        } else {
          setStudioViewMode('dashboard');
        }
      } else if (user?.role === 'CUSTOMER') {
        // Customer hitting artisan route: redirect to default customer landing /marketplace
        setActiveTab('catalog');
        window.history.replaceState(null, '', '/marketplace');
      } else {
        setAuthInitialMode('register_artisan');
        setIsLoginOpen(true);
      }
    } else if (pathname.startsWith('/marketplace')) {
      setAccessDenied(false);
      setActiveTab('catalog');
    } else {
      // Root '/'
      setAccessDenied(false);
      if (user?.role === 'ARTISAN') {
        setActiveTab('artisan-studio');
        setStudioViewMode('dashboard');
      } else if (user?.role === 'CUSTOMER') {
        setActiveTab('catalog');
        window.history.replaceState(null, '', '/marketplace');
      } else {
        setActiveTab('catalog');
      }
    }
  }, []);

  // Session restoration on startup
  useEffect(() => {
    const token = getToken();
    const savedUser = getStoredUser();

    if (!token || !savedUser || !isTokenValid(token)) {
      clearAuthData();
      setCurrentUser(null);
      routeTo(window.location.pathname, null, true);
      setIsAppReady(true);
      return;
    }

    api.getMe()
      .then((res: { success?: boolean; data?: any }) => {
        if (res.success && res.data) {
          setCurrentUser(res.data);
          setAuthData(token, res.data);
          routeTo(window.location.pathname, res.data, true);
        } else {
          clearAuthData();
          setCurrentUser(null);
          routeTo(window.location.pathname, null, true);
        }
      })
      .catch(() => {
        // If API call throws due to network, but token is structurally valid and non-expired:
        if (isTokenValid(token)) {
          setCurrentUser(savedUser);
          routeTo(window.location.pathname, savedUser, true);
        } else {
          clearAuthData();
          setCurrentUser(null);
          routeTo(window.location.pathname, null, true);
        }
      })
      .finally(() => {
        setIsAppReady(true);
      });
  }, [routeTo]);

  // Popstate listener for browser back/forward
  useEffect(() => {
    const handlePopState = () => {
      routeTo(window.location.pathname, currentUser, false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentUser, routeTo]);

  const handleAddToCart = (product: Product) => {
    if (currentUser?.role === 'ARTISAN' || currentUser?.role === 'ADMIN') {
      return; // Role boundary guard: Artisans and Admins cannot use cart
    }
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(product.stockQuantity, i.quantity + 1) }
            : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    setCartItems((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleOrderSuccess = () => {
    setCartItems([]);
    setCatalogRefresh((c) => c + 1);
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setIsLoginOpen(false);
    setAccessDenied(false);

    const target = user.role === 'ARTISAN' ? '/artisan' : user.role === 'ADMIN' ? '/admin' : '/marketplace';
    setPendingTransition({
      user,
      mode: 'login',
      targetPath: target,
    });
  };

  const handleLogout = () => {
    clearAuthData();
    setCurrentUser(null);
    setCartItems([]);
    setIsCartOpen(false);
    setIsOrdersOpen(false);
    setIsWishlistOpen(false);
    setAccessDenied(false);
    setPendingTransition(null);
    routeTo('/', null, true);
  };

  const handleTransitionComplete = () => {
    if (pendingTransition) {
      routeTo(pendingTransition.targetPath, pendingTransition.user);
      setPendingTransition(null);
    }
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-transparent text-craft-text flex flex-col font-sans selection:bg-craft-gold-light selection:text-craft-primary relative z-0">
      {/* Global Watermark Brand Layer */}
      <BrandBackground opacity={activeTab === 'admin' || activeTab === 'artisan-studio' ? 0.05 : 0.08} />

      {/* Pre-hydration & App Boot Splash Screen */}
      <SplashScreen isReady={isAppReady} />

      {/* Role Transition Animation on Login / Logout */}
      {pendingTransition && (
        <RoleTransition
          user={pendingTransition.user}
          mode={pendingTransition.mode}
          t={t}
          onComplete={handleTransitionComplete}
        />
      )}

      {/* Sticky Role-Aware Header */}
      <Header
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        onOpenChat={() => setIsChatOpen(true)}
        cartCount={totalCartCount}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === 'orders') {
            if (!currentUser) {
              setAuthInitialMode('login');
              setIsLoginOpen(true);
            } else {
              setIsOrdersOpen(true);
            }
          } else if (tab === 'artisan-studio') {
            if (currentUser?.role === 'ARTISAN') {
              routeTo('/artisan', currentUser);
            } else {
              setAuthInitialMode('register_artisan');
              setIsLoginOpen(true);
            }
          } else if (tab === 'admin') {
            routeTo('/admin', currentUser);
          } else {
            routeTo(currentUser?.role === 'CUSTOMER' ? '/marketplace' : '/', currentUser);
          }
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenLogin={() => {
          setAuthInitialMode('login');
          setIsLoginOpen(true);
        }}
        onOpenRegister={() => {
          setAuthInitialMode('register_customer');
          setIsLoginOpen(true);
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* 1. ACCESS DENIED SCREEN (when customer navigates to /admin) */}
      {accessDenied && (
        <main className="flex-1 max-w-lg mx-auto px-4 py-16 w-full flex items-center justify-center">
          <div className="w-full bg-white rounded-craft border border-red-200 shadow-craft-md p-8 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-100 text-red-700 flex items-center justify-center shadow-craft-sm">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-craft-text">Access Denied (403 Forbidden)</h1>
            <p className="text-xs text-craft-text-muted leading-relaxed max-w-sm mx-auto">
              The Administrator Governance Portal is restricted to authorized platform moderators. Your current account does not have administrator privileges.
            </p>
            <div className="pt-2">
              <Button
                variant="primary"
                onClick={() => {
                  setAccessDenied(false);
                  routeTo('/marketplace', currentUser);
                }}
              >
                Return to Crafts Marketplace
              </Button>
            </div>
          </div>
        </main>
      )}

      {/* 2. PUBLIC LANDING HERO (Only for Unauthenticated Visitors) */}
      {!accessDenied && activeTab === 'catalog' && !currentUser && (
        <HeroSection
          t={t}
          currentLanguage={currentLanguage}
          onLanguageChange={setCurrentLanguage}
          onExplore={() => {
            const el = document.getElementById('craft-catalog-anchor');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          onListAsArtisan={() => {
            setAuthInitialMode('register_artisan');
            setIsLoginOpen(true);
          }}
          onOpenVoiceAssistant={() => setIsChatOpen(true)}
        />
      )}

      {/* 3. AUTHENTICATED CUSTOMER MARKETPLACE HERO (Patron Personalized Header) */}
      {!accessDenied && activeTab === 'catalog' && currentUser?.role === 'CUSTOMER' && (
        <div className="bg-gradient-to-r from-amber-100/50 via-white to-amber-50/60 border-b border-craft-border py-6 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-craft-primary text-white shadow-craft-xs">
                  Patron Discovery
                </span>
                <span className="text-[11px] text-craft-text-muted font-medium">
                  Verified Heritage Origins
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-craft-text">
                Welcome back, {currentUser.fullName}
              </h1>
              <p className="text-xs text-craft-text-muted mt-1 max-w-xl">
                Discover authentic handcrafted artifacts directly from generational master artisans across India with zero middleman markups.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setIsOrdersOpen(true)}
                className="px-3.5 py-2 rounded-craft text-xs font-semibold bg-white border border-craft-border shadow-craft-sm hover:bg-craft-subtle transition-all flex items-center gap-1.5 focus-ring"
              >
                <PackageCheck className="w-3.5 h-3.5 text-craft-primary" />
                <span>My Orders</span>
              </button>
              <button
                onClick={() => setIsCartOpen(true)}
                className="px-3.5 py-2 rounded-craft text-xs font-semibold bg-craft-primary text-white shadow-craft-sm hover:bg-craft-primary-hover transition-all flex items-center gap-1.5 focus-ring"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>View Cart ({totalCartCount})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      {!accessDenied && (
        <main id="craft-catalog-anchor" className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          {activeTab === 'catalog' && (
            <ProductCatalog
              onSelectProduct={(p) => setSelectedProduct(p)}
              onAddToCart={handleAddToCart}
              refreshTrigger={catalogRefresh}
              currentLanguage={currentLanguage}
              selectedCategorySlug={selectedCategorySlug}
              onCategoryChange={(cat) => setSelectedCategorySlug(cat)}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'artisan-studio' && (
            <ArtisanStudio
              initialViewMode={studioViewMode}
              onViewModeChange={(mode) => {
                setStudioViewMode(mode);
                if (mode === 'wizard') {
                  window.history.pushState(null, '', '/artisan/create');
                } else {
                  window.history.pushState(null, '', '/artisan');
                }
              }}
              onProductCreated={() => {
                setCatalogRefresh((c) => c + 1);
                setStudioViewMode('dashboard');
                routeTo('/artisan', currentUser);
              }}
              currentLanguage={currentLanguage}
            />
          )}

          {activeTab === 'admin' && <AdminDashboard />}
        </main>
      )}

      {/* Featured Artisans preview (rendered on public discovery landing page) */}
      {!accessDenied && activeTab === 'catalog' && !currentUser && (
        <FeaturedArtisans
          t={t}
          onExploreArtisanCrafts={() => {
            document.getElementById('craft-catalog-anchor')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      )}

      {/* Editorial Footer */}
      <footer className="bg-white border-t border-craft-border py-10 px-4 sm:px-6 lg:px-8 text-xs text-craft-text-muted text-center space-y-2">
        <div className="font-serif font-bold text-craft-text text-base">
          {t.footer.tagline}
        </div>
        <p className="max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
          {t.footer.craftLineages}
        </p>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        currentUser={currentUser}
        currentLanguage={currentLanguage}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        currentUser={currentUser}
        currentLanguage={currentLanguage}
        onRequireLogin={() => {
          setIsCartOpen(false);
          setAuthInitialMode('login');
          setIsLoginOpen(true);
        }}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onOrderSuccess={handleOrderSuccess}
      />

      <OrderHistoryModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
      />

      <WishlistModal
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        onAddToCart={handleAddToCart}
        onSelectProduct={(p) => setSelectedProduct(p)}
        currentLanguage={currentLanguage}
        onWishlistChange={() => setCatalogRefresh((c) => c + 1)}
      />

      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md">
            <button
              onClick={() => {
                setIsLoginOpen(false);
                if (window.location.pathname.startsWith('/admin')) {
                  routeTo('/', currentUser);
                }
              }}
              className="absolute top-4 right-4 z-10 p-1.5 rounded-full bg-white text-craft-text shadow-craft-sm hover:bg-craft-subtle focus-ring"
              aria-label="Close"
            >
              ✕
            </button>
            <LoginForm
              initialMode={authInitialMode}
              currentLanguage={currentLanguage}
              onAuthSuccess={handleAuthSuccess}
              onOpenVoiceAssistant={() => {
                setIsLoginOpen(false);
                setIsChatOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* Floating Multilingual Chatbot & Voice Assistant */}
      {!isCartOpen && !selectedProduct && !isOrdersOpen && !isLoginOpen && currentUser?.role !== 'ADMIN' && (
        <ChatbotWidget
          userRole={currentUser?.role}
          isOpen={isChatOpen}
          onOpen={() => setIsChatOpen(true)}
          onClose={() => setIsChatOpen(false)}
          defaultLanguage={currentLanguage}
          onLanguageChange={(lang) => setCurrentLanguage(lang)}
          onCommandDetected={(cmd) => {
            if (cmd.intent === 'OPEN_CART') {
              if (currentUser?.role === 'CUSTOMER') {
                setIsCartOpen(true);
              } else {
                setAuthInitialMode('login');
                setIsLoginOpen(true);
              }
            } else if (cmd.intent === 'FILTER_CATEGORY') {
              routeTo(currentUser?.role === 'CUSTOMER' ? '/marketplace' : '/', currentUser);
            }
          }}
        />
      )}
    </div>
  );
};

export default App;
