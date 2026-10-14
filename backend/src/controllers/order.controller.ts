import { Request, Response, NextFunction } from 'express';
import { PrismaClient, Prisma, ProductStatus } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';
import { createRazorpayOrder, verifyPaymentSignature } from '../services/razorpay.service.js';
import { config } from '../config/index.js';

const prisma = new PrismaClient();

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = req.user?.userId;
    if (!customerId) {
      throw new AppError('Authentication required to place an order', 401);
    }

    const { items, shippingAddress } = req.body as {
      items: { productId: string; quantity: number }[];
      shippingAddress: string;
    };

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
        });

        if (!product || product.status !== ProductStatus.PUBLISHED) {
          throw new AppError(`Product not available or active: ${item.productId}`, 400);
        }

        if (product.stockQuantity < item.quantity) {
          throw new AppError(
            `Insufficient stock for "${product.title}". Requested: ${item.quantity}, Available: ${product.stockQuantity}`,
            400
          );
        }

        // Deduct inventory atomically
        await tx.product.update({
          where: { id: product.id },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });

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
      const taxRate = new Prisma.Decimal(0.05);
      const taxAmount = subtotalSum.mul(taxRate).toDecimalPlaces(2);
      const shippingAmount = subtotalSum.greaterThanOrEqualTo(1000)
        ? new Prisma.Decimal(0)
        : new Prisma.Decimal(100);
      const totalAmount = subtotalSum.add(taxAmount).add(shippingAmount);

      const isRazorpayConfigured = Boolean(config.razorpay.keyId && config.razorpay.keySecret);

      const createdOrder = await tx.order.create({
        data: {
          customerId,
          shippingAddress,
          totalAmount,
          taxAmount,
          shippingAmount,
          status: isRazorpayConfigured ? 'PENDING' : 'CONFIRMED',
          items: {
            create: preparedOrderItems.map((poi) => ({
              productId: poi.productId,
              quantity: poi.quantity,
              unitPrice: poi.unitPrice,
              subtotal: poi.subtotal,
            })),
          },
          payment: {
            create: isRazorpayConfigured
              ? {
                  provider: 'RAZORPAY',
                  transactionRef: `RZP-PENDING-${Date.now()}`,
                  amount: totalAmount,
                  status: 'PENDING',
                }
              : {
                  provider: 'DEMO_PAYMENT_GATEWAY',
                  transactionRef: `DEMO-PAY-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
                  amount: totalAmount,
                  status: 'DEMO_RECORDED',
                },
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

    if (isRazorpayConfigured) {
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
        console.error('[Razorpay] Gateway order creation failure:', err.message);
        throw new AppError(`Failed to initialize Razorpay payment order: ${err.message}`, 502);
      }
    }

    res.status(201).json({
      success: true,
      data: {
        order,
        razorpay: razorpayDetails,
        isDemo: !isRazorpayConfigured,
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

    if (order.customerId !== userId && req.user?.role !== 'ADMIN') {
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
      // Record failed transaction attempt
      if (order.payment) {
        await prisma.paymentRecord.update({
          where: { id: order.payment.id },
          data: {
            status: 'FAILED',
            transactionRef: razorpayPaymentId,
          },
        });
      }
      throw new AppError('Invalid payment signature verification failed', 400);
    }

    // Update payment record to SUCCESS and order to CONFIRMED inside existing prisma.$transaction
    const updatedOrder = await prisma.$transaction(async (tx) => {
      return await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'CONFIRMED',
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
