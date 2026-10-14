import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { Step1PhotoCapture } from '../components/studio/Step1PhotoCapture';
import { Step3CategoryConfirm } from '../components/studio/Step3CategoryConfirm';
import { Step6ExplainablePricing } from '../components/studio/Step6ExplainablePricing';
import { ArtisanDashboard } from '../components/studio/ArtisanDashboard';
import { ArtisanStudio } from '../components/marketplace/ArtisanStudio';
import { translations } from '../translations/i18n';

describe('Phase 2 — Artisan Studio Hero Flow & Dashboard', () => {
  const tEn = translations.en;
  const tKn = translations.kn;

  it('1. Renders ArtisanDashboard with daily sales, orders to pack, and speech summary', () => {
    const handleStartListing = vi.fn();

    render(
      <ArtisanDashboard
        currentLanguage="en"
        onStartNewListing={handleStartListing}
      />
    );

    // Metrics verified
    expect(screen.getByText(tEn.artisanDashboard.todaySales)).toBeDefined();
    expect(screen.getByText('₹2,900')).toBeDefined();
    expect(screen.getByText(tEn.artisanDashboard.ordersToPack)).toBeDefined();
    expect(screen.getByText(tEn.artisanDashboard.readAloudSummary)).toBeDefined();

    // Start listing button click
    const listBtn = screen.getByText(tEn.artisanDashboard.listNewCraftBtn);
    expect(listBtn).toBeDefined();
    fireEvent.click(listBtn);
    expect(handleStartListing).toHaveBeenCalledOnce();
  });

  it('2. Renders ArtisanDashboard in Kannada with localized texts', () => {
    render(
      <ArtisanDashboard
        currentLanguage="kn"
        onStartNewListing={vi.fn()}
      />
    );

    // Kannada strings verified
    expect(screen.getByText(tKn.artisanDashboard.todaySales)).toBeDefined();
    expect(screen.getByText(tKn.artisanDashboard.ordersToPack)).toBeDefined();
    expect(screen.getByText(tKn.artisanDashboard.listNewCraftBtn)).toBeDefined();
  });

  it('3. Renders Step1PhotoCapture with camera and gallery upload options', () => {
    const handlePhotoSelect = vi.fn();
    const handleClear = vi.fn();

    render(
      <Step1PhotoCapture
        selectedFile={null}
        previewUrl={null}
        onPhotoSelected={handlePhotoSelect}
        onClear={handleClear}
        t={tEn}
      />
    );

    expect(screen.getByText(/Take Photo with Camera/i)).toBeDefined();
    expect(screen.getByText(/Upload from Gallery/i)).toBeDefined();
  });

  it('4. Renders Step3CategoryConfirm with "Is this a..." card and Yes/No buttons', () => {
    const handleConfirm = vi.fn();

    render(
      <Step3CategoryConfirm
        categoryGuess="Channapatna Wooden Toys"
        confirmedCategory="Channapatna Wooden Toys"
        onConfirm={handleConfirm}
        t={tEn}
      />
    );

    expect(screen.getByText(/Is this/i)).toBeDefined();
    expect(screen.getByText(/Yes, Exactly/i)).toBeDefined();
    expect(screen.getByText(/No, Pick Category/i)).toBeDefined();

    // Clicking Yes confirms category
    fireEvent.click(screen.getByText(/Yes, Exactly/i));
    expect(handleConfirm).toHaveBeenCalledWith('Channapatna Wooden Toys', 'Karnataka');
  });

  it('5. Renders Step6ExplainablePricing with cost-plus formula and estimated range', () => {
    const setPrice = vi.fn();
    const setStock = vi.fn();
    const setDimensions = vi.fn();

    render(
      <Step6ExplainablePricing
        category="Channapatna Wooden Toys"
        materials={['Ivory Wood', 'Vegetable Dyes']}
        price="1450"
        setPrice={setPrice}
        stockQuantity="8"
        setStockQuantity={setStock}
        dimensions="18 x 12 x 8 cm"
        setDimensions={setDimensions}
        currentLanguage="en"
        t={tEn}
      />
    );

    expect(screen.getByText(/Fair Pricing/i)).toBeDefined();
    expect(screen.getByText(/Cost-Plus Foundation Breakdown/i)).toBeDefined();
    expect(screen.getByText(/Material Cost Baseline/i)).toBeDefined();
    expect(screen.getByText(/Safe Packing Buffer/i)).toBeDefined();
  });

  it('6. Renders ArtisanStudio with 7-step wizard navigation', () => {
    render(
      <ArtisanStudio
        onProductCreated={vi.fn()}
        currentLanguage="en"
      />
    );

    expect(screen.getByText(/KalaKrit Artisan Studio/i)).toBeDefined();
    expect(screen.getByText(/Dashboard/i)).toBeDefined();
    expect(screen.getByText(/Listing Wizard/i)).toBeDefined();
  });
});
