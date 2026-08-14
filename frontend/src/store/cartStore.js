import { create } from 'zustand';

const useCartStore = create((set, get) => ({
  cartItems: JSON.parse(localStorage.getItem('cartItems')) || [],
  
  addToCart: (product) => {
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
          image: product.images[0],
          qty: 1,
          artisan: product.artisan._id || product.artisan,
          stock: product.stock
        }
      ];
    }
    
    localStorage.setItem('cartItems', JSON.stringify(newItems));
    set({ cartItems: newItems });
  },

  removeFromCart: (productId) => {
    const newItems = get().cartItems.filter((x) => x.product !== productId);
    localStorage.setItem('cartItems', JSON.stringify(newItems));
    set({ cartItems: newItems });
  },

  increaseQty: (productId) => {
    const newItems = get().cartItems.map((item) => {
      if (item.product === productId) {
        const nextQty = item.qty + 1;
        return nextQty <= item.stock ? { ...item, qty: nextQty } : item;
      }
      return item;
    });
    localStorage.setItem('cartItems', JSON.stringify(newItems));
    set({ cartItems: newItems });
  },

  decreaseQty: (productId) => {
    const newItems = get().cartItems.map((item) => {
      if (item.product === productId) {
        const nextQty = item.qty - 1;
        return nextQty > 0 ? { ...item, qty: nextQty } : item;
      }
      return item;
    });
    localStorage.setItem('cartItems', JSON.stringify(newItems));
    set({ cartItems: newItems });
  },

  clearCart: () => {
    localStorage.removeItem('cartItems');
    set({ cartItems: [] });
  }
}));

export default useCartStore;
