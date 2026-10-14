import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Header } from '../components/layout/Header';
import { ProductCard } from '../components/ui/ProductCard';
import { LoginForm } from '../components/ui/LoginForm';
import { ChatbotWidget } from '../components/chat/ChatbotWidget';

describe('Warm Indian Craft Visual Foundation', () => {
  it('renders Header with brand and multilingual options', () => {
    render(<Header currentLanguage="en" />);
    expect(screen.getByText('KalaKrit')).toBeInTheDocument();
    expect(screen.getByText(/Indian Artisan Marketplace/i)).toBeInTheDocument();
    expect(screen.getByText(/Ask Sahayak/i)).toBeInTheDocument();
  });

  it('renders Button with variants and handles loading states', () => {
    const { rerender } = render(<Button variant="primary">Terracotta Button</Button>);
    expect(screen.getByRole('button', { name: /Terracotta Button/i })).toBeInTheDocument();

    rerender(<Button variant="primary" isLoading>Terracotta Button</Button>);
    expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
  });

  it('renders Badge with craft color tokens', () => {
    render(<Badge variant="terracotta">Handcrafted Clay</Badge>);
    expect(screen.getByText(/Handcrafted Clay/i)).toBeInTheDocument();
  });

  it('renders ProductCard with artisan origin, price in INR and stock status', () => {
    const handleAdd = vi.fn();
    render(
      <ProductCard
        id="prod-1"
        title="Channapatna Lacquered Toy"
        artisanName="Ramesh Gowda"
        originState="Karnataka"
        categoryName="Wooden Toys"
        price={1250}
        stockQuantity={5}
        onAddToCart={handleAdd}
      />
    );

    expect(screen.getByText('Channapatna Lacquered Toy')).toBeInTheDocument();
    expect(screen.getByText(/By Ramesh Gowda/i)).toBeInTheDocument();
    expect(screen.getByText(/Karnataka/i)).toBeInTheDocument();
    expect(screen.getByText('₹1,250')).toBeInTheDocument();

    const addButton = screen.getByRole('button', { name: /Add Channapatna Lacquered Toy to cart/i });
    fireEvent.click(addButton);
    expect(handleAdd).toHaveBeenCalledWith('prod-1');
  });

  it('renders ProductCard with sample image badge when isSample is true', () => {
    render(
      <ProductCard
        id="prod-sample"
        title="Sample Test Craft"
        artisanName="Test Artisan"
        originState="Rajasthan"
        categoryName="Blue Pottery"
        price={2400}
        stockQuantity={10}
        isSample={true}
        labels={{
          sampleBadge: 'Sample image',
        }}
      />
    );

    expect(screen.getByText('Sample image')).toBeInTheDocument();
  });

  it('renders LoginForm with role selector and immediate voice assistant access', () => {
    const handleVoice = vi.fn();
    render(<LoginForm onOpenVoiceAssistant={handleVoice} />);
    
    expect(screen.getByText(/Welcome to KalaKrit/i)).toBeInTheDocument();
    expect(screen.getByText(/Artisan \/ शिल्पी/i)).toBeInTheDocument();
    expect(screen.getByText(/Need help logging in\? Speak in ಕನ್ನಡ, हिन्दी or English/i)).toBeInTheDocument();

    const voiceBtn = screen.getByRole('button', { name: /Speak to Assistant/i });
    fireEvent.click(voiceBtn);
    expect(handleVoice).toHaveBeenCalledTimes(1);
  });

  it('renders ChatbotWidget with multilingual greetings and voice controls', () => {
    const { rerender } = render(<ChatbotWidget defaultLanguage="en" isOpen={true} />);
    expect(screen.getByText(/KalaKrit Sahayak/i)).toBeInTheDocument();
    expect(screen.getByText(/Namaste! Welcome to KalaKrit/i)).toBeInTheDocument();

    // Verify Kannada greeting
    rerender(<ChatbotWidget defaultLanguage="kn" isOpen={true} />);
    expect(screen.getByText(/ನಮಸ್ಕಾರ! ಕಲಾವಿದರ ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಲು/i)).toBeInTheDocument();

    // Verify Hindi greeting
    rerender(<ChatbotWidget defaultLanguage="hi" isOpen={true} />);
    expect(screen.getByText(/नमस्ते! कलाकृत में आपका स्वागत है/i)).toBeInTheDocument();
  });
});
