import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, slug, description, imageUrl } = req.body;

    if (!name || !slug) {
      res.status(400).json({
        success: false,
        error: { message: 'Category name and slug are required', statusCode: 400 },
      });
      return;
    }

    const existing = await prisma.category.findFirst({
      where: { OR: [{ name }, { slug }] },
    });

    if (existing) {
      res.status(409).json({
        success: false,
        error: { message: 'Category with this name or slug already exists', statusCode: 409 },
      });
      return;
    }

    const category = await prisma.category.create({
      data: { name, slug, description, imageUrl },
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};
