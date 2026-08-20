import { create } from 'zustand';
import api from '../services/api';

const useCartStore = create((set, get) => ({
  cartItems: JSON.parse(localStorage.getItem('cartItems')) || [],
  
  syncCart: async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const res = await api.get('/cart');
      if (res.success && res.data) {
        // Map backend structure to frontend structure
        const backendItems = res.data.items.map(item => {
          const prod = item.product;
          if (!prod) return null;
          return {
            product: prod._id,
            name: prod.title,
            price: prod.price,
            image: prod.images && prod.images[0] ? prod.images[0] : '',
            qty: item.qty,
            stock: prod.stock,
            artisan: prod.artisan
          };
        }).filter(Boolean);

        // Merge local items into backend if any exist locally
        const localItems = get().cartItems;
        let mergedItems = [...backendItems];

        for (const localItem of localItems) {
          const exists = mergedItems.find(x => x.product === localItem.product);
          if (!exists) {
            try {
              await api.post('/cart', { productId: localItem.product, qty: localItem.qty });
              mergedItems.push(localItem);
            } catch (err) {
              console.error('Error syncing local item to backend:', err);
            }
          }
        }

        localStorage.setItem('cartItems', JSON.stringify(mergedItems));
        set({ cartItems: mergedItems });
      }
    } catch (err) {
      console.error('Failed to sync cart:', err);
    }
  },

  addToCart: async (product) => {
    const items = get().cartItems;
    const existItem = items.find((x) => x.product === product._id);
    
    let newItems;
    if (existItem) {
      newItems = items.map((x) =>
        x.product === product._id ? { ...x, qty: x.qty + 1 } : x
      );
    } else {
      newItems = [
        ...items,
        {
          product: product._id,
          name: product.title,
          price: product.price,
          image: product.images && product.images[0] ? product.images[0] : '',
          qty: 1,
          artisan: product.artisan._id || product.artisan,
          stock: product.stock
        }
      ];
    }
    
    localStorage.setItem('cartItems', JSON.stringify(newItems));
    set({ cartItems: newItems });

    // Sync to backend if logged in
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await api.post('/cart', { productId: product._id, qty: 1 });
      } catch (err) {
        console.error('Failed to sync addToCart to backend:', err);
      }
    }
  },

  removeFromCart: async (productId) => {
    const newItems = get().cartItems.filter((x) => x.product !== productId);
    localStorage.setItem('cartItems', JSON.stringify(newItems));
    set({ cartItems: newItems });

    // Sync to backend if logged in
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await api.delete(`/cart/${productId}`);
      } catch (err) {
        console.error('Failed to sync removeFromCart to backend:', err);
      }
    }
  },

  increaseQty: async (productId) => {
    let targetItem = null;
    const newItems = get().cartItems.map((item) => {
      if (item.product === productId) {
        const nextQty = item.qty + 1;
        if (nextQty <= item.stock) {
          targetItem = { ...item, qty: nextQty };
          return targetItem;
        }
      }
      return item;
    });

    if (targetItem) {
      localStorage.setItem('cartItems', JSON.stringify(newItems));
      set({ cartItems: newItems });

      // Sync to backend if logged in
      const token = localStorage.getItem('token');
      if (token) {
        try {
          await api.put(`/cart/${productId}`, { qty: targetItem.qty });
        } catch (err) {
          console.error('Failed to sync increaseQty to backend:', err);
        }
      }
    }
  },

  decreaseQty: async (productId) => {
    let targetItem = null;
    const newItems = get().cartItems.map((item) => {
      if (item.product === productId) {
        const nextQty = item.qty - 1;
        if (nextQty > 0) {
          targetItem = { ...item, qty: nextQty };
          return targetItem;
        }
      }
      return item;
    });

    if (targetItem) {
      localStorage.setItem('cartItems', JSON.stringify(newItems));
      set({ cartItems: newItems });

      // Sync to backend if logged in
      const token = localStorage.getItem('token');
      if (token) {
        try {
          await api.put(`/cart/${productId}`, { qty: targetItem.qty });
        } catch (err) {
          console.error('Failed to sync decreaseQty to backend:', err);
        }
      }
    }
  },

  clearCart: async () => {
    localStorage.removeItem('cartItems');
    set({ cartItems: [] });

    // Sync to backend if logged in
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await api.delete('/cart');
      } catch (err) {
        console.error('Failed to sync clearCart to backend:', err);
      }
    }
  }
}));

export default useCartStore;
