import { Link } from 'react-router-dom';
import { Sparkles, Globe, Heart, ShieldCheck, ArrowRight } from 'lucide-react';

const Home = () => {
  const categoriesData = [
    { name: 'Pottery', img: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=500' },
    { name: 'Textiles', img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=500' },
    { name: 'Jewellery', img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=500' },
    { name: 'Woodcraft', img: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=500' }
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="bg-primary-50 py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-primary-750 bg-primary-100 inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                Direct From Indian Artisans
              </span>
              <h1 className="text-4xl md:text-5.5xl font-serif font-bold text-primary-950 leading-tight mb-6">
                Discover Authentic <span className="text-accent underline decoration-wavy decoration-amber-500">Handmade</span> Heritage
              </h1>
              <p className="text-lg text-slate-700 leading-relaxed max-w-lg">
                Connect directly with master weavers, potters, and woodcarvers. Experience the beauty of legacy crafts, breaking language barriers with local Indic AI translation.
              </p>
              <div className="flex space-x-4 pt-2">
                <Link to="/explore" className="bg-primary-800 text-white px-7 py-3.5 rounded-xl font-bold hover:bg-primary-900 transition shadow-md flex items-center space-x-1.5">
                  <span>Explore Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/register?role=artisan" className="bg-white text-primary-800 border border-slate-200 px-7 py-3.5 rounded-xl font-bold hover:bg-slate-50 transition shadow-xs">
                  Artisan Registration
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              {/* Premium overlapping layout of actual crafts */}
              <div className="grid grid-cols-2 gap-4 relative">
                <div className="aspect-3/4 rounded-2xl overflow-hidden shadow-lg border border-white">
                  <img 
                    src="https://images.unsplash.com/photo-1581375074612-d1fd0e661aeb?auto=format&fit=crop&q=80&w=400" 
                    alt="Indian Saree Handloom" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-3/4 rounded-2xl overflow-hidden shadow-lg border border-white mt-12">
                  <img 
                    src="https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&q=80&w=400" 
                    alt="Handmade Wooden Dolls" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Selling Points Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs space-y-3">
            <Globe className="w-10 h-10 text-primary-650" />
            <h3 className="text-lg font-bold text-slate-900 font-serif">Indic Translation</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Describe products in Hindi, Kannada, Tamil, or Telugu. Our AI automatically translates and enhances listings to English.
            </p>
          </div>
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs space-y-3">
            <Heart className="w-10 h-10 text-red-500" />
            <h3 className="text-lg font-bold text-slate-900 font-serif">Supporting Legacies</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              We cut out middle-men. 100% of purchase values go directly back to the weaving societies and rural potters.
            </p>
          </div>
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-xs space-y-3">
            <ShieldCheck className="w-10 h-10 text-emerald-600" />
            <h3 className="text-lg font-bold text-slate-900 font-serif">Secure Direct Sourcing</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every item is verified. Shop with confidence knowing your products are authentic, hand-created legacy items.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-lg mx-auto mb-10">
            <h2 className="text-3xl font-serif font-bold text-primary-950">Shop by Category</h2>
            <p className="text-xs text-slate-500 mt-1">Discover centuries-old traditions curated into beautiful lifestyle items</p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {categoriesData.map((cat, i) => (
              <Link 
                to={`/explore?category=${cat.name}`} 
                key={i} 
                className="group relative rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition aspect-square"
              >
                <img 
                  src={cat.img} 
                  alt={cat.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent flex items-end p-5">
                  <div>
                    <h3 className="text-white text-xl font-serif font-bold">{cat.name}</h3>
                    <span className="text-[10px] text-primary-200 uppercase font-semibold tracking-wider flex items-center mt-1 group-hover:text-white">
                      <span>Browse creations</span>
                      <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
