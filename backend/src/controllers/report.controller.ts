import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';
import { ModerationService } from '../services/moderation.service.js';

const prisma = new PrismaClient();

export const createReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reporterUserId = req.user?.userId;
    if (!reporterUserId) {
      throw new AppError('Authentication required to submit a report', 401);
    }

    const { targetType, targetId, reason, details } = req.body;

    if (!['PRODUCT', 'ARTISAN', 'REVIEW'].includes(targetType)) {
      throw new AppError('Invalid targetType. Must be PRODUCT, ARTISAN, or REVIEW', 400);
    }

    if (!targetId || !reason) {
      throw new AppError('targetId and reason are required', 400);
    }

    const report = await prisma.contentReport.create({
      data: {
        targetType,
        targetId,
        reporterUserId,
        reason,
        details: details || null,
        status: 'PENDING',
      },
    });

    // If review is reported, increment reportCount
    if (targetType === 'REVIEW') {
      try {
        await prisma.review.update({
          where: { id: targetId },
          data: { reportCount: { increment: 1 } },
        });
      } catch {
        // Ignore if review not found
      }
    }

    // Record audit entry
    await ModerationService.recordModerationLog({
      targetType,
      targetId,
      action: 'USER_REPORT_SUBMITTED',
      riskScore: 0.50,
      riskLevel: 'MEDIUM',
      reasons: [`Reported by user for: ${reason}. Details: ${details || 'None'}`],
      decisionBy: 'RULE',
    });

    res.status(201).json({
      success: true,
      data: { report },
    });
  } catch (error) {
    next(error);
  }
};
