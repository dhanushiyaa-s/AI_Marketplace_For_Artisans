import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';

export const requireRole = (allowedRoles: Role | Role[]) => {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Unauthorized. Please login first.',
          statusCode: 401,
        },
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          message: `Forbidden. Role '${req.user.role}' does not have permission for this resource.`,
          statusCode: 403,
        },
      });
      return;
    }

    next();
  };
};

export const authorizeRoles = (...allowedRoles: Role[]) => {
  return requireRole(allowedRoles);
};
