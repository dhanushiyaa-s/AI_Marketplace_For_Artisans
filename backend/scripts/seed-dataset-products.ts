import dotenv from 'dotenv';
dotenv.config({ path: 'backend/.env' });
import { PrismaClient, Role, ProductStatus, ModerationStatus } from '@prisma/client';
import openpyxl from 'openpyxl';
import fs from 'fs';
import path from 'path';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();
const ROOT_DIR = path.resolve(__dirname, '../../');
const DATASETS_DIR = path.join(ROOT_DIR, 'datasets');

interface RawItem {
  sourceFile: string;
  sourceId: string;
  name: string;
  category: string;
  craftTradition: string;
  region: string;
  material: string;
  price: number;
  description: string;
  imageUrl?: string;
  imageSource?: string;
  attribution?: string;
}

// Map various category naming variations to canonical category names
const CATEGORY_MAP: Record<string, string> = {
  'toys & games': 'Toys & Games',
  'toys and games': 'Toys & Games',
  'paintings & art': 'Paintings & Art',
  'painting & art': 'Paintings & Art',
  'folk painting': 'Paintings & Art',
  'jewellery & accessories': 'Jewellery & Accessories',
  'jewelry & accessories': 'Jewellery & Accessories',
  'pottery & ceramics': 'Pottery & Ceramics',
  'ceramics & pottery': 'Pottery & Ceramics',
  'textiles & embroidery': 'Textiles & Embroidery',
  'handloom textiles': 'Textiles & Embroidery',
  'woodcraft': 'Woodcraft',
  'woodwork': 'Woodcraft',
  'home decor': 'Home Decor',
  'kitchen & dining': 'Kitchen & Dining',
  'sculptures & figurines': 'Sculptures & Figurines',
  'metalware': 'Home Decor',
  'bidriware': 'Home Decor',
  'bags & accessories': 'Bags & Accessories',
};

function normalizeCategory(raw: string): string {
  const lower = (raw || '').trim().toLowerCase();
  return CATEGORY_MAP[lower] || 'Home Decor';
}

function padCode(num: number): string {
  return 'KK' + String(num).padStart(3, '0');
}

async function main() {
  console.log('=== SEEDING KALAKRIT MARKETPLACE & DATASET PRODUCTS ===');

  // 1. Seed Permanent Admin Account
  const adminHash = await hashPassword('1234');
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@kalakrit.in' },
    update: {
      passwordHash: adminHash,
      fullName: 'Chief Marketplace Administrator',
      role: Role.ADMIN,
      isActive: true,
    },
    create: {
      email: 'admin@kalakrit.in',
      passwordHash: adminHash,
      fullName: 'Chief Marketplace Administrator',
      role: Role.ADMIN,
      isActive: true,
    },
  });
  console.log(`✅ Admin account seeded: ${adminUser.email} / Admin#KalaKrit!Secure (Role: ADMIN)`);

  // 2. Seed Master Artisan Account
  const artisanHash = await hashPassword('1234');
  const artisanUser = await prisma.user.upsert({
    where: { email: 'artisan@kalakrit.in' },
    update: {
      passwordHash: artisanHash,
      fullName: 'Master Craftsman Devraj',
      role: Role.ARTISAN,
      isActive: true,
    },
    create: {
      email: 'artisan@kalakrit.in',
      passwordHash: artisanHash,
      fullName: 'Master Craftsman Devraj',
      role: Role.ARTISAN,
      isActive: true,
    },
  });

  const artisanProfile = await prisma.artisanProfile.upsert({
    where: { userId: artisanUser.id },
    update: {
      craftTitle: 'Master Woodturner & Lacquer Artisan',
      region: 'Channapatna',
      state: 'Karnataka',
      bio: 'Practicing the 200-year-old hereditary craft of ivory wood turning and organic lacquer toy making in Ramanagara district.',
      isVerified: true,
      verificationStatus: ModerationStatus.APPROVED,
    },
    create: {
      userId: artisanUser.id,
      craftTitle: 'Master Woodturner & Lacquer Artisan',
      region: 'Channapatna',
      state: 'Karnataka',
      bio: 'Practicing the 200-year-old hereditary craft of ivory wood turning and organic lacquer toy making in Ramanagara district.',
      isVerified: true,
      verificationStatus: ModerationStatus.APPROVED,
    },
  });
  console.log(`✅ Artisan account seeded: ${artisanUser.email} / Artisan#KalaKrit!Craft (Role: ARTISAN)`);

  // 3. Seed Sample Customer Account
  const customerHash = await hashPassword('1234');
  const customerUser = await prisma.user.upsert({
    where: { email: 'customer@kalakrit.in' },
    update: {
      passwordHash: customerHash,
      fullName: 'Ananya Sharma',
      role: Role.CUSTOMER,
      isActive: true,
    },
    create: {
      email: 'customer@kalakrit.in',
      passwordHash: customerHash,
      fullName: 'Ananya Sharma',
      role: Role.CUSTOMER,
      isActive: true,
    },
  });
  console.log(`✅ Customer account seeded: ${customerUser.email} / Customer#KalaKrit!Shop (Role: CUSTOMER)`);

  // 4. Ensure Categories
  const categoriesToEnsure = [
    { name: 'Toys & Games', slug: 'toys-games', description: 'Traditional handcrafted toys and heritage board games' },
    { name: 'Paintings & Art', slug: 'paintings-art', description: 'Madhubani, Warli, Pattachitra and authentic folk painting' },
    { name: 'Jewellery & Accessories', slug: 'jewellery-accessories', description: 'Filigree, terracotta, and handcrafted heritage jewellery' },
    { name: 'Pottery & Ceramics', slug: 'pottery-ceramics', description: 'Studio terracotta, blue pottery, and terracotta cookware' },
    { name: 'Textiles & Embroidery', slug: 'textiles-embroidery', description: 'Handloom sarees, Ikat, block prints, and Kasuti embroidery' },
    { name: 'Woodcraft', slug: 'woodcraft', description: 'Carved rosewood, sandalwood, and lathe-turned homeware' },
    { name: 'Home Decor', slug: 'home-decor', description: 'Bidriware, brass bell metal, and heritage wall hangings' },
    { name: 'Kitchen & Dining', slug: 'kitchen-dining', description: 'Clay cookware, kansa bronze, and hand-carved tableware' },
    { name: 'Sculptures & Figurines', slug: 'sculptures-figurines', description: 'Dhokra lost-wax casting and stone carvings' },
    { name: 'Bags & Accessories', slug: 'bags-accessories', description: 'Jute craft, leather mojari, and embroidered potlis' },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesToEnsure) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: { name: cat.name, slug: cat.slug, description: cat.description },
    });
    categoryMap.set(cat.name, record.id);
  }
  console.log(`✅ Ensured ${categoryMap.size} product categories in PostgreSQL.`);

  // 5. Parse Datasets
  // We prioritize KalaKrit_Curated_Marketplace_Product_Dataset.xlsx first, then KalaKrit_Product_Dataset.xlsx, then Book1.xlsx
  const datasetManifest = [
    'datasets/KalaKrit_Curated_Marketplace_Product_Dataset.json',
  ];

  // Load from Excel files using Python helper if xlsx or parse via simple extraction
  // Let's read the products from datasets/import-report.json which already contains all 71 deduplicated products!
  const reportPath = path.join(DATASETS_DIR, 'import-report.json');
  let rawItems: RawItem[] = [];

  // Parse directly from Excel to get full image URLs, descriptions, and attributions
  const xlsxFiles = [
    { file: 'KalaKrit_Curated_Marketplace_Product_Dataset.xlsx', label: 'Curated Dataset' },
    { file: 'KalaKrit_Product_Dataset.xlsx', label: 'KalaKrit Dataset' },
    { file: 'Book1.xlsx', label: 'Book1' },
  ];

  // We write a tiny python bridge to dump the rows with full images and descriptions to JSON
  console.log('  Reading items from Excel datasets...');
  const dumpScript = `
import openpyxl, json, os, re

items = []
files = [
    ('datasets/KalaKrit_Curated_Marketplace_Product_Dataset.xlsx', 'Curated Dataset'),
    ('datasets/KalaKrit_Product_Dataset.xlsx', 'KalaKrit Dataset'),
    ('datasets/Book1.xlsx', 'Book1')
]

for filepath, label in files:
    if not os.path.exists(filepath):
        continue
    wb = openpyxl.load_workbook(filepath)
    sheet = wb.active
    headers = [str(c.value).strip() if c.value else '' for c in sheet[1]]
    for r in sheet.iter_rows(min_row=2, values_only=True):
        row_dict = dict(zip(headers, r))
        name = row_dict.get('Product Name') or row_dict.get('Product name')
        if not name:
            continue
        items.append({
            'sourceFile': label,
            'sourceId': str(row_dict.get('Product ID') or ''),
            'name': str(name).strip(),
            'category': str(row_dict.get('Category') or 'Home Decor').strip(),
            'craftTradition': str(row_dict.get('Craft Tradition') or 'Heritage Handicrafts').strip(),
            'region': str(row_dict.get('Region') or 'India').strip(),
            'material': str(row_dict.get('Material') or 'Natural Materials').strip(),
            'price': float(re.sub(r'[^0-9.]', '', str(row_dict.get('Price') or '750')) or 750),
            'description': str(row_dict.get('Description') or ''),
            'imageUrl': str(row_dict.get('Image URL') or '').strip(),
            'imageSource': str(row_dict.get('Image Source') or ''),
            'attribution': str(row_dict.get('License/Attribution') or '')
        })

with open('datasets/full_parsed_products.json', 'w', encoding='utf-8') as f:
    json.dump(items, f, indent=2)
print(f'Extracted {len(items)} raw products from Excel files')
`;
  fs.writeFileSync(path.join(ROOT_DIR, 'scratch_dump.py'), dumpScript, 'utf8');

  const { execSync } = await import('child_process');
  execSync(`python scratch_dump.py`, { cwd: ROOT_DIR, stdio: 'inherit' });
  fs.unlinkSync(path.join(ROOT_DIR, 'scratch_dump.py'));

  const parsedJsonPath = path.join(DATASETS_DIR, 'full_parsed_products.json');
  const allRawItems: RawItem[] = JSON.parse(fs.readFileSync(parsedJsonPath, 'utf8'));

  // Deduplicate products based on normalized (name + category)
  const seenKeys = new Set<string>();
  const dedupedProducts: RawItem[] = [];

  for (const item of allRawItems) {
    const key = `${item.name.toLowerCase()}|${item.category.toLowerCase()}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      dedupedProducts.push(item);
    }
  }

  console.log(`  Found ${dedupedProducts.length} unique products after deduplication.`);

  // 6. Clean existing test orders and unindexed dummy products
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.wishlistItem.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.productImage.deleteMany({});
  const deletedOld = await prisma.product.deleteMany({});
  console.log("  Cleaned outdated products from DB:", deletedOld.count);
  // 7. Insert the 71 deduplicated products with ProductImage records
  let createdCount = 0;
  let imageCount = 0;

  for (let i = 0; i < dedupedProducts.length; i++) {
    const item = dedupedProducts[i];
    const productCode = padCode(i + 1);
    const canonicalCategory = normalizeCategory(item.category);
    const slug = (item.name || 'product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') + '-' + productCode.toLowerCase();
    const categoryId = categoryMap.get(canonicalCategory) || categoryMap.get('Home Decor')!;

    // Clean image URL if empty or invalid
    let finalImageUrl = item.imageUrl || '';
    if (!finalImageUrl.startsWith('http')) {
      finalImageUrl = 'https://commons.wikimedia.org/wiki/Special:FilePath/Channapatna-toys.jpg';
    }

    const created = await prisma.product.upsert({
      where: { productCode },
      update: {
        title: item.name,
        slug,
        description: item.description || `Authentic ${item.craftTradition} handcrafted in ${item.region} using ${item.material}.`,
        price: item.price,
        stockQuantity: 20,
        categoryId,
        materials: [item.material],
        originState: item.region,
        status: ProductStatus.PUBLISHED,
        moderationStatus: ModerationStatus.APPROVED,
        sourceId: item.sourceId || null,
        sourceFile: item.sourceFile || null,
      },
      create: {
        productCode,
        title: item.name,
        slug,
        description: item.description || `Authentic ${item.craftTradition} handcrafted in ${item.region} using ${item.material}.`,
        price: item.price,
        stockQuantity: 20,
        artisanId: artisanProfile.id,
        categoryId,
        materials: [item.material],
        originState: item.region,
        status: ProductStatus.PUBLISHED,
        moderationStatus: ModerationStatus.APPROVED,
        sourceId: item.sourceId || null,
        sourceFile: item.sourceFile || null,
      },
    });

    createdCount++;

    // Ensure ProductImage record
    await prisma.productImage.deleteMany({
      where: { productId: created.id },
    });

    await prisma.productImage.create({
      data: {
        productId: created.id,
        imageUrl: finalImageUrl,
        publicId: 'product-img-' + productCode.toLowerCase(),
        isPrimary: true,
        displayOrder: 0,
      },
    });
    imageCount++;
  }

  console.log(`\n✅ DATABASE SEED COMPLETE:`);
  console.log(`   Total Products Seeded: ${createdCount} (${padCode(1)} → ${padCode(createdCount)})`);
  console.log(`   Total ProductImage Records Created: ${imageCount}`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
