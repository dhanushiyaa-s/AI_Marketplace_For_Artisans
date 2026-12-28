import { Request, Response, NextFunction } from 'express';
import { PrismaClient, OrderStatus } from '@prisma/client';
import { ModerationService } from '../services/moderation.service.js';
import { AppError } from '../middleware/error.middleware.js';

const prisma = new PrismaClient();

export const getArtisanProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    const artisan = await prisma.artisanProfile.findUnique({
      where: { userId: req.user.userId },
      include: {
        user: {
          select: { email: true, fullName: true, phone: true },
        },
        products: {
          include: { images: true, category: true },
        },
      },
    });

    if (!artisan) {
      res.status(404).json({
        success: false,
        error: { message: 'Artisan profile not found', statusCode: 404 },
      });
      return;
    }

    res.status(200).json({ success: true, data: artisan });
  } catch (error) {
    next(error);
  }
};

export const updateArtisanProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    const existing = await prisma.artisanProfile.findUnique({
      where: { userId: req.user.userId },
    });

    if (!existing) {
      res.status(404).json({
        success: false,
        error: { message: 'Artisan profile not found', statusCode: 404 },
      });
      return;
    }

    const hasTextChange =
      req.body.bio !== undefined ||
      req.body.craftTitle !== undefined ||
      req.body.region !== undefined ||
      req.body.state !== undefined;

    let moderationUpdates: any = {};

    if (hasTextChange) {
      const user = await prisma.user.findUnique({
        where: { id: req.user.userId },
        select: { fullName: true, email: true, phone: true },
      });

      const modResult = await ModerationService.evaluateArtisan({
        fullName: user?.fullName || '',
        craftTitle: req.body.craftTitle ?? existing.craftTitle,
        bio: req.body.bio ?? existing.bio,
        region: req.body.region ?? existing.region,
        state: req.body.state ?? existing.state,
        languagesSpoken: req.body.languagesSpoken ?? existing.languagesSpoken,
        phone: user?.phone || undefined,
        email: user?.email || '',
      });

      moderationUpdates = {
        verificationStatus: modResult.verificationStatus,
        isVerified: modResult.isVerified,
      };

      await ModerationService.recordModerationLog({
        targetType: 'ARTISAN',
        targetId: existing.id,
        action: modResult.isVerified ? 'AUTO_VERIFIED' : 'HELD_FOR_REVIEW',
        riskScore: modResult.riskScore,
        riskLevel: modResult.riskLevel,
        reasons: modResult.reasons,
        decisionBy: 'AI',
      });
    }

    const updated = await prisma.artisanProfile.update({
      where: { userId: req.user.userId },
      data: {
        ...req.body,
        ...moderationUpdates,
      },
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * Incoming orders for the authenticated artisan.
 * Scoped strictly to orders containing products they crafted, with items filtered to own items.
 */
export const getArtisanOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const artisan = await prisma.artisanProfile.findUnique({
      where: { userId: req.user.userId },
    });

    if (!artisan) {
      throw new AppError('Artisan profile not found', 404);
    }

    // Retrieve only orders that contain at least one item owned by this artisan
    const orders = await prisma.order.findMany({
      where: {
        items: {
          some: {
            product: { artisanId: artisan.id },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        customer: {
          select: { id: true, fullName: true, email: true, phone: true },
        },
        items: {
          where: {
            product: { artisanId: artisan.id },
          },
          include: {
            product: {
              select: {
                id: true,
                title: true,
                originState: true,
                images: true,
                price: true,
                artisanId: true,
              },
            },
          },
        },
        payment: {
          select: { provider: true, status: true, amount: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update fulfilment status of an entire order, with strict item-level ownership verification.
 */
export const updateArtisanOrderStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const orderId = String(req.params.orderId);
    const { status } = req.body;

    const artisan = await prisma.artisanProfile.findUnique({
      where: { userId: req.user.userId },
    });

    if (!artisan) {
      throw new AppError('Artisan profile not found', 404);
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Item-level ownership verification:
    // The artisan MUST own items in this order
    const ownedItems = order.items.filter((item) => item.product.artisanId === artisan.id);
    if (ownedItems.length === 0) {
      throw new AppError('Forbidden. You do not own any items in this order.', 403);
    }

    const validStatuses: OrderStatus[] = [
      OrderStatus.CONFIRMED,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
    ];

    if (!validStatuses.includes(status)) {
      throw new AppError(`Invalid status update: ${status}. Allowed: ${validStatuses.join(', ')}`, 400);
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        items: {
          where: { product: { artisanId: artisan.id } },
          include: { product: true },
        },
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

/**
 * Update item-level fulfilment status, enforcing item-level ownership negative check.
 */
export const updateArtisanOrderItemStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const orderId = String(req.params.orderId);
    const itemId = String(req.params.itemId);
    const { status } = req.body;

    const artisan = await prisma.artisanProfile.findUnique({
      where: { userId: req.user.userId },
    });

    if (!artisan) {
      throw new AppError('Artisan profile not found', 404);
    }

    const orderItem = await prisma.orderItem.findUnique({
      where: { id: itemId },
      include: {
        product: true,
        order: true,
      },
    });

    if (!orderItem || orderItem.orderId !== orderId) {
      throw new AppError('Order item not found in specified order', 404);
    }

    // Strict item-level ownership negative test check:
    if (orderItem.product.artisanId !== artisan.id) {
      throw new AppError('Forbidden. You do not own this order item.', 403);
    }

    const validStatuses: OrderStatus[] = [
      OrderStatus.CONFIRMED,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
    ];

    if (!validStatuses.includes(status)) {
      throw new AppError(`Invalid status update: ${status}. Allowed: ${validStatuses.join(', ')}`, 400);
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    res.status(200).json({
      success: true,
      data: { orderItem, order: updatedOrder },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve dynamic real-time dashboard analytics for the authenticated artisan.
 */
export const getArtisanDashboardStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const artisan = await prisma.artisanProfile.findUnique({
      where: { userId: req.user.userId },
      include: {
        user: { select: { fullName: true } },
      },
    });

    if (!artisan) {
      throw new AppError('Artisan profile not found', 404);
    }

    const [totalProducts, activeListingsCount, pendingReviewCount] = await Promise.all([
      prisma.product.count({ where: { artisanId: artisan.id } }),
      prisma.product.count({
        where: {
          artisanId: artisan.id,
          status: 'PUBLISHED',
          moderationStatus: 'APPROVED',
        },
      }),
      prisma.product.count({
        where: {
          artisanId: artisan.id,
          moderationStatus: 'NEEDS_REVIEW',
        },
      }),
    ]);

    // Retrieve order items belonging to this artisan with confirmed/paid statuses
    const orderItems = await prisma.orderItem.findMany({
      where: {
        product: { artisanId: artisan.id },
        order: {
          status: { in: [OrderStatus.CONFIRMED, OrderStatus.SHIPPED, OrderStatus.DELIVERED] },
        },
      },
      include: {
        order: { select: { id: true, createdAt: true, status: true, shippingAddress: true } },
        product: { select: { id: true, title: true, price: true } },
      },
      orderBy: { order: { createdAt: 'desc' } },
    });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    let todaySales = 0;
    let todaySalesCount = 0;
    let weeklySales = 0;
    let totalRevenue = 0;

    const ordersToPackList: any[] = [];

    for (const item of orderItems) {
      const subtotal = Number(item.subtotal || Number(item.unitPrice) * item.quantity);
      totalRevenue += subtotal;

      const orderDate = new Date(item.order.createdAt);
      if (orderDate >= startOfToday) {
        todaySales += subtotal;
        todaySalesCount += item.quantity;
      }
      if (orderDate >= sevenDaysAgo) {
        weeklySales += subtotal;
      }

      if (item.order.status === OrderStatus.CONFIRMED) {
        ordersToPackList.push({
          orderId: item.order.id,
          orderShortId: `KK-${item.order.id.slice(0, 6).toUpperCase()}`,
          productTitle: item.product.title,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          subtotal,
          shippingAddress: item.order.shippingAddress,
          status: item.order.status,
          createdAt: item.order.createdAt,
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        todaySales,
        todaySalesCount,
        weeklySales,
        totalRevenue,
        totalProducts,
        activeListingsCount,
        pendingReviewCount,
        ordersToPackCount: ordersToPackList.length,
        ordersToPack: ordersToPackList,
        artisanName: artisan.craftTitle || artisan.user?.fullName || 'Master Artisan',
        region: artisan.region,
        state: artisan.state,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getArtisanProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new AppError('Unauthorized', 401);
    }

    const artisan = await prisma.artisanProfile.findUnique({
      where: { userId: req.user.userId },
    });

    if (!artisan) {
      throw new AppError('Artisan profile not found', 404);
    }

    const products = await prisma.product.findMany({
      where: { artisanId: artisan.id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: {
          select: { id: true, imageUrl: true, isPrimary: true },
          orderBy: { displayOrder: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      data: { products },
    });
  } catch (error) {
    next(error);
  }
};

