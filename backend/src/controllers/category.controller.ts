import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { config } from '../config/index.js';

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

export const getPricingConfig = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        labourRateInr: config.labourRateInr || 150,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryPriceStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);

    const category = await prisma.category.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });

    if (!category) {
      res.status(404).json({
        success: false,
        error: { message: `Category '${id}' not found`, statusCode: 404 },
      });
      return;
    }

    const products = await prisma.product.findMany({
      where: {
        categoryId: category.id,
        status: 'PUBLISHED',
      },
      select: { price: true },
    });

    const prices = products
      .map((p) => Number(p.price))
      .filter((p) => !isNaN(p) && p > 0)
      .sort((a, b) => a - b);

    if (prices.length < 5) {
      res.status(200).json({
        success: true,
        data: {
          insufficient_data: true,
          count: prices.length,
          message: `Fewer than 5 comparables exist for catalogue comparison (found ${prices.length}).`,
          labourRateInr: config.labourRateInr || 150,
        },
      });
      return;
    }

    const n = prices.length;
    const getPercentile = (p: number) => {
      const idx = (p / 100) * (n - 1);
      const lower = Math.floor(idx);
      const upper = Math.ceil(idx);
      const weight = idx - lower;
      return prices[lower] * (1 - weight) + prices[upper] * weight;
    };

    const median = Math.round(getPercentile(50));
    const q1 = Math.round(getPercentile(25));
    const q3 = Math.round(getPercentile(75));
    const iqr = q3 - q1;
    const min = prices[0];
    const max = prices[n - 1];

    res.status(200).json({
      success: true,
      data: {
        insufficient_data: false,
        count: n,
        category: { id: category.id, name: category.name, slug: category.slug },
        median,
        q1,
        q3,
        iqr,
        min,
        max,
        labourRateInr: config.labourRateInr || 150,
      },
    });
  } catch (error) {
    next(error);
  }
};
