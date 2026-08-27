import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getCategories = async () => {
  const res = await api.get('/categories');
  return res.data;
};

export const getProducts = async (params = {}) => {
  const res = await api.get('/products', { params });
  return res.data;
};

export const getProduct = async (id) => {
  const res = await api.get(`/products/${id}`);
  return res.data;
};

export const createProduct = async (productData) => {
  const res = await api.post('/products', productData);
  return res.data;
};

export const updateProduct = async (id, productData) => {
  const res = await api.put(`/products/${id}`, productData);
  return res.data;
};

export const deleteProduct = async (id) => {
  const res = await api.delete(`/products/${id}`);
  return res.data;
};

export const createOrder = async (orderData) => {
  const res = await api.post('/orders', orderData);
  return res.data;
};

export const getMyOrders = async () => {
  const res = await api.get('/orders/my');
  return res.data;
};

export const getArtisanOrders = async () => {
  const res = await api.get('/orders/artisan');
  return res.data;
};

export const updateOrderStatus = async (id, status) => {
  const res = await api.put(`/orders/${id}/status`, { status });
  return res.data;
};

export const chatWithAI = async (message, language) => {
  const res = await api.post('/ai/chat', { message, language });
  return res.data;
};

export const enhanceDescription = async (raw_english) => {
  const res = await api.post('/ai/enhance-description', { raw_english });
  return res.data;
};

export const translateText = async (text, source_language, target_language = 'en') => {
  const res = await api.post('/ai/translate', { text, source_language, target_language });
  return res.data;
};

export const speechToText = async (formData) => {
  const res = await api.post('/ai/speech-to-text', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const textToSpeech = async (text, language) => {
  const res = await api.post('/ai/text-to-speech', { text, language }, { responseType: 'blob' });
  return res.data;
};

export const getSimilarProducts = async (product_text, candidates) => {
  const res = await api.post('/ai/similar-products', { product_text, candidates });
  return res.data;
};

export const semanticSearch = async (query, candidates) => {
  const res = await api.post('/ai/semantic-search', { query, candidates });
  return res.data;
};

export const generateTags = async (title, description, materials) => {
  const res = await api.post('/ai/generate-tags', { title, description, materials });
  return res.data;
};

export const createPaymentIntent = async (amount) => {
  const res = await api.post('/payments/create-payment-intent', { amount });
  return res.data;
};

export default api;
