const { PrismaClient, ProductStatus } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- Kalakrit Marketplace Seeder ---');

  // 1. Archive previous test products so they do not clutter marketplace
  const archiveResult = await prisma.product.updateMany({
    where: {
      status: 'PUBLISHED',
    },
    data: {
      status: 'ARCHIVED',
    },
  });
  console.log(`Archived ${archiveResult.count} previous test products.`);

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 2. Ensure Admin account exists
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@kalakrit.in' },
    update: { role: 'ADMIN', fullName: 'Admin Commissioner' },
    create: {
      email: 'admin@kalakrit.in',
      passwordHash,
      fullName: 'Admin Commissioner',
      role: 'ADMIN',
      phone: '+91 98765 00001',
    },
  });
  console.log('Admin ready:', adminUser.email);

  // 3. Ensure Patron account exists
  const patronUser = await prisma.user.upsert({
    where: { email: 'ananya.patron@kalakrit.in' },
    update: { role: 'CUSTOMER', fullName: 'Ananya Sharma' },
    create: {
      email: 'ananya.patron@kalakrit.in',
      passwordHash,
      fullName: 'Ananya Sharma',
      role: 'CUSTOMER',
      phone: '+91 98765 43210',
    },
  });
  console.log('Patron ready:', patronUser.email);

  // 4. Ensure Artisans exist
  const artisansData = [
    {
      email: 'ramesh.artisan@kalakrit.in',
      name: 'Rameshwaram Gowda',
      phone: '+91 98450 12345',
      craftTitle: 'Master Lacquerware Craftsman',
      bio: 'Inherited fourth-generation lacquered wooden toy craftsmanship from Channapatna. Trained in lathe-turning Wrightia tinctoria wood with natural vegetable dyes.',
      region: 'Channapatna',
      state: 'Karnataka',
      languagesSpoken: ['Kannada', 'Hindi', 'English'],
      isVerified: true,
    },
    {
      email: 'rashid.bidri@kalakrit.in',
      name: 'Mohammed Rashid',
      phone: '+91 98451 23456',
      craftTitle: 'National Awardee Bidri Inlayer',
      bio: 'Practicing 500-year-old Bahmani metallurgical traditions in Bidar fort quarter. Specializes in pure silver sheet inlay on oxidized zinc-copper alloys.',
      region: 'Bidar',
      state: 'Karnataka',
      languagesSpoken: ['Urdu', 'Hindi', 'Kannada'],
      isVerified: true,
    },
    {
      email: 'leela.jaipur@kalakrit.in',
      name: 'Leela Devi Sharma',
      phone: '+91 98452 34567',
      craftTitle: 'Heritage Blue Pottery Ceramist',
      bio: 'Pioneer of Kot Jewar Blue Pottery revival. Molds quartz and fuller earth paste, fired at low temperature and glazed with rich cobalt oxide.',
      region: 'Jaipur',
      state: 'Rajasthan',
      languagesSpoken: ['Hindi', 'Rajasthani', 'English'],
      isVerified: true,
    },
    {
      email: 'bashir.kashmir@kalakrit.in',
      name: 'Bashir Ahmed Mir',
      phone: '+91 98453 45678',
      craftTitle: 'Master Pashmina Handloom Weaver',
      bio: 'Spinning raw Changthangi cashmere fleece on traditional charkha in Srinagar old city. Intricate needlework Sozni borders.',
      region: 'Srinagar',
      state: 'Jammu & Kashmir',
      languagesSpoken: ['Kashmiri', 'Urdu', 'English'],
      isVerified: true,
    },
    {
      email: 'malati.madhubani@kalakrit.in',
      name: 'Malati Devi Jha',
      phone: '+91 98454 56789',
      craftTitle: 'Mithila Folk Painting Master',
      bio: 'Practicing ceremonial Kohbar and Bharni styles passed down through matrilineal lineage in Jitwarpur village. Paints on handmade silk using neem twigs and soot.',
      region: 'Madhubani',
      state: 'Bihar',
      languagesSpoken: ['Maithili', 'Hindi'],
      isVerified: true,
    },
  ];

  const artisanProfiles = {};
  for (const a of artisansData) {
    const user = await prisma.user.upsert({
      where: { email: a.email },
      update: { fullName: a.name, role: 'ARTISAN' },
      create: {
        email: a.email,
        passwordHash,
        fullName: a.name,
        role: 'ARTISAN',
        phone: a.phone,
      },
    });

    const profile = await prisma.artisanProfile.upsert({
      where: { userId: user.id },
      update: {
        craftTitle: a.craftTitle,
        bio: a.bio,
        region: a.region,
        state: a.state,
        languagesSpoken: a.languagesSpoken,
        isVerified: a.isVerified,
      },
      create: {
        userId: user.id,
        craftTitle: a.craftTitle,
        bio: a.bio,
        region: a.region,
        state: a.state,
        languagesSpoken: a.languagesSpoken,
        isVerified: a.isVerified,
      },
    });

    artisanProfiles[a.email] = profile;
    console.log(`Artisan profile ready: ${a.name} (${a.email})`);
  }

  // 5. Ensure the categories referenced by the demo products exist
  const categorySeeds = [
    { name: 'Channapatna Wooden Toys', slug: 'channapatna-toys', description: 'Handcrafted lacquered wooden toys from Karnataka.' },
    { name: 'Jaipur Blue Pottery', slug: 'jaipur-blue-pottery', description: 'Hand-painted quartz pottery from Rajasthan.' },
    { name: 'Bidriware Metalcraft', slug: 'bidriware', description: 'Silver-inlaid metalwork from Karnataka.' },
    { name: 'Kashmir Pashmina Shawls', slug: 'kashmir-pashmina', description: 'Handwoven and embroidered pashmina textiles.' },
    { name: 'Madhubani Folk Paintings', slug: 'madhubani-paintings', description: 'Traditional Mithila folk paintings.' },
    { name: 'Terracotta & Clay Art', slug: 'terracotta-craft', description: 'Hand-shaped terracotta and clay crafts.' },
  ];
  for (const category of categorySeeds) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description },
      create: category,
    });
  }

  // 6. Get Categories
  const categories = await prisma.category.findMany();
  const catMap = {};
  for (const c of categories) {
    catMap[c.slug] = c.id;
  }

  // 7. Seed 6 authentic crafts
  // NOTE ON DETERMINISTIC IMAGE BINDING:
  // Previously in such seed scripts, random or loose index-based image assignment (e.g. imageList[i])
  // caused severe title/image mismatches whenever arrays were reordered or modified.
  // We strictly bind each craft's image directly to its slugBase ('${slugBase}.jpg'), guaranteeing
  // 100% deterministic, immutable alignment between product title, craft category, and image file.
  const craftSeeds = [
    {
      slugBase: 'channapatna-rocking-horse',
      title: 'Authentic Channapatna Hand-Turned Rocking Horse',
      description: 'Hand-turned on traditional wooden lathes using ivory-wood (Aale Mara / Wrightia tinctoria) and polished using natural vegetable dyes and organic lac. 100% non-toxic, child-safe, and celebrating authentic Channapatna craftsmanship.',
      price: 850,
      stockQuantity: 18,
      categorySlug: 'channapatna-toys',
      artisanEmail: 'ramesh.artisan@kalakrit.in',
      originState: 'Karnataka',
      materials: ['Wrightia tinctoria wood', 'Natural vegetable lacquer', 'Castor oil finish'],
      dimensions: '22 x 18 x 8 cm',
    },
    {
      slugBase: 'channapatna-nesting-dolls',
      title: 'Handcrafted Channapatna Lacquered Nesting Dolls (Gombe)',
      description: 'A 5-piece generational nesting doll set handcrafted with precision fitting by master turners in Ramanagara district. Coated with organic kumkum red and turmeric yellow vegetable lacquer.',
      price: 1450,
      stockQuantity: 12,
      categorySlug: 'channapatna-toys',
      artisanEmail: 'ramesh.artisan@kalakrit.in',
      originState: 'Karnataka',
      materials: ['Hale wood', 'Organic turmeric extract', 'Natural tree gum lacquer'],
      dimensions: '16 x 8 cm (largest)',
    },
    {
      slugBase: 'jaipur-blue-pottery-vase',
      title: 'Jaipur Blue Pottery Persian Floral Glazed Vase',
      description: 'Distinctive clay-free ceramic vase handcrafted from ground quartz stone, recycled glass, and natural gums. Hand-painted with traditional Mughal motifs using cobalt oxide and copper oxide before a single low-temperature firing.',
      price: 2400,
      stockQuantity: 9,
      categorySlug: 'jaipur-blue-pottery',
      artisanEmail: 'leela.jaipur@kalakrit.in',
      originState: 'Rajasthan',
      materials: ['Ground quartz powder', 'Recycled glass', 'Cobalt blue glaze', 'Fuller earth'],
      dimensions: '30 x 14 cm',
    },
    {
      slugBase: 'bidriware-silver-aftaba',
      title: 'Bidriware Pure Silver Inlay Aftaba Decanter',
      description: 'Authentic 14th-century Bahmani metallurgical masterpiece crafted in Bidar. Zinc and copper alloy vessel intricately carved with 99.9% pure silver inlay wire, oxidised into deep velvet black using rare Bidar Fort volcanic soil.',
      price: 4600,
      stockQuantity: 5,
      categorySlug: 'bidriware',
      artisanEmail: 'rashid.bidri@kalakrit.in',
      originState: 'Karnataka',
      materials: ['Zinc-Copper alloy (16:1)', 'Pure Silver 99.9% Wire', 'Bidar Fort Soil Patina'],
      dimensions: '28 x 15 cm',
    },
    {
      slugBase: 'kashmir-pashmina-shawl',
      title: 'Kashmir Handloom Pashmina Sozni Embroidered Shawl',
      description: 'Spun from the ultra-fine winter undercoat of nomadic Changthangi goats grazing at 14,000 feet in Ladakh. Woven on traditional wooden handlooms in Srinagar and finished with microscopic Sozni needlework taking over 120 artisan hours.',
      price: 9800,
      stockQuantity: 4,
      categorySlug: 'kashmir-pashmina',
      artisanEmail: 'bashir.kashmir@kalakrit.in',
      originState: 'Jammu & Kashmir',
      materials: ['100% Changthangi Cashmere wool', 'Natural vegetable dyes', 'Fine silk needlework'],
      dimensions: '200 x 100 cm',
    },
    {
      slugBase: 'madhubani-tree-of-life',
      title: 'Madhubani Hand-Painted Tree of Life Silk Stole',
      description: 'Original Mithila ritual artwork hand-painted onto wild Tussar silk using bamboo nibs and natural mineral dyes. Depicts the timeless Tree of Life motif celebrating fertility and environmental harmony.',
      price: 3200,
      stockQuantity: 11,
      categorySlug: 'madhubani-paintings',
      artisanEmail: 'malati.madhubani@kalakrit.in',
      originState: 'Bihar',
      materials: ['Tussar Bhagalpuri silk', 'Lampblack soot pigment', 'Turmeric and indigo dyes'],
      dimensions: '180 x 55 cm',
    },
  ];

  const nowTimestamp = Date.now();
  const productsToSeed = craftSeeds.map((craft) => ({
    title: craft.title,
    slug: `${craft.slugBase}-${nowTimestamp}`,
    description: craft.description,
    price: craft.price,
    stockQuantity: craft.stockQuantity,
    categoryId: catMap[craft.categorySlug],
    artisanId: artisanProfiles[craft.artisanEmail]?.id,
    originState: craft.originState,
    materials: craft.materials,
    dimensions: craft.dimensions,
    // Deterministic slug-based image link:
    imageUrl: `http://localhost:5000/uploads/seed/${craft.slugBase}.jpg`,
  }));

  // Load cached multilingual product translations
  const fs = require('fs');
  const path = require('path');
  let translationsCache = [];
  try {
    const cachePath = path.join(__dirname, 'product_translations_cache.json');
    if (fs.existsSync(cachePath)) {
      translationsCache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    }
  } catch (err) {
    console.warn('Could not load translations cache:', err.message);
  }

  for (let i = 0; i < productsToSeed.length; i++) {
    const prod = productsToSeed[i];
    const trans = translationsCache[i] || {};
    const created = await prisma.product.create({
      data: {
        title: prod.title,
        slug: prod.slug,
        description: prod.description,
        price: prod.price,
        stockQuantity: prod.stockQuantity,
        categoryId: prod.categoryId,
        artisanId: prod.artisanId,
        originState: prod.originState,
        materials: prod.materials,
        dimensions: prod.dimensions,
        status: ProductStatus.PUBLISHED,
        isSample: true,
        titleTranslations: trans.titleTranslations || null,
        descriptionTranslations: trans.descriptionTranslations || null,
        tagTranslations: trans.tagTranslations || null,
        images: {
          create: [
            {
              imageUrl: prod.imageUrl,
              publicId: `seed-${prod.slug}`,
              isPrimary: true,
              displayOrder: 0,
            },
          ],
        },
      },
    });
    console.log(`✓ Seeded craft: "${created.title}" (₹${created.price}) with translations and image`);
  }

  console.log('--- Seeding completed successfully! ---');
}

main().catch(console.error).finally(() => prisma.$disconnect());
