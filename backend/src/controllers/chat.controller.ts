import { Request, Response, NextFunction } from 'express';
import { PrismaClient, ProductStatus, ModerationStatus } from '@prisma/client';
import { config } from '../config/index.js';

const prisma = new PrismaClient();

const cosine = (left: number[], right: number[]) => {
  if (left.length !== right.length || !left.length) return 0;
  let dot = 0, a = 0, b = 0;
  for (let i = 0; i < left.length; i++) {
    dot += left[i] * right[i];
    a += left[i] ** 2;
    b += right[i] ** 2;
  }
  return a && b ? dot / (Math.sqrt(a) * Math.sqrt(b)) : 0;
};

export const chatSahayak = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, language = 'en', conversation_history = [] } = req.body;
    if (typeof message !== 'string' || !message.trim() || !['en', 'kn', 'hi'].includes(language)) {
      res.status(400).json({ success: false, error: { message: 'A message and supported language are required.' } });
      return;
    }

    const timeout = AbortSignal.timeout(30000);
    const expectedDim = config.embeddingDimensions || 768;
    const expectedTaskType = 'RETRIEVAL_DOCUMENT';
    const expectedModel = 'gemini-embedding-001';

    // 1. Fetch in-stock published products that have been approved by moderation
    const products = await prisma.product.findMany({
      where: {
        status: ProductStatus.PUBLISHED,
        moderationStatus: ModerationStatus.APPROVED,
        stockQuantity: { gt: 0 },
      },
      take: 500,
      include: { embedding: true, category: { select: { name: true } } },
    });

    // 2. Fetch query embedding with RETRIEVAL_QUERY and matching dimensions
    const embeddingResponse = await fetch(`${config.aiServiceUrl}/api/v1/ai/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(config.internalApiKey ? { 'X-Internal-API-Key': config.internalApiKey } : {}),
      },
      body: JSON.stringify({
        texts: [message],
        task_type: 'RETRIEVAL_QUERY',
        dimensions: expectedDim,
      }),
      signal: timeout,
    });

    if (!embeddingResponse.ok) {
      throw new Error(`Embedding service returned ${embeddingResponse.status}`);
    }

    const embeddingData = (await embeddingResponse.json()) as { embeddings?: number[][] };
    const queryVector = embeddingData.embeddings?.[0];
    if (!queryVector?.length) {
      throw new Error('Embedding service returned no vector.');
    }

    // 3. Score products by semantic similarity
    const scoredProducts: { product: typeof products[0]; score: number }[] = [];

    for (const p of products) {
      const vector = p.embedding?.vectorData;
      if (vector && vector.length === expectedDim) {
        const score = cosine(queryVector, vector);
        scoredProducts.push({ product: p, score });
      }
    }

    // Rank by cosine similarity
    const topProducts = scoredProducts
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(({ product }) => ({
        id: product.id,
        title: product.title,
        description: product.description,
        price: Number(product.price),
        stockQuantity: product.stockQuantity,
        category: product.category.name,
        originState: product.originState,
        materials: product.materials,
      }));

    // 4. Multilingual Sahayak conversational completion
    const response = await fetch(`${config.aiServiceUrl}/api/v1/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(config.internalApiKey ? { 'X-Internal-API-Key': config.internalApiKey } : {}),
      },
      body: JSON.stringify({
        message,
        language,
        conversation_history: conversation_history.slice(-8),
        products: topProducts,
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(`Sahayak AI service returned ${response.status}`);
    }

    const result = (await response.json()) as {
      reply: string;
      product_ids: string[];
      quick_replies: string[];
    };

    // Post-filter to ensure only retrieved in-stock IDs are recommended
    const allowed = new Set(topProducts.map((p) => p.id));
    result.product_ids = (result.product_ids || []).filter((id) => allowed.has(id));

    res.status(200).json({
      reply: result.reply,
      product_ids: result.product_ids,
      quick_replies: result.quick_replies,
    });
  } catch (error) {
    next(error);
  }
};
