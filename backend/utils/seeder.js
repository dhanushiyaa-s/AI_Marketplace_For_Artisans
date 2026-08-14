const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const ArtisanProfile = require('../models/ArtisanProfile');

const categoriesData = [
  {
    name: 'Pottery',
    description: 'Beautiful clay and ceramic items handcrafted by local potters.',
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600'
  },
  {
    name: 'Textiles',
    description: 'Handwoven fabrics, garments, and traditional Indian wear.',
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&q=80&w=600'
  },
  {
    name: 'Jewellery',
    description: 'Exquisite traditional and modern handcrafted ornaments.',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600'
  },
  {
    name: 'Woodcraft',
    description: 'Fine items carved from premium wood like sandalwood and teak.',
    image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=600'
  }
];

const seedData = async () => {
  try {
    // Check if database already has users
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already has users. Skipping auto-seeding.');
      return;
    }

    console.log('Seeding initial data into database...');

    // 1. Create Default Users
    const artisanUser = await User.create({
      name: 'Ramesh Kumar',
      email: 'artisan@test.com',
      password: 'password123',
      role: 'ARTISAN',
      phone: '+919876543210',
      preferredLanguage: 'hi',
      address: {
        city: 'Jaipur',
        state: 'Rajasthan',
        street: 'Johari Bazaar Road',
        pincode: '302003'
      }
    });

    const customerUser = await User.create({
      name: 'Aisha Sharma',
      email: 'customer@test.com',
      password: 'password123',
      role: 'CUSTOMER',
      phone: '+919998887776',
      preferredLanguage: 'en',
      address: {
        city: 'Mumbai',
        state: 'Maharashtra',
        street: 'Colaba Causeway',
        pincode: '400001'
      }
    });

    // 2. Create Artisan Profile
    await ArtisanProfile.create({
      user: artisanUser._id,
      craftCategory: 'Pottery',
      location: 'Jaipur, Rajasthan',
      bio: 'Third-generation clay artisan specializing in traditional blue pottery and terracotta vases.',
      yearsOfExperience: 25,
      skills: ['Blue Pottery', 'Clay Molding', 'Vase Decoration'],
      averageRating: 4.8,
      totalReviews: 12
    });

    // 3. Create Categories
    const categories = [];
    for (const cat of categoriesData) {
      const createdCat = await Category.create(cat);
      categories.push(createdCat);
    }

    // 4. Create Products
    const productsData = [
      {
        artisan: artisanUser._id,
        title: 'Handcrafted Blue Pottery Ceramic Vase',
        description: 'A gorgeous decorative vase created using traditional Jaipur blue pottery techniques. Painted with beautiful floral patterns in royal cobalt blue.',
        originalDescription: 'हाथ से बना सुंदर जयपुर ब्लू पॉटरी फूलदान।',
        originalLanguage: 'hi',
        aiTagline: 'Timeless Jaipur artistry for your home.',
        price: 1250,
        category: categories.find(c => c.name === 'Pottery')._id,
        craftType: 'Blue Pottery',
        materials: ['Clay', 'Quartz', 'Cobalt Oxide'],
        stock: 5,
        images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&q=80&w=600']
      },
      {
        artisan: artisanUser._id,
        title: 'Pure Khadi Handloom Cotton Saree',
        description: 'Breathable, authentic handwoven Khadi cotton saree with simple borders. Perfect for both everyday wear and traditional celebrations.',
        originalDescription: 'शुद्ध खादी का सुंदर हथकरघा साड़ी।',
        originalLanguage: 'hi',
        aiTagline: 'Elegant heritage drape in pure cotton.',
        price: 2400,
        category: categories.find(c => c.name === 'Textiles')._id,
        craftType: 'Handloom Weaving',
        materials: ['Khadi Cotton'],
        stock: 3,
        images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600']
      },
      {
        artisan: artisanUser._id,
        title: 'Filigree Silver Jhumkas',
        description: 'Exquisite drop earrings showcasing intricate Indian filigree metalwork in sterling silver. Lightweight and extremely detailed.',
        originalDescription: 'हाथ से बना चांदी का सुंदर झुमका।',
        originalLanguage: 'hi',
        aiTagline: 'Intricate silver craftsmanship that shines.',
        price: 1800,
        category: categories.find(c => c.name === 'Jewellery')._id,
        craftType: 'Filigree Work',
        materials: ['Sterling Silver'],
        stock: 8,
        images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600']
      },
      {
        artisan: artisanUser._id,
        title: 'Rosewood Carved Jewellery Box',
        description: 'Secure your precious treasures in this solid rosewood box. Features velvet-lined interior compartments and brass accents.',
        originalDescription: 'नक्काशीदार शीशम की लकड़ी का आभूषण डिब्बा।',
        originalLanguage: 'hi',
        aiTagline: 'Rich rosewood carved for your treasures.',
        price: 1500,
        category: categories.find(c => c.name === 'Woodcraft')._id,
        craftType: 'Wood Carving',
        materials: ['Rosewood', 'Brass', 'Velvet'],
        stock: 4,
        images: ['https://images.unsplash.com/photo-1590156221122-c241e7f3900c?auto=format&fit=crop&q=80&w=600']
      }
    ];

    for (const prod of productsData) {
      await Product.create(prod);
    }

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
};

module.exports = seedData;
