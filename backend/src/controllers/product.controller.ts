import { Request, Response, NextFunction } from 'express';
import { PrismaClient, ProductStatus, ModerationStatus, NotificationType, Role } from '@prisma/client';
import path from 'path';
import fs from 'fs';
import { uploadImageBuffer } from '../services/cloudinary.service.js';
import { config } from '../config/index.js';
import { ModerationService } from '../services/moderation.service.js';
import { NotificationService } from '../services/notification.service.js';

const prisma = new PrismaClient();

const generateSlug = (title: string): string => {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base}-${Date.now().toString(36)}`;
};

export const proxyProductVisionCheck = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user || req.user.role !== Role.ARTISAN) {
      res.status(403).json({ success: false, error: { message: 'Only artisans can request product vision analysis.', statusCode: 403 } });
      return;
    }
    const { image_base64, language = 'en', title = '' } = req.body || {};
    if (typeof image_base64 !== 'string' || !image_base64) {
      res.status(400).json({ success: false, error: { message: 'A product image is required.', statusCode: 400 } });
      return;
    }
    const aiServiceUrl = config.aiServiceUrl.replace(/\/$/, '');
    const response = await fetch(`${aiServiceUrl}/api/v1/ai/quality-check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-API-Key': config.internalApiKey,
      },
      body: JSON.stringify({ image_base64, language, title }),
      signal: AbortSignal.timeout(45000),
    });
    const raw = await response.text();
    let data: any;
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = {}; }
    if (!response.ok) {
      res.status(response.status).json({ success: false, error: { message: data.detail || data.message || 'AI vision analysis failed.', statusCode: response.status } });
      return;
    }
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    // Verify artisan profile exists for authenticated user
    const artisanProfile = await prisma.artisanProfile.findUnique({
      where: { userId: req.user.userId },
    });

    if (!artisanProfile) {
      res.status(403).json({
        success: false,
        error: {
          message: 'User does not possess an active Artisan profile. Only registered artisans can create products.',
          statusCode: 403,
        },
      });
      return;
    }

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: req.body.categoryId },
    });

    if (!category) {
      res.status(404).json({
        success: false,
        error: {
          message: `Category with ID '${req.body.categoryId}' does not exist.`,
          statusCode: 404,
        },
      });
      return;
    }

    const slug = generateSlug(req.body.title);

    let initialImageUrl = req.body.imageUrl;
    let initialPublicId = `img-${Date.now()}`;

    // If an imageBase64 is provided directly (e.g. from local file or canvas preview), persist to Cloudinary or local disk
    if (req.body.imageBase64 && typeof req.body.imageBase64 === 'string') {
      try {
        const cleanBase64 = req.body.imageBase64.includes('base64,')
          ? req.body.imageBase64.split('base64,')[1]
          : req.body.imageBase64;
        const imgBuffer = Buffer.from(cleanBase64, 'base64');

        const saveToLocalDisk = () => {
          const uploadsDir = path.resolve(process.cwd(), 'uploads');
          if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
          }
          const filename = `product-${slug}-${Date.now()}.jpg`;
          const filePath = path.join(uploadsDir, filename);
          fs.writeFileSync(filePath, imgBuffer);
          return {
            url: `http://localhost:5000/uploads/${filename}`,
            publicId: `local-${filename}`,
          };
        };

        if (config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret) {
          try {
            const uploaded = await uploadImageBuffer(imgBuffer);
            initialImageUrl = uploaded.url;
            initialPublicId = uploaded.publicId;
          } catch (cloudErr) {
            console.warn('Cloudinary upload failed, falling back to local storage:', cloudErr);
            const local = saveToLocalDisk();
            initialImageUrl = local.url;
            initialPublicId = local.publicId;
          }
        } else {
          const local = saveToLocalDisk();
          initialImageUrl = local.url;
          initialPublicId = local.publicId;
        }
      } catch (saveErr) {
        console.warn('Failed to save imageBase64 to disk/cloud:', saveErr);
      }
    }

    // Automated Trust & Safety Pre-moderation
    const modResult = await ModerationService.evaluateProduct({
      title: req.body.title,
      description: req.body.description || '',
      categoryName: category.name,
      materials: req.body.materials || [],
      originState: req.body.originState || '',
      imageUrl: initialImageUrl,
      imageBase64: req.body.imageBase64,
      artisanId: artisanProfile.id,
    });

    const product = await prisma.product.create({
      data: {
        artisanId: artisanProfile.id,
        categoryId: req.body.categoryId,
        title: req.body.title,
        slug,
        description: req.body.description,
        price: req.body.price,
        stockQuantity: req.body.stockQuantity,
        materials: req.body.materials,
        originState: req.body.originState,
        dimensions: req.body.dimensions || null,
        titleTranslations: req.body.titleTranslations || null,
        descriptionTranslations: req.body.descriptionTranslations || null,
        tagTranslations: req.body.tagTranslations || null,
        sourceId: req.body.sourceId || null,
        sourceFile: req.body.sourceFile || null,
        productCode: req.body.productCode || null,
        status: modResult.productStatus,
        moderationStatus: modResult.moderationStatus,
        riskScore: modResult.riskScore,
        riskLevel: modResult.riskLevel,
        moderationReasons: modResult.reasons,
        autoApproved: modResult.autoApproved,
        moderatedAt: new Date(),
        ...(initialImageUrl
          ? {
              images: {
                create: [
                  {
                    imageUrl: initialImageUrl,
                    publicId: initialPublicId,
                    isPrimary: true,
                    displayOrder: 0,
                  },
                ],
              },
            }
          : {}),
      },
      include: {
        category: true,
        artisan: {
          include: {
            user: { select: { fullName: true, email: true } },
          },
        },
        images: true,
      },
    });

    // Record audit trail
    await ModerationService.recordModerationLog({
      targetType: 'PRODUCT',
      targetId: product.id,
      action: modResult.autoApproved ? 'AUTO_APPROVED' : 'HELD_FOR_REVIEW',
      riskScore: modResult.riskScore,
      riskLevel: modResult.riskLevel,
      reasons: modResult.reasons,
      decisionBy: 'AI',
    });

    // Notify artisan of publishing / moderation state
    if (modResult.moderationStatus === ModerationStatus.APPROVED) {
      NotificationService.createNotification({
        userId: req.user.userId,
        title: 'Listing Approved & Published',
        message: `Your craft "${product.title}" has been approved and published to the live marketplace.`,
        type: NotificationType.PRODUCT_APPROVED,
        metadata: { productId: product.id },
      });
    } else {
      NotificationService.createNotification({
        userId: req.user.userId,
        title: 'Listing Submitted for Verification',
        message: `Your craft "${product.title}" was submitted and is undergoing trust & safety verification.`,
        type: NotificationType.PRODUCT_NEEDS_REVIEW,
        metadata: { productId: product.id },
      });
    }

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, parseInt((req.query.page as string) || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '12', 10)));
    const skip = (page - 1) * limit;

    const { category, search, originState, minPrice, maxPrice, sortBy } = req.query;

    const where: any = {
      status: ProductStatus.PUBLISHED,
      moderationStatus: ModerationStatus.APPROVED,
      // Public catalogue only: keep products that have at least one non-empty image URL.
      // Records remain in the database and remain accessible to their artisan/admin.
      images: { some: { imageUrl: { not: '' } } },
    };

    if (category) {
      where.category = { slug: category as string };
    }

    if (originState) {
      where.originState = { equals: originState as string, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
        { originState: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'price_asc') orderBy = { price: 'asc' };
    if (sortBy === 'price_desc') orderBy = { price: 'desc' };
    if (sortBy === 'title_asc') orderBy = { title: 'asc' };

    const [total, products] = await prisma.$transaction([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          artisan: {
            select: {
              id: true,
              craftTitle: true,
              region: true,
              state: true,
              user: { select: { fullName: true } },
            },
          },
          images: {
            orderBy: { displayOrder: 'asc' },
          },
          embedding: {
            select: { vectorData: true, dimensions: true, taskType: true },
          },
        },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        products,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasMore: page * limit < total,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        artisan: {
          include: {
            user: { select: { fullName: true, email: true, phone: true } },
          },
        },
        images: {
          orderBy: { displayOrder: 'asc' },
        },
        reviews: {
          where: { isApproved: true },
          include: {
            customer: { select: { fullName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      res.status(404).json({
        success: false,
        error: { message: `Product with ID '${id}' not found.`, statusCode: 404 },
      });
      return;
    }

    // Gate visibility: unapproved products can only be viewed by the owner artisan or Admin
    const isOwner = req.user && product.artisan.userId === req.user.userId;
    const isAdmin = req.user && req.user.role === Role.ADMIN;
    if (product.moderationStatus !== ModerationStatus.APPROVED && !isOwner && !isAdmin) {
      res.status(404).json({
        success: false,
        error: { message: `Product with ID '${id}' not found or pending moderation.`, statusCode: 404 },
      });
      return;
    }

    const approvedReviews = product.reviews || [];
    const totalRating = approvedReviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = approvedReviews.length > 0 ? parseFloat((totalRating / approvedReviews.length).toFixed(1)) : 0;

    res.status(200).json({
      success: true,
      data: {
        ...product,
        averageRating,
        reviewCount: approvedReviews.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { artisan: true },
    });

    if (!product) {
      res.status(404).json({
        success: false,
        error: { message: 'Product not found', statusCode: 404 },
      });
      return;
    }

    // Authoritative ownership verification
    const isOwner = product.artisan.userId === req.user.userId;
    const isAdmin = req.user.role === Role.ADMIN;

    if (!isOwner && !isAdmin) {
      res.status(403).json({
        success: false,
        error: {
          message: 'Forbidden. You do not have permission to modify this product listing.',
          statusCode: 403,
        },
      });
      return;
    }

    const hasTextChange =
      req.body.title !== undefined ||
      req.body.description !== undefined ||
      req.body.materials !== undefined ||
      req.body.originState !== undefined ||
      req.body.imageUrl !== undefined;

    let moderationUpdates: any = {};

    if (hasTextChange) {
      const categoryId = req.body.categoryId || product.categoryId;
      const category = await prisma.category.findUnique({ where: { id: categoryId } });
      const categoryName = category?.name || '';

      const modResult = await ModerationService.evaluateProduct({
        title: req.body.title ?? product.title,
        description: req.body.description ?? product.description,
        categoryName,
        materials: req.body.materials ?? product.materials,
        originState: req.body.originState ?? product.originState,
        imageUrl: req.body.imageUrl,
        artisanId: product.artisanId,
      });

      moderationUpdates = {
        status: modResult.productStatus,
        moderationStatus: modResult.moderationStatus,
        riskScore: modResult.riskScore,
        riskLevel: modResult.riskLevel,
        moderationReasons: modResult.reasons,
        autoApproved: modResult.autoApproved,
        moderatedAt: new Date(),
      };

      await ModerationService.recordModerationLog({
        targetType: 'PRODUCT',
        targetId: product.id,
        action: modResult.autoApproved ? 'AUTO_APPROVED' : 'HELD_FOR_REVIEW',
        riskScore: modResult.riskScore,
        riskLevel: modResult.riskLevel,
        reasons: modResult.reasons,
        decisionBy: 'AI',
      });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...req.body,
        ...moderationUpdates,
      },
      include: {
        category: true,
        artisan: {
          include: { user: { select: { fullName: true } } },
        },
        images: true,
      },
    });

    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { artisan: true },
    });

    if (!product) {
      res.status(404).json({
        success: false,
        error: { message: 'Product not found', statusCode: 404 },
      });
      return;
    }

    const isOwner = product.artisan.userId === req.user.userId;
    const isAdmin = req.user.role === Role.ADMIN;
    if (!isOwner && !isAdmin) {
      res.status(403).json({
        success: false,
        error: {
          message: 'Forbidden. Only the owner artisan or admin can delete this product.',
          statusCode: 403,
        },
      });
      return;
    }

    // Check if product is part of any orders
    const orderItemsCount = await prisma.orderItem.count({
      where: { productId: id },
    });

    if (orderItemsCount > 0) {
      // Soft-delete / archive by setting status to ARCHIVED
      await prisma.product.update({
        where: { id },
        data: { status: ProductStatus.ARCHIVED },
      });
    } else {
      // Safe to hard delete product and direct relations
      await prisma.productEmbedding.deleteMany({ where: { productId: id } });
      await prisma.productImage.deleteMany({ where: { productId: id } });
      await prisma.review.deleteMany({ where: { productId: id } });
      await prisma.wishlistItem.deleteMany({ where: { productId: id } });
      await prisma.cartItem.deleteMany({ where: { productId: id } });
      await prisma.product.delete({ where: { id } });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const uploadProductImage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { artisan: true, images: true },
    });

    if (!product) {
      res.status(404).json({
        success: false,
        error: { message: 'Product not found', statusCode: 404 },
      });
      return;
    }

    // Authoritative ownership check
    const isOwner = product.artisan.userId === req.user.userId;
    const isAdmin = req.user.role === Role.ADMIN;
    if (!isOwner && !isAdmin) {
      res.status(403).json({
        success: false,
        error: {
          message: 'Forbidden. Only the owner artisan can upload images for this product.',
          statusCode: 403,
        },
      });
      return;
    }

    if (!req.file || !req.file.buffer) {
      res.status(400).json({
        success: false,
        error: {
          message: 'No image file uploaded in multipart form data (field name: image).',
          statusCode: 400,
        },
      });
      return;
    }

    let url: string;
    let publicId: string;

    const saveToDisk = () => {
      const uploadsDir = path.resolve(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const ext = path.extname(req.file!.originalname) || '.jpg';
      const filename = `product-${product.id}-${Date.now()}${ext}`;
      const filePath = path.join(uploadsDir, filename);
      fs.writeFileSync(filePath, req.file!.buffer);
      return {
        url: `http://localhost:5000/uploads/${filename}`,
        publicId: `local-${filename}`,
      };
    };

    if (config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret) {
      try {
        const uploaded = await uploadImageBuffer(req.file.buffer);
        url = uploaded.url;
        publicId = uploaded.publicId;
      } catch (cloudErr) {
        console.warn('Cloudinary unreachable, falling back to local persistent disk storage:', cloudErr);
        const local = saveToDisk();
        url = local.url;
        publicId = local.publicId;
      }
    } else {
      const local = saveToDisk();
      url = local.url;
      publicId = local.publicId;
    }

    const isFirstImage = product.images.length === 0;

    const newImage = await prisma.productImage.create({
      data: {
        productId: product.id,
        imageUrl: url,
        publicId,
        displayOrder: product.images.length,
        isPrimary: isFirstImage,
      },
    });

    res.status(201).json({
      success: true,
      data: newImage,
    });
  } catch (error) {
    next(error);
  }
};
