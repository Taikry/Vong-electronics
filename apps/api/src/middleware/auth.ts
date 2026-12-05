import type { NextFunction, Request, Response } from 'express';
import type { PermissionCode, StaffRole } from '@vong/shared';
import { prisma } from '../config/prisma.js';
import { SESSION_COOKIE_NAME, clearSessionCookie, hashToken } from '../services/auth.service.js';
import { AppError } from './errorHandler.js';

export async function attachUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (!rawToken || typeof rawToken !== 'string') {
    next();
    return;
  }

  try {
    const tokenHash = hashToken(rawToken);
    const session = await prisma.userSession.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            customerProfile: true,
            staffProfile: true,
            roles: {
              include: {
                role: {
                  include: {
                    permissions: {
                      include: { permission: true }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      if (session) {
        await prisma.userSession.delete({ where: { id: session.id } }).catch(() => undefined);
      }
      clearSessionCookie(res);
      next();
      return;
    }

    const roles: StaffRole[] = session.user.roles.map((ur) => ur.role.code as StaffRole);
    const permSet = new Set<PermissionCode>();
    for (const ur of session.user.roles) {
      for (const rp of ur.role.permissions) {
        permSet.add(rp.permission.code as PermissionCode);
      }
    }

    req.user = {
      userId: session.user.id,
      fullName: session.user.fullName,
      phone: session.user.phone,
      email: session.user.email,
      userType: session.user.userType,
      customerId: session.user.customerProfile?.id ?? null,
      staffId: session.user.staffProfile?.id ?? null,
      roles,
      permissions: [...permSet],
      sessionId: session.id
    };

    next();
  } catch (err) {
    next(err);
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required'));
    return;
  }
  next();
}

export function requireStaff(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, 'UNAUTHORIZED', 'Staff authentication is required'));
    return;
  }
  if (req.user.userType !== 'STAFF' || req.user.roles.length === 0) {
    next(new AppError(403, 'FORBIDDEN', 'Staff access required'));
    return;
  }
  next();
}
