import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Globe,
  User,
  LogOut,
  PackageCheck,
  Paintbrush,
  ShieldCheck,
  Menu,
  X,
  Heart,
  Bell,
  CheckCircle2,
  AlertCircle,
  Package,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { api, type AppNotification } from '../../services/api';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';
import { getRoleCapabilities } from '../../config/navigation';

export interface HeaderProps {
  currentLanguage?: AppLanguage;
  onLanguageChange?: (lang: AppLanguage) => void;
  onOpenChat?: () => void;
  cartCount?: number;
  activeTab?: 'catalog' | 'artisan-studio' | 'orders' | 'admin';
  onSelectTab?: (tab: 'catalog' | 'artisan-studio' | 'orders' | 'admin') => void;
  onOpenCart?: () => void;
  onOpenWishlist?: () => void;
  onOpenLogin?: () => void;
  onOpenRegister?: () => void;
  currentUser?: { role: string; fullName: string } | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLanguage = 'en',
  onLanguageChange,
  onOpenChat,
  cartCount = 0,
  activeTab = 'catalog',
  onSelectTab,
  onOpenCart,
  onOpenWishlist,
  onOpenLogin,
  onOpenRegister,
  currentUser,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!currentUser) return;
    let isMounted = true;

    const loadNotifications = () => {
      api.getNotifications(8).then((res) => {
        if (isMounted) {
          setNotifications(res.notifications || []);
          setUnreadCount(res.unreadCount || 0);
        }
      }).catch(() => {});
    };

    loadNotifications();
    const timer = setInterval(loadNotifications, 30000);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, [currentUser]);

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleMarkSingleRead = async (id: string) => {
    await api.markNotificationAsRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const t = translations[currentLanguage] || translations.en;
  const capabilities = getRoleCapabilities(currentUser?.role);

  const handleTabClick = (tab: 'catalog' | 'artisan-studio' | 'orders' | 'admin') => {
    onSelectTab?.(tab);
    setMobileMenuOpen(false);
  };

  // Dedicated Admin Header: strictly shows only "Admin Console" and logout
  if (currentUser?.role === 'ADMIN') {
    return (
      <header className="sticky top-0 z-40 bg-craft-bg/95 backdrop-blur-md border-b border-craft-border shadow-craft-sm transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-craft-secondary" />
            <span className="font-serif text-2xl font-bold tracking-tight text-craft-text">
              Admin Console
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="flex items-center gap-1.5 text-xs text-craft-text hover:text-red-600 hover:border-red-300"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-craft-bg/95 backdrop-blur-md border-b border-craft-border shadow-craft-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            onClick={() => handleTabClick(currentUser?.role === 'ADMIN' ? 'admin' : 'catalog')}
            className="flex items-center gap-2.5 group text-left focus-ring rounded-craft p-1"
          >
            <img
              src="/brand/kalakrit-logo.png"
              alt="KalaKrit Emblem"
              className="w-10 h-10 object-contain rounded-craft group-hover:scale-105 transition-transform"
            />
            <div>
              <span className="font-serif text-2xl font-bold tracking-tight text-craft-text block leading-none">
                {t.brand.title}
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-craft-primary block mt-0.5">
                {t.brand.tagline}
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links — Driven strictly by single role->menu capability matrix */}
          <nav className="hidden md:flex items-center gap-2">
            {capabilities.navItems.map((item) => {
              const isSelected = activeTab === item.tab && item.id !== 'wishlist';
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.tab === 'orders') {
                      onSelectTab?.('orders');
                    } else if (item.id === 'wishlist') {
                      onOpenWishlist?.();
                    } else {
                      handleTabClick(item.tab);
                    }
                  }}
                  className={`px-3.5 py-2 rounded-craft text-xs font-semibold flex items-center gap-1.5 transition-all focus-ring ${
                    isSelected
                      ? (item.tab === 'admin' || item.tab === 'artisan-studio'
                          ? 'bg-craft-secondary text-white shadow-craft-sm'
                          : 'bg-craft-primary text-white shadow-craft-sm')
                      : 'text-craft-text hover:bg-craft-subtle'
                  }`}
                >
                  {item.icon === 'PackageCheck' && <PackageCheck className="w-3.5 h-3.5" />}
                  {item.icon === 'Heart' && <Heart className="w-3.5 h-3.5 text-rose-600" />}
                  {item.icon === 'Paintbrush' && <Paintbrush className="w-3.5 h-3.5" />}
                  {item.icon === 'ShieldCheck' && <ShieldCheck className="w-3.5 h-3.5" />}
                  <span>{t.nav[item.labelKey as keyof typeof t.nav] || item.defaultLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher (Browsing roles: Customer, Artisan, Guest) */}
          {capabilities.canBrowse && (
            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-craft border border-craft-border bg-white text-xs font-medium text-craft-text shadow-craft-sm">
              <Globe className="w-3.5 h-3.5 text-craft-text-muted flex-shrink-0" />
              <select
                value={currentLanguage}
                onChange={(e) => onLanguageChange?.(e.target.value as AppLanguage)}
                aria-label="Select Language"
                className="bg-transparent focus:outline-none cursor-pointer text-xs font-semibold"
              >
                <option value="en">English (EN)</option>
                <option value="kn">ಕನ್ನಡ (KN)</option>
                <option value="hi">हिन्दी (HI)</option>
              </select>
            </div>
          )}

          {/* AI Assistant Trigger (Available for Customer, Artisan, Guest; Hidden for Admin) */}
          {capabilities.canUseSahayak && (
            <button
              onClick={onOpenChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-craft bg-craft-primary border border-craft-primary text-white text-xs font-semibold hover:bg-craft-primary-hover transition-all focus-ring shadow-craft-sm"
              title="Ask Multilingual Assistant"
              aria-label={t.nav.askSahayak}
            >
              <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
              <span className="hidden sm:inline">{t.nav.askSahayak}</span>
            </button>
          )}

          {/* Cart Icon - ONLY FOR AUTHENTICATED CUSTOMER */}
          {capabilities.canUseCart && (
            <button
              onClick={onOpenCart}
              className="relative p-2 rounded-craft text-craft-text hover:bg-craft-subtle transition-colors focus-ring"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-craft-primary text-white text-[11px] font-bold rounded-full flex items-center justify-center animate-in zoom-in-50 duration-150 shadow-craft-sm">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Notification Bell (Authenticated Users) */}
          {currentUser && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 rounded-craft text-craft-text hover:bg-craft-subtle transition-colors focus-ring"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="w-5 h-5 text-craft-text" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-craft-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-craft-xs">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-craft-border rounded-craft shadow-craft-lg p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 border-b border-craft-border">
                    <span className="text-xs font-bold font-serif text-craft-text">
                      Notifications {unreadCount > 0 && `(${unreadCount} new)`}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-semibold text-craft-primary hover:underline cursor-pointer"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-craft-border/60 max-h-72 overflow-y-auto mt-1">
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => handleMarkSingleRead(n.id)}
                          className={`py-2 px-1 text-xs cursor-pointer hover:bg-craft-subtle rounded transition-colors flex items-start gap-2 ${
                            !n.isRead ? 'bg-craft-primary/5 font-semibold' : 'text-craft-text-muted'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {n.type === 'ORDER_PLACED' ? (
                              <Package className="w-3.5 h-3.5 text-craft-secondary" />
                            ) : n.type === 'PRODUCT_APPROVED' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-craft-text font-bold truncate">{n.title}</p>
                            <p className="text-[11px] text-craft-text-muted leading-tight mt-0.5">{n.message}</p>
                            <span className="text-[10px] text-craft-text-muted/80 block mt-1">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {!n.isRead && (
                            <span className="w-2 h-2 rounded-full bg-craft-primary shrink-0 mt-1" />
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-craft-text-muted text-center py-6">No notifications yet</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Auth Actions (Desktop) */}
          {currentUser ? (
            <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-craft-border">
              <div className="flex flex-col text-right">
                <span className="text-xs font-semibold text-craft-text truncate max-w-[130px]">
                  {currentUser.fullName}
                </span>
                <span className="text-[9px] uppercase tracking-wider font-bold text-craft-primary">
                  {currentUser.role === 'ARTISAN' ? t.nav.craftArtisan : currentUser.role === 'ADMIN' ? t.nav.admin : t.nav.patron}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="p-1.5 rounded-craft text-craft-text-muted hover:text-red-600 hover:bg-red-50 transition-colors focus-ring"
                title={t.nav.logout}
                aria-label={t.nav.logout}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2 pl-1 border-l border-craft-border">
              <Button variant="outline" size="sm" onClick={onOpenLogin} className="inline-flex">
                <User className="w-3.5 h-3.5 mr-1 text-craft-primary" />
                <span>{t.nav.login}</span>
              </Button>
              {onOpenRegister && (
                <Button variant="primary" size="sm" onClick={onOpenRegister} className="inline-flex">
                  <span>{t.nav.register}</span>
                </Button>
              )}
            </div>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-craft text-craft-text hover:bg-craft-subtle transition-colors focus-ring"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-craft-border bg-craft-bg/98 px-4 pt-3 pb-5 space-y-3 shadow-craft-md animate-in slide-in-from-top-2 duration-150">
          <div className="flex flex-col gap-1.5">
            {capabilities.navItems.map((item) => {
              const isSelected = activeTab === item.tab && item.id !== 'wishlist';
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.tab === 'orders') {
                      onSelectTab?.('orders');
                      setMobileMenuOpen(false);
                    } else if (item.id === 'wishlist') {
                      onOpenWishlist?.();
                      setMobileMenuOpen(false);
                    } else {
                      handleTabClick(item.tab);
                    }
                  }}
                  className={`w-full text-left px-3 py-2 rounded-craft text-xs font-semibold flex items-center gap-2 ${
                    isSelected
                      ? (item.tab === 'admin' || item.tab === 'artisan-studio'
                          ? 'bg-craft-secondary text-white'
                          : 'bg-craft-primary text-white')
                      : 'text-craft-text hover:bg-craft-subtle'
                  }`}
                >
                  {item.icon === 'PackageCheck' && <PackageCheck className="w-3.5 h-3.5" />}
                  {item.icon === 'Heart' && <Heart className="w-3.5 h-3.5 text-rose-600" />}
                  {item.icon === 'Paintbrush' && <Paintbrush className="w-3.5 h-3.5" />}
                  {item.icon === 'ShieldCheck' && <ShieldCheck className="w-3.5 h-3.5" />}
                  <span>{t.nav[item.labelKey as keyof typeof t.nav] || item.defaultLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-craft-border flex items-center justify-between">
            {currentUser ? (
              <div className="flex items-center justify-between w-full">
                <div>
                  <span className="text-xs font-semibold text-craft-text block">{currentUser.fullName}</span>
                  <span className="text-[10px] uppercase font-bold text-craft-primary">
                    {currentUser.role === 'ARTISAN' ? t.nav.craftArtisan : currentUser.role === 'ADMIN' ? t.nav.admin : t.nav.patron}
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={onLogout}>
                  <LogOut className="w-3.5 h-3.5 mr-1" />
                  <span>{t.nav.logout}</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 justify-center"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLogin?.();
                  }}
                >
                  <User className="w-3.5 h-3.5 mr-1 text-craft-primary" />
                  <span>{t.nav.login}</span>
                </Button>
                {onOpenRegister && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1 justify-center"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenRegister();
                    }}
                  >
                    <span>{t.nav.register}</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
