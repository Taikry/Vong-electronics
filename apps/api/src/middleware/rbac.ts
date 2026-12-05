import type { NextFunction, Request, Response } from 'express';
import type { PermissionCode, StaffRole } from '@vong/shared';
import { AppError } from './errorHandler.js';

export function requirePermission(...required: PermissionCode[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
      return;
    }
    if (req.user.userType !== 'STAFF') {
      next(new AppError(403, 'FORBIDDEN', 'Staff role required'));
      return;
    }
    if (req.user.roles.includes('ADMINISTRATOR')) {
      next();
      return;
    }
    const hasAll = required.every((perm) => req.user!.permissions.includes(perm));
    if (!hasAll) {
      next(new AppError(403, 'FORBIDDEN', 'Insufficient permissions for this action'));
      return;
    }
    next();
  };
}

export function requireAnyRole(...allowed: StaffRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
      return;
    }
    const matched = allowed.some((role) => req.user!.roles.includes(role));
    if (!matched) {
      next(new AppError(403, 'FORBIDDEN', 'Role not authorized for this resource'));
      return;
    }
    next();
  };
}
