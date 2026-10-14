const BACKEND_BASE = 'http://localhost:5000/api';
const AI_BASE = 'http://localhost:8000/api/v1';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'ARTISAN' | 'ADMIN';
  phone?: string;
  artisanProfile?: {
    id: string;
    craftTitle: string;
    bio: string;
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

export const getToken = (): string | null => {
  return localStorage.getItem('kalakrit_token');
};

export const setAuthData = (token: string, user: User) => {
  localStorage.setItem('kalakrit_token', token);
  localStorage.setItem('kalakrit_user', JSON.stringify(user));
};

export const getStoredUser = (): User | null => {
  const u = localStorage.getItem('kalakrit_user');
  return u ? JSON.parse(u) : null;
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
  async login(credentials: { email: string; password: string }) {
    const res = await fetch(`${BACKEND_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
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
    craftTitle: string;
    bio: string;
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
    const res = await fetch(`${AI_BASE}/ai/semantic-search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, products }),
    });
    if (!res.ok) {
      throw new Error(`Gemini multilingual semantic search failed with status ${res.status}`);
    }
    return await res.json();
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
  }) {
    const res = await fetch(`${BACKEND_BASE}/products`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(productData),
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

  async createOrder(items: { productId: string; quantity: number }[], shippingAddress: string) {
    const res = await fetch(`${BACKEND_BASE}/orders`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ items, shippingAddress }),
    });
    return res.json();
  },

  async verifyRazorpayPayment(payload: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const res = await fetch(`${BACKEND_BASE}/orders/verify-razorpay`, {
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
    const res = await fetch(`${AI_BASE}/ai/quality-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image_base64: imageBase64, language, title: title || '' }),
    });
    if (!res.ok) {
      throw new Error(`Vision quality check failed with status ${res.status}`);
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
    const res = await fetch(`${AI_BASE}/ai/multilingual-elevation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Multilingual elevation failed with status ${res.status}`);
    }
    return await res.json();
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
};
