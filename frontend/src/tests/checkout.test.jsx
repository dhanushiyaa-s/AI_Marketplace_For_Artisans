import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import Checkout from '../pages/Checkout';

// Mock react-router useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

// Mock Zustand cartStore with items
vi.mock('../store/cartStore', () => ({
  default: (selector) => {
    const store = {
      cartItems: [
        { product: 'p1', name: 'Terracotta Vase', price: 1500, qty: 1, image: '', stock: 5, artisan: 'a1' }
      ],
      clearCart: vi.fn().mockResolvedValue(true)
    };
    return selector(store);
  }
}));

// Mock the API client
vi.mock('../services/api', () => ({
  createOrder: vi.fn().mockResolvedValue({ success: true }),
}));

describe('Checkout Component Tests', () => {
  it('should render order summary and correctly compute cost breakdown', () => {
    render(<Checkout />);
    
    // Subtotal = 1500
    // GST (5%) = 75
    // Shipping (<2000) = 150
    // Total = 1725
    expect(screen.getByText(/₹1500/)).toBeDefined();
    expect(screen.getByText(/₹75/)).toBeDefined();
    expect(screen.getByText(/₹150/)).toBeDefined();
    expect(screen.getByText(/₹1725/)).toBeDefined();
  });

  it('should enable form inputs for shipping address', () => {
    render(<Checkout />);
    
    const streetInput = screen.getByPlaceholderText(/e.g. 104 Johari Bazaar/i);
    const cityInput = screen.getByPlaceholderText(/Jaipur/i);
    const stateInput = screen.getByPlaceholderText(/Rajasthan/i);
    const pinInput = screen.getByPlaceholderText(/302003/i);

    fireEvent.change(streetInput, { target: { value: '123 MG Road' } });
    fireEvent.change(cityInput, { target: { value: 'Bangalore' } });
    fireEvent.change(stateInput, { target: { value: 'Karnataka' } });
    fireEvent.change(pinInput, { target: { value: '560001' } });

    expect(streetInput.value).toBe('123 MG Road');
    expect(cityInput.value).toBe('Bangalore');
    expect(stateInput.value).toBe('Karnataka');
    expect(pinInput.value).toBe('560001');
  });
});
