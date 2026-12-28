import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';
import { ModerationService } from '../services/moderation.service.js';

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

    // Verify purchase eligibility: customer must have ordered this product
    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          customerId,
          status: { in: ['CONFIRMED', 'SHIPPED', 'DELIVERED'] },
        },
      },
    });

    if (!hasPurchased) {
      throw new AppError('Only verified buyers who have purchased this craft creation may submit a review.', 403);
    }

    // Check if user already reviewed - prevent duplicate reviews per policy
    const existingReview = await prisma.review.findUnique({
      where: {
        productId_customerId: {
          productId,
          customerId,
        },
      },
    });

    if (existingReview) {
      throw new AppError('You have already submitted a review for this product. Duplicate reviews are not permitted.', 400);
    }

    // Automated Trust & Safety Content Moderation
    const modResult = await ModerationService.evaluateContent(comment, 'review', {
      productId,
      customerId,
      rating,
    });

    const review = await prisma.review.create({
      data: {
        productId,
        customerId,
        rating,
        comment,
        isApproved: modResult.isApproved,
        riskScore: modResult.riskScore,
        riskReasons: modResult.reasons,
      },
      include: {
        customer: {
          select: { id: true, fullName: true },
        },
      },
    });

    await ModerationService.recordModerationLog({
      targetType: 'REVIEW',
      targetId: review.id,
      action: modResult.isApproved ? 'AUTO_APPROVED' : 'HELD_FOR_REVIEW',
      riskScore: modResult.riskScore,
      riskLevel: modResult.riskLevel,
      reasons: modResult.reasons,
      decisionBy: 'AI',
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
