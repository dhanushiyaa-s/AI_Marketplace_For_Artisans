import { Request, Response, NextFunction } from 'express';
import { PrismaClient, ProductStatus } from '@prisma/client';
import { AppError } from '../middleware/error.middleware.js';

const prisma = new PrismaClient();

export const getCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                price: true,
                stockQuantity: true,
                originState: true,
                images: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  title: true,
                  price: true,
                  stockQuantity: true,
                  originState: true,
                  images: true,
                },
              },
            },
          },
        },
      });
    }

    res.json({
      success: true,
      data: { cart },
    });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const { productId, quantity = 1 } = req.body;

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || product.status !== ProductStatus.PUBLISHED) {
      throw new AppError('Product not found or unavailable', 404);
    }

    let cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    // Check if product already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    const newQuantity = (existingItem?.quantity || 0) + quantity;
    if (newQuantity > product.stockQuantity) {
      throw new AppError(
        `Cannot add ${quantity} more. Total in cart would exceed available stock (${product.stockQuantity})`,
        400
      );
    }

    const cartItem = await prisma.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      update: {
        quantity: newQuantity,
      },
      create: {
        cartId: cart.id,
        productId,
        quantity,
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            stockQuantity: true,
            images: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: { cartItem },
    });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const itemId = req.params.itemId as string;
    const { quantity } = req.body;

    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    const existingItem = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        product: true,
      },
    });

    if (!existingItem || existingItem.cartId !== cart.id) {
      throw new AppError('Cart item not found', 404);
    }

    if (quantity > existingItem.product.stockQuantity) {
      throw new AppError(
        `Requested quantity (${quantity}) exceeds available stock (${existingItem.product.stockQuantity})`,
        400
      );
    }

    const updatedItem = await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            stockQuantity: true,
            images: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: { cartItem: updatedItem },
    });
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const itemId = req.params.itemId as string;

    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    const existingItem = await prisma.cartItem.findUnique({
      where: { id: itemId },
    });

    if (!existingItem || existingItem.cartId !== cart.id) {
      throw new AppError('Cart item not found', 404);
    }

    await prisma.cartItem.delete({
      where: { id: itemId },
    });

    res.json({
      success: true,
      message: 'Item removed from cart',
    });
  } catch (error) {
    next(error);
  }
};
