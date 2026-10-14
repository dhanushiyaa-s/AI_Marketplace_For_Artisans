import React, { useState } from 'react';
import { ShoppingBag, Sparkles, Globe, User, LogOut, PackageCheck, Paintbrush, ShieldCheck, Menu, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';

export interface HeaderProps {
  currentLanguage?: AppLanguage;
  onLanguageChange?: (lang: AppLanguage) => void;
  onOpenChat?: () => void;
  cartCount?: number;
  activeTab?: 'catalog' | 'artisan-studio' | 'orders' | 'admin';
  onSelectTab?: (tab: 'catalog' | 'artisan-studio' | 'orders' | 'admin') => void;
  onOpenCart?: () => void;
  onOpenLogin?: () => void;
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
  onOpenLogin,
  currentUser,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = translations[currentLanguage] || translations.en;

  const handleTabClick = (tab: 'catalog' | 'artisan-studio' | 'orders' | 'admin') => {
    onSelectTab?.(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-craft-bg/95 backdrop-blur-md border-b border-craft-border shadow-craft-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            onClick={() => handleTabClick('catalog')}
            className="flex items-center gap-2.5 group text-left focus-ring rounded-craft p-1"
          >
            <img
              src="/assets/kalakrit-mark.svg"
              alt=""
              className="w-10 h-10 rounded-craft shadow-craft-sm group-hover:scale-105 transition-transform"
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

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2">
            <button
              onClick={() => handleTabClick('catalog')}
              className={`px-3.5 py-2 rounded-craft text-xs font-semibold transition-all focus-ring ${
                activeTab === 'catalog'
                  ? 'bg-craft-primary text-white shadow-craft-sm'
                  : 'text-craft-text hover:bg-craft-subtle'
              }`}
            >
              {t.nav.explore}
            </button>

            {currentUser?.role === 'ARTISAN' && (
              <button
                onClick={() => handleTabClick('artisan-studio')}
                className={`px-3.5 py-2 rounded-craft text-xs font-semibold flex items-center gap-1.5 transition-all focus-ring ${
                  activeTab === 'artisan-studio'
                    ? 'bg-craft-secondary text-white shadow-craft-sm'
                    : 'text-craft-text hover:bg-craft-subtle'
                }`}
              >
                <Paintbrush className="w-3.5 h-3.5" />
                <span>{t.nav.artisanStudio}</span>
              </button>
            )}

            {currentUser && (
              <button
                onClick={() => handleTabClick('orders')}
                className={`px-3.5 py-2 rounded-craft text-xs font-semibold flex items-center gap-1.5 transition-all focus-ring ${
                  activeTab === 'orders'
                    ? 'bg-craft-primary text-white shadow-craft-sm'
                    : 'text-craft-text hover:bg-craft-subtle'
                }`}
              >
                <PackageCheck className="w-3.5 h-3.5" />
                <span>{t.nav.myOrders}</span>
              </button>
            )}

            {currentUser?.role === 'ADMIN' && (
              <button
                onClick={() => handleTabClick('admin')}
                className={`px-3.5 py-2 rounded-craft text-xs font-semibold flex items-center gap-1.5 transition-all focus-ring ${
                  activeTab === 'admin'
                    ? 'bg-craft-secondary text-white shadow-craft-sm'
                    : 'text-craft-text hover:bg-craft-subtle'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.nav.adminPortal}</span>
              </button>
            )}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Switcher */}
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

          {/* AI Assistant Trigger */}
          <button
            onClick={onOpenChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-craft bg-craft-primary border border-craft-primary text-white text-xs font-semibold hover:bg-craft-primary-hover transition-all focus-ring shadow-craft-sm"
            title="Ask Multilingual Assistant"
            aria-label={t.nav.askSahayak}
          >
            <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
            <span className="hidden sm:inline">{t.nav.askSahayak}</span>
          </button>

          {/* Cart Icon */}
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
            <button
              onClick={() => handleTabClick('catalog')}
              className={`w-full text-left px-3 py-2 rounded-craft text-xs font-semibold ${
                activeTab === 'catalog' ? 'bg-craft-primary text-white' : 'text-craft-text hover:bg-craft-subtle'
              }`}
            >
              {t.nav.explore}
            </button>

            {currentUser?.role === 'ARTISAN' && (
              <button
                onClick={() => handleTabClick('artisan-studio')}
                className={`w-full text-left px-3 py-2 rounded-craft text-xs font-semibold flex items-center gap-2 ${
                  activeTab === 'artisan-studio' ? 'bg-craft-secondary text-white' : 'text-craft-text hover:bg-craft-subtle'
                }`}
              >
                <Paintbrush className="w-3.5 h-3.5" />
                <span>{t.nav.artisanStudio}</span>
              </button>
            )}

            {currentUser && (
              <button
                onClick={() => handleTabClick('orders')}
                className={`w-full text-left px-3 py-2 rounded-craft text-xs font-semibold flex items-center gap-2 ${
                  activeTab === 'orders' ? 'bg-craft-primary text-white' : 'text-craft-text hover:bg-craft-subtle'
                }`}
              >
                <PackageCheck className="w-3.5 h-3.5" />
                <span>{t.nav.myOrders}</span>
              </button>
            )}

            {currentUser?.role === 'ADMIN' && (
              <button
                onClick={() => handleTabClick('admin')}
                className={`w-full text-left px-3 py-2 rounded-craft text-xs font-semibold flex items-center gap-2 ${
                  activeTab === 'admin' ? 'bg-craft-secondary text-white' : 'text-craft-text hover:bg-craft-subtle'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.nav.adminPortal}</span>
              </button>
            )}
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
              <Button
                variant="primary"
                size="sm"
                className="w-full justify-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin?.();
                }}
              >
                <User className="w-3.5 h-3.5 mr-1" />
                <span>{t.nav.login}</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
