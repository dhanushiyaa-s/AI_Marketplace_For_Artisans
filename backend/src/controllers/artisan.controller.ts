import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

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

    const updated = await prisma.artisanProfile.update({
      where: { userId: req.user.userId },
      data: req.body,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};
