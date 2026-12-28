const { PrismaClient, Role, ProductStatus, ModerationStatus } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const categories = [
  { name: "Toys & Games", slug: "toys-games", description: "Traditional handcrafted toys and heritage board games" },
  { name: "Paintings & Art", slug: "paintings-art", description: "Madhubani, Warli, Pattachitra and authentic folk painting" },
  { name: "Jewellery & Accessories", slug: "jewellery-accessories", description: "Filigree, terracotta, and handcrafted heritage jewellery" },
  { name: "Pottery & Ceramics", slug: "pottery-ceramics", description: "Studio terracotta, blue pottery, and terracotta cookware" },
  { name: "Textiles & Embroidery", slug: "textiles-embroidery", description: "Handloom sarees, Ikat, block prints, and Kasuti embroidery" },
  { name: "Woodcraft", slug: "woodcraft", description: "Carved rosewood, sandalwood, and lathe-turned homeware" },
  { name: "Home Decor", slug: "home-decor", description: "Bidriware, brass bell metal, and heritage wall hangings" },
  { name: "Kitchen & Dining", slug: "kitchen-dining", description: "Clay cookware, kansa bronze, and hand-carved tableware" },
  { name: "Sculptures & Figurines", slug: "sculptures-figurines", description: "Dhokra lost-wax casting and stone carvings" },
  { name: "Bags & Accessories", slug: "bags-accessories", description: "Jute craft, leather mojari, and embroidered potlis" },
];

const products = [
  {
    "sourceId": "KAL001",
    "title": "Channapatna Wooden Spinning Top",
    "category": "Toys & Games",
    "craftTradition": "Channapatna",
    "region": "Karnataka",
    "material": "Wood",
    "price": 599.0,
    "description": "Traditional turned wooden spinning toy associated with Channapatna's lacquered wood-toy tradition.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Channapatna-toys.jpg"
  },
  {
    "sourceId": "KAL002",
    "title": "Channapatna Wooden Toy Set",
    "category": "Toys & Games",
    "craftTradition": "Channapatna",
    "region": "Karnataka",
    "material": "Wood",
    "price": 899.0,
    "description": "Handcrafted colourful wooden toys made using the traditional Channapatna turning and lacquering technique.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Finished_Channapatna_toys.jpg"
  },
  {
    "sourceId": "KAL003",
    "title": "Warli Folk Painting on Cloth",
    "category": "Paintings & Art",
    "craftTradition": "Warli",
    "region": "Maharashtra",
    "material": "Cloth",
    "price": 720.0,
    "description": "Hand-painted Warli artwork featuring geometric figures and scenes inspired by everyday community life.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Warli_painting.jpg"
  },
  {
    "sourceId": "KAL004",
    "title": "Gond Canvas Painting",
    "category": "Paintings & Art",
    "craftTradition": "Gond",
    "region": "Madhya Pradesh",
    "material": "Canvas",
    "price": 1260.0,
    "description": "Hand-painted Gond artwork using characteristic dots, lines, animals, nature motifs and storytelling imagery.",
    "imageUrl": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoUSTtmFZMaTPHuI257MO9KA08GTBOT58YCqz7JaPoF3s3h3tKv-gUM7Pg&s=10"
  },
  {
    "sourceId": "KAL005",
    "title": "Mysore Style Painting",
    "category": "Paintings & Art",
    "craftTradition": "Mysore Painting",
    "region": "Karnataka",
    "material": "Wood/Canvas",
    "price": 2500.0,
    "description": "Decorative painting inspired by the Mysore school, known for detailed line work and traditional religious themes.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Mysore_Painting.jpg"
  },
  {
    "sourceId": "KAL006",
    "title": "Pattachitra Jagannath Painting",
    "category": "Paintings & Art",
    "craftTradition": "Pattachitra",
    "region": "Odisha",
    "material": "Cloth",
    "price": 2200.0,
    "description": "Traditional Odisha scroll-painting style featuring Jagannath imagery and detailed naturalistic ornamentation.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/PAINTING_PATACHITRA.jpg"
  },
  {
    "sourceId": "KAL007",
    "title": "Kutch Embroidered Sling Bag",
    "category": "Bags & Accessories",
    "craftTradition": "Kutch Embroidery",
    "region": "Gujarat",
    "material": "Cotton/Textile",
    "price": 699.0,
    "description": "Handmade bag featuring colourful Kutchi embroidery motifs and mirror-work-inspired detailing.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Antique_Kutch_Embroidery.jpg"
  },
  {
    "sourceId": "KAL008",
    "title": "Kutch Embroidered Shopper Bag",
    "category": "Bags & Accessories",
    "craftTradition": "Kutch Embroidery",
    "region": "Gujarat",
    "material": "Textile",
    "price": 1155.0,
    "description": "Decorative shopper bag inspired by Kutch embroidery traditions, combining textile construction with hand embellishment.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Kutchi_Embroidery_2.png"
  },
  {
    "sourceId": "KAL009",
    "title": "Phulkari Embroidered Dupatta",
    "category": "Textiles & Embroidery",
    "craftTradition": "Phulkari",
    "region": "Punjab",
    "material": "Cotton/Silk",
    "price": 1849.0,
    "description": "Punjabi textile featuring colourful floral embroidery characteristic of the Phulkari tradition.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Phulkari.jpg"
  },
  {
    "sourceId": "KAL010",
    "title": "Pedana Kalamkari Stole",
    "category": "Textiles & Embroidery",
    "craftTradition": "Pedana Kalamkari",
    "region": "Andhra Pradesh",
    "material": "Cotton",
    "price": 690.0,
    "description": "Hand block-printed textile inspired by the Pedana Kalamkari tradition and its natural-dye aesthetic.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Kalamkar-01.jpg"
  },
  {
    "sourceId": "KAL011",
    "title": "Tussar Silk Tribal-Print Saree",
    "category": "Textiles & Embroidery",
    "craftTradition": "Tussar Silk / Tribal Textile",
    "region": "Chhattisgarh",
    "material": "Tussar Silk",
    "price": 3500.0,
    "description": "Handloom tussar silk textile incorporating traditional tribal-style narrative motifs and embroidered details.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Art_of_Andhra_Pradesh.jpg"
  },
  {
    "sourceId": "KAL012",
    "title": "Jaipur Blue Pottery Vase",
    "category": "Pottery & Ceramics",
    "craftTradition": "Jaipur Blue Pottery",
    "region": "Rajasthan",
    "material": "Ceramic/Quartz",
    "price": 699.0,
    "description": "Decorative blue pottery vessel using the distinctive blue-and-white floral vocabulary associated with Jaipur.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Blue_Pottery_Designer_Vase.jpg"
  },
  {
    "sourceId": "KAL013",
    "title": "Khurja Pottery Flower Vase",
    "category": "Pottery & Ceramics",
    "craftTradition": "Khurja Pottery",
    "region": "Uttar Pradesh",
    "material": "Ceramic",
    "price": 378.0,
    "description": "Glazed decorative vase inspired by Khurja's established ceramic and pottery manufacturing tradition.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Blue_Pottery_painted_object.jpg"
  },
  {
    "sourceId": "KAL014",
    "title": "Khurja Ceramic Dinner Bowl Set",
    "category": "Kitchen & Dining",
    "craftTradition": "Khurja Pottery",
    "region": "Uttar Pradesh",
    "material": "Ceramic",
    "price": 1290.0,
    "description": "Hand-finished ceramic dinnerware inspired by the Khurja pottery tradition.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Blue_Pottery_Jaipur_Collection.jpg"
  },
  {
    "sourceId": "KAL015",
    "title": "Bastar Bell-Metal Musician Figurine",
    "category": "Sculptures & Figurines",
    "craftTradition": "Bastar Dhokra",
    "region": "Chhattisgarh",
    "material": "Bell Metal",
    "price": 2199.0,
    "description": "Handcrafted figurine inspired by Bastar's bell-metal lost-wax metalworking tradition.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Pankaj_Oudhia_on_Bastar_%283%29.jpg"
  },
  {
    "sourceId": "KAL016",
    "title": "Dhokra Fish Pen Stand",
    "category": "Home Decor",
    "craftTradition": "Dhokra",
    "region": "Odisha/Chhattisgarh",
    "material": "Dhokra Metal",
    "price": 1365.0,
    "description": "Functional desk accessory shaped as a fish and made in the traditional Dhokra metal-casting aesthetic.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Pankaj_Oudhia_on_Bastar_%283%29.jpg"
  },
  {
    "sourceId": "KAL017",
    "title": "Wooden Tarkashi Elephant",
    "category": "Sculptures & Figurines",
    "craftTradition": "Tarkashi",
    "region": "Rajasthan",
    "material": "Wood/Brass",
    "price": 693.0,
    "description": "Wooden elephant decor featuring fine brass inlay inspired by Rajasthan's Tarkashi decorative craft.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Wooden_toys.JPG"
  },
  {
    "sourceId": "KAL018",
    "title": "Wooden Tarkashi Camel",
    "category": "Home Decor",
    "craftTradition": "Tarkashi",
    "region": "Rajasthan",
    "material": "Wood/Brass",
    "price": 383.0,
    "description": "Decorative camel combining carved wood with brass inlay details associated with Tarkashi work.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Wooden_toys_%28cropped%29.JPG"
  },
  {
    "sourceId": "KAL019",
    "title": "Paper Mache Elephant Family",
    "category": "Home Decor",
    "craftTradition": "Kashmiri Papier-Mâché",
    "region": "Jammu & Kashmir",
    "material": "Paper Mache",
    "price": 2490.0,
    "description": "Handcrafted papier-mâché elephant decor inspired by Kashmir's painted papier-mâché tradition.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Papier-mache_Kashmir.jpg"
  },
  {
    "sourceId": "KAL020",
    "title": "Paper Mache Coaster Set",
    "category": "Home Decor",
    "craftTradition": "Kashmiri Papier-Mâché",
    "region": "Jammu & Kashmir",
    "material": "Paper Mache",
    "price": 749.0,
    "description": "Decorative coaster set using the papier-mâché medium traditionally associated with Kashmir.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Papier-mache.jpg"
  },
  {
    "sourceId": "KAL021",
    "title": "Terracotta Decorative Plate",
    "category": "Home Decor",
    "craftTradition": "Bishnupur Terracotta",
    "region": "West Bengal",
    "material": "Terracotta",
    "price": 850.0,
    "description": "Decorative terracotta plate inspired by Bishnupur's sculptural and architectural terracotta tradition.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Terracotta_01.jpg"
  },
  {
    "sourceId": "KAL022",
    "title": "Terracotta Hanging Diya",
    "category": "Kitchen & Dining",
    "craftTradition": "Terracotta Craft",
    "region": "West Bengal",
    "material": "Terracotta",
    "price": 1100.0,
    "description": "Handmade terracotta hanging oil lamp intended for festive or home decoration.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Terracotta_works_at_Madan_Mohan_temple_in_Bishnupur_West_Bengal.jpg"
  },
  {
    "sourceId": "KAL023",
    "title": "Rogan Art Textile Panel",
    "category": "Paintings & Art",
    "craftTradition": "Rogan Art",
    "region": "Kutch, Gujarat",
    "material": "Textile",
    "price": 5000.0,
    "description": "Decorative textile artwork inspired by Rogan painting, a distinctive Kutch textile-art tradition.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Nirmika_Rogan_Art_1.jpg"
  },
  {
    "sourceId": "KAL024",
    "title": "Blue Pottery Cookie Jar",
    "category": "Kitchen & Dining",
    "craftTradition": "Jaipur Blue Pottery",
    "region": "Rajasthan",
    "material": "Ceramic/Quartz",
    "price": 699.0,
    "description": "Decorative storage jar inspired by Jaipur blue pottery motifs and surface decoration.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Blue_Pottery_Jaipur_Collection.jpg"
  },
  {
    "sourceId": "KAL025",
    "title": "Handcrafted Brass-Cast Bell",
    "category": "Home Decor",
    "craftTradition": "Traditional Brass Casting",
    "region": "Rajasthan/Gujarat",
    "material": "Brass",
    "price": 2199.0,
    "description": "Decorative cast-metal bell suitable for hanging decor, inspired by Indian traditional metal-craft practices.",
    "imageUrl": "https://commons.wikimedia.org/wiki/Special:FilePath/Brass_bell.jpg"
  }
];

function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function ensureDemoUser({ email, fullName, role, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.role !== role) {
      throw new Error(`Demo account ${email} exists with unexpected role ${existing.role}; refusing to change its role.`);
    }
    // Never reset or modify an existing account's password or profile.
    return existing;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.create({
    data: { email, fullName, role, passwordHash, isActive: true },
  });
}

async function main() {
  console.log("[KalaKrit seed] Starting non-destructive production seed.");

  const categoryByName = new Map();
  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
    categoryByName.set(category.name, record.id);
  }
  console.log(`[KalaKrit seed] Categories ready: ${categoryByName.size}`);

  // These two accounts intentionally match the public Quick Demo buttons.
  // They are demo-only credentials and must never be used for real personal data.
  const customer = await ensureDemoUser({
    email: "customer@kalakrit.in",
    fullName: "Ananya Sharma",
    role: Role.CUSTOMER,
    password: "1234",
  });

  const artisan = await ensureDemoUser({
    email: "artisan@kalakrit.in",
    fullName: "Master Craftsman Devraj",
    role: Role.ARTISAN,
    password: "1234",
  });

  await prisma.cart.upsert({
    where: { userId: customer.id },
    update: {},
    create: { userId: customer.id },
  });

  await prisma.artisanProfile.upsert({
    where: { userId: artisan.id },
    update: {},
    create: {
      userId: artisan.id,
      craftTitle: "Master Woodturner & Lacquer Artisan",
      bio: "Practicing the traditional craft of wood turning and lacquer toy making in Karnataka.",
      region: "Channapatna",
      state: "Karnataka",
      languagesSpoken: ["English", "Kannada"],
      isVerified: true,
      verificationStatus: ModerationStatus.APPROVED,
    },
  });

  // Admin is deliberately not created with the public demo password "1234".
  // Set DEMO_ADMIN_PASSWORD as a private Render environment variable to provision it.
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD;
  if (adminPassword) {
    if (adminPassword.length < 20) {
      throw new Error("DEMO_ADMIN_PASSWORD must be at least 20 characters.");
    }
    await ensureDemoUser({
      email: "admin@kalakrit.in",
      fullName: "KalaKrit Demo Administrator",
      role: Role.ADMIN,
      password: adminPassword,
    });
    console.log("[KalaKrit seed] Admin account provisioned from private environment variable.");
  } else {
    console.log("[KalaKrit seed] Admin account skipped: DEMO_ADMIN_PASSWORD is not configured.");
  }

  let created = 0;
  let updatedVisibility = 0;
  let imageCreated = 0;

  for (let index = 0; index < products.length; index++) {
    const item = products[index];
    const productCode = `KKRS${String(index + 1).padStart(3, "0")}`;
    const categoryId = categoryByName.get(item.category) || categoryByName.get("Home Decor");
    if (!categoryId) throw new Error(`Missing category for ${item.title}`);

    const slug = `${slugify(item.title)}-${productCode.toLowerCase()}`;
    const existingProductCode = await prisma.product.findUnique({ where: { productCode } });
    if (existingProductCode && existingProductCode.title !== item.title) {
      throw new Error(`Product code collision for ${productCode}; refusing to modify an unrelated product.`);
    }
    const product = await prisma.product.upsert({
      where: { productCode },
      update: {
        status: ProductStatus.PUBLISHED,
        moderationStatus: ModerationStatus.APPROVED,
        autoApproved: true,
      },
      create: {
        productCode,
        sourceId: item.sourceId || null,
        sourceFile: "KalaKrit_Curated_Marketplace_Product_Dataset.xlsx",
        artisanId: artisan.artisan?.id || (await prisma.artisanProfile.findUnique({ where: { userId: artisan.id } })).id,
        categoryId,
        title: item.title,
        slug,
        description: item.description || `Handcrafted ${item.craftTradition} product from ${item.region}.`,
        price: item.price,
        stockQuantity: 20,
        materials: [item.material],
        originState: item.region,
        status: ProductStatus.PUBLISHED,
        isSample: true,
        moderationStatus: ModerationStatus.APPROVED,
        riskScore: 0,
        riskLevel: "LOW",
        moderationReasons: [],
        autoApproved: true,
        moderatedAt: new Date(),
      },
    });

    created++;
    const existingImage = await prisma.productImage.findFirst({ where: { productId: product.id } });
    if (!existingImage && item.imageUrl && /^https?:\/\//i.test(item.imageUrl)) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          imageUrl: item.imageUrl,
          publicId: `dataset-${productCode.toLowerCase()}`,
          isPrimary: true,
          displayOrder: 0,
        },
      });
      imageCreated++;
    }
  }

  // Generate missing Gemini embeddings for the seeded catalogue.
  const aiServiceUrl = (process.env.AI_SERVICE_URL || "").replace(/\/$/, "");
  const internalApiKey = process.env.INTERNAL_API_KEY || "";
  if (!aiServiceUrl || !internalApiKey) {
    throw new Error("AI_SERVICE_URL and INTERNAL_API_KEY are required for product embedding generation.");
  }

  const pending = await prisma.product.findMany({
    where: { productCode: { startsWith: "KKRS" }, embedding: { is: null } },
    include: { category: { select: { name: true } } },
    orderBy: { productCode: "asc" },
  });
  let embedded = 0;
  for (let offset = 0; offset < pending.length; offset += 5) {
    const batch = pending.slice(offset, offset + 5);
    const texts = batch.map((p) => `${p.title}. ${p.description}. Category: ${p.category.name}. Materials: ${p.materials.join(", ")}. Origin: ${p.originState}`);
    const response = await fetch(`${aiServiceUrl}/api/v1/ai/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Internal-API-Key": internalApiKey },
      body: JSON.stringify({ texts, task_type: "RETRIEVAL_DOCUMENT", dimensions: 768 }),
      signal: AbortSignal.timeout(180000),
    });
    if (!response.ok) throw new Error(`Embedding API failed (${response.status}): ${(await response.text()).slice(0, 500)}`);
    const result = await response.json();
    if (!Array.isArray(result.embeddings) || result.embeddings.length !== batch.length) throw new Error("Unexpected embedding response count.");
    for (let i = 0; i < batch.length; i++) {
      const vector = result.embeddings[i];
      if (!Array.isArray(vector) || vector.length !== 768) throw new Error(`Invalid embedding dimensions for ${batch[i].productCode}.`);
      await prisma.productEmbedding.create({ data: { productId: batch[i].id, embeddingModel: "gemini-embedding-001", dimensions: 768, taskType: "RETRIEVAL_DOCUMENT", vectorData: vector } });
      embedded++;
    }
    console.log(`[KalaKrit AI] Embedded ${embedded}/${pending.length}`);
  }
  console.log(`[KalaKrit AI] Embeddings created=${embedded}; already indexed=${25 - pending.length}.`);
  console.log(`[KalaKrit seed] Complete. Categories=${categoryByName.size}, demo users=2${adminPassword ? " + admin" : ""}, products processed=${created}, images added=${imageCreated}.`);
  console.log("[KalaKrit seed] Existing non-demo users, orders, carts, reviews and unrelated products were not deleted.");
}

main()
  .catch((error) => {
    console.error("[KalaKrit seed] Failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
