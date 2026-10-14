import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const products = await prisma.product.findMany({
    select: {
      id: true,
      title: true,
      description: true,
      materials: true,
      titleTranslations: true,
      descriptionTranslations: true,
      tagTranslations: true,
      status: true,
    },
  });
  console.log(`Found ${products.length} products`);
  console.log(JSON.stringify(products, null, 2));
}

check().catch(console.error).finally(() => prisma.$disconnect());
