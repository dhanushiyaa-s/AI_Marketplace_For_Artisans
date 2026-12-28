import { Request, Response, NextFunction } from 'express';
import { PrismaClient, Role } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { ModerationService } from '../services/moderation.service.js';

const prisma = new PrismaClient();

const adminLoginAttempts = new Map<string, number[]>();
const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000;
const ADMIN_MAX_ATTEMPTS = 5;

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
    const {
      email,
      password,
      fullName,
      phone,
      craftTitle,
      bio,
      originalBio,
      originalLanguage,
      translatedBio,
      enhancedBio,
      region,
      state,
      languagesSpoken,
    } = req.body;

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
    const resolvedBio = bio || enhancedBio || translatedBio || originalBio || '';
    const resolvedCraftTitle = craftTitle?.trim() || 'Artisan';

    // Automated Trust & Safety Evaluation
    const modResult = await ModerationService.evaluateArtisan({
      fullName,
      craftTitle: resolvedCraftTitle,
      bio: resolvedBio,
      region,
      state,
      languagesSpoken: languagesSpoken || ['English'],
      phone,
      email,
    });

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
          craftTitle: resolvedCraftTitle,
          bio: resolvedBio,
          originalBio: originalBio || null,
          originalLanguage: originalLanguage || null,
          translatedBio: translatedBio || null,
          enhancedBio: enhancedBio || null,
          region,
          state,
          languagesSpoken: languagesSpoken || ['English'],
          isVerified: modResult.isVerified,
          verificationStatus: modResult.verificationStatus,
          riskScore: modResult.riskScore,
          riskLevel: modResult.riskLevel,
          riskReasons: modResult.reasons,
          verifiedAt: modResult.isVerified ? new Date() : null,
        },
      });

      return { user: newUser, artisan: newArtisan };
    });

    // Record audit trail
    await ModerationService.recordModerationLog({
      targetType: 'ARTISAN',
      targetId: result.artisan.id,
      action: modResult.isVerified ? 'AUTO_VERIFIED' : 'QUEUED_FOR_REVIEW',
      riskScore: modResult.riskScore,
      riskLevel: modResult.riskLevel,
      reasons: modResult.reasons,
      decisionBy: 'AI',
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
    const { email, password, expectedRole } = req.body;
    const ip = req.ip || (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';

    // Stricter rate limit on admin login attempts
    if (expectedRole === 'ADMIN') {
      const now = Date.now();
      const cutoff = now - ADMIN_LOGIN_WINDOW_MS;
      let timestamps = adminLoginAttempts.get(ip) || [];
      timestamps = timestamps.filter((ts) => ts > cutoff);
      if (timestamps.length >= ADMIN_MAX_ATTEMPTS) {
        res.status(429).json({
          success: false,
          error: {
            message: 'Too many admin login attempts. Please wait 15 minutes before trying again.',
            statusCode: 429,
          },
        });
        return;
      }
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { artisan: true },
    });

    if (!user) {
      if (expectedRole === 'ADMIN') {
        const timestamps = (adminLoginAttempts.get(ip) || []).filter((ts) => ts > Date.now() - ADMIN_LOGIN_WINDOW_MS);
        timestamps.push(Date.now());
        adminLoginAttempts.set(ip, timestamps);
      }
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
      if (expectedRole === 'ADMIN') {
        const timestamps = (adminLoginAttempts.get(ip) || []).filter((ts) => ts > Date.now() - ADMIN_LOGIN_WINDOW_MS);
        timestamps.push(Date.now());
        adminLoginAttempts.set(ip, timestamps);
      }
      res.status(401).json({
        success: false,
        error: {
          message: 'Invalid email or password.',
          statusCode: 401,
        },
      });
      return;
    }

    // Role verified server-side across all three directions
    if (expectedRole && user.role !== expectedRole) {
      if (expectedRole === 'ADMIN') {
        const timestamps = (adminLoginAttempts.get(ip) || []).filter((ts) => ts > Date.now() - ADMIN_LOGIN_WINDOW_MS);
        timestamps.push(Date.now());
        adminLoginAttempts.set(ip, timestamps);
      }
      res.status(403).json({
        success: false,
        error: {
          message: 'Invalid credentials for this account type.',
          statusCode: 403,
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

export const googleLogin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, fullName } = req.body;
    if (!email) {
      res.status(400).json({
        success: false,
        error: {
          message: 'Google account email is required',
          statusCode: 400,
        },
      });
      return;
    }

    // Look for existing user with this email
    let user = await prisma.user.findUnique({
      where: { email },
      include: { artisan: true },
    });

    if (!user) {
      // Auto-create customer account
      const dummyPassword = await hashPassword('GoogleAuth_' + Math.random().toString(36));
      user = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            email,
            passwordHash: dummyPassword,
            fullName: fullName || email.split('@')[0],
            role: Role.CUSTOMER,
          },
        });
        await tx.cart.create({
          data: { userId: newUser.id },
        });
        return tx.user.findUniqueOrThrow({
          where: { id: newUser.id },
          include: { artisan: true },
        });
      });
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
