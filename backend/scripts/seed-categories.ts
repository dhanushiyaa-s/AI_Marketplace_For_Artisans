import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  {
    name: 'Channapatna Wooden Toys',
    slug: 'channapatna-toys',
    description: 'Traditional ivory-wood lacquered toys with natural vegetable dyes from Karnataka.',
  },
  {
    name: 'Jaipur Blue Pottery',
    slug: 'jaipur-blue-pottery',
    description: 'Distinctive glazed ceramics handcrafted using Egyptian paste and vibrant cobalt blue hues.',
  },
  {
    name: 'Bidriware Metalcraft',
    slug: 'bidriware',
    description: 'Centuries-old metal handicraft of inlaid pure silver on blackened zinc-copper alloy.',
  },
  {
    name: 'Madhubani Folk Paintings',
    slug: 'madhubani-paintings',
    description: 'Intricate geometrical folk art created using natural mineral pigments and twigs.',
  },
  {
    name: 'Kashmir Pashmina Shawls',
    slug: 'kashmir-pashmina',
    description: 'Ultra-fine Changthangi cashmere woven by master weavers in the Kashmir valley.',
  },
];

async function seed() {
  console.log('[Seed] Seeding authentic Indian craft categories...');

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
  }

  const count = await prisma.category.count();
  console.log(`[Seed] Completed. Total categories in database: ${count}`);
}

seed()
  .catch((e) => {
    console.error('[Seed] Error seeding categories:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
