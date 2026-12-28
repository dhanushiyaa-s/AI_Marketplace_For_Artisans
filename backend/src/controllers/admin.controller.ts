import { Request, Response, NextFunction } from 'express';
import { PrismaClient, ProductStatus, NotificationType } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';
import { getAllSettings, invalidateSettingsCache } from '../services/settings.service.js';
import { NotificationService } from '../services/notification.service.js';
import { config } from '../config/index.js';

const prisma = new PrismaClient();

export const getAdminStats = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // Compute last-28-day window split into 4 weekly buckets
    const now = new Date();
    const weekStarts = Array.from({ length: 4 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - (3 - i) * 7 - 7);
      d.setHours(0, 0, 0, 0);
      return d;
    });
    const windowStart = weekStarts[0];

    const [
      totalArtisans,
      verifiedArtisans,
      totalProducts,
      totalOrders,
      gmvAggregate,
      totalCustomers,
      categoriesWithProducts,
      orderItems,
      recentOrders,
      topOrderItems,
    ] = await Promise.all([
      prisma.artisanProfile.count(),
      prisma.artisanProfile.count({ where: { isVerified: true } }),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
      }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.category.findMany({
        select: {
          id: true,
          name: true,
          _count: { select: { products: true } },
        },
        orderBy: { products: { _count: 'desc' } },
        take: 6,
      }),
      prisma.orderItem.findMany({
        select: {
          quantity: true,
          subtotal: true,
          product: { select: { category: { select: { name: true } } } },
        },
      }),
      // Weekly GMV: orders in last 28 days
      prisma.order.findMany({
        where: { createdAt: { gte: windowStart } },
        select: { totalAmount: true, createdAt: true },
      }),
      // Top products by total revenue from order items
      prisma.orderItem.groupBy({
        by: ['productId'],
        _sum: { subtotal: true, quantity: true },
        orderBy: { _sum: { subtotal: 'desc' } },
        take: 5,
      }),
    ]);

    const gmv = gmvAggregate._sum.totalAmount || 0;

    // Build 4-week GMV buckets from real orders
    const weeklyGmv = weekStarts.map((weekStart, i) => {
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const weekOrders = recentOrders.filter(
        (o) => o.createdAt >= weekStart && o.createdAt < weekEnd
      );
      return {
        period: `Week ${i + 1}`,
        gmv: Math.round(weekOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0)),
        orders: weekOrders.length,
      };
    });

    // Resolve top product IDs to full product info
    const topProductIds = topOrderItems.map((t) => t.productId);
    const topProductDetails = topProductIds.length > 0
      ? await prisma.product.findMany({
          where: { id: { in: topProductIds } },
          select: {
            id: true,
            title: true,
            price: true,
            status: true,
            originState: true,
            category: { select: { name: true } },
          },
        })
      : [];

    // Merge revenue stats into top products, preserving ranking order
    const topProducts = topOrderItems.map((item) => {
      const product = topProductDetails.find((p) => p.id === item.productId);
      return {
        id: item.productId,
        title: product?.title || 'Unknown Product',
        price: product ? Number(product.price) : 0,
        status: product?.status || 'UNKNOWN',
        originState: product?.originState || '',
        categoryName: product?.category?.name || 'Craft',
        totalRevenue: Math.round(Number(item._sum.subtotal) || 0),
        totalQuantitySold: item._sum.quantity || 0,
      };
    });

    const categoryStatsMap = new Map<string, { orders: number; gmv: number }>();
    for (const item of orderItems) {
      const catName = item.product?.category?.name || 'Handicrafts';
      const existing = categoryStatsMap.get(catName) || { orders: 0, gmv: 0 };
      existing.orders += item.quantity;
      existing.gmv += Number(item.subtotal);
      categoryStatsMap.set(catName, existing);
    }

    const categoryOrderData = categoriesWithProducts.map((cat) => {
      const data = categoryStatsMap.get(cat.name) || { orders: 0, gmv: 0 };
      return {
        category: cat.name.replace(/Handicrafts|Crafts|Folk/gi, '').trim() || cat.name,
        orders: data.orders,
        gmv: Math.round(data.gmv),
        productsCount: cat._count.products,
      };
    });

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
          categoryOrderData,
          weeklyGmv,
          topProducts,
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
    const { isVerified = true, status: requestedStatus, action } = req.body;

    const existing = await prisma.artisanProfile.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new AppError('Artisan profile not found', 404);
    }

    let targetIsVerified = isVerified;
    let targetStatus: any = 'APPROVED';
    let targetRiskLevel: any = 'LOW';
    let targetRiskScore = 0.0;

    if (action === 'SUSPEND' || requestedStatus === 'SUSPENDED') {
      targetIsVerified = false;
      targetStatus = 'FLAGGED';
      targetRiskLevel = 'HIGH';
      targetRiskScore = 0.9;
    } else if (action === 'REJECT' || requestedStatus === 'REJECTED' || isVerified === false) {
      targetIsVerified = false;
      targetStatus = 'REJECTED';
      targetRiskLevel = 'HIGH';
      targetRiskScore = 0.85;
    } else {
      targetIsVerified = true;
      targetStatus = 'APPROVED';
      targetRiskLevel = 'LOW';
      targetRiskScore = 0.0;
    }

    const updated = await prisma.artisanProfile.update({
      where: { id },
      data: {
        isVerified: targetIsVerified,
        verificationStatus: targetStatus,
        riskLevel: targetRiskLevel,
        riskScore: targetRiskScore,
        verifiedAt: targetIsVerified ? new Date() : null,
      },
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
    const { status, moderationStatus } = req.body as { status: ProductStatus; moderationStatus?: any };

    if (!Object.values(ProductStatus).includes(status)) {
      throw new AppError(`Invalid status. Must be one of: ${Object.values(ProductStatus).join(', ')}`, 400);
    }

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { artisan: true },
    });

    if (!existing) {
      throw new AppError('Product not found', 404);
    }

    let targetModStatus: any = moderationStatus;
    let targetRiskLevel: any = existing.riskLevel;
    let targetRiskScore = existing.riskScore;

    if (status === ProductStatus.PUBLISHED) {
      targetModStatus = 'APPROVED';
      targetRiskLevel = 'LOW';
      targetRiskScore = 0.0;
    } else if (status === ProductStatus.ARCHIVED) {
      // Archiving is an inventory status; do not alter moderationStatus unless explicitly provided
      if (moderationStatus) targetModStatus = moderationStatus;
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        status,
        ...(targetModStatus ? { moderationStatus: targetModStatus } : {}),
        riskLevel: targetRiskLevel,
        riskScore: targetRiskScore,
        moderatedAt: new Date(),
      },
    });

    if (existing.artisan?.userId) {
      if (status === ProductStatus.PUBLISHED) {
        NotificationService.createNotification({
          userId: existing.artisan.userId,
          title: 'Listing Approved & Published! 🎨',
          message: `Your craft "${existing.title}" has been approved by admin and is now live in the marketplace.`,
          type: NotificationType.PRODUCT_APPROVED,
          metadata: { productId: existing.id },
        }).catch(() => {});
      } else if (status === ProductStatus.ARCHIVED || targetModStatus === 'REJECTED') {
        NotificationService.createNotification({
          userId: existing.artisan.userId,
          title: 'Listing Status Updated',
          message: `Your craft "${existing.title}" status was changed to ${status}.`,
          type: NotificationType.PRODUCT_REJECTED,
          metadata: { productId: existing.id },
        }).catch(() => {});
      }
    }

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

/**
 * PHASE 5 & 6: Exceptions & Triage Queue
 * Returns only items that require human Admin attention.
 */
export const getAdminExceptions = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [flaggedProducts, flaggedArtisans, flaggedReviews, pendingReports] = await Promise.all([
      // 1. Products needing review or flagged (excluding already approved / archived)
      prisma.product.findMany({
        where: {
          moderationStatus: { in: ['NEEDS_REVIEW', 'FLAGGED'] },
          status: { not: ProductStatus.ARCHIVED },
        },
        include: {
          category: { select: { name: true } },
          artisan: {
            include: {
              user: { select: { fullName: true, email: true } },
            },
          },
          images: true,
        },
        orderBy: { createdAt: 'desc' },
      }),

      // 2. Artisans needing verification or flagged (excluding already verified)
      prisma.artisanProfile.findMany({
        where: {
          isVerified: false,
          verificationStatus: { in: ['NEEDS_REVIEW', 'FLAGGED'] },
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              isActive: true,
              createdAt: true,
            },
          },
          _count: {
            select: { products: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),

      // 3. Customer reviews that are unapproved or held
      prisma.review.findMany({
        where: {
          isApproved: false,
        },
        include: {
          product: { select: { id: true, title: true } },
          customer: { select: { id: true, fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),

      // 4. Pending user reports
      prisma.contentReport.findMany({
        where: { status: 'PENDING' },
        include: {
          reporter: { select: { id: true, fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const totalExceptions =
      flaggedProducts.length +
      flaggedArtisans.length +
      flaggedReviews.length +
      pendingReports.length;

    res.json({
      success: true,
      data: {
        summary: {
          totalExceptions,
          productCount: flaggedProducts.length,
          artisanCount: flaggedArtisans.length,
          reviewCount: flaggedReviews.length,
          reportCount: pendingReports.length,
        },
        exceptions: {
          products: flaggedProducts,
          artisans: flaggedArtisans,
          reviews: flaggedReviews,
          reports: pendingReports,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Returns historical audit trail of automated and human moderation decisions.
 */
export const getModerationLogs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = Math.min(100, Math.max(1, parseInt((req.query.limit as string) || '50', 10)));
    const targetType = req.query.targetType as string;

    const where: any = {};
    if (targetType) {
      where.targetType = targetType.toUpperCase();
    }

    const logs = await prisma.moderationLog.findMany({
      where,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { logs },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Human-in-the-Loop Product Moderation Action:
 * Admin can APPROVE, REJECT, or ARCHIVE with an audit note.
 */
export const moderateProductAction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { action, notes } = req.body as { action: 'APPROVE' | 'REJECT' | 'ARCHIVE'; notes?: string };

    const product = await prisma.product.findUnique({
      where: { id },
      include: { artisan: true },
    });
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    let updateData: any = {};
    if (action === 'APPROVE') {
      updateData = {
        moderationStatus: 'APPROVED',
        status: 'PUBLISHED',
        riskLevel: 'LOW',
        riskScore: 0.0,
        moderatedAt: new Date(),
        moderationReasons: [notes || 'Listing approved by administrator'],
      };
    } else if (action === 'REJECT') {
      updateData = {
        moderationStatus: 'REJECTED',
        status: 'ARCHIVED',
        moderatedAt: new Date(),
        moderationReasons: [notes || 'Listing rejected by administrator. Please update and appeal.'],
      };
    } else if (action === 'ARCHIVE') {
      updateData = {
        status: 'ARCHIVED',
        moderatedAt: new Date(),
      };
    } else {
      throw new AppError('Invalid action. Must be APPROVE, REJECT, or ARCHIVE.', 400);
    }

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    // Record Admin decision in audit log
    await prisma.moderationLog.create({
      data: {
        targetType: 'PRODUCT',
        targetId: id,
        action: `ADMIN_${action}`,
        riskScore: updated.riskScore,
        riskLevel: updated.riskLevel,
        reasons: [`Admin decision: ${action}`],
        decisionBy: 'ADMIN',
        adminUserId: req.user?.userId || null,
        notes: notes || null,
      },
    });

    // Real-time dispatch of notification to the artisan's account
    if (product.artisan?.userId) {
      if (action === 'APPROVE') {
        NotificationService.createNotification({
          userId: product.artisan.userId,
          title: 'Listing Approved & Published! 🎨',
          message: `Your craft "${product.title}" has been approved by administrator and is now live in the marketplace catalogue.`,
          type: NotificationType.PRODUCT_APPROVED,
          metadata: { productId: product.id },
        }).catch(() => {});
      } else if (action === 'REJECT') {
        NotificationService.createNotification({
          userId: product.artisan.userId,
          title: 'Listing Needs Revision ⚠️',
          message: `Your craft "${product.title}" was reviewed by admin and requires revisions.${notes ? ` Admin Note: ${notes}` : ' Please check craft guidelines.'}`,
          type: NotificationType.PRODUCT_REJECTED,
          metadata: { productId: product.id, notes },
        }).catch(() => {});
      }
    }

    res.json({
      success: true,
      data: { product: updated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Human-in-the-Loop Artisan Moderation Action:
 * Admin can VERIFY, REQUEST_INFO, or SUSPEND artisan.
 */
export const moderateArtisanAction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { action, notes } = req.body as { action: 'VERIFY' | 'REQUEST_INFO' | 'SUSPEND'; notes?: string };

    const artisan = await prisma.artisanProfile.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!artisan) {
      throw new AppError('Artisan profile not found', 404);
    }

    let updateData: any = {};
    if (action === 'VERIFY') {
      updateData = {
        isVerified: true,
        verificationStatus: 'APPROVED',
        riskLevel: 'LOW',
        riskScore: 0.0,
        verifiedAt: new Date(),
      };
    } else if (action === 'SUSPEND') {
      updateData = {
        isVerified: false,
        verificationStatus: 'REJECTED',
        riskLevel: 'HIGH',
      };
      // Deactivate underlying user account
      await prisma.user.update({
        where: { id: artisan.userId },
        data: { isActive: false },
      });
    } else if (action === 'REQUEST_INFO') {
      updateData = {
        verificationStatus: 'NEEDS_REVIEW',
      };
    } else {
      throw new AppError('Invalid action. Must be VERIFY, REQUEST_INFO, or SUSPEND.', 400);
    }

    const updated = await prisma.artisanProfile.update({
      where: { id },
      data: updateData,
      include: { user: true },
    });

    // Record Admin decision in audit log
    await prisma.moderationLog.create({
      data: {
        targetType: 'ARTISAN',
        targetId: id,
        action: `ADMIN_${action}`,
        riskScore: updated.riskScore,
        riskLevel: updated.riskLevel,
        reasons: [`Admin action: ${action}`],
        decisionBy: 'ADMIN',
        adminUserId: req.user?.userId || null,
        notes: notes || null,
      },
    });

    if (artisan.userId && action === 'VERIFY') {
      NotificationService.createNotification({
        userId: artisan.userId,
        title: 'Artisan Verification Approved! 🌟',
        message: 'Your artisan identity and guild credentials have been verified by KalaKrit administration.',
        type: NotificationType.PROFILE_VERIFIED,
      }).catch(() => {});
    }

    res.json({
      success: true,
      data: { artisan: updated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Human-in-the-Loop Report Resolution:
 * Admin can RESOLVE or DISMISS user-reported incidents.
 */
export const resolveReportAction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { action, notes } = req.body as { action: 'RESOLVE' | 'DISMISS'; notes?: string };

    const report = await prisma.contentReport.findUnique({ where: { id } });
    if (!report) {
      throw new AppError('Report not found', 404);
    }

    const updated = await prisma.contentReport.update({
      where: { id },
      data: {
        status: action === 'RESOLVE' ? 'RESOLVED' : 'DISMISSED',
        resolvedAt: new Date(),
      },
    });

    await prisma.moderationLog.create({
      data: {
        targetType: report.targetType,
        targetId: report.targetId,
        action: `REPORT_${action}`,
        riskScore: 0.0,
        riskLevel: 'LOW',
        reasons: [`Report #${id} ${action.toLowerCase()}ed by admin`],
        decisionBy: 'ADMIN',
        adminUserId: req.user?.userId || null,
        notes: notes || null,
      },
    });

    res.json({
      success: true,
      data: { report: updated },
    });
  } catch (error) {
    next(error);
  }
};



export const listSettings = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await getAllSettings();
    res.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSetting = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const key = String(req.params.key);
    const { value } = req.body;

    if (value === undefined) {
      throw new AppError('Setting value is required', 400);
    }

    const updated = await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });

    invalidateSettingsCache();

    res.json({
      success: true,
      data: {
        key: updated.key,
        value: updated.value,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const getAdminAiUsage = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const aiRes = await fetch(config.aiServiceUrl + '/ai/usage', {
      headers: {
        ...(config.internalApiKey ? { 'X-Internal-API-Key': config.internalApiKey } : {}),
      },
    });
    if (!aiRes.ok) {
      return res.json({
        success: true,
        data: {
          date: new Date().toISOString().split('T')[0],
          daily_calls: 0,
          daily_cap: 150,
          usage_pct: 0,
          cache_hits: 0,
          total_tokens: 0,
        },
      });
    }
    const data = await aiRes.json();
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.json({
      success: true,
      data: {
        date: new Date().toISOString().split('T')[0],
        daily_calls: 0,
        daily_cap: 150,
        usage_pct: 0,
        cache_hits: 0,
        total_tokens: 0,
      },
    });
  }
};
