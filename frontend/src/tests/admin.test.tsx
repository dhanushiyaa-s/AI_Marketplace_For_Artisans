import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { api } from '../services/api';

vi.spyOn(api, 'getAdminStats').mockResolvedValue({
  totalArtisans: 15,
  verifiedArtisans: 12,
  totalProducts: 45,
  totalOrders: 32,
  gmv: 145000,
  totalCustomers: 78,
});

vi.spyOn(api, 'getAdminArtisans').mockResolvedValue([
  {
    id: 'art-1',
    craftTitle: 'Master Bidri Metal Inlayer',
    region: 'Bidar',
    state: 'Karnataka',
    isVerified: false,
    user: { fullName: 'Mohammed Rashid', email: 'rashid@kalakrit.in' },
    _count: { products: 3 },
  },
]);

vi.spyOn(api, 'getAdminProducts').mockResolvedValue([
  {
    id: 'prod-1',
    title: 'Bidriware Hookah Base',
    price: 3200,
    stockQuantity: 4,
    status: 'PUBLISHED',
    category: { name: 'Bidriware Metalcraft' },
    artisan: { user: { fullName: 'Mohammed Rashid' } },
  },
]);

vi.spyOn(api, 'getAdminReviews').mockResolvedValue([
  {
    id: 'rev-1',
    rating: 5,
    comment: 'Exceptional silver craftsmanship!',
    isApproved: true,
    customer: { fullName: 'Priya Verma' },
    product: { title: 'Bidriware Hookah Base' },
  },
]);

describe('Phase 5 — Admin Governance & Content Moderation', () => {
  it('1. Renders AdminDashboard with platform metrics cards', async () => {
    render(<AdminDashboard />);

    expect(screen.getByText(/Administrator Governance Portal/i)).toBeDefined();
    expect(screen.getByText(/Gross Merchandise Value/i)).toBeDefined();
    expect(screen.getByText(/Artisans & Verified/i)).toBeDefined();
    expect(screen.getByText(/Craft Catalog Items/i)).toBeDefined();
    expect(screen.getByText(/Customer Orders Placed/i)).toBeDefined();

    await waitFor(() => {
      expect(screen.getByText(/1,45,000/)).toBeDefined();
    });
  });

  it('2. Switches to Artisan Verification tab and shows verification actions', async () => {
    render(<AdminDashboard />);

    const artisanTab = screen.getByRole('button', { name: /Artisan Verification/i });
    fireEvent.click(artisanTab);

    await waitFor(() => {
      expect(screen.getByText('Mohammed Rashid')).toBeDefined();
      expect(screen.getByText('Master Bidri Metal Inlayer')).toBeDefined();
      expect(screen.getByText('Verify Artisan')).toBeDefined();
    });
  });

  it('3. Switches to Catalog Moderation tab and shows product status', async () => {
    render(<AdminDashboard />);

    const productTab = screen.getByRole('button', { name: /Catalog Moderation/i });
    fireEvent.click(productTab);

    await waitFor(() => {
      expect(screen.getByText('Bidriware Hookah Base')).toBeDefined();
      expect(screen.getByText('Archive Listing')).toBeDefined();
    });
  });

  it('4. Switches to Review Moderation tab and shows moderation actions', async () => {
    render(<AdminDashboard />);

    const reviewTab = screen.getByRole('button', { name: /Review Moderation/i });
    fireEvent.click(reviewTab);

    await waitFor(() => {
      expect(screen.getByText('Priya Verma')).toBeDefined();
      expect(screen.getByText(/Exceptional silver craftsmanship/i)).toBeDefined();
      expect(screen.getByText('Flag / Hide')).toBeDefined();
    });
  });
});
