import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import {
  parseVoiceCommand,
  LANGUAGE_LOCALES,
} from '../hooks/useVoiceAssistant';
import { VoiceWaveVisualizer } from '../components/voice/VoiceWaveVisualizer';
import { VoiceArtisanDictationModal } from '../components/voice/VoiceArtisanDictationModal';

describe('Phase 4 — Multilingual Voice Assistant & Command Parsing', () => {
  it('1. Maps Indian dialect locales correctly for Web Speech API', () => {
    expect(LANGUAGE_LOCALES.en).toBe('en-IN');
    expect(LANGUAGE_LOCALES.kn).toBe('kn-IN');
    expect(LANGUAGE_LOCALES.hi).toBe('hi-IN');
  });

  it('2. Parses voice cart navigation commands across English, Kannada, and Hindi', () => {
    // English
    const enCmd = parseVoiceCommand('Please open my cart now', 'en');
    expect(enCmd.intent).toBe('OPEN_CART');

    // Kannada
    const knCmd = parseVoiceCommand('ನನ್ನ ಬುಟ್ಟಿ ತೋರಿಸಿ', 'kn');
    expect(knCmd.intent).toBe('OPEN_CART');

    // Hindi
    const hiCmd = parseVoiceCommand('मेरा कार्ट खोलो', 'hi');
    expect(hiCmd.intent).toBe('OPEN_CART');
  });

  it('3. Parses category discovery voice commands across languages', () => {
    // Toys in Kannada
    const knToys = parseVoiceCommand('ಚನ್ನಪಟ್ಟಣ ಆಟಿಕೆಗಳನ್ನು ನೋಡಿ', 'kn');
    expect(knToys.intent).toBe('FILTER_CATEGORY');
    expect(knToys.payload).toBe('channapatna-toys');

    // Pottery in Hindi
    const hiPottery = parseVoiceCommand('मिट्टी के बर्तन दिखाओ', 'hi');
    expect(hiPottery.intent).toBe('FILTER_CATEGORY');
    expect(hiPottery.payload).toBe('jaipur-pottery');

    // Bidriware in English
    const enBidri = parseVoiceCommand('Show authentic silver inlay bidriware', 'en');
    expect(enBidri.intent).toBe('FILTER_CATEGORY');
    expect(enBidri.payload).toBe('bidriware');

    // Pashmina in English
    const enPashmina = parseVoiceCommand('Show Kashmir pashmina shawls', 'en');
    expect(enPashmina.intent).toBe('FILTER_CATEGORY');
    expect(enPashmina.payload).toBe('pashmina');
  });

  it('4. VoiceWaveVisualizer renders acoustic bars and reflects active states', () => {
    const { container: idleContainer } = render(<VoiceWaveVisualizer isListening={false} isSpeaking={false} />);
    expect(idleContainer.querySelectorAll('span').length).toBe(5);

    const { container: listeningContainer } = render(<VoiceWaveVisualizer isListening={true} isSpeaking={false} />);
    const listeningBars = listeningContainer.querySelectorAll('.animate-pulse, .animate-bounce');
    expect(listeningBars.length).toBeGreaterThan(0);
  });

  it('5. VoiceArtisanDictationModal renders multilingual selection and microphone controls', () => {
    const handleClose = vi.fn();
    const handleApply = vi.fn();

    render(
      <VoiceArtisanDictationModal
        isOpen={true}
        onClose={handleClose}
        onApplyDictation={handleApply}
        initialLanguage="kn"
      />
    );

    expect(screen.getByText('Voice Craft Dictation')).toBeDefined();
    expect(screen.getByText(/ಕನ್ನಡ/i)).toBeDefined();
    expect(screen.getByText(/हिन्दी/i)).toBeDefined();
    expect(screen.getByText(/English/i)).toBeDefined();
    expect(screen.getByPlaceholderText(/ಮಾತನಾಡಿ/i)).toBeDefined();
  });
});
