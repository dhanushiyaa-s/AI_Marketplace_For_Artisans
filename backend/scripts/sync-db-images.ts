import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://postgres:password@localhost:5432/kalakrit?schema=public';
}

const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    orderBy: { productCode: 'asc' },
    include: { images: true }
  });

  console.log(`Updating ${products.length} products to point to local disk image files...`);

  for (const prod of products) {
    const code = prod.productCode.toLowerCase();
    const diskPath = `/products/${code}.jpg`;

    if (prod.images.length > 0) {
      await prisma.productImage.update({
        where: { id: prod.images[0].id },
        data: { imageUrl: diskPath, publicId: `product-img-${code}` }
      });
    } else {
      await prisma.productImage.create({
        data: {
          productId: prod.id,
          imageUrl: diskPath,
          publicId: `product-img-${code}`,
          isPrimary: true,
          displayOrder: 0
        }
      });
    }
  }

  const sample = await prisma.product.findMany({
    take: 5,
    include: { images: true }
  });

  console.log('Sample updated products:');
  sample.forEach(s => {
    console.log(`  [${s.productCode}] ${s.title} -> ${s.images[0]?.imageUrl}`);
  });

  await prisma.$disconnect();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});

