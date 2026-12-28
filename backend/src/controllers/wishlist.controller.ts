import { Request, Response, NextFunction } from 'express';
import { PrismaClient, ProductStatus } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';

const prisma = new PrismaClient();

export const getWishlist = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const items = await prisma.wishlistItem.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            images: { orderBy: { displayOrder: 'asc' } },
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
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: {
        items,
        count: items.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const addToWishlist = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const productId = req.params.productId as string;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || product.status !== ProductStatus.PUBLISHED) {
      throw new AppError('Product not found or unavailable', 404);
    }

    const wishlistItem = await prisma.wishlistItem.upsert({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      create: {
        userId,
        productId,
      },
      update: {},
      include: {
        product: {
          include: {
            images: { orderBy: { displayOrder: 'asc' } },
            category: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Product added to wishlist',
      data: { wishlistItem },
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromWishlist = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const productId = req.params.productId as string;

    const deleted = await prisma.wishlistItem.deleteMany({
      where: {
        userId,
        productId,
      },
    });

    if (deleted.count === 0) {
      throw new AppError('Item not found in wishlist', 404);
    }

    res.json({
      success: true,
      message: 'Product removed from wishlist',
      data: { productId },
    });
  } catch (error) {
    next(error);
  }
};

