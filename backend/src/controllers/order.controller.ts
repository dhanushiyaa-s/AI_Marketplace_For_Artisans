import { Request, Response, NextFunction } from 'express';
import { PrismaClient, Prisma, ProductStatus, OrderStatus, NotificationType } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';
import { createRazorpayOrder, verifyPaymentSignature } from '../services/razorpay.service.js';
import { config } from '../config/index.js';
import { getFloatSetting } from '../services/settings.service.js';
import { NotificationService } from '../services/notification.service.js';

const prisma = new PrismaClient();

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = req.user?.userId;
    if (!customerId) {
      throw new AppError('Authentication required to place an order', 401);
    }

    const { items, shippingAddress, paymentMethod = 'RAZORPAY' } = req.body as {
      items: { productId: string; quantity: number }[];
      shippingAddress: string;
      paymentMethod?: string;
    };
    const isCod = (paymentMethod || '').toUpperCase() === 'COD';

    if (!items || items.length === 0) {
      throw new AppError('Order must contain at least one item', 400);
    }

    // Execute atomic transaction for inventory reservation and order creation
    const order = await prisma.$transaction(async (tx) => {
      let subtotalSum = new Prisma.Decimal(0);
      const preparedOrderItems: {
        productId: string;
        quantity: number;
        unitPrice: Prisma.Decimal;
        subtotal: Prisma.Decimal;
      }[] = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { artisan: true },
        });

        if (!product || product.status !== ProductStatus.PUBLISHED) {
          throw new AppError(`Product not available or active: ${item.productId}`, 400);
        }

        if (product.artisan && product.artisan.userId === customerId) {
          throw new AppError('Artisans cannot purchase their own products', 400);
        }

        // Check and decrement stock atomically with gte condition to prevent overselling
        const updateResult = await tx.product.updateMany({
          where: {
            id: product.id,
            status: ProductStatus.PUBLISHED,
            stockQuantity: { gte: item.quantity },
          },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });

        if (updateResult.count === 0) {
          throw new AppError(
            `Insufficient stock for "${product.title}". Requested: ${item.quantity}, Available: ${product.stockQuantity}`,
            400
          );
        }

        const unitPrice = product.price;
        const lineSubtotal = unitPrice.mul(new Prisma.Decimal(item.quantity));
        subtotalSum = subtotalSum.add(lineSubtotal);

        preparedOrderItems.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
          subtotal: lineSubtotal,
        });
      }

      // Calculations: 5% craft GST, flat shipping (free if subtotal >= 1000)
      const gstRate = await getFloatSetting('GST_RATE');
      const taxRate = new Prisma.Decimal(gstRate);
      const taxAmount = subtotalSum.mul(taxRate).toDecimalPlaces(2);
      const freeShippingThreshold = await getFloatSetting('SHIPPING_FREE_THRESHOLD_INR');
      const flatShippingFee = await getFloatSetting('SHIPPING_FLAT_INR');
      const shippingAmount = subtotalSum.greaterThanOrEqualTo(freeShippingThreshold)
        ? new Prisma.Decimal(0)
        : new Prisma.Decimal(flatShippingFee);
      const totalAmount = subtotalSum.add(taxAmount).add(shippingAmount);

      const isRazorpayConfigured = Boolean(config.razorpay.keyId && config.razorpay.keySecret);
      const ttlMinutes = config.orderExpiryTtlMinutes || 15;
      const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

      let orderStatus: OrderStatus = OrderStatus.PENDING_PAYMENT;
      let orderExpiresAt: Date | null = expiresAt;
      let paymentData: any = null;

      if (isCod) {
        // Independent Cash on Delivery Flow: directly Confirmed, payment status Pending
        orderStatus = OrderStatus.CONFIRMED;
        orderExpiresAt = null;
        paymentData = {
          provider: 'COD',
          transactionRef: `COD-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          amount: totalAmount,
          status: 'PENDING',
        };
      } else if (isRazorpayConfigured) {
        orderStatus = OrderStatus.PENDING_PAYMENT;
        orderExpiresAt = expiresAt;
        paymentData = {
          provider: 'RAZORPAY',
          transactionRef: `RZP-PENDING-${Date.now()}`,
          amount: totalAmount,
          status: 'PENDING',
        };
      } else if (config.allowDemoPayments && config.env !== 'production') {
        console.warn('[SECURITY WARNING] DEMO_RECORDED payment mode active. Not for production use.');
        orderStatus = OrderStatus.CONFIRMED;
        orderExpiresAt = null;
        paymentData = {
          provider: 'DEMO_PAYMENT_GATEWAY',
          transactionRef: `DEMO-PAY-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          amount: totalAmount,
          status: 'DEMO_RECORDED',
        };
      } else {
        if (config.env === 'production') {
          throw new AppError('Payment gateway configuration is missing in production.', 500);
        } else {
          throw new AppError(
            'Payment gateway not configured and demo payments are disabled. Set ALLOW_DEMO_PAYMENTS=true for development.',
            400
          );
        }
      }

      const createdOrder = await tx.order.create({
        data: {
          customerId,
          shippingAddress,
          totalAmount,
          taxAmount,
          shippingAmount,
          status: orderStatus,
          expiresAt: orderExpiresAt,
          items: {
            create: preparedOrderItems.map((poi) => ({
              productId: poi.productId,
              quantity: poi.quantity,
              unitPrice: poi.unitPrice,
              subtotal: poi.subtotal,
            })),
          },
          payment: {
            create: paymentData,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  title: true,
                  originState: true,
                  images: true,
                  artisan: { select: { userId: true } },
                },
              },
            },
          },
          payment: true,
        },
      });

      // Clear purchased items from user's cart if any
      const userCart = await tx.cart.findUnique({
        where: { userId: customerId },
      });
      if (userCart) {
        await tx.cartItem.deleteMany({
          where: {
            cartId: userCart.id,
            productId: { in: items.map((i) => i.productId) },
          },
        });
      }

      return createdOrder;
    });

    let razorpayDetails: any = null;
    const isRazorpayConfigured = Boolean(config.razorpay.keyId && config.razorpay.keySecret);

    // ONLY initialize Razorpay if payment method is NOT Cash on Delivery
    if (!isCod && isRazorpayConfigured) {
      try {
        const receipt = `rcpt_${order.id.replace(/-/g, '').substring(0, 30)}`;
        const rzpOrder = await createRazorpayOrder(
          Number(order.totalAmount),
          receipt,
          {
            orderId: order.id,
            customerId: order.customerId,
          }
        );
        razorpayDetails = {
          orderId: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          keyId: config.razorpay.keyId,
        };
      } catch (err: any) {
        const errorDesc =
          err?.error?.description ||
          err?.description ||
          err?.message ||
          'Payment gateway initialization failure';
        console.error('[Razorpay] Gateway order creation failure:', errorDesc);

        // Immediate compensation: restore reserved inventory and cancel stranded order
        try {
          await prisma.$transaction(async (tx) => {
            await restoreOrderStock(tx, order.id);
            await tx.order.update({
              where: { id: order.id },
              data: {
                status: 'CANCELLED',
                expiresAt: null,
              },
            });
          });
        } catch (compensationErr: any) {
          console.error('[Order Compensation] Rollback failed after gateway error:', compensationErr?.message || compensationErr);
        }

        throw new AppError(`Failed to initialize Razorpay payment order: ${errorDesc}`, 502);
      }
    }

    // Dispatch notifications to customer and artisans
    NotificationService.createNotification({
      userId: customerId,
      title: 'Order Placed Successfully',
      message: `Your order for ${items.length} craft creation(s) has been placed (Order #KK-${order.id.slice(0, 6).toUpperCase()}).`,
      type: NotificationType.ORDER_PLACED,
      metadata: { orderId: order.id },
    });

    for (const item of order.items) {
      const artisanUserId = (item as any).product?.artisan?.userId;
      if (artisanUserId) {
        NotificationService.createNotification({
          userId: artisanUserId,
          title: 'New Craft Order Received!',
          message: `An order was placed for "${(item as any).product?.title || 'craft creation'}" (Qty: ${item.quantity}). Ready for packing.`,
          type: NotificationType.ORDER_PLACED,
          metadata: { orderId: order.id, productId: item.productId },
        });
      }
    }

    res.status(201).json({
      success: true,
      data: {
        order,
        razorpay: razorpayDetails,
        isCod,
        isDemo: !isCod && !isRazorpayConfigured,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = req.user?.userId;
    if (!customerId) {
      throw new AppError('Authentication required', 401);
    }

    const orders = await prisma.order.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                originState: true,
                images: true,
                artisan: {
                  select: { userId: true },
                },
              },
            },
          },
        },
        payment: true,
      },
    });

    res.json({
      success: true,
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                originState: true,
                images: true,
                artisan: {
                  select: { userId: true },
                },
              },
            },
          },
        },
        payment: true,
      },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    const isCustomer = order.customerId === userId;
    const isAdmin = req.user?.role === 'ADMIN';
    const isArtisan = req.user?.role === 'ARTISAN' && order.items.some((it) => (it.product as any)?.artisan?.userId === userId);

    if (!isCustomer && !isAdmin && !isArtisan) {
      throw new AppError('Unauthorized access to order details', 403);
    }

    res.json({
      success: true,
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyRazorpayPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required to verify payment', 401);
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.customerId !== userId && req.user?.role !== 'ADMIN') {
      throw new AppError('Unauthorized access to order', 403);
    }

    const isValid = verifyPaymentSignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      // Record failed transaction attempt and restore reserved stock
      await prisma.$transaction(async (tx) => {
        await restoreOrderStock(tx, orderId);
        await tx.order.update({
          where: { id: orderId },
          data: { status: 'CANCELLED', expiresAt: null },
        });
        if (order.payment) {
          await tx.paymentRecord.update({
            where: { id: order.payment.id },
            data: {
              status: 'FAILED',
              transactionRef: razorpayPaymentId,
            },
          });
        }
      });
      throw new AppError('Invalid payment signature verification failed', 400);
    }

    // Update payment record to SUCCESS and order to CONFIRMED inside existing prisma.$transaction
    const updatedOrder = await prisma.$transaction(async (tx) => {
      return await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'CONFIRMED',
          expiresAt: null,
          payment: {
            upsert: {
              create: {
                provider: 'RAZORPAY',
                transactionRef: razorpayPaymentId,
                amount: order.totalAmount,
                status: 'SUCCESS',
              },
              update: {
                provider: 'RAZORPAY',
                transactionRef: razorpayPaymentId,
                status: 'SUCCESS',
              },
            },
          },
        },
        include: {
          payment: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    res.json({
      success: true,
      message: 'Razorpay payment verified successfully',
      data: {
        order: updatedOrder,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Idempotent stock compensation: restores stock for pending orders
 */
export const restoreOrderStock = async (tx: Prisma.TransactionClient, orderId: string) => {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || (order.status !== 'PENDING_PAYMENT' && order.status !== 'PENDING')) {
    return null; // Idempotent: already confirmed, cancelled, or expired
  }
  for (const item of order.items) {
    await tx.product.update({
      where: { id: item.productId },
      data: {
        stockQuantity: { increment: item.quantity },
      },
    });
  }
  return order;
};

export const cancelOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }
    const id = req.params.id as string;

    const order = await prisma.order.findUnique({
      where: { id },
      include: { payment: true },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.customerId !== userId && req.user?.role !== 'ADMIN') {
      throw new AppError('Unauthorized access to order', 403);
    }

    if (order.status !== 'PENDING_PAYMENT' && order.status !== 'PENDING') {
      throw new AppError(`Cannot cancel order in status ${order.status}`, 400);
    }

    const cancelledOrder = await prisma.$transaction(async (tx) => {
      await restoreOrderStock(tx, id);
      return await tx.order.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          expiresAt: null,
          payment: order.payment
            ? {
                update: {
                  status: 'FAILED',
                },
              }
            : undefined,
        },
        include: { payment: true, items: true },
      });
    });

    res.json({
      success: true,
      message: 'Order cancelled and stock restored successfully',
      data: { order: cancelledOrder },
    });
  } catch (error) {
    next(error);
  }
};

export const expireStaleOrders = async (req?: Request, res?: Response, next?: NextFunction) => {
  try {
    const now = new Date();
    const staleOrders = await prisma.order.findMany({
      where: {
        status: { in: ['PENDING_PAYMENT', 'PENDING'] },
        expiresAt: { lte: now },
      },
      include: { items: true, payment: true },
    });

    let expiredCount = 0;
    for (const order of staleOrders) {
      await prisma.$transaction(async (tx) => {
        const restored = await restoreOrderStock(tx, order.id);
        if (restored) {
          await tx.order.update({
            where: { id: order.id },
            data: {
              status: 'CANCELLED',
              expiresAt: null,
              payment: order.payment
                ? {
                    update: { status: 'FAILED' },
                  }
                : undefined,
            },
          });
          expiredCount++;
        }
      });
    }

    if (res) {
      res.json({
        success: true,
        message: `Expired ${expiredCount} stale orders and restored reserved inventory`,
        data: { expiredCount },
      });
    }
    return expiredCount;
  } catch (error) {
    if (next) next(error);
    else throw error;
  }
};
