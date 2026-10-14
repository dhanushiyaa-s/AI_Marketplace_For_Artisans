import { Request, Response, NextFunction } from 'express';
import { PrismaClient, ProductStatus } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';

const prisma = new PrismaClient();

export const getAdminStats = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      totalArtisans,
      verifiedArtisans,
      totalProducts,
      totalOrders,
      gmvAggregate,
      totalCustomers,
    ] = await Promise.all([
      prisma.artisanProfile.count(),
      prisma.artisanProfile.count({ where: { isVerified: true } }),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
      }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
    ]);

    const gmv = gmvAggregate._sum.totalAmount || 0;

    res.json({
      success: true,
      data: {
        stats: {
          totalArtisans,
          verifiedArtisans,
          totalProducts,
          totalOrders,
          gmv: parseFloat(gmv.toString()),
          totalCustomers,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminArtisans = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const artisans = await prisma.artisanProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            createdAt: true,
          },
        },
        _count: {
          select: { products: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { artisans },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyArtisan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { isVerified = true } = req.body;

    const existing = await prisma.artisanProfile.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new AppError('Artisan profile not found', 404);
    }

    const updated = await prisma.artisanProfile.update({
      where: { id },
      data: { isVerified },
      include: {
        user: { select: { fullName: true, email: true } },
      },
    });

    res.json({
      success: true,
      data: { artisan: updated },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminProducts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: { select: { name: true } },
        artisan: {
          include: {
            user: { select: { fullName: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { products },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProductStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body as { status: ProductStatus };

    if (!Object.values(ProductStatus).includes(status)) {
      throw new AppError(`Invalid status. Must be one of: ${Object.values(ProductStatus).join(', ')}`, 400);
    }

    const existing = await prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new AppError('Product not found', 404);
    }

    const updated = await prisma.product.update({
      where: { id },
      data: { status },
    });

    res.json({
      success: true,
      data: { product: updated },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminReviews = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        product: { select: { id: true, title: true } },
        customer: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { reviews },
    });
  } catch (error) {
    next(error);
  }
};

export const moderateReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { isApproved } = req.body as { isApproved: boolean };

    const existing = await prisma.review.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new AppError('Review not found', 404);
    }

    const updated = await prisma.review.update({
      where: { id },
      data: { isApproved },
    });

    res.json({
      success: true,
      data: { review: updated },
    });
  } catch (error) {
    next(error);
  }
};
