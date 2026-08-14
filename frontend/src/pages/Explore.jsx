import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RefreshCw } from 'lucide-react';
import { getProducts, getCategories } from '../services/api';
import ProductCard from '../components/ProductCard';
import useCartStore from '../store/cartStore';

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');

  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        if (res.success) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const query = {};
        if (selectedCategory && selectedCategory !== 'All') {
          // Find the category ID from the category name
          const catObj = categories.find(c => c.name === selectedCategory);
          if (catObj) {
            query.category = catObj._id;
          }
        }
        
        const res = await getProducts(query);
        if (res.success) {
          let filtered = res.data;
          if (search) {
            filtered = filtered.filter(p => 
              p.title.toLowerCase().includes(search.toLowerCase()) || 
              p.description.toLowerCase().includes(search.toLowerCase()) ||
              p.craftType.toLowerCase().includes(search.toLowerCase())
            );
          }
          setProducts(filtered);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProducts();
  }, [selectedCategory, search, categories]);

  const handleCategoryClick = (catName) => {
    setSelectedCategory(catName);
    const newParams = {};
    if (catName !== 'All') newParams.category = catName;
    if (search) newParams.search = search;
    setSearchParams(newParams);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    const newParams = {};
    if (selectedCategory !== 'All') newParams.category = selectedCategory;
    if (val) newParams.search = val;
    setSearchParams(newParams);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold font-serif text-primary-950 mb-2">Explore Heritage Handcrafted Goods</h1>
          <p className="text-gray-600 max-w-lg mx-auto text-sm">
            Discover and purchase authentic, hand-created legacy items sourced directly from weavers, potters, and woodcarvers.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-4 mb-8 flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by product name, materials, or craft type..."
              className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm"
            />
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
            <button className="flex items-center space-x-2 text-gray-600 border border-gray-200 px-4 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Category Toggles */}
        <div className="flex space-x-3 overflow-x-auto pb-4 mb-8 no-scrollbar scroll-smooth">
          <button
            onClick={() => handleCategoryClick('All')}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold transition shrink-0 shadow-xs ${
              selectedCategory === 'All'
                ? 'bg-primary-800 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            All Crafts
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => handleCategoryClick(cat.name)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition shrink-0 shadow-xs ${
                selectedCategory === cat.name
                  ? 'bg-primary-800 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="w-10 h-10 text-primary-600 animate-spin mb-4" />
            <p className="text-gray-500 text-sm font-medium">Loading authentic collections...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <span className="text-5xl mb-4 block">🏮</span>
            <h3 className="text-xl font-serif font-bold text-gray-900">No Crafts Found</h3>
            <p className="text-gray-500 mt-1 max-w-xs mx-auto text-sm">
              We couldn't find any products fitting your search criteria. Try a different query or category!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={addToCart}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
