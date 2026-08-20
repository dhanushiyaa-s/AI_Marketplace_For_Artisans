import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const ProductCard = ({ product, onAddToCart }) => {
  const { user } = useAuthStore();
  const { title, price, images, craftType, aiTagline, category, stock, artisan } = product;

  const imageUrl = images && images.length > 0 ? images[0] : 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600';
  const categoryName = typeof category === 'object' ? category?.name : 'Handicraft';
  const artisanName = artisan?.name || 'Local Artisan';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition overflow-hidden flex flex-col h-full group">
      {/* Image & Craft tag */}
      <Link to={`/products/${product._id}`} className="relative aspect-square w-full bg-gray-50 overflow-hidden block">
        <img 
          src={imageUrl} 
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <span className="absolute top-3 left-3 bg-primary-100 text-primary-800 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
          {craftType}
        </span>
        {stock === 0 && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-red-600 text-white font-bold text-xs px-3 py-1.5 rounded-md uppercase tracking-wider">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-1.5 text-xs text-gray-500 font-medium">
          <span>
            {artisan?._id ? (
              <Link to={`/artisans/${artisan._id}`} className="hover:text-primary-600">By {artisanName}</Link>
            ) : (
              `By ${artisanName}`
            )}
          </span>
          <span className="text-primary-600 font-semibold">{categoryName}</span>
        </div>
        
        <h3 className="text-gray-900 font-serif font-bold text-lg mb-1 leading-snug line-clamp-1 hover:text-primary-700">
          <Link to={`/products/${product._id}`}>{title}</Link>
        </h3>
        
        {aiTagline && (
          <p className="text-xs text-primary-600 italic font-medium mb-3 line-clamp-1">
            "{aiTagline}"
          </p>
        )}
        
        <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-grow">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
          <div>
            <span className="text-xs text-gray-400 block font-medium">Price</span>
            <span className="text-xl font-bold text-gray-900 font-mono">₹{price}</span>
          </div>
          
          {user?.role !== 'ARTISAN' && stock > 0 && (
            <button
              onClick={() => onAddToCart(product)}
              className="bg-primary-600 hover:bg-primary-700 text-white p-2.5 rounded-lg flex items-center justify-center transition shadow-xs hover:shadow-sm animate-button-hover"
              title="Add to Cart"
            >
              <ShoppingCart className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
