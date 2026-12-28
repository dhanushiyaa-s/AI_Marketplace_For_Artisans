import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Mic, Send, Volume2, VolumeX, Globe, ShoppingCart } from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../services/api';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import type { Product } from '../../services/api';
import { VoiceWaveVisualizer } from '../voice/VoiceWaveVisualizer';
import { LANGUAGE_LOCALES } from '../../hooks/useVoiceAssistant';
import type { VoiceCommand, VoiceLanguage } from '../../hooks/useVoiceAssistant';
import type { AppLanguage } from '../../translations/i18n';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  products?: Product[];
  failed?: boolean;
}

export interface ChatbotWidgetProps {
  isOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  defaultLanguage?: VoiceLanguage;
  onLanguageChange?: (lang: AppLanguage) => void;
  onCommandDetected?: (command: VoiceCommand) => void;
  userRole?: 'CUSTOMER' | 'ARTISAN' | 'ADMIN';
}

export const ChatbotWidget: React.FC<ChatbotWidgetProps> = ({
  isOpen = true,
  onOpen,
  onClose,
  defaultLanguage = 'en',
  onLanguageChange,
  onCommandDetected: _onCommandDetected,
  userRole,
}) => {
  const [language, setLanguage] = useState<VoiceLanguage>(defaultLanguage);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState(false);
  const [isSpeakingActive, setIsSpeakingActive] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [speechRate, setSpeechRate] = useState<0.8 | 0.95 | 1.1>(0.95);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const retryMessageRef = useRef<string>('');
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  const hasVoiceForLocale = (lang: VoiceLanguage): boolean => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) {
      return true;
    }
    const targetLocale = (LANGUAGE_LOCALES[lang] || 'en-IN').toLowerCase();
    const langPrefix = targetLocale.split('-')[0];
    return voices.some((v) => {
      const vLang = (v.lang || '').toLowerCase();
      return vLang === targetLocale || vLang.startsWith(langPrefix);
    });
  };

  const handleReadAloud = (msgId: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (speakingMessageId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANGUAGE_LOCALES[language] || 'en-IN';
      utterance.rate = speechRate;
      utterance.pitch = 1.0;

      utterance.onstart = () => setSpeakingMessageId(msgId);
      utterance.onend = () => setSpeakingMessageId(null);
      utterance.onerror = () => setSpeakingMessageId(null);

      setSpeakingMessageId(msgId);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingMessageId(null);
    }
  };

  const {
    isListening: isVoiceInputActive,
    startListening: startSharedVoiceInput,
    stopListening: stopSharedVoiceInput,
  } = useVoiceInput({
    locale: LANGUAGE_LOCALES[language] || 'en-IN',
    onTranscript: (trimmed) => {
      if (trimmed) {
        setInputText(trimmed);
        handleSend(trimmed);
      }
    },
    onError: (err) => {
      console.warn('Voice input fallback error:', err);
      setIsRecording(false);
    },
  });

  useEffect(() => {
    setLanguage(defaultLanguage);
    const greetingText =
      defaultLanguage === 'kn'
        ? 'ನಮಸ್ಕಾರ! ಕಲಾವಿದರ ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಲು ಅಥವಾ ಪ್ರಶ್ನೆ ಕೇಳಲು ನಾನು ಇಲ್ಲಿದ್ದೇನೆ.'
        : defaultLanguage === 'hi'
        ? 'नमस्ते! कलाकृत में आपका स्वागत है। आप मुझसे किसी भी शिल्प या उत्पाद के बारे में पूछ सकते हैं।'
        : 'Namaste! Welcome to KalaKrit. Ask me about Indian crafts or use voice commands.';

    setMessages([
      {
        id: 'initial',
        sender: 'assistant',
        text: greetingText,
        timestamp: 'Just now',
      },
    ]);
    if (userRole === 'ARTISAN') {
      setQuickReplies(
        defaultLanguage === 'kn'
          ? ['ನ್ಯಾಯಯುತ ಬೆಲೆ ಸಲಹೆ', 'ಮರದ ಕರಕುಶಲ', 'ಸಾಮಗ್ರಿ ಮಾರ್ಗದರ್ಶನ']
          : defaultLanguage === 'hi'
          ? ['उचित मूल्य सुझाव', 'काष्ठ शिल्प', 'सामग्री मार्गदर्शन']
          : ['Fair pricing tips', 'Woodcraft listings', 'Material guidance']
      );
    } else {
      setQuickReplies(
        defaultLanguage === 'kn'
          ? ['ಆಟಿಕೆಗಳನ್ನು ತೋರಿಸಿ', 'ಬಿದ್ರಿ ಕರಕುಶಲ', 'ಕೈಮಗ್ಗ ಜವಳಿ']
          : defaultLanguage === 'hi'
          ? ['खिलौने दिखाएं', 'बिदरी शिल्प', 'हथकरघा वस्त्र']
          : ['Show toys', 'Bidriware crafts', 'Handmade textiles']
      );
    }
  }, [defaultLanguage]);

  useEffect(() => {
    if (messagesEndRef.current && typeof messagesEndRef.current.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isThinking]);

  const handleLanguageSwitch = (newLang: VoiceLanguage) => {
    setLanguage(newLang);
    onLanguageChange?.(newLang);
  };

  const speakText = (text: string, lang: VoiceLanguage) => {
    if (!isSpeakingEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANGUAGE_LOCALES[lang];
      utterance.rate = speechRate;
      utterance.pitch = 1.0;

      utterance.onstart = () => setIsSpeakingActive(true);
      utterance.onend = () => setIsSpeakingActive(false);
      utterance.onerror = () => setIsSpeakingActive(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeakingActive(false);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsThinking(true);

    try {
      retryMessageRef.current = text;
      const history = messages.slice(-8).map((msg) => ({ role: msg.sender, content: msg.text }));
      const res = await api.chatSahayak(text, language, history);
      const products = await Promise.all((res.product_ids || []).map((id: string) => api.getProductById(id)));
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: res.reply,
        timestamp: 'Just now',
        products: products.filter(Boolean),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      if (res.quick_replies) {
        const filtered = userRole === 'ARTISAN'
          ? res.quick_replies.filter((q: string) => !q.toLowerCase().includes('cart') && !q.includes('ಕಾರ್ಟ್') && !q.includes('कार्ट'))
          : res.quick_replies;
        setQuickReplies(filtered);
      }
      speakText(res.reply, language);
    } catch {
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(), sender: 'assistant', failed: true,
        text: language === 'kn' ? 'ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : language === 'hi' ? 'कृपया फिर से कोशिश करें।' : 'Please try again.',
        timestamp: 'Just now',
      }]);
    } finally {
      setIsThinking(false);
    }
  };

  const toggleRecording = () => {
    if (isVoiceInputActive || isRecording) {
      stopSharedVoiceInput();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      startSharedVoiceInput();
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={onOpen}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-craft-primary text-white shadow-craft-lg hover:bg-craft-primary-hover hover:scale-105 transition-all focus-ring group"
          title="Open KalaKrit Sahayak AI Assistant"
          aria-label="Open KalaKrit Sahayak Assistant"
        >
          <Sparkles className="w-4 h-4 text-craft-gold group-hover:rotate-12 transition-transform" />
          <span className="font-serif text-xs font-bold tracking-wide">Ask Sahayak</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 w-full max-w-[390px] bg-white rounded-craft border border-craft-border shadow-craft-lg flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
      {/* Header */}
      <div className="bg-craft-primary p-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shadow-craft-sm">
            <Sparkles className="w-4 h-4 text-craft-gold" />
          </div>
          <div>
            <h3 className="font-serif text-sm font-semibold tracking-wide">KalaKrit Sahayak</h3>
            <span className="text-[10px] text-white/80 block">Multilingual Voice & AI Assistant</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* TTS Audio toggle */}
          <button
            onClick={() => {
              if (isSpeakingEnabled) {
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                setIsSpeakingActive(false);
              }
              setIsSpeakingEnabled(!isSpeakingEnabled);
            }}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
            title={isSpeakingEnabled ? 'Disable spoken voice' : 'Enable spoken voice'}
            aria-label="Toggle voice responses"
          >
            {isSpeakingEnabled ? <Volume2 className="w-4 h-4 text-craft-gold" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Voice Speed Toggle */}
          {isSpeakingEnabled && (
            <button
              onClick={() => {
                setSpeechRate((r) => (r === 0.8 ? 0.95 : r === 0.95 ? 1.1 : 0.8));
              }}
              className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white/90 hover:bg-white/20"
              title="Voice Speech Speed"
            >
              {speechRate}x
            </button>
          )}

          {/* Language Selector */}
          <div className="flex items-center bg-white/10 rounded-full px-2 py-0.5 text-[11px]">
            <Globe className="w-3 h-3 mr-1 text-white/80" />
            <select
              value={language}
              onChange={(e) => handleLanguageSwitch(e.target.value as VoiceLanguage)}
              aria-label="Chat Language"
              className="bg-transparent text-white text-[11px] focus:outline-none cursor-pointer font-medium"
            >
              <option value="en" className="text-craft-text">EN</option>
              <option value="kn" className="text-craft-text">ಕನ್ನ</option>
              <option value="hi" className="text-craft-text">हिन्दी</option>
            </select>
          </div>

          {/* Close */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Message History */}
      <div className="p-4 h-72 overflow-y-auto bg-craft-bg/40 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-craft p-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-craft-primary text-white shadow-craft-sm'
                  : 'bg-white border border-craft-border text-craft-text shadow-craft-sm'
              }`}
            >
              {msg.text}
            </div>
            {msg.sender === 'assistant' && (
              <div className="flex items-center gap-1.5 mt-1 px-1">
                <button
                  type="button"
                  onClick={() => handleReadAloud(msg.id, msg.text)}
                  disabled={!hasVoiceForLocale(language)}
                  title={
                    !hasVoiceForLocale(language)
                      ? `No speech voice found for ${LANGUAGE_LOCALES[language]}`
                      : speakingMessageId === msg.id
                      ? 'Stop reading'
                      : 'Read aloud'
                  }
                  aria-label="Read message aloud"
                  className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full transition-colors ${
                    speakingMessageId === msg.id
                      ? 'bg-amber-100 text-amber-800 font-semibold shadow-xs'
                      : !hasVoiceForLocale(language)
                      ? 'text-craft-text-muted opacity-50 cursor-not-allowed'
                      : 'text-craft-text-muted hover:text-craft-primary hover:bg-craft-subtle'
                  }`}
                >
                  <Volume2 className={`w-3 h-3 ${speakingMessageId === msg.id ? 'animate-pulse text-amber-700' : ''}`} />
                  <span>{speakingMessageId === msg.id ? 'Stop' : 'Read aloud'}</span>
                </button>
              </div>
            )}
            {msg.failed && <button onClick={() => handleSend(retryMessageRef.current)} disabled={isThinking} className="text-[11px] underline text-craft-primary mt-1">{language === 'kn' ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : language === 'hi' ? 'फिर से कोशिश करें' : 'Retry'}</button>}
            {msg.products?.map((product) => <div key={product.id} className="mt-2 w-[85%] rounded-craft border border-craft-border bg-white p-2 shadow-craft-sm">{product.images?.[0]?.imageUrl && <img src={product.images[0].imageUrl} alt={product.title} className="h-28 w-full rounded object-cover" />}<div className="mt-1 text-xs font-semibold">{product.title}</div><div className="text-xs text-craft-text-muted">₹{product.price}</div><button onClick={() => api.addToCart(product.id)} className="mt-2 flex items-center gap-1 rounded-full bg-craft-primary px-2.5 py-1 text-[11px] text-white"><ShoppingCart className="h-3 w-3" />{language === 'kn' ? 'ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ' : language === 'hi' ? 'कार्ट में जोड़ें' : 'Add to cart'}</button></div>)}
            <span className="text-[10px] text-craft-text-muted mt-1 px-1">{msg.timestamp}</span>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-center gap-1.5 text-xs text-craft-text-muted p-2 bg-white rounded-craft border border-craft-border max-w-[50%] shadow-craft-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-craft-primary animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-craft-secondary animate-bounce [animation-delay:0.2s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-craft-gold animate-bounce [animation-delay:0.4s]" />
            <span className="text-[10px] ml-1">Sahayak thinking...</span>
          </div>
        )}

        {/* Live Audio Visualizer Banner */}
        {(isRecording || isSpeakingActive) && (
          <div className="p-2.5 rounded-craft bg-white border border-craft-border shadow-craft-sm flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs">
              <span className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-500 animate-ping' : 'bg-craft-secondary'}`} />
              <span className="font-semibold text-craft-text">
                {isRecording ? 'Capturing Voice...' : 'Speaking Response...'}
              </span>
            </div>
            <VoiceWaveVisualizer isListening={isRecording} isSpeaking={isSpeakingActive} size="sm" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Actions */}
      <div className="px-3 py-2 bg-white border-t border-craft-border/60 flex items-center gap-1.5 overflow-x-auto text-[11px] text-craft-text-muted scrollbar-none">
        {quickReplies.map((qr, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qr)}
            className="whitespace-nowrap px-2.5 py-1 rounded-full bg-craft-subtle hover:bg-craft-gold-light hover:text-craft-text transition-colors"
          >
            {qr}
          </button>
        ))}
      </div>

      {/* Input area */}
      <div className="p-3 bg-white border-t border-craft-border flex items-center gap-2">
        <button
          type="button"
          onClick={toggleRecording}
          className={`p-2.5 rounded-full transition-all focus-ring ${
            isRecording
              ? 'bg-red-500 text-white animate-bounce'
              : 'bg-craft-subtle text-craft-text hover:bg-craft-gold-light hover:text-yellow-800'
          }`}
          title={isRecording ? 'Stop recording' : 'Voice input'}
          aria-label={isRecording ? 'Stop voice recording' : 'Start voice recording'}
        >
          <Mic className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={
            language === 'kn'
              ? 'ಇಲ್ಲಿ ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ...'
              : language === 'hi'
              ? 'यहाँ संदेश टाइप करें या बोलें...'
              : 'Type or speak: "Show toys", "Open cart"...'
          }
          className="flex-1 px-3 py-2 text-xs rounded-craft border border-craft-border bg-white focus:outline-none focus:border-craft-primary"
        />

        <Button
          variant="primary"
          size="sm"
          onClick={() => handleSend()}
          disabled={!inputText.trim() || isThinking}
          aria-label="Send message"
          className="px-3"
        >
          <Send className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
};
