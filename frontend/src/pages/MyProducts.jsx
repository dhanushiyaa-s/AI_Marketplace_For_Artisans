import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Edit, Plus, PackageOpen, Loader2 } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { getProducts, deleteProduct } from '../services/api';

const MyProducts = () => {
  const { user } = useAuthStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchArtisanProducts = async () => {
    setLoading(true);
    try {
      const userId = user?.id || user?._id;
      // Get all products, filter by this artisan
      const res = await getProducts({ artisan: userId });
      if (res.success) {
        setProducts(res.data);
      }
    } catch (err) {
      setError("Failed to fetch your product catalog.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtisanProducts();
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product listing?")) return;

    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete product.");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gray-900">My Product Directory</h1>
          <p className="text-sm text-gray-500 mt-1">View, manage, and edit your authentic artisan products.</p>
        </div>
        <Link to="/artisan/add-product" className="bg-primary-600 text-white px-4 py-2.5 rounded-lg hover:bg-primary-700 transition flex items-center space-x-2 font-medium">
          <Plus className="w-4 h-4" />
          <span>Add New Product (AI)</span>
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 rounded-xl">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
          <p className="text-gray-500 text-sm mt-3 font-medium">Loading your listings...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-center font-medium">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-xl flex flex-col items-center">
          <PackageOpen className="w-14 h-14 text-gray-300 mb-3" />
          <h3 className="text-lg font-bold text-gray-800">No products uploaded yet</h3>
          <p className="text-gray-500 text-sm mt-1 max-w-sm">
            Support your buyers by creating listings. Tap the button above to add a product using AI assistant translation!
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-xs border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Product details</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Price</th>
                  <th className="py-4 px-6">Stock</th>
                  <th className="py-4 px-6">Craft Style</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                {products.map((product) => {
                  const categoryName = typeof product.category === 'object' ? product.category?.name : 'Handicraft';
                  const mainImage = product.images && product.images.length > 0 ? product.images[0] : 'no-photo.jpg';
                  
                  return (
                    <tr key={product._id} className="hover:bg-gray-50/50 transition">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-4">
                          <img 
                            src={mainImage} 
                            alt={product.title} 
                            className="w-12 h-12 rounded-lg object-cover bg-gray-50 border border-gray-100"
                          />
                          <div>
                            <h4 className="font-serif font-bold text-gray-900 max-w-xs truncate">{product.title}</h4>
                            {product.aiTagline && (
                              <p className="text-xs text-primary-600 italic">"{product.aiTagline}"</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-medium text-primary-700">{categoryName}</td>
                      <td className="py-4 px-6 font-mono font-bold text-gray-900">₹{product.price}</td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          product.stock > 3 
                            ? 'bg-green-50 text-green-700' 
                            : product.stock > 0 
                            ? 'bg-amber-50 text-amber-700' 
                            : 'bg-red-50 text-red-700'
                        }`}>
                          {product.stock > 0 ? `${product.stock} In Stock` : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-medium text-gray-500">{product.craftType}</td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end space-x-3">
                          <button 
                            onClick={() => handleDelete(product._id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Delete Listing"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProducts;
