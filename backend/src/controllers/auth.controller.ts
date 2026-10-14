import { Request, Response, NextFunction } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';

const prisma = new PrismaClient();

export const registerCustomer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, fullName, phone } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(409).json({
        success: false,
        error: {
          message: 'An account with this email already exists.',
          statusCode: 409,
        },
      });
      return;
    }

    const passwordHash = await hashPassword(password);

    // Create user and empty cart atomically
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          fullName,
          phone,
          role: Role.CUSTOMER,
        },
      });

      await tx.cart.create({
        data: {
          userId: newUser.id,
        },
      });

      return newUser;
    });

    const token = signToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          phone: user.phone,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const registerArtisan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, fullName, phone, craftTitle, bio, region, state, languagesSpoken } = req.body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(409).json({
        success: false,
        error: {
          message: 'An account with this email already exists.',
          statusCode: 409,
        },
      });
      return;
    }

    const passwordHash = await hashPassword(password);

    // Create user and artisan profile in atomic transaction
    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          fullName,
          phone,
          role: Role.ARTISAN,
        },
      });

      const newArtisan = await tx.artisanProfile.create({
        data: {
          userId: newUser.id,
          craftTitle,
          bio,
          region,
          state,
          languagesSpoken: languagesSpoken || ['English'],
        },
      });

      return { user: newUser, artisan: newArtisan };
    });

    const token = signToken({
      userId: result.user.id,
      role: result.user.role,
      email: result.user.email,
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: result.user.id,
          email: result.user.email,
          fullName: result.user.fullName,
          role: result.user.role,
          phone: result.user.phone,
          artisanProfile: result.artisan,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { artisan: true },
    });

    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Invalid email or password.',
          statusCode: 401,
        },
      });
      return;
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Invalid email or password.',
          statusCode: 401,
        },
      });
      return;
    }

    const token = signToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          phone: user.phone,
          artisanProfile: user.artisan,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Unauthorized',
          statusCode: 401,
        },
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { artisan: true },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        error: {
          message: 'User profile not found in database.',
          statusCode: 404,
        },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        phone: user.phone,
        artisanProfile: user.artisan,
      },
    });
  } catch (error) {
    next(error);
  }
};
