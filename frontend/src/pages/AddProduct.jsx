import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, ArrowLeft, Image as ImageIcon, Upload } from 'lucide-react';
import { getCategories, createProduct, enhanceDescription, translateText } from '../services/api';
import useAuthStore from '../store/authStore';

const AddProduct = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [error, setError] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    category: '',
    craftType: '',
    materials: '',
    stock: '5',
    imageUrl: ''
  });

  // AI Fields
  const [aiLanguage, setAiLanguage] = useState('hi'); // Default: Hindi
  const [rawDescription, setRawDescription] = useState('');
  const [enhancedDescription, setEnhancedDescription] = useState('');
  const [aiTagline, setAiTagline] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await getCategories();
        if (res.success && res.data.length > 0) {
          setCategories(res.data);
          // Set default category
          setFormData(prev => ({ ...prev, category: res.data[0]._id }));
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCats();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageUploading(true);
    setError(null);
    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const uploadRes = await fetch(`${API_BASE}/uploads`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: uploadData
      });
      const data = await uploadRes.json();
      if (data.success) {
        setFormData(prev => ({ ...prev, imageUrl: data.url }));
      } else {
        setError(data.message || "Failed to upload image.");
      }
    } catch (err) {
      console.error(err);
      setError("Image upload failed. Please try again.");
    } finally {
      setImageUploading(false);
    }
  };

  const handleAiEnhance = async () => {
    if (!rawDescription.trim()) {
      setError("Please describe the product in your native language first.");
      return;
    }

    setAiLoading(true);
    setError(null);
    try {
      // 1. If language is not English, translate it to English first
      let englishText = rawDescription;
      if (aiLanguage !== 'en') {
        const translateData = await translateText(rawDescription, aiLanguage, 'en');
        if (translateData.success && translateData.translatedText) {
          englishText = translateData.translatedText;
        }
      }

      // 2. Enhance description & generate tagline
      const enhanceRes = await enhanceDescription(englishText);
      if (enhanceRes.success) {
        setEnhancedDescription(enhanceRes.enhancedDescription);
        setAiTagline(enhanceRes.aiTagline);
        setShowPreview(true);
      }
    } catch (err) {
      console.error(err);
      setEnhancedDescription(rawDescription);
      setAiTagline("Handmade with legacy.");
      setShowPreview(true);
      setError("AI Service is temporarily offline. Your original description has been saved as-is for the listing.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!enhancedDescription) {
      setError("Please describe your product and click 'Enhance with AI' to generate the English description.");
      return;
    }
    if (!formData.imageUrl) {
      setError("A product image is required. Upload a photo of your craft before listing.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const productPayload = {
        title: formData.title,
        description: enhancedDescription,
        originalDescription: rawDescription,
        originalLanguage: aiLanguage,
        aiTagline,
        price: Number(formData.price),
        category: formData.category,
        craftType: formData.craftType || 'Handicraft',
        materials: formData.materials.split(',').map(m => m.trim()).filter(Boolean),
        stock: Number(formData.stock),
        images: [formData.imageUrl]
      };

      const res = await createProduct(productPayload);
      if (res.success) {
        navigate('/artisan/products');
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create product listing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back button */}
      <button 
        onClick={() => navigate('/artisan/products')}
        className="flex items-center space-x-2 text-gray-500 hover:text-gray-900 transition mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm font-semibold">Back to Catalog</span>
      </button>

      <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-8">
        <h1 className="text-2xl font-serif font-bold text-gray-900 mb-2">Create Product Listing</h1>
        <p className="text-sm text-gray-500 mb-8">
          Upload products in your native language. Our AI will automatically translate and compose a premium English description.
        </p>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Main Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700">Product Title (English / Common name)</label>
              <input 
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Handpainted Terracotta Urn"
                className="w-full mt-1.5 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full mt-1.5 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 bg-white"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">Price (₹ INR)</label>
              <input 
                type="number"
                name="price"
                required
                min="1"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="1500"
                className="w-full mt-1.5 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">Stock Count</label>
              <input 
                type="number"
                name="stock"
                required
                min="1"
                value={formData.stock}
                onChange={handleInputChange}
                placeholder="5"
                className="w-full mt-1.5 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">Craft Type</label>
              <input 
                type="text"
                name="craftType"
                required
                value={formData.craftType}
                onChange={handleInputChange}
                placeholder="e.g. Clay Modeling, Handloom Saree"
                className="w-full mt-1.5 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">Materials (comma separated)</label>
              <input 
                type="text"
                name="materials"
                value={formData.materials}
                onChange={handleInputChange}
                placeholder="Clay, Quartz, Cobalt"
                className="w-full mt-1.5 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          {/* Real Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 flex items-center space-x-2">
              <ImageIcon className="w-4 h-4 text-gray-400" />
              <span>Product Image (Required)</span>
            </label>
            
            {formData.imageUrl ? (
              <div className="mt-2 relative w-48 aspect-square rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                <img src={formData.imageUrl} alt="Uploaded preview" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                  className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition"
                  title="Remove Image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="mt-2 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:bg-gray-50 transition max-w-md">
                {imageUploading ? (
                  <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
                ) : (
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                )}
                <span className="text-sm font-semibold text-gray-600">Click to upload craft photo</span>
                <span className="text-xs text-gray-400 mt-0.5">PNG, JPG, JPEG up to 5MB</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageUpload} 
                  disabled={imageUploading} 
                />
              </label>
            )}
          </div>

          {/* AI Language Description Tool */}
          <div className="bg-primary-50/50 rounded-xl p-6 border border-primary-100 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-bold text-primary-950 font-serif flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-accent animate-pulse" />
                <span>Multilingual AI Description Composer</span>
              </h3>
              
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-gray-500">I prefer speaking/typing in:</span>
                <select
                  value={aiLanguage}
                  onChange={(e) => setAiLanguage(e.target.value)}
                  className="border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none bg-white font-medium text-gray-700"
                >
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="kn">ಕನ್ನಡ (Kannada)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-primary-800 uppercase tracking-wider">Describe your craft (Raw or vernacular text)</label>
              <textarea 
                rows="4"
                value={rawDescription}
                onChange={(e) => setRawDescription(e.target.value)}
                placeholder="e.g. यह सुंदर नीली मिट्टी का बर्तन है जिसे जयपुर की पारंपरिक विधि से तैयार किया गया है। इसमें फूलों के सुंदर डिज़ाइन हैं।"
                className="w-full mt-1.5 border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 bg-white"
              />
            </div>

            <button
              type="button"
              onClick={handleAiEnhance}
              disabled={aiLoading}
              className="bg-primary-700 hover:bg-primary-800 text-white font-bold px-5 py-2.5 rounded-lg text-sm flex items-center justify-center space-x-2 transition shadow-xs disabled:opacity-50"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enhancing and Translating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Enhance with AI</span>
                </>
              )}
            </button>

            {/* Preview Box */}
            {showPreview && (
              <div className="bg-white rounded-lg p-4 border border-primary-200 space-y-3 shadow-xs animate-fade-in">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <h4 className="text-xs font-bold text-primary-800 uppercase tracking-wider">AI Enhancement Preview</h4>
                  <span className="bg-primary-100 text-primary-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">English Translation</span>
                </div>
                
                {aiTagline && (
                  <div>
                    <span className="text-[10px] font-semibold text-gray-400 block uppercase">Generated Marketing Tagline</span>
                    <p className="text-sm font-semibold italic text-primary-700">"{aiTagline}"</p>
                  </div>
                )}

                <div>
                  <span className="text-[10px] font-semibold text-gray-400 block uppercase">Product Description</span>
                  <p className="text-sm text-gray-700 leading-relaxed mt-1">{enhancedDescription}</p>
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !enhancedDescription || !formData.imageUrl}
            className="w-full bg-primary-800 hover:bg-primary-900 text-white py-3.5 rounded-xl font-bold transition shadow-md disabled:opacity-50 flex items-center justify-center space-x-2 text-base"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
            <span>Create Product Listing</span>
          </button>

        </form>
      </div>
    </div>
  );
};

// Add a simple Close icon helper mapping
const X = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
  </svg>
);

export default AddProduct;
