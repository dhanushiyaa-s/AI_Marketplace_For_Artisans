import { useState, useRef, useEffect } from 'react';
import { Mic, Send, X, Globe, Play, Pause, Loader2, Upload, Sparkles, Check, AlertCircle } from 'lucide-react';
import { 
  getCategories, 
  createProduct, 
  chatWithAI, 
  translateText, 
  enhanceDescription, 
  speechToText, 
  textToSpeech 
} from '../services/api';
import useAuthStore from '../store/authStore';

const MultilingualChatbot = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      text: 'Namaste! I am your AI assistant. I can help you list products, translate info, or answer questions in your language. Click "+ List Product" or speak/type to begin.', 
      lang: 'en',
      id: 'init'
    }
  ]);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState(user?.preferredLanguage || 'en');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [categories, setCategories] = useState([]);
  
  // Audio Refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const [playingMsgId, setPlayingMsgId] = useState(null);

  // guided flow state
  const [listingStep, setListingStep] = useState(0);
  const [listingData, setListingData] = useState({
    title: '',
    category: '',
    categoryName: '',
    price: '',
    stock: '5',
    craftType: '',
    materials: '',
    rawDescription: '',
    enhancedDescription: '',
    aiTagline: '',
    imageUrl: ''
  });
  const [imageUploading, setImageUploading] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (user?.preferredLanguage) {
      setLanguage(user.preferredLanguage);
    }
  }, [user]);

  useEffect(() => {
    if (isOpen) {
      const fetchCats = async () => {
        try {
          const res = await getCategories();
          if (res.success) {
            setCategories(res.data);
          }
        } catch (err) {
          console.error('Error fetching categories in chatbot:', err);
        }
      };
      fetchCats();
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!input.trim() && listingStep === 0) return;
    const textToSend = input.trim();
    setInput('');

    if (listingStep > 0) {
      await handleListingStep(textToSend);
      return;
    }

    const newMsg = { role: 'user', text: textToSend, lang: language, id: Date.now().toString() };
    setMessages(prev => [...prev, newMsg]);
    setIsProcessing(true);

    try {
      const response = await chatWithAI(newMsg.text, language);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: response.reply, 
        lang: response.language, 
        id: Date.now().toString() 
      }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: 'Sorry, I encountered an error communicating with the AI service.', 
        lang: language,
        id: Date.now().toString()
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Guided Flow State Machine
  const startListingFlow = () => {
    setListingStep(1);
    setListingData({
      title: '',
      category: '',
      categoryName: '',
      price: '',
      stock: '5',
      craftType: '',
      materials: '',
      rawDescription: '',
      enhancedDescription: '',
      aiTagline: '',
      imageUrl: ''
    });
    setMessages(prev => [
      ...prev,
      { role: 'assistant', text: '🎨 Let\'s list a new product! First, tell me the product title (in English or native language):', lang: language, id: Date.now().toString() }
    ]);
  };

  const handleListingStep = async (userInput) => {
    const currentStep = listingStep;
    let nextPrompt = '';
    let updatedData = { ...listingData };

    // Record user answer visually
    setMessages(prev => [...prev, { role: 'user', text: userInput, lang: language, id: Date.now().toString() }]);

    if (currentStep === 1) {
      // Collect Title
      updatedData.title = userInput;
      setListingData(updatedData);
      setListingStep(2);
      nextPrompt = 'Which category does this craft belong to? (Choose one of the buttons below or type it):';
    } 
    else if (currentStep === 2) {
      // Collect Category
      const matchingCat = categories.find(c => c.name.toLowerCase() === userInput.toLowerCase()) || categories[0];
      if (matchingCat) {
        updatedData.category = matchingCat._id;
        updatedData.categoryName = matchingCat.name;
      } else {
        updatedData.category = categories[0]?._id;
        updatedData.categoryName = categories[0]?.name;
      }
      setListingData(updatedData);
      setListingStep(3);
      nextPrompt = 'Enter the price of the item (in ₹ INR):';
    }
    else if (currentStep === 3) {
      // Collect Price
      const priceVal = parseFloat(userInput);
      if (isNaN(priceVal) || priceVal <= 0) {
        setMessages(prev => [...prev, { role: 'assistant', text: '⚠️ Please enter a valid number for price:', lang: language, id: Date.now().toString() }]);
        return;
      }
      updatedData.price = priceVal.toString();
      setListingData(updatedData);
      setListingStep(4);
      nextPrompt = 'Enter the available stock quantity:';
    }
    else if (currentStep === 4) {
      // Collect Stock
      const stockVal = parseInt(userInput, 10);
      if (isNaN(stockVal) || stockVal < 0) {
        setMessages(prev => [...prev, { role: 'assistant', text: '⚠️ Please enter a valid non-negative number for stock:', lang: language, id: Date.now().toString() }]);
        return;
      }
      updatedData.stock = stockVal.toString();
      setListingData(updatedData);
      setListingStep(5);
      nextPrompt = 'What type of craft is it? (e.g. Blue Pottery, Khadi Saree, Rosewood Carving):';
    }
    else if (currentStep === 5) {
      // Collect Craft Type
      updatedData.craftType = userInput;
      setListingData(updatedData);
      setListingStep(6);
      nextPrompt = 'What materials were used? (e.g. Clay, Sterling Silver, Cotton - comma separated):';
    }
    else if (currentStep === 6) {
      // Collect Materials
      updatedData.materials = userInput;
      setListingData(updatedData);
      setListingStep(7);
      nextPrompt = 'Perfect! Now, describe your craft in your preferred language (you can also speak it using the microphone):';
    }
    else if (currentStep === 7) {
      // Collect Raw Description & Enhancing
      updatedData.rawDescription = userInput;
      setListingData(updatedData);
      setListingStep(8);
      setIsProcessing(true);

      setMessages(prev => [...prev, { role: 'assistant', text: '✨ Translating and enhancing your product description using our AI models... Please wait.', lang: language, id: 'enhancing-loader' }]);

      try {
        let englishText = userInput;
        // Translate if regional
        if (language !== 'en') {
          const transResult = await translateText(userInput, language, 'en');
          if (transResult.success && transResult.translatedText) {
            englishText = transResult.translatedText;
          }
        }
        
        // Enhance description
        const enhanceResult = await enhanceDescription(englishText);
        if (enhanceResult.success) {
          updatedData.enhancedDescription = enhanceResult.enhancedDescription;
          updatedData.aiTagline = enhanceResult.aiTagline;
          setListingData(updatedData);
        }
      } catch (err) {
        console.error('Enhancement error in chat:', err);
        updatedData.enhancedDescription = userInput;
        updatedData.aiTagline = 'Handcrafted premium quality.';
        setListingData(updatedData);
      } finally {
        setIsProcessing(false);
        // Remove loader msg
        setMessages(prev => prev.filter(m => m.id !== 'enhancing-loader'));
      }

      nextPrompt = 'Your product information is composed! Please review details below and upload an image to complete listing.';
    }

    if (nextPrompt) {
      setMessages(prev => [...prev, { role: 'assistant', text: nextPrompt, lang: language, id: Date.now().toString() }]);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      // We will proxy upload through Express
      const token = localStorage.getItem('token');
      // Import the standard axios client base URL
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const uploadRes = await axios.post(`${API_BASE}/uploads`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      if (uploadRes.data.success) {
        setListingData(prev => ({ ...prev, imageUrl: uploadRes.data.url }));
        setMessages(prev => [...prev, { role: 'assistant', text: '✅ Product image uploaded successfully!', lang: language, id: Date.now().toString() }]);
      }
    } catch (error) {
      console.error('Image upload failed in chatbot:', error);
      setMessages(prev => [...prev, { role: 'assistant', text: '❌ Failed to upload product image. Please try again.', lang: language, id: Date.now().toString() }]);
    } finally {
      setImageUploading(false);
    }
  };

  const handleConfirmListing = async () => {
    if (!listingData.imageUrl) {
      alert('You must upload a product image before publishing.');
      return;
    }

    setIsProcessing(true);
    try {
      const productPayload = {
        title: listingData.title,
        description: listingData.enhancedDescription,
        originalDescription: listingData.rawDescription,
        originalLanguage: language,
        aiTagline: listingData.aiTagline,
        price: Number(listingData.price),
        category: listingData.category,
        craftType: listingData.craftType || 'Handicraft',
        materials: listingData.materials.split(',').map(m => m.trim()).filter(Boolean),
        stock: Number(listingData.stock),
        images: [listingData.imageUrl]
      };

      const res = await createProduct(productPayload);
      if (res.success) {
        setMessages(prev => [
          ...prev, 
          { role: 'assistant', text: '🎉 Success! Your product has been listed. You can view it in your dashboard.', lang: language, id: Date.now().toString() }
        ]);
        setListingStep(0);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', text: '❌ Failed to save product listing. Please check input values.', lang: language, id: Date.now().toString() }]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Browser voice recorder implementation
  const handleRecord = async () => {
    if (isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
          setIsProcessing(true);
          try {
            const formData = new FormData();
            formData.append('audio', audioBlob, 'voice.wav');
            formData.append('language', language);

            const result = await speechToText(formData);
            if (result.success && result.transcribedText) {
              setInput(result.transcribedText);
            }
          } catch (err) {
            console.error('Speech-to-text failed:', err);
            alert('Voice transcription failed. Please try typing.');
          } finally {
            setIsProcessing(false);
            // stop mic tracks
            stream.getTracks().forEach(track => track.stop());
          }
        };

        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Microphone activation failed:', err);
        alert('Could not activate microphone. Please check permissions.');
      }
    }
  };

  // Text-to-Speech Playback
  const playVoice = async (text, msgId) => {
    if (playingMsgId === msgId) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingMsgId(null);
      return;
    }

    try {
      setPlayingMsgId(msgId);
      const audioBlob = await textToSpeech(text, language);
      const audioUrl = URL.createObjectURL(audioBlob);

      if (audioRef.current) {
        audioRef.current.pause();
      }

      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => setPlayingMsgId(null);
      await audioRef.current.play();
    } catch (err) {
      console.error('Speech synthesis error:', err);
      setPlayingMsgId(null);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-primary-600 hover:bg-primary-700 text-white p-4 rounded-full shadow-xl flex items-center justify-center transition-all hover:scale-105 border border-primary-500"
        >
          <Globe className="w-6 h-6 mr-2" />
          <span className="font-semibold text-sm">AI Assistant</span>
        </button>
      )}

      {isOpen && (
        <div className="w-80 sm:w-100 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col h-[550px] overflow-hidden animate-slide-in">
          {/* Header */}
          <div className="bg-primary-700 text-white p-4 flex justify-between items-center shadow-md">
            <div>
              <h3 className="font-bold font-serif text-lg leading-tight flex items-center">
                <span>KalaKrit Companion</span>
              </h3>
              <p className="text-[10px] text-primary-200 uppercase tracking-widest font-semibold mt-0.5">Indic AI Assistant</p>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Language Selection */}
              <div className="flex items-center space-x-1 bg-primary-800 text-white px-2 py-1 rounded-lg text-xs border border-primary-600">
                <Globe className="w-3 h-3 text-primary-300" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-transparent outline-none cursor-pointer text-xs font-semibold"
                  disabled={listingStep > 0}
                >
                  <option value="en" className="text-gray-900 font-sans">English</option>
                  <option value="hi" className="text-gray-900 font-sans">Hindi (हिंदी)</option>
                  <option value="kn" className="text-gray-900 font-sans">Kannada (ಕನ್ನಡ)</option>
                  <option value="ta" className="text-gray-900 font-sans">Tamil (தமிழ்)</option>
                  <option value="te" className="text-gray-900 font-sans">Telugu (తెలుగు)</option>
                </select>
              </div>

              <button onClick={() => setIsOpen(false)} className="text-white hover:text-primary-200 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Window */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 flex flex-col space-y-4">
            {messages.map((msg, idx) => (
              <div key={msg.id || idx} className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'}`}>
                <div className={`rounded-2xl px-4 py-3 shadow-xs text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-primary-600 text-white rounded-tr-none' 
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                }`}>
                  <p>{msg.text}</p>
                  
                  {/* TTS Play Button */}
                  {msg.role === 'assistant' && (
                    <button
                      onClick={() => playVoice(msg.text, msg.id || idx)}
                      className="mt-2 text-primary-600 hover:text-primary-800 font-bold flex items-center space-x-1 text-xs"
                      title="Listen"
                    >
                      {playingMsgId === (msg.id || idx) ? (
                        <>
                          <Pause className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                          <span className="text-[10px] text-red-500">Stop Listening</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span className="text-[10px]">Listen to Audio</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
                <span className="text-[9px] text-slate-400 mt-1 uppercase font-semibold tracking-wider px-1">
                  {msg.role === 'user' ? 'You' : 'Assistant'} ({msg.lang})
                </span>
              </div>
            ))}

            {/* Render Category Selector Buttons in step 2 */}
            {listingStep === 2 && (
              <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm self-start max-w-[90%]">
                <p className="text-xs font-bold text-gray-500 mb-2">Select a Category:</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      onClick={() => {
                        setInput(cat.name);
                        handleListingStep(cat.name);
                      }}
                      className="bg-primary-50 text-primary-700 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-primary-100 border border-primary-200 transition"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Render Listing Review Card in step 8 */}
            {listingStep === 8 && (
              <div className="bg-white border border-primary-200 rounded-2xl p-4 shadow-md self-start w-full max-w-[95%] space-y-3">
                <div className="flex items-center space-x-2 border-b border-gray-100 pb-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <h4 className="text-xs font-bold text-primary-900 uppercase tracking-wider">Review Your Craft Listing</h4>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-400 block font-semibold">Title</span>
                    <span className="text-gray-800 font-medium">{listingData.title}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">Category</span>
                    <span className="text-gray-800 font-medium">{listingData.categoryName}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">Price</span>
                    <span className="text-gray-800 font-bold text-primary-700">₹{listingData.price}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">Stock</span>
                    <span className="text-gray-800 font-medium">{listingData.stock}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-400 block font-semibold">Craft Type & Materials</span>
                    <span className="text-gray-800 font-medium">{listingData.craftType} ({listingData.materials})</span>
                  </div>
                  {listingData.aiTagline && (
                    <div className="col-span-2 bg-primary-50 p-2 rounded-lg border border-primary-100">
                      <span className="text-primary-700 block font-bold text-[9px] uppercase">AI Composed Tagline</span>
                      <p className="text-xs italic text-primary-900 font-medium">"{listingData.aiTagline}"</p>
                    </div>
                  )}
                  <div className="col-span-2">
                    <span className="text-gray-400 block font-semibold">AI Enhanced Description</span>
                    <p className="text-gray-600 leading-relaxed text-xs">{listingData.enhancedDescription}</p>
                  </div>
                </div>

                {/* Upload Image Section */}
                <div className="pt-2 border-t border-gray-100 space-y-2">
                  <span className="text-xs font-semibold text-gray-700 block">Product Image (Required)</span>
                  {listingData.imageUrl ? (
                    <div className="relative aspect-video rounded-lg overflow-hidden border border-gray-200">
                      <img src={listingData.imageUrl} alt="Uploaded craft" className="w-full h-full object-cover" />
                      <button 
                        onClick={() => setListingData(prev => ({ ...prev, imageUrl: '' }))}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full text-xs shadow-md hover:bg-red-700"
                        title="Remove Image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 cursor-pointer hover:bg-slate-50 transition">
                      {imageUploading ? (
                        <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
                      ) : (
                        <Upload className="w-6 h-6 text-gray-400 mb-1" />
                      )}
                      <span className="text-xs font-semibold text-gray-600 mt-1">Upload Photo</span>
                      <span className="text-[10px] text-gray-400">JPG, PNG up to 5MB</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={imageUploading} />
                    </label>
                  )}
                </div>

                {/* Listing Action buttons */}
                <div className="flex space-x-2 pt-2">
                  <button
                    onClick={handleConfirmListing}
                    disabled={isProcessing || !listingData.imageUrl}
                    className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs py-2 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Publish Listing</span>
                  </button>
                  <button
                    onClick={() => {
                      setListingStep(0);
                      setMessages(prev => [...prev, { role: 'assistant', text: 'Listing process cancelled.', lang: language, id: Date.now().toString() }]);
                    }}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-2 px-3 rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {isProcessing && (
              <div className="bg-white border border-gray-200 text-gray-500 self-start rounded-2xl rounded-bl-none p-3 shadow-xs max-w-[80%] flex items-center space-x-2">
                <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
                <span className="text-xs font-medium">Processing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input Area */}
          <div className="p-3 border-t border-gray-200 bg-white shadow-inner">
            <div className="flex items-center space-x-2">
              {/* List Product Button for Artisans */}
              {isAuthenticated && user?.role === 'ARTISAN' && listingStep === 0 && (
                <button
                  onClick={startListingFlow}
                  className="bg-primary-50 hover:bg-primary-100 text-primary-700 border border-primary-200 px-3 py-2 rounded-full text-xs font-bold transition shrink-0 flex items-center space-x-1"
                >
                  <span>+ List Craft</span>
                </button>
              )}

              <button 
                onClick={handleRecord}
                className={`p-2.5 rounded-full transition shrink-0 ${
                  isRecording 
                    ? 'bg-red-600 text-white animate-pulse' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                title={isRecording ? 'Stop Recording' : 'Record Voice'}
                disabled={isProcessing}
              >
                <Mic className="w-5 h-5" />
              </button>

              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={listingStep > 0 ? "Enter details or speak..." : "Type/Ask a question..."}
                className="flex-1 border border-slate-200 rounded-full px-4 py-2.5 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm bg-slate-50 font-medium"
                disabled={isRecording || isProcessing || listingStep === 8}
              />
              
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isProcessing || isRecording || listingStep === 8}
                className="p-2.5 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-40 transition shrink-0 shadow-xs"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </div>
            {isRecording && <p className="text-[10px] text-red-600 mt-1.5 text-center font-bold animate-pulse">🎤 Recording audio... click mic again to stop</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultilingualChatbot;
