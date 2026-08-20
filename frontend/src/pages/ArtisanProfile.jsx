import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProducts } from '../services/api';
import { MapPin, Briefcase, Star, Sparkles, Loader2, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const ArtisanProfile = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArtisanData = async () => {
      setLoading(true);
      setError(null);
      try {
        const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        
        // Fetch profile
        const profileRes = await axios.get(`${API_BASE}/artisans/${id}`);
        if (profileRes.data.success) {
          setProfile(profileRes.data.data);
        }

        // Fetch products by this artisan
        const productsRes = await getProducts({ artisan: id });
        if (productsRes.success) {
          setProducts(productsRes.data);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load artisan profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchArtisanData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="text-center py-20">
        <p className="text-red-650 font-bold">{error || 'Artisan profile not found.'}</p>
        <Link to="/explore" className="mt-4 inline-block bg-primary-650 text-white px-4 py-2 rounded-xl text-xs font-semibold">Back to Explore</Link>
      </div>
    );
  }

  const averageRating = profile.averageRating || 'Unrated';
  const yearsExp = profile.yearsOfExperience || 'N/A';
  const name = profile.user?.name || 'Local Artisan';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Back button */}
      <Link to="/explore" className="inline-flex items-center space-x-2 text-slate-450 hover:text-slate-900 transition text-xs font-semibold">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Store</span>
      </Link>

      {/* Header Profile card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary-100 bg-slate-50 shrink-0">
            <img 
              src={profile.user?.profilePicture || 'https://images.unsplash.com/photo-1590156221122-c241e7f3900c?auto=format&fit=crop&q=80&w=250'} 
              alt={name} 
              className="w-full h-full object-cover" 
            />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold font-serif text-slate-950 leading-tight">{name}</h1>
            <p className="text-xs text-primary-750 bg-primary-50 inline-block px-3 py-1 rounded-full font-bold uppercase tracking-wider">
              {profile.craftCategory} Specialist
            </p>
            
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-450 font-medium">
              <span className="flex items-center space-x-1">
                <MapPin className="w-4 h-4 text-slate-350" />
                <span>{profile.location}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Briefcase className="w-4 h-4 text-slate-350" />
                <span>{yearsExp} Years Experience</span>
              </span>
              <span className="flex items-center space-x-1 text-slate-800">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-bold">{averageRating}</span>
                <span className="text-slate-400 font-medium">({profile.totalReviews || 0} reviews)</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Bio & Skills */}
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">About the Artisan</h3>
            <p className="text-sm text-slate-650 leading-relaxed">{profile.bio || 'This artisan has not provided a biography yet.'}</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-serif font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">Skills & Techniques</h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills && profile.skills.map((skill, idx) => (
                <span key={idx} className="bg-slate-50 border border-slate-200 text-slate-650 px-3 py-1 rounded-lg text-xs font-semibold">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Products List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="font-serif font-bold text-xl text-slate-900 border-b border-slate-150 pb-2">Creations by {name}</h2>
          
          {products.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200/60 text-slate-400 text-sm">
              This artisan has no active listings.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {products.map(product => (
                <div key={product._id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition duration-200 flex flex-col h-full group">
                  <Link to={`/products/${product._id}`} className="aspect-square bg-slate-50 relative overflow-hidden block">
                    <img 
                      src={product.images && product.images[0] ? product.images[0] : 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600'} 
                      alt={product.title} 
                      className="w-full h-full object-cover group-hover:scale-102 transition duration-300"
                    />
                    <span className="absolute top-3 left-3 bg-primary-100 text-primary-850 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {product.craftType}
                    </span>
                  </Link>

                  <div className="p-5 flex-grow flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <h3 className="font-serif font-bold text-base text-slate-900 leading-snug line-clamp-1">
                        <Link to={`/products/${product._id}`} className="hover:text-primary-700">{product.title}</Link>
                      </h3>
                      {product.aiTagline && (
                        <span className="text-xs italic text-primary-650 block">"{product.aiTagline}"</span>
                      )}
                      <p className="text-xs text-slate-450 line-clamp-2 leading-relaxed">{product.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-auto">
                      <span className="text-lg font-bold font-mono text-slate-900">₹{product.price}</span>
                      <Link 
                        to={`/products/${product._id}`} 
                        className="text-xs font-bold text-primary-700 hover:text-primary-900 uppercase tracking-wider flex items-center space-x-0.5"
                      >
                        <span>View Details</span>
                        <Sparkles className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default ArtisanProfile;
