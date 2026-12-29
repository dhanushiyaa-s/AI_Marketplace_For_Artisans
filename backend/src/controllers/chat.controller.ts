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

    const normalizedMessage = message.trim().toLowerCase();
    const greetingPattern = /^(hi|hello|hey|namaste|ನಮಸ್ಕಾರ|ಹಾಯ್|नमस्ते|नमस्कार|हाय|good morning|good afternoon|good evening)[!.?\s]*$/i;
    if (greetingPattern.test(normalizedMessage)) {
      const greetings: Record<string, string> = {
        en: "Namaste! Welcome to KalaKrit. I'm Sahayak, your craft discovery assistant. I can help you explore Indian handicrafts, learn about craft traditions, find gifts, or discover products by type and budget. What are you looking for today?",
        kn: "ನಮಸ್ಕಾರ! ಕಲಾಕೃತ್‌ಗೆ ಸ್ವಾಗತ. ನಾನು ಸಹಾಯಕ್. ಭಾರತೀಯ ಕರಕುಶಲಗಳ ಬಗ್ಗೆ ತಿಳಿಯಲು, ಉಡುಗೊರೆಗಳನ್ನು ಹುಡುಕಲು ಅಥವಾ ಉತ್ಪನ್ನಗಳನ್ನು ಅನ್ವೇಷಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಇಂದು ನಿಮಗೆ ಏನು ಬೇಕು?",
        hi: "नमस्ते! कलाकृत में आपका स्वागत है। मैं सहायाक हूँ। मैं भारतीय हस्तशिल्प समझने, उपहार खोजने और बजट के अनुसार उत्पाद ढूँढने में मदद कर सकता हूँ। आज आप क्या ढूँढ रहे हैं?",
      };
      res.status(200).json({
        reply: greetings[language],
        product_ids: [],
        quick_replies: language === 'kn'
          ? ['ಆಟಿಕೆಗಳನ್ನು ತೋರಿಸಿ', 'ಉಡುಗೊರೆ ಹುಡುಕಿ', 'ಕರಕುಶಲಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ']
          : language === 'hi'
          ? ['खिलौने दिखाएं', 'उपहार खोजें', 'शिल्प के बारे में बताएं']
          : ['Show me toys', 'Find a gift', 'Explore Indian crafts'],
      });
      return;
    }

    const shoppingIntentPattern = /\b(show|find|search|recommend|looking for|buy|shop|product|products|toy|toys|doll|gift|gifts|under|below|budget|price|available|available products)\b|ಆಟಿಕೆ|ಉಡುಗೊರೆ|ತೋರಿಸಿ|खिलौने|उपहार|दिखाएं/i;
    const hasShoppingIntent = shoppingIntentPattern.test(message);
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

    // Apply deterministic category intent constraints before semantic ranking.
    // This prevents a broad embedding match (e.g. paintings) from leaking into an explicit toys request.
    const normalizedQuery = message.toLowerCase();
    const intentTerms: Array<{ terms: string[]; matches: string[] }> = [
      { terms: ['toy', 'toys', 'doll', 'dolls', 'खिलौना', 'खिलौने', 'ಆಟಿಕೆ'], matches: ['toy', 'toys', 'doll', 'dolls', 'plaything', 'puppet'] },
      { terms: ['painting', 'paintings', 'artwork', 'चित्रकला', 'ಚಿತ್ರಕಲೆ'], matches: ['painting', 'paintings', 'art', 'artwork', 'canvas'] },
      { terms: ['jewellery', 'jewelry', 'necklace', 'earring', 'bracelet'], matches: ['jewellery', 'jewelry', 'necklace', 'earring', 'bracelet'] },
      { terms: ['pottery', 'ceramic', 'clay', 'मिट्टी के बर्तन'], matches: ['pottery', 'ceramic', 'clay', 'terracotta'] },
      { terms: ['textile', 'textiles', 'fabric', 'saree', 'weaving', 'handloom'], matches: ['textile', 'fabric', 'saree', 'weaving', 'handloom'] },
    ];
    const detectedIntent = intentTerms.find((intent) => intent.terms.some((term) => normalizedQuery.includes(term)));
    const intentFiltered = detectedIntent
      ? scoredProducts.filter(({ product }) => {
          const searchable = [
            product.title, product.description, product.category?.name,
            ...(product.materials || []),
          ].join(' ').toLowerCase();
          return detectedIntent.matches.some((term) => searchable.includes(term));
        })
      : scoredProducts;
    const recommendationPool = !hasShoppingIntent ? [] : (intentFiltered.length > 0 ? intentFiltered : (detectedIntent ? [] : scoredProducts));

    // Rank by cosine similarity inside the intent-filtered pool.
    const topProducts = recommendationPool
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

    // Only allow IDs from the semantically ranked, in-stock catalogue.
    const allowed = new Set(topProducts.map((p) => p.id));
    const safeModelIds = (result.product_ids || []).filter((id) => allowed.has(id));

    // Do not discard valid semantic matches just because the chat model
    // returned an empty/invalid product_ids list. The ranked candidates are
    // already selected by Gemini query embeddings + cosine similarity.
    const recommendedIds = safeModelIds.length > 0
      ? safeModelIds
      : topProducts.map((product) => product.id);

    console.log(
      `[Sahayak retrieval] candidates=${scoredProducts.length}, intentFiltered=${intentFiltered.length}, returned=${recommendedIds.length}, modelSelected=${safeModelIds.length}`
    );

    res.status(200).json({
      reply: detectedIntent && topProducts.length === 0
        ? `I couldn't find any in-stock products that clearly match that category right now. Try another craft category or broaden your search.`
        : result.reply,
      product_ids: hasShoppingIntent ? recommendedIds : [],
      quick_replies: result.quick_replies || [],
    });
  } catch (error) {
    next(error);
  }
};
