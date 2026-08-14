import { useState, useRef, useEffect } from 'react';
import { Mic, Send, X, Globe } from 'lucide-react';
import axios from 'axios';

const MultilingualChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Namaste! I am your AI assistant. I can help you add products or answer questions in your language. Speak or type to begin.', lang: 'en' }
  ]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const newMsg = { role: 'user', text: input, lang: 'en' };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsProcessing(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/ai/chat', {
        message: newMsg.text,
        language: 'en'
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setMessages(prev => [...prev, { role: 'assistant', text: response.data.reply, lang: response.data.language }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error communicating with the AI service.', lang: 'en' }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRecord = () => {
    // Mock recording functionality for demo
    if (isRecording) {
      setIsRecording(false);
      // In a real app, send audio blob to /ai/speech-to-text
      setInput('This is a simulated voice transcription (Hindi/Kannada).');
    } else {
      setIsRecording(true);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-primary-600 text-white p-4 rounded-full shadow-lg hover:bg-primary-700 transition flex items-center justify-center"
        >
          <Globe className="w-6 h-6 mr-2" />
          <span className="font-medium">AI Assistant</span>
        </button>
      )}

      {isOpen && (
        <div className="w-80 sm:w-96 bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col h-[500px]">
          {/* Header */}
          <div className="bg-primary-600 text-white p-4 rounded-t-lg flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-lg">KalaKrit Assistant</h3>
              <p className="text-xs text-primary-200">Multilingual AI Guide</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white hover:text-gray-200">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Window */}
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`max-w-[80%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-primary-100 text-primary-900 self-end rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 self-start rounded-bl-none'}`}>
                <p className="text-sm">{msg.text}</p>
                {msg.lang !== 'en' && <span className="block text-[10px] text-gray-400 mt-1 uppercase">{msg.lang}</span>}
              </div>
            ))}
            {isProcessing && (
              <div className="bg-white border border-gray-200 text-gray-500 self-start rounded-lg rounded-bl-none p-3 max-w-[80%]">
                <span className="animate-pulse">Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 border-t border-gray-200 bg-white rounded-b-lg">
            <div className="flex items-center space-x-2">
              <button 
                onClick={handleRecord}
                className={`p-2 rounded-full transition ${isRecording ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                title="Hold to Speak"
              >
                <Mic className="w-5 h-5" />
              </button>
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type or speak..."
                className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
                disabled={isRecording}
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isProcessing}
                className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            {isRecording && <p className="text-xs text-red-500 mt-2 text-center">Listening...</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultilingualChatbot;
