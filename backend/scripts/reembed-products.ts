import { PrismaClient, ProductStatus } from '@prisma/client';
import { config } from '../src/config/index.js';

const prisma = new PrismaClient();

async function reembedAllProducts() {
  console.log('--- Starting Catalog Re-Embedding Job ---');
  const expectedDim = config.embeddingDimensions || 768;
  const expectedModel = 'gemini-embedding-001';
  const expectedTaskType = 'RETRIEVAL_DOCUMENT';

  console.log(`Target Dimensions: ${expectedDim}`);
  console.log(`Target Model: ${expectedModel}`);
  console.log(`Task Type: ${expectedTaskType}`);
  console.log(`AI Service URL: ${config.aiServiceUrl}`);

  const products = await prisma.product.findMany({
    where: { status: ProductStatus.PUBLISHED },
    include: { category: true, embedding: true },
  });

  console.log(`Found ${products.length} published products to verify/embed.`);

  let updatedCount = 0;
  let skippedCount = 0;
  let errorCount = 0;

  for (const product of products) {
    const isCurrent =
      product.embedding &&
      product.embedding.dimensions === expectedDim &&
      product.embedding.taskType === expectedTaskType &&
      product.embedding.embeddingModel === expectedModel &&
      product.embedding.vectorData.length === expectedDim;

    if (isCurrent) {
      skippedCount++;
      continue;
    }

    try {
      const text = `${product.title}. ${product.description}. Category: ${product.category?.name || 'Handicrafts'}. Materials: ${product.materials.join(', ')}. Origin: ${product.originState}.`;

      const response = await fetch(`${config.aiServiceUrl}/api/v1/ai/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(config.internalApiKey ? { 'X-Internal-API-Key': config.internalApiKey } : {}),
        },
        body: JSON.stringify({
          texts: [text],
          task_type: expectedTaskType,
          dimensions: expectedDim,
        }),
      });

      if (!response.ok) {
        console.error(`Failed embedding product "${product.title}": HTTP ${response.status}`);
        errorCount++;
        continue;
      }

      const data = (await response.json()) as { embeddings?: number[][] };
      const vector = data.embeddings?.[0];

      if (!vector || vector.length !== expectedDim) {
        console.error(`Invalid vector for product "${product.title}"`);
        errorCount++;
        continue;
      }

      await prisma.productEmbedding.upsert({
        where: { productId: product.id },
        create: {
          productId: product.id,
          embeddingModel: expectedModel,
          dimensions: expectedDim,
          taskType: expectedTaskType,
          vectorData: vector,
        },
        update: {
          embeddingModel: expectedModel,
          dimensions: expectedDim,
          taskType: expectedTaskType,
          vectorData: vector,
        },
      });

      updatedCount++;
      console.log(`✓ Re-embedded: ${product.title} (${expectedDim} dims)`);
    } catch (err: any) {
      console.error(`Error re-embedding "${product.title}":`, err.message);
      errorCount++;
    }
  }

  console.log('\n--- Re-Embedding Summary ---');
  console.log(`Total Products: ${products.length}`);
  console.log(`Successfully Re-embedded: ${updatedCount}`);
  console.log(`Already Up to Date: ${skippedCount}`);
  console.log(`Errors: ${errorCount}`);

  await prisma.$disconnect();
}

reembedAllProducts().catch((err) => {
  console.error('Fatal script error:', err);
  process.exit(1);
});

