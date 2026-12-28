import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  saveStudioDraft,
  loadStudioDraft,
  clearStudioDraft,
  getDraftStorageKey,
  formatDraftTime,
} from '../utils/draftStorage';

describe('Artisan Studio Draft Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('generates consistent storage keys scoped by artisan ID', () => {
    expect(getDraftStorageKey('artisan_123')).toBe('kalakrit_studio_draft_artisan_123');
    expect(getDraftStorageKey(undefined)).toBe('kalakrit_studio_draft_anonymous');
  });

  it('saves and loads draft data with timestamp', () => {
    const sampleDraft = {
      title: 'Hand-carved Rosewood Elephant',
      broadCategory: 'Home & Living',
      craftTradition: 'Mysore Rosewood Inlay',
      originState: 'Karnataka',
      materials: ['Rosewood', 'Natural Polish'],
      technique: 'Intricate Hand Carving',
      description: 'Masterfully carved elephant sculpture.',
      translationsState: null,
      tags: ['Handmade', 'Rosewood', 'Karnataka'],
      price: '2400',
      stockQuantity: '4',
      dimensions: '20 x 15 x 10 cm',
      activeSection: 'info' as const,
    };

    saveStudioDraft('artisan_456', sampleDraft);

    const loaded = loadStudioDraft('artisan_456');
    expect(loaded).not.toBeNull();
    expect(loaded?.title).toBe('Hand-carved Rosewood Elephant');
    expect(loaded?.broadCategory).toBe('Home & Living');
    expect(loaded?.materials).toEqual(['Rosewood', 'Natural Polish']);
    expect(loaded?.price).toBe('2400');
    expect(loaded?.savedAt).toBeGreaterThan(0);
  });

  it('clears draft from localStorage correctly', () => {
    saveStudioDraft('artisan_789', {
      title: 'Terracotta Pot',
      broadCategory: 'Pottery & Ceramics',
      craftTradition: 'Bengal Terracotta',
      originState: 'West Bengal',
      materials: ['Clay'],
      technique: 'Wheel Turned',
      description: 'Clay pot',
      translationsState: null,
      tags: ['Clay'],
      price: '650',
      stockQuantity: '10',
      dimensions: '15 x 15 cm',
      activeSection: 'photos' as const,
    });

    expect(loadStudioDraft('artisan_789')).not.toBeNull();
    clearStudioDraft('artisan_789');
    expect(loadStudioDraft('artisan_789')).toBeNull();
  });

  it('formats draft timestamps cleanly across supported locales', () => {
    const ts = new Date('2026-11-17T10:30:00Z').getTime();
    const formattedEn = formatDraftTime(ts, 'en');
    const formattedKn = formatDraftTime(ts, 'kn');
    const formattedHi = formatDraftTime(ts, 'hi');

    expect(typeof formattedEn).toBe('string');
    expect(formattedEn.length).toBeGreaterThan(0);
    expect(typeof formattedKn).toBe('string');
    expect(formattedKn.length).toBeGreaterThan(0);
    expect(typeof formattedHi).toBe('string');
    expect(formattedHi.length).toBeGreaterThan(0);
  });

  it('returns null safely when localStorage contains corrupt or invalid JSON', () => {
    localStorage.setItem(getDraftStorageKey('artisan_corrupt'), 'invalid-json{{}');
    const loaded = loadStudioDraft('artisan_corrupt');
    expect(loaded).toBeNull();
  });
});
