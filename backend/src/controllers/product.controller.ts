import { Request, Response, NextFunction } from 'express';
import { PrismaClient, ProductStatus, Role } from '@prisma/client';
import path from 'path';
import fs from 'fs';
import { uploadImageBuffer } from '../services/cloudinary.service.js';
import { config } from '../config/index.js';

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
        status: ProductStatus.PUBLISHED,
        ...(req.body.imageUrl
          ? {
              images: {
                create: [
                  {
                    imageUrl: req.body.imageUrl,
                    publicId: `img-${Date.now()}`,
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

    res.status(200).json({
      success: true,
      data: product,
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

    const updated = await prisma.product.update({
      where: { id },
      data: req.body,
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

    if (config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret) {
      const uploaded = await uploadImageBuffer(req.file.buffer);
      url = uploaded.url;
      publicId = uploaded.publicId;
    } else {
      // Local persistent filesystem storage
      const uploadsDir = path.resolve(process.cwd(), 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const ext = path.extname(req.file.originalname) || '.jpg';
      const filename = `product-${product.id}-${Date.now()}${ext}`;
      const filePath = path.join(uploadsDir, filename);
      fs.writeFileSync(filePath, req.file.buffer);
      url = `http://localhost:5000/uploads/${filename}`;
      publicId = `local-${filename}`;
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
