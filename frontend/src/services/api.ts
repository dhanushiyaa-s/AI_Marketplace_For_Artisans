const BACKEND_BASE = (import.meta as any).env?.VITE_BACKEND_URL || '/api';
const RAW_AI_BASE = String((import.meta as any).env?.VITE_AI_URL || '/ai-api').replace(/\/+$/, '');
// Production FastAPI routes are mounted below /api/v1. The local Vite proxy
// already adds that prefix for /ai-api, so only normalize absolute service URLs.
const AI_BASE = /^https?:\/\//i.test(RAW_AI_BASE)
  ? (RAW_AI_BASE.endsWith('/api/v1') ? RAW_AI_BASE : `${RAW_AI_BASE}/api/v1`)
  : RAW_AI_BASE;

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'ARTISAN' | 'ADMIN';
  phone?: string;
  artisanProfile?: {
    id: string;
    craftTitle?: string;
    bio: string;
    originalBio?: string | null;
    originalLanguage?: string | null;
    translatedBio?: string | null;
    enhancedBio?: string | null;
    region: string;
    state: string;
  };
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number | string;
  stockQuantity: number;
  originState: string;
  materials: string[];
  dimensions?: string;
  isSample?: boolean;
  status?: string;
  moderationStatus?: string;
  riskLevel?: string;
  riskScore?: number;
  moderationReasons?: string[];
  embedding?: { vectorData: number[]; dimensions: number; taskType?: string } | null;
  titleTranslations?: { en?: string; kn?: string; hi?: string } | null;
  descriptionTranslations?: { en?: string; kn?: string; hi?: string } | null;
  tagTranslations?: { en?: string[]; kn?: string[]; hi?: string[] } | null;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  artisan?: {
    id: string;
    craftTitle: string;
    region: string;
    state: string;
    isVerified?: boolean;
    user: {
      fullName: string;
      email: string;
    };
  };
  images?: {
    id: string;
    imageUrl: string;
    isPrimary: boolean;
  }[];
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    price: number | string;
    stockQuantity: number;
    originState: string;
    images?: { imageUrl: string }[];
  };
}

export interface Cart {
  id: string;
  items: CartItem[];
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number | string;
  subtotal: number | string;
  product: {
    id: string;
    title: string;
    originState: string;
    images?: { imageUrl: string }[];
  };
}

export interface Order {
  id: string;
  totalAmount: number | string;
  taxAmount: number | string;
  shippingAmount: number | string;
  status: string;
  shippingAddress: string;
  createdAt: string;
  items: OrderItem[];
  payment?: {
    status: string;
    transactionRef: string;
    amount: number | string;
  };
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  customer: {
    id: string;
    fullName: string;
  };
}

export interface ArtisanDashboardOrderToPack {
  orderId: string;
  orderShortId: string;
  productTitle: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  shippingAddress: string;
  status: string;
  createdAt: string;
}

export interface ArtisanDashboardStats {
  todaySales: number;
  todaySalesCount: number;
  weeklySales: number;
  totalRevenue: number;
  totalProducts: number;
  activeListingsCount: number;
  pendingReviewCount: number;
  ordersToPackCount: number;
  ordersToPack: ArtisanDashboardOrderToPack[];
  artisanName: string;
  region: string;
  state: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
}

export const isTokenValid = (token: string | null): boolean => {
  if (!token || typeof token !== 'string') return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    if (!payload || typeof payload !== 'object') return false;
    if (payload.exp && typeof payload.exp === 'number') {
      const nowSeconds = Math.floor(Date.now() / 1000);
      if (nowSeconds >= payload.exp) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
};

export const getToken = (): string | null => {
  const token = localStorage.getItem('kalakrit_token');
  if (!token) return null;
  if (!isTokenValid(token)) {
    clearAuthData();
    return null;
  }
  return token;
};

export const setAuthData = (token: string, user: User) => {
  localStorage.setItem('kalakrit_token', token);
  localStorage.setItem('kalakrit_user', JSON.stringify(user));
};

export const getStoredUser = (): User | null => {
  const token = localStorage.getItem('kalakrit_token');
  if (!token || !isTokenValid(token)) {
    clearAuthData();
    return null;
  }
  const u = localStorage.getItem('kalakrit_user');
  if (!u) return null;
  try {
    return JSON.parse(u);
  } catch {
    clearAuthData();
    return null;
  }
};

export const clearAuthData = () => {
  localStorage.removeItem('kalakrit_token');
  localStorage.removeItem('kalakrit_user');
};

const authHeaders = () => {
  const token = getToken();
  const lang = (typeof window !== 'undefined' && localStorage.getItem('kalakrit_pref_lang')) || 'en';
  return {
    'Content-Type': 'application/json',
    'Accept-Language': lang,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth
  async login(credentials: { email: string; password: string; expectedRole?: string }) {
    const res = await fetch(`${BACKEND_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    return res.json();
  },

  async googleLogin(data: { email: string; fullName?: string; avatarUrl?: string }) {
    const res = await fetch(`${BACKEND_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async registerCustomer(data: { email: string; password: string; fullName: string; phone?: string }) {
    const res = await fetch(`${BACKEND_BASE}/auth/register/customer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async registerArtisan(data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    craftTitle?: string;
    bio?: string;
    originalBio?: string;
    originalLanguage?: string;
    translatedBio?: string;
    enhancedBio?: string;
    region: string;
    state: string;
    languagesSpoken?: string[];
  }) {
    const res = await fetch(`${BACKEND_BASE}/auth/register/artisan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getPublicSettings(): Promise<{ gstRate: number; shippingFlatInr: number; shippingFreeThresholdInr: number } | null> {
    try {
      const res = await fetch(`${BACKEND_BASE}/settings/public`);
      const data = await res.json();
      if (data.success && data.data) {
        return data.data;
      }
    } catch {
      // Fallback
    }
    return null;
  },

  async getMe() {
    const res = await fetch(`${BACKEND_BASE}/auth/me`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  // Categories
  async getCategories() {
    try {
      const res = await fetch(`${BACKEND_BASE}/categories`);
      const data = await res.json();
      const list = Array.isArray(data.data) ? data.data : (data.data?.categories || []);
      return list;
    } catch {
      return [
        { id: 'cat-1', name: 'Channapatna Wooden Toys', slug: 'channapatna-toys' },
        { id: 'cat-2', name: 'Jaipur Blue Pottery', slug: 'jaipur-pottery' },
        { id: 'cat-3', name: 'Bidriware Metalcraft', slug: 'bidriware' },
        { id: 'cat-4', name: 'Madhubani Folk Paintings', slug: 'madhubani' },
        { id: 'cat-5', name: 'Kashmir Pashmina Shawls', slug: 'pashmina' },
      ];
    }
  },

  // Products
  async getProducts(params?: { category?: string; search?: string }) {
    try {
      const query = new URLSearchParams();
      // Load the complete curated catalogue (up to the backend's 50-item cap).
      // Semantic search ranks across all published products, so its returned IDs
      // must be mappable even when products are beyond the default first 12.
      query.append('limit', '50');
      if (params?.category) query.append('category', params.category);
      if (params?.search) query.append('search', params.search);
      const res = await fetch(`${BACKEND_BASE}/products?${query.toString()}`);
      const data = await res.json();
      return data.data?.products || [];
    } catch {
      return [];
    }
  },

  async getProductById(id: string) {
    const res = await fetch(`${BACKEND_BASE}/products/${id}`);
    const data = await res.json();
    return data.data?.product || data.data || null;
  },

  async semanticSearch(query: string, products: Product[]) {
    // Use the deployed commerce backend: it generates a RETRIEVAL_QUERY
    // embedding, ranks stored ProductEmbedding vectors, and asks Sahayak
    // to return only product IDs from that ranked catalogue.
    const res = await fetch(`${BACKEND_BASE}/chat`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        message: query,
        language: (localStorage.getItem('kalakrit_pref_lang') || 'en').slice(0, 2),
        conversation_history: [],
      }),
    });

    const raw = await res.text();
    let data: any;
    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      throw new Error(`Semantic search returned invalid JSON (HTTP ${res.status}).`);
    }
    if (!res.ok) {
      throw new Error(data?.error?.message || data?.detail || `Semantic search failed with status ${res.status}`);
    }
    if (!data) {
      throw new Error('Semantic search returned an empty response.');
    }

    const ids: string[] = Array.isArray(data.product_ids) ? data.product_ids : [];
    const byId = new Map(products.map((product) => [product.id, product]));
    const results = ids.map((id) => byId.get(id)).filter(Boolean) as Product[];
    return {
      success: true,
      results,
      reply: data.reply || '',
      intent: null,
    };
  },

  async createProduct(productData: {
    title: string;
    description: string;
    price: number;
    stockQuantity: number;
    categoryId: string;
    materials: string[];
    originState: string;
    dimensions?: string;
    imageUrl?: string;
    imageBase64?: string;
  }) {
    const res = await fetch(`${BACKEND_BASE}/products`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(productData),
    });
    return res.json();
  },

  async updateProduct(productId: string, updateData: Record<string, any>) {
    const res = await fetch(`${BACKEND_BASE}/products/${productId}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(updateData),
    });
    return res.json();
  },

  async uploadProductImage(productId: string, file: File) {
    const token = getToken();
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`${BACKEND_BASE}/products/${productId}/images`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });
    return res.json();
  },

  // Reviews
  async getProductReviews(productId: string) {
    try {
      const res = await fetch(`${BACKEND_BASE}/products/${productId}/reviews`);
      const data = await res.json();
      return {
        reviews: (data.data?.reviews || []) as Review[],
        stats: data.data?.stats || { count: 0, averageRating: 0 },
      };
    } catch {
      return { reviews: [], stats: { count: 0, averageRating: 0 } };
    }
  },

  async submitReview(productId: string, rating: number, comment: string) {
    const res = await fetch(`${BACKEND_BASE}/products/${productId}/reviews`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ rating, comment }),
    });
    return res.json();
  },

  // Cart
  async getCart() {
    const res = await fetch(`${BACKEND_BASE}/cart`, {
      headers: authHeaders(),
    });
    const data = await res.json();
    return (data.data?.cart || { items: [] }) as Cart;
  },

  async addToCart(productId: string, quantity = 1) {
    const res = await fetch(`${BACKEND_BASE}/cart/items`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ productId, quantity }),
    });
    return res.json();
  },

  async updateCartItem(itemId: string, quantity: number) {
    const res = await fetch(`${BACKEND_BASE}/cart/items/${itemId}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ quantity }),
    });
    return res.json();
  },

  async removeCartItem(itemId: string) {
    const res = await fetch(`${BACKEND_BASE}/cart/items/${itemId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return res.json();
  },

  async createOrder(items: { productId: string; quantity: number }[], shippingAddress: string, paymentMethod?: string) {
    const res = await fetch(`${BACKEND_BASE}/orders`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ items, shippingAddress, paymentMethod }),
    });
    return res.json();
  },

  async verifyCashfreePayment(payload: { orderId: string; cashfreeOrderId: string }) {
    const res = await fetch(`${BACKEND_BASE}/orders/verify-cashfree`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  async getMyOrders() {
    const res = await fetch(`${BACKEND_BASE}/orders`, {
      headers: authHeaders(),
    });
    const data = await res.json();
    return (data.data?.orders || []) as Order[];
  },

  // Category Pricing Stats & Config
  async getPricingConfig() {
    try {
      const res = await fetch(`${BACKEND_BASE}/categories/pricing-config`);
      const data = await res.json();
      return (data.data || { labourRateInr: undefined }) as { labourRateInr: number };
    } catch {
      return { labourRateInr: undefined };
    }
  },

  async getCategoryPriceStats(categoryIdOrSlug: string) {
    try {
      const res = await fetch(`${BACKEND_BASE}/categories/${encodeURIComponent(categoryIdOrSlug)}/price-stats`);
      const data = await res.json();
      return (data.data || { insufficient_data: true, count: 0 }) as {
        insufficient_data: boolean;
        count: number;
        category?: { id: string; name: string; slug: string };
        median?: number;
        q1?: number;
        q3?: number;
        iqr?: number;
        min?: number;
        max?: number;
        labourRateInr?: number;
      };
    } catch {
      return { insufficient_data: true, count: 0 };
    }
  },

  // Wishlist
  async getWishlist() {
    try {
      const res = await fetch(`${BACKEND_BASE}/wishlist`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      return (data.data?.items || []) as Array<{ id: string; productId: string; product: Product }>;
    } catch {
      return [];
    }
  },

  async addToWishlist(productId: string) {
    const res = await fetch(`${BACKEND_BASE}/wishlist/${productId}`, {
      method: 'POST',
      headers: authHeaders(),
    });
    return res.json();
  },

  async removeFromWishlist(productId: string) {
    const res = await fetch(`${BACKEND_BASE}/wishlist/${productId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return res.json();
  },

  // Artisan Dashboard Analytics
  async getArtisanDashboardStats(): Promise<ArtisanDashboardStats | null> {
    try {
      const res = await fetch(`${BACKEND_BASE}/artisan/dashboard-stats`, {
        headers: authHeaders(),
      });
      if (!res.ok) return null;
      const json = await res.json();
      return (json.data || null) as ArtisanDashboardStats | null;
    } catch {
      return null;
    }
  },

  async getArtisanProducts(): Promise<Product[]> {
    try {
      const res = await fetch(`${BACKEND_BASE}/artisan/products`, {
        headers: authHeaders(),
      });
      if (!res.ok) return [];
      const json = await res.json();
      return (json.data?.products || []) as Product[];
    } catch {
      return [];
    }
  },

  // Notifications
  async getNotifications(limit: number = 20, offset: number = 0) {
    try {
      const res = await fetch(`${BACKEND_BASE}/notifications?limit=${limit}&offset=${offset}`, {
        headers: authHeaders(),
      });
      if (!res.ok) return { notifications: [] as AppNotification[], total: 0, unreadCount: 0 };
      const json = await res.json();
      return json.data as { notifications: AppNotification[]; total: number; unreadCount: number };
    } catch {
      return { notifications: [] as AppNotification[], total: 0, unreadCount: 0 };
    }
  },

  async getUnreadNotificationCount() {
    try {
      const res = await fetch(`${BACKEND_BASE}/notifications/unread-count`, {
        headers: authHeaders(),
      });
      if (!res.ok) return 0;
      const json = await res.json();
      return (json.data?.unreadCount || 0) as number;
    } catch {
      return 0;
    }
  },

  async markNotificationAsRead(id: string) {
    try {
      const res = await fetch(`${BACKEND_BASE}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: authHeaders(),
      });
      return res.json();
    } catch {
      return { success: false };
    }
  },

  async markAllNotificationsAsRead() {
    try {
      const res = await fetch(`${BACKEND_BASE}/notifications/read-all`, {
        method: 'PATCH',
        headers: authHeaders(),
      });
      return res.json();
    } catch {
      return { success: false };
    }
  },

  // AI Services
  async enhanceDescription(payload: {
    raw_notes: string;
    craft_title: string;
    category?: string;
    materials?: string[];
    origin_state?: string;
    language?: string;
  }) {
    const res = await fetch(`${AI_BASE}/ai/enhance-description`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`AI enhancement request failed with status ${res.status}`);
    }
    return await res.json();
  },

  async generateTags(payload: {
    title: string;
    description: string;
    category?: string;
    materials?: string[];
  }) {
    const res = await fetch(`${AI_BASE}/ai/generate-tags`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`AI tag generation request failed with status ${res.status}`);
    }
    return await res.json();
  },

  async chatSahayak(message: string, language: 'en' | 'kn' | 'hi', conversation_history: { role: string; content: string }[] = []) {
    const res = await fetch(`${BACKEND_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language, conversation_history }),
    });
    if (!res.ok) {
      throw new Error(`AI assistant service returned status ${res.status}`);
    }
    return await res.json();
  },

  async qualityCheck(imageBase64: string, language: 'en' | 'kn' | 'hi' = 'en', title?: string) {
    const res = await fetch(`${BACKEND_BASE}/products/vision-check`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ image_base64: imageBase64, language, title: title || '' }),
    });
    if (!res.ok) {
      const errorBody = await res.json().catch(() => ({}));
      throw new Error(errorBody?.error?.message || errorBody?.detail || `Vision quality check failed with status ${res.status}`);
    }
    return await res.json();
  },

  async transcribeAudio(audioBase64: string, mimeType: string = 'audio/webm', language: string = 'en') {
    const res = await fetch(`${AI_BASE}/ai/transcribe-audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audio_base64: audioBase64, mime_type: mimeType, language }),
    });
    if (!res.ok) {
      throw new Error(`Audio transcription failed with status ${res.status}`);
    }
    return await res.json();
  },

  async listingFromVoice(payload: {
    audio_base64?: string;
    text_input?: string;
    image_base64?: string;
    category?: string;
    ui_language?: string;
  }) {
    const res = await fetch(`${AI_BASE}/ai/listing-from-voice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Voice listing generation failed with status ${res.status}`);
    }
    return await res.json();
  },

  async estimatePricing(payload: {
    category: string;
    materials: string[];
    crafting_hours: number;
    size: string;
    cost_plus_base: number;
    similar_products?: any[];
    language?: string;
  }) {
    const res = await fetch(`${AI_BASE}/ai/estimate-pricing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Pricing estimation failed with status ${res.status}`);
    }
    return await res.json();
  },

  async multilingualElevation(payload: {
    raw_notes: string;
    craft_title: string;
    category?: string;
    materials?: string[];
    origin_state?: string;
    artisan_language?: string;
  }) {
    const requestBody = JSON.stringify(payload);
    let lastError: Error | null = null;
    // Render Free instances may be waking from sleep; retry one empty/transient response.
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await fetch(`${AI_BASE}/ai/multilingual-elevation`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestBody,
        });
        const body = await res.text();
        if (!res.ok) throw new Error(`Multilingual elevation failed (${res.status}): ${body.slice(0, 240)}`);
        if (!body.trim()) throw new Error('AI story service returned an empty response.');
        const parsed = JSON.parse(body);
        if (!parsed?.translations?.en || !parsed?.translations?.kn || !parsed?.translations?.hi) {
          throw new Error('AI story service returned incomplete language content.');
        }
        return parsed;
      } catch (error: any) {
        lastError = error instanceof Error ? error : new Error('AI story generation failed.');
        if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 1200));
      }
    }
    throw new Error(`${lastError?.message || 'AI story generation failed.'} Your product details are preserved; please retry.`);
  },

  async enhanceArtisanBio(payload: { bio: string; input_language?: string }) {
    const res = await fetch(`${AI_BASE}/ai/enhance-artisan-bio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Artisan bio enhancement failed with status ${res.status}`);
    }
    return await res.json();
  },

  async translateText(payload: { text: string; target_language?: string; source_language?: string }) {
    const res = await fetch(`${AI_BASE}/ai/translate-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Text translation failed with status ${res.status}`);
    }
    return await res.json();
  },

  async enhanceCraftNotes(payload: { notes: string; input_language?: string }) {
    // The AI app mounts its router under both /api/v1 and /api/v1/ai.
    // Try both registered route shapes because older Render deployments may
    // still expose the alternate prefix while a deploy is rolling out.
    const base = AI_BASE.replace(/\\/+$/, '');
    const candidates = [
      `${base}/ai/enhance-craft-notes`,
      `${base}/ai/ai/enhance-craft-notes`,
      `${base}/enhance-craft-notes`,
    ];
    let lastError = 'AI service did not return a response.';
    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload),
        });
        const body = await res.text();
        if (!res.ok) {
          lastError = `Craft notes enhancement failed (${res.status}): ${body.slice(0, 180)}`;
          continue;
        }
        if (!body.trim()) {
          lastError = `AI endpoint returned an empty response (${res.status}) at ${url}`;
          continue;
        }
        try {
          const parsed = JSON.parse(body);
          if (parsed?.translated_text || parsed?.enhanced_text) return parsed;
          lastError = 'AI endpoint returned JSON without translated or enhanced text.';
        } catch {
          lastError = 'AI endpoint returned an invalid JSON response.';
        }
      } catch (error) {
        lastError = error instanceof Error ? error.message : 'Network error calling AI service.';
      }
    }
    throw new Error(lastError + ' Your notes are preserved; please retry.');
  },

  // Admin Endpoints
  async getAdminStats() {
    try {
      const res = await fetch(`${BACKEND_BASE}/admin/stats`, { headers: authHeaders() });
      const data = await res.json();
      return (
        data.data?.stats || {
          totalArtisans: 0,
          verifiedArtisans: 0,
          totalProducts: 0,
          totalOrders: 0,
          gmv: 0,
          totalCustomers: 0,
          weeklyGmv: [],
          topProducts: [],
        }
      );
    } catch {
      return {
        totalArtisans: 0,
        verifiedArtisans: 0,
        totalProducts: 0,
        totalOrders: 0,
        gmv: 0,
        totalCustomers: 0,
        weeklyGmv: [],
        topProducts: [],
      };
    }
  },

  async getAdminArtisans() {
    try {
      const res = await fetch(`${BACKEND_BASE}/admin/artisans`, { headers: authHeaders() });
      const data = await res.json();
      return data.data?.artisans || [];
    } catch {
      return [];
    }
  },

  async verifyArtisan(id: string, isVerified: boolean) {
    const res = await fetch(`${BACKEND_BASE}/admin/artisans/${id}/verify`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isVerified }),
    });
    return res.json();
  },

  async getAdminProducts() {
    try {
      const res = await fetch(`${BACKEND_BASE}/admin/products`, { headers: authHeaders() });
      const data = await res.json();
      return data.data?.products || [];
    } catch {
      return [];
    }
  },

  async updateProductStatus(id: string, status: string) {
    const res = await fetch(`${BACKEND_BASE}/admin/products/${id}/status`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  async getAdminReviews() {
    try {
      const res = await fetch(`${BACKEND_BASE}/admin/reviews`, { headers: authHeaders() });
      const data = await res.json();
      return data.data?.reviews || [];
    } catch {
      return [];
    }
  },

  async moderateReview(id: string, isApproved: boolean) {
    const res = await fetch(`${BACKEND_BASE}/admin/reviews/${id}/approve`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isApproved }),
    });
    return res.json();
  },

  // Automated Trust & Safety Exception Governance Endpoints
  async getAdminExceptions() {
    try {
      const res = await fetch(`${BACKEND_BASE}/admin/exceptions`, { headers: authHeaders() });
      const data = await res.json();
      return (
        data.data || {
          summary: { totalExceptions: 0, productCount: 0, artisanCount: 0, reviewCount: 0, reportCount: 0 },
          exceptions: { products: [], artisans: [], reviews: [], reports: [] },
        }
      );
    } catch {
      return {
        summary: { totalExceptions: 0, productCount: 0, artisanCount: 0, reviewCount: 0, reportCount: 0 },
        exceptions: { products: [], artisans: [], reviews: [], reports: [] },
      };
    }
  },

  async getModerationLogs(targetType?: string) {
    try {
      const query = targetType ? `?targetType=${encodeURIComponent(targetType)}` : '';
      const res = await fetch(`${BACKEND_BASE}/admin/moderation-logs${query}`, { headers: authHeaders() });
      const data = await res.json();
      return data.data?.logs || [];
    } catch {
      return [];
    }
  },

  async moderateProduct(id: string, action: 'APPROVE' | 'REJECT' | 'ARCHIVE', notes?: string) {
    const res = await fetch(`${BACKEND_BASE}/admin/products/${id}/moderate`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ action, notes }),
    });
    return res.json();
  },

  async moderateArtisan(id: string, action: 'VERIFY' | 'REQUEST_INFO' | 'SUSPEND', notes?: string) {
    const res = await fetch(`${BACKEND_BASE}/admin/artisans/${id}/moderate`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ action, notes }),
    });
    return res.json();
  },

  async resolveReport(id: string, action: 'RESOLVE' | 'DISMISS', notes?: string) {
    const res = await fetch(`${BACKEND_BASE}/admin/reports/${id}/resolve`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ action, notes }),
    });
    return res.json();
  },

  async submitReport(targetType: 'PRODUCT' | 'ARTISAN' | 'REVIEW', targetId: string, reason: string, details?: string) {
    const res = await fetch(`${BACKEND_BASE}/reports`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ targetType, targetId, reason, details }),
    });
    return res.json();
  },

  async getAdminSettings(): Promise<Record<string, string>> {
    try {
      const res = await fetch(BACKEND_BASE + '/admin/settings', { headers: authHeaders() });
      const data = await res.json();
      return data.data || {};
    } catch {
      return {};
    }
  },

  async updateAdminSetting(key: string, value: string): Promise<{ success: boolean; data?: any }> {
    const res = await fetch(BACKEND_BASE + '/admin/settings/' + key, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ value }),
    });
    return res.json();
  },

  async getAdminAiUsage(): Promise<any> {
    try {
      const res = await fetch(BACKEND_BASE + '/admin/ai-usage', { headers: authHeaders() });
      const data = await res.json();
      return data.data || null;
    } catch {
      return null;
    }
  },

};
