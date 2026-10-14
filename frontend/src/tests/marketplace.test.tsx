import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ProductCatalog } from '../components/marketplace/ProductCatalog';
import { CartDrawer } from '../components/marketplace/CartDrawer';
import { ProductDetailModal } from '../components/marketplace/ProductDetailModal';
import type { Product } from '../services/api';

const mockProduct: Product = {
  id: 'test-p1',
  title: 'Channapatna Wooden Toy Horse',
  description: 'Pure Wrightia tinctoria wood horse turned on lathe with organic lacquer.',
  price: 1500,
  stockQuantity: 8,
  originState: 'Karnataka',
  materials: ['Wood', 'Vegetable Dyes'],
  category: { id: 'c1', name: 'Wooden Toys', slug: 'wooden-toys' },
  artisan: {
    id: 'a1',
    craftTitle: 'Toy Master',
    region: 'Channapatna',
    state: 'Karnataka',
    user: { fullName: 'Basavaraj', email: 'basa@kalakrit.in' },
  },
};

describe('Marketplace Components', () => {
  it('renders ProductCatalog with search and category filters', async () => {
    const handleSelect = vi.fn();
    const handleAdd = vi.fn();

    render(
      <ProductCatalog
        onSelectProduct={handleSelect}
        onAddToCart={handleAdd}
      />
    );

    expect(screen.getByPlaceholderText(/Search by craft/i)).toBeDefined();
    expect(screen.getByText(/Gemini Semantic Search/i)).toBeDefined();
  });

  it('renders ProductDetailModal with craft details and artisan attribution', () => {
    const handleClose = vi.fn();
    const handleAdd = vi.fn();

    render(
      <ProductDetailModal
        product={mockProduct}
        onClose={handleClose}
        onAddToCart={handleAdd}
        currentUser={{ role: 'CUSTOMER', fullName: 'Ananya' }}
      />
    );

    expect(screen.getByText('Channapatna Wooden Toy Horse')).toBeDefined();
    expect(screen.getByText('Basavaraj')).toBeDefined();
    expect(screen.getAllByText(/Karnataka/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Add to Shopping Cart/i)).toBeDefined();
  });

  it('calculates CartDrawer subtotal, 5% GST and handles checkout flow', () => {
    const handleClose = vi.fn();
    const handleUpdate = vi.fn();
    const handleRemove = vi.fn();
    const handleSuccess = vi.fn();

    render(
      <CartDrawer
        isOpen={true}
        onClose={handleClose}
        items={[{ product: mockProduct, quantity: 2 }]}
        currentUser={{ id: 'u1', email: 'patron@kalakrit.in', fullName: 'Ananya Sharma', role: 'CUSTOMER' }}
        onUpdateQuantity={handleUpdate}
        onRemoveItem={handleRemove}
        onOrderSuccess={handleSuccess}
      />
    );

    expect(screen.getByText(/Artisan Shopping Cart/i)).toBeDefined();
    // Subtotal 2 * 1500 = 3000
    expect(screen.getByText(/₹3,000/i)).toBeDefined();
    // 5% GST = 150
    expect(screen.getByText(/₹150/i)).toBeDefined();
    // Free shipping since > 1000
    expect(screen.getByText('FREE')).toBeDefined();
    expect(screen.getByText(/Confirm & Place Order/i)).toBeDefined();
  });

  it('prompts unauthenticated guests to sign in before checkout', () => {
    const handleClose = vi.fn();
    const handleRequireLogin = vi.fn();

    render(
      <CartDrawer
        isOpen={true}
        onClose={handleClose}
        items={[{ product: mockProduct, quantity: 1 }]}
        currentUser={null}
        onRequireLogin={handleRequireLogin}
        onUpdateQuantity={vi.fn()}
        onRemoveItem={vi.fn()}
        onOrderSuccess={vi.fn()}
      />
    );

    expect(screen.getByText(/Sign In as Patron to Checkout/i)).toBeDefined();
  });

  it('handles Razorpay dismiss and failure gracefully with translated messages', async () => {
    const { api } = await import('../services/api');
    vi.spyOn(api, 'createOrder').mockResolvedValue({
      success: true,
      data: {
        order: { id: 'order-rzp-1', status: 'PENDING', totalAmount: '1500' },
        razorpay: {
          keyId: 'rzp_test_sample',
          orderId: 'order_rzp_gateway_1',
          amount: 150000,
          currency: 'INR',
        },
      },
    } as any);

    // Mock window.Razorpay
    let onDismissCallback: (() => void) | null = null;
    let onFailedCallback: ((resp: any) => void) | null = null;
    const mockRazorpay = vi.fn(function (this: any, options: any) {
      onDismissCallback = options.modal?.ondismiss;
      this.open = vi.fn();
      this.on = (event: string, cb: any) => {
        if (event === 'payment.failed') onFailedCallback = cb;
      };
    });
    (window as any).Razorpay = mockRazorpay;

    render(
      <CartDrawer
        isOpen={true}
        onClose={vi.fn()}
        items={[{ product: mockProduct, quantity: 1 }]}
        currentUser={{ id: 'u1', email: 'patron@kalakrit.in', fullName: 'Ananya Sharma', role: 'CUSTOMER' }}
        onUpdateQuantity={vi.fn()}
        onRemoveItem={vi.fn()}
        onOrderSuccess={vi.fn()}
      />
    );

    // Proceed to payment step
    const proceedBtn = screen.getByText(/Confirm & Place Order/i);
    fireEvent.click(proceedBtn);

    // Click pay button
    const payBtn = screen.getByText(/Confirm Order/i);
    fireEvent.click(payBtn);

    // Simulate modal dismiss
    await vi.waitFor(() => {
      expect((window as any).Razorpay).toHaveBeenCalled();
    });
    onDismissCallback?.();

    await vi.waitFor(() => {
      expect(screen.getByText(/Payment was cancelled/i)).toBeInTheDocument();
    });

    // Simulate payment failed event
    onFailedCallback?.({ error: { description: 'Bank server down' } });
    await vi.waitFor(() => {
      expect(screen.getByText(/Payment processing failed/i)).toBeInTheDocument();
    });
  });

  it('renders demo payment notice when gateway keys are absent', async () => {
    const { api } = await import('../services/api');
    vi.spyOn(api, 'createOrder').mockResolvedValue({
      success: true,
      data: {
        order: { id: 'order-demo-1', status: 'CONFIRMED', totalAmount: '1500' },
        razorpay: null,
        isDemo: true,
      },
    } as any);

    render(
      <CartDrawer
        isOpen={true}
        onClose={vi.fn()}
        items={[{ product: mockProduct, quantity: 1 }]}
        currentUser={{ id: 'u1', email: 'patron@kalakrit.in', fullName: 'Ananya Sharma', role: 'CUSTOMER' }}
        onUpdateQuantity={vi.fn()}
        onRemoveItem={vi.fn()}
        onOrderSuccess={vi.fn()}
      />
    );

    // Proceed to payment step
    const proceedBtn = screen.getByText(/Confirm & Place Order/i);
    fireEvent.click(proceedBtn);

    // Click pay button
    const payBtn2 = screen.getByText(/Confirm Order/i);
    fireEvent.click(payBtn2);

    await vi.waitFor(() => {
      expect(screen.getByText(/Demo payment mode active/i)).toBeInTheDocument();
      expect(screen.getByText(/Demo Recorded/i)).toBeInTheDocument();
    });
  });
});
