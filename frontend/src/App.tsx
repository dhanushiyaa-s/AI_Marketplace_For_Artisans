import React, { useState, useEffect } from 'react';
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
import { LoginForm } from './components/ui/LoginForm';
import { ChatbotWidget } from './components/chat/ChatbotWidget';
import { getStoredUser, clearAuthData, setAuthData, getToken, api } from './services/api';
import type { Product } from './services/api';
import { useLanguage } from './hooks/useLanguage';

export const App: React.FC = () => {
  const { language: currentLanguage, setLanguage: setCurrentLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'catalog' | 'artisan-studio' | 'orders' | 'admin'>('catalog');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<LocalCartItem[]>([]);

  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
    fullName: string;
    role: 'CUSTOMER' | 'ARTISAN' | 'ADMIN';
  } | null>(null);

  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register_customer' | 'register_artisan'>('login');
  const [catalogRefresh, setCatalogRefresh] = useState(0);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  useEffect(() => {
    const token = getToken();
    const savedUser = getStoredUser();

    if (token && savedUser) {
      api.getMe()
        .then((res: { success?: boolean; data?: any }) => {
          if (res.success && res.data) {
            setCurrentUser(res.data);
            setAuthData(token, res.data);
          } else {
            clearAuthData();
            setCurrentUser(null);
          }
        })
        .catch(() => {
          setCurrentUser(savedUser);
        });
    } else {
      clearAuthData();
      setCurrentUser(null);
    }
  }, []);

  const handleAddToCart = (product: Product) => {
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

  const handleAuthSuccess = (user: { id: string; email: string; fullName: string; role: 'CUSTOMER' | 'ARTISAN' | 'ADMIN' }) => {
    setCurrentUser(user);
    setIsLoginOpen(false);
    if (user.role === 'ARTISAN') {
      setActiveTab('artisan-studio');
    } else if (user.role === 'ADMIN') {
      setActiveTab('admin');
    } else {
      setActiveTab('catalog');
    }
  };

  const handleLogout = () => {
    clearAuthData();
    setCurrentUser(null);
    setActiveTab('catalog');
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-craft-bg text-craft-text flex flex-col font-sans selection:bg-craft-gold-light selection:text-craft-primary">
      {/* Sticky Header */}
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
              setActiveTab('artisan-studio');
            } else {
              setAuthInitialMode('register_artisan');
              setIsLoginOpen(true);
            }
          } else if (tab === 'admin') {
            if (currentUser?.role === 'ADMIN') {
              setActiveTab('admin');
            } else {
              setAuthInitialMode('login');
              setIsLoginOpen(true);
            }
          } else {
            setActiveTab(tab);
          }
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenLogin={() => {
          setAuthInitialMode('login');
          setIsLoginOpen(true);
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Editorial Landing Hero for Discovery */}
      {activeTab === 'catalog' && (
        <>
          <HeroSection
            t={t}
            currentLanguage={currentLanguage}
            onLanguageChange={setCurrentLanguage}
            onExplore={() => {
              const el = document.getElementById('craft-catalog-anchor');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            onListAsArtisan={() => {
              if (currentUser?.role === 'ARTISAN') {
                setActiveTab('artisan-studio');
              } else {
                setAuthInitialMode('register_artisan');
                setIsLoginOpen(true);
              }
            }}
            onOpenVoiceAssistant={() => setIsChatOpen(true)}
          />

        </>
      )}

      {/* Main Container */}
      <main id="craft-catalog-anchor" className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {activeTab === 'catalog' && (
          <ProductCatalog
            onSelectProduct={(p) => setSelectedProduct(p)}
            onAddToCart={handleAddToCart}
            refreshTrigger={catalogRefresh}
            currentLanguage={currentLanguage}
            selectedCategorySlug={selectedCategorySlug}
            onCategoryChange={(cat) => setSelectedCategorySlug(cat)}
          />
        )}

        {activeTab === 'artisan-studio' && (
          <ArtisanStudio
            onProductCreated={() => {
              setCatalogRefresh((c) => c + 1);
              setActiveTab('catalog');
            }}
            currentLanguage={currentLanguage}
          />
        )}

        {activeTab === 'admin' && <AdminDashboard />}
      </main>

      {activeTab === 'catalog' && (
        <FeaturedArtisans
          t={t}
          onExploreArtisanCrafts={() => {
            document.getElementById('craft-catalog-anchor')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      )}

      {/* Editorial Footer */}
      <footer className="bg-white border-t border-craft-border py-10 px-4 sm:px-6 lg:px-8 text-xs text-craft-text-muted text-center space-y-3">
        <div className="font-serif font-bold text-craft-text text-base">
          {t.footer.tagline}
        </div>
        <p className="max-w-2xl mx-auto leading-relaxed">
          {t.footer.craftLineages}
        </p>
        <p className="text-[11px] text-craft-text-muted/80">
          {t.footer.techStack}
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

      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md">
            <button
              onClick={() => setIsLoginOpen(false)}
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
      {!isCartOpen && !selectedProduct && !isOrdersOpen && !isLoginOpen && (
        <ChatbotWidget
          isOpen={isChatOpen}
          onOpen={() => setIsChatOpen(true)}
          onClose={() => setIsChatOpen(false)}
          defaultLanguage={currentLanguage}
          onLanguageChange={(lang) => setCurrentLanguage(lang)}
          onCommandDetected={(cmd) => {
            if (cmd.intent === 'OPEN_CART') {
              setIsCartOpen(true);
            } else if (cmd.intent === 'FILTER_CATEGORY') {
              setActiveTab('catalog');
            }
          }}
        />
      )}
    </div>
  );
};

export default App;
