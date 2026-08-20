import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import MultilingualChatbot from '../components/MultilingualChatbot';

// Mock Zustand authStore
vi.mock('../store/authStore', () => ({
  default: () => ({
    user: { name: 'Ramesh Kumar', role: 'ARTISAN', preferredLanguage: 'hi' },
    isAuthenticated: true,
    logout: vi.fn(),
  }),
}));

// Mock the API client helper
vi.mock('../services/api', () => ({
  getCategories: vi.fn().mockResolvedValue({ success: true, data: [] }),
  createProduct: vi.fn().mockResolvedValue({ success: true }),
  chatWithAI: vi.fn().mockResolvedValue({ success: true, reply: 'AI response' }),
}));

describe('MultilingualChatbot Component Tests', () => {
  it('should render the AI Assistant launch button initially', () => {
    render(<MultilingualChatbot />);
    const launchBtn = screen.getByText(/AI Assistant/i);
    expect(launchBtn).toBeDefined();
  });

  it('should open the chat dialog when launch button is clicked', () => {
    render(<MultilingualChatbot />);
    const launchBtn = screen.getByText(/AI Assistant/i);
    fireEvent.click(launchBtn);
    
    const companionTitle = screen.getByText(/KalaKrit Companion/i);
    expect(companionTitle).toBeDefined();
  });

  it('should default to user preferred language on load and allow switching', () => {
    render(<MultilingualChatbot />);
    const launchBtn = screen.getByText(/AI Assistant/i);
    fireEvent.click(launchBtn);

    const selectEl = screen.getByRole('combobox');
    expect(selectEl.value).toBe('hi'); // Defaulted to Ramesh's preferredLanguage 'hi'

    // Switch language to English
    fireEvent.change(selectEl, { target: { value: 'en' } });
    expect(selectEl.value).toBe('en');
  });

  it('should offer listing trigger button to artisan user', () => {
    render(<MultilingualChatbot />);
    const launchBtn = screen.getByText(/AI Assistant/i);
    fireEvent.click(launchBtn);

    const listBtn = screen.getByText(/\+ List Craft/i);
    expect(listBtn).toBeDefined();
  });
});
