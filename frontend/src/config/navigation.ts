export type UserRole = 'CUSTOMER' | 'ARTISAN' | 'ADMIN';

export interface NavItemConfig {
  id: string;
  tab: 'catalog' | 'artisan-studio' | 'orders' | 'admin';
  path: string;
  labelKey: string;
  defaultLabel: string;
  icon?: string;
}

export interface RoleCapabilities {
  canBrowse: boolean;
  canUseCart: boolean;
  canUseWishlist: boolean;
  canViewMyOrders: boolean; // Customer purchase history
  canAccessStudio: boolean; // Artisan studio & dashboard
  canAccessAdmin: boolean;  // Admin governance portal
  canUseSahayak: boolean;
  canWriteReviews: boolean;
  defaultLandingRoute: string;
  navItems: NavItemConfig[];
}

export const ROLE_NAVIGATION_MATRIX: Record<UserRole | 'GUEST', RoleCapabilities> = {
  GUEST: {
    canBrowse: true,
    canUseCart: false,
    canUseWishlist: false,
    canViewMyOrders: false,
    canAccessStudio: false,
    canAccessAdmin: false,
    canUseSahayak: true,
    canWriteReviews: false,
    defaultLandingRoute: '/',
    navItems: [
      { id: 'explore', tab: 'catalog', path: '/', labelKey: 'explore', defaultLabel: 'Explore Crafts' },
    ],
  },
  CUSTOMER: {
    canBrowse: true,
    canUseCart: true,
    canUseWishlist: true,
    canViewMyOrders: true,
    canAccessStudio: false,
    canAccessAdmin: false,
    canUseSahayak: true,
    canWriteReviews: true,
    defaultLandingRoute: '/marketplace',
    navItems: [
      { id: 'marketplace', tab: 'catalog', path: '/marketplace', labelKey: 'marketplace', defaultLabel: 'Marketplace' },
      { id: 'my-orders', tab: 'orders', path: '/orders', labelKey: 'myOrders', defaultLabel: 'My Orders', icon: 'PackageCheck' },
      { id: 'wishlist', tab: 'catalog', path: '/wishlist', labelKey: 'wishlist', defaultLabel: 'Wishlist', icon: 'Heart' },
    ],
  },
  ARTISAN: {
    canBrowse: true,
    canUseCart: false,
    canUseWishlist: false,
    canViewMyOrders: false, // Artisans must NEVER see customer purchase orders
    canAccessStudio: true,
    canAccessAdmin: false,
    canUseSahayak: true,
    canWriteReviews: false,
    defaultLandingRoute: '/artisan/dashboard',
    navItems: [
      { id: 'studio', tab: 'artisan-studio', path: '/artisan', labelKey: 'artisanStudio', defaultLabel: 'Artisan Studio', icon: 'Paintbrush' },
      { id: 'explore', tab: 'catalog', path: '/marketplace', labelKey: 'explore', defaultLabel: 'Explore Crafts' },
    ],
  },
  ADMIN: {
    canBrowse: false,
    canUseCart: false,
    canUseWishlist: false,
    canViewMyOrders: false,
    canAccessStudio: false,
    canAccessAdmin: true,
    canUseSahayak: false,
    canWriteReviews: false,
    defaultLandingRoute: '/admin',
    navItems: [
      { id: 'admin-portal', tab: 'admin', path: '/admin', labelKey: 'adminPortal', defaultLabel: 'Admin Portal', icon: 'ShieldCheck' },
    ],
  },
};

export const getRoleCapabilities = (role?: string | null): RoleCapabilities => {
  if (!role) return ROLE_NAVIGATION_MATRIX.GUEST;
  if (role === 'CUSTOMER') return ROLE_NAVIGATION_MATRIX.CUSTOMER;
  if (role === 'ARTISAN') return ROLE_NAVIGATION_MATRIX.ARTISAN;
  if (role === 'ADMIN') return ROLE_NAVIGATION_MATRIX.ADMIN;
  return ROLE_NAVIGATION_MATRIX.GUEST;
};

