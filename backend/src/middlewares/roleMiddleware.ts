import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import { Role } from '@prisma/client';

export const authorize = (...roles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: User role '${req.user?.role}' is not authorized to access this resource`
      });
    }
    return next();
  };
};
