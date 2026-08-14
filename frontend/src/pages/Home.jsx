import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-primary-50 py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary-900 leading-tight mb-6">
                Discover Authentic <span className="text-accent">Handmade</span> Crafts
              </h1>
              <p className="text-lg text-gray-700 mb-8 max-w-lg">
                Connect directly with artisans across India. Experience the beauty of traditional crafts, bridging language barriers with AI.
              </p>
              <div className="flex space-x-4">
                <Link to="/explore" className="bg-primary-600 text-white px-6 py-3 rounded-md font-medium hover:bg-primary-700 transition">
                  Shop Now
                </Link>
                <Link to="/register?role=artisan" className="bg-white text-primary-700 border border-primary-200 px-6 py-3 rounded-md font-medium hover:bg-primary-50 transition">
                  Join as Artisan
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              {/* Decorative grid of placeholder images representing crafts */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-primary-200 h-48 rounded-lg shadow-md animate-pulse"></div>
                <div className="bg-primary-300 h-64 rounded-lg shadow-md -mt-8 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-serif font-bold text-center text-primary-900 mb-12">Shop by Craft</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {['Pottery', 'Textiles', 'Jewellery', 'Woodcraft'].map((cat, i) => (
              <Link to={`/explore?category=${cat}`} key={i} className="group relative rounded-lg overflow-hidden shadow-sm hover:shadow-md transition">
                <div className="bg-primary-100 aspect-square w-full"></div>
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center group-hover:bg-opacity-20 transition">
                  <h3 className="text-white text-xl font-medium tracking-wider">{cat}</h3>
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
