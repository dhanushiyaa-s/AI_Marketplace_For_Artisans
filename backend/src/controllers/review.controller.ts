import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';

const prisma = new PrismaClient();

export const createProductReview = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = req.user?.userId;
    const productId = req.params.id as string;
    const { rating, comment } = req.body;

    if (!customerId) {
      throw new AppError('Authentication required to review a product', 401);
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    // Check if user already reviewed
    const existingReview = await prisma.review.findUnique({
      where: {
        productId_customerId: {
          productId,
          customerId,
        },
      },
    });

    if (existingReview) {
      // Update existing review
      const updated = await prisma.review.update({
        where: { id: existingReview.id },
        data: { rating, comment },
        include: {
          customer: {
            select: { id: true, fullName: true },
          },
        },
      });
      res.json({
        success: true,
        data: { review: updated },
      });
      return;
    }

    const review = await prisma.review.create({
      data: {
        productId,
        customerId,
        rating,
        comment,
      },
      include: {
        customer: {
          select: { id: true, fullName: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const productId = req.params.id as string;

    const reviews = await prisma.review.findMany({
      where: {
        productId,
        isApproved: true,
      },
      include: {
        customer: {
          select: { id: true, fullName: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate average rating
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = reviews.length > 0 ? (totalRating / reviews.length).toFixed(1) : '0';

    res.json({
      success: true,
      data: {
        reviews,
        stats: {
          count: reviews.length,
          averageRating: parseFloat(averageRating),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
