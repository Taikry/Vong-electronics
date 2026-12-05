import { Router } from 'express';
import {
  forgotPasswordSchema,
  loginSchema,
  normalizePhone,
  registerSchema,
  resetPasswordSchema
} from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { AppError } from '../../middleware/errorHandler.js';
import { requireAuth } from '../../middleware/auth.js';
import { authLimiter } from '../../middleware/rateLimit.js';
import { validateBody } from '../../middleware/validate.js';
import { recordAuditLog } from '../../services/audit.service.js';
import {
  CSRF_COOKIE_NAME,
  clearSessionCookie,
  ensureCsrfCookie,
  generateRandomToken,
  hashPassword,
  hashToken,
  sessionExpiryDate,
  setSessionCookie,
  verifyPassword
} from '../../services/auth.service.js';
import { dispatchNotification } from '../../services/notification.service.js';

export const authRouter = Router();

authRouter.get('/csrf', (req, res) => {
  const token = ensureCsrfCookie(res, req.cookies?.[CSRF_COOKIE_NAME]);
  res.json({ success: true, data: { csrfToken: token } });
});

authRouter.post('/register', authLimiter, validateBody(registerSchema), async (req, res) => {
  const { fullName, phone, email, password } = req.body;
  const normalizedPhone = normalizePhone(phone);
  const cleanEmail = email && email.trim() !== '' ? email.trim().toLowerCase() : null;

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { phone: normalizedPhone },
        ...(cleanEmail ? [{ email: cleanEmail }] : [])
      ]
    }
  });

  if (existing) {
    throw new AppError(409, 'ACCOUNT_EXISTS', 'An account with this phone number or email already exists');
  }

  const passwordHash = await hashPassword(password);

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        fullName,
        phone: normalizedPhone,
        email: cleanEmail,
        passwordHash,
        userType: 'CUSTOMER'
      }
    });

    const existingCustomer = await tx.customer.findUnique({ where: { phone: normalizedPhone } });
    if (existingCustomer) {
      await tx.customer.update({
        where: { id: existingCustomer.id },
        data: { userId: user.id, fullName, email: cleanEmail ?? existingCustomer.email }
      });
    } else {
      await tx.customer.create({
        data: {
          userId: user.id,
          fullName,
          phone: normalizedPhone,
          email: cleanEmail
        }
      });
    }

    const rawSession = generateRandomToken(32);
    await tx.userSession.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(rawSession),
        userAgent: req.get('user-agent')?.slice(0, 290) ?? null,
        ipAddress: req.ip ?? null,
        expiresAt: sessionExpiryDate()
      }
    });

    return { user, rawSession };
  });

  setSessionCookie(res, created.rawSession);
  ensureCsrfCookie(res);

  await recordAuditLog({
    userId: created.user.id,
    action: 'CUSTOMER_REGISTERED',
    entityType: 'User',
    entityId: created.user.id,
    ipAddress: req.ip
  });

  res.status(201).json({
    success: true,
    data: {
      id: created.user.id,
      fullName: created.user.fullName,
      phone: created.user.phone,
      email: created.user.email,
      userType: created.user.userType,
      roles: [],
      permissions: []
    }
  });
});

authRouter.post('/login', authLimiter, validateBody(loginSchema), async (req, res) => {
  const { identifier, password } = req.body;
  const trimmed = identifier.trim();
  const normalized = normalizePhone(trimmed);

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: trimmed.toLowerCase() },
        { phone: normalized },
        { phone: trimmed }
      ]
    },
    include: {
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
  });

  if (!user || !user.isActive) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    await recordAuditLog({
      userId: user.id,
      action: 'LOGIN_FAILED',
      entityType: 'User',
      entityId: user.id,
      ipAddress: req.ip
    });
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
  }

  const rawSession = generateRandomToken(32);
  await prisma.$transaction([
    prisma.userSession.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(rawSession),
        userAgent: req.get('user-agent')?.slice(0, 290) ?? null,
        ipAddress: req.ip ?? null,
        expiresAt: sessionExpiryDate()
      }
    }),
    prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    })
  ]);

  setSessionCookie(res, rawSession);
  ensureCsrfCookie(res);

  const roles = user.roles.map((r) => r.role.code);
  const permissions = [...new Set(user.roles.flatMap((r) => r.role.permissions.map((p) => p.permission.code)))];

  await recordAuditLog({
    userId: user.id,
    action: 'LOGIN_SUCCESS',
    entityType: 'User',
    entityId: user.id,
    ipAddress: req.ip
  });

  res.json({
    success: true,
    data: {
      id: user.id,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      userType: user.userType,
      roles,
      permissions
    }
  });
});

authRouter.post('/logout', async (req, res) => {
  if (req.user) {
    await prisma.userSession.delete({ where: { id: req.user.sessionId } }).catch(() => undefined);
    await recordAuditLog({
      userId: req.user.userId,
      action: 'LOGOUT',
      entityType: 'User',
      entityId: req.user.userId,
      ipAddress: req.ip
    });
  }
  clearSessionCookie(res);
  res.json({ success: true, data: { loggedOut: true } });
});

authRouter.get('/session', (req, res) => {
  if (!req.user) {
    res.json({ success: true, data: { authenticated: false, user: null } });
    return;
  }
  const u = req.user;
  res.json({
    success: true,
    data: {
      authenticated: true,
      user: {
        id: u.userId,
        fullName: u.fullName,
        phone: u.phone,
        email: u.email,
        userType: u.userType,
        roles: u.roles,
        permissions: u.permissions
      }
    }
  });
});

authRouter.get('/me', requireAuth, (req, res) => {
  const u = req.user!;
  res.json({
    success: true,
    data: {
      id: u.userId,
      fullName: u.fullName,
      phone: u.phone,
      email: u.email,
      userType: u.userType,
      roles: u.roles,
      permissions: u.permissions
    }
  });
});

authRouter.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), async (req, res) => {
  const trimmed = req.body.identifier.trim();
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: trimmed.toLowerCase() }, { phone: normalizePhone(trimmed) }]
    }
  });

  // Always return neutral response to prevent account enumeration
  if (user && user.isActive) {
    const rawReset = generateRandomToken(24);
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(rawReset),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000)
      }
    });

    if (user.email) {
      const resetUrl = `${process.env.APP_BASE_URL || 'http://localhost:5173'}/reset-password?token=${rawReset}`;
      await dispatchNotification({
        audience: 'CUSTOMER',
        userId: user.id,
        eventType: 'REPAIR_STATUS_UPDATE',
        title: 'VONG ELECTRONICS Password Reset',
        message: `Use this link within 60 minutes to reset your password: ${resetUrl}`,
        customerEmail: user.email
      });
    }
  }

  res.json({
    success: true,
    data: {
      message: 'If an account matches that contact, password reset instructions have been processed.'
    }
  });
});

authRouter.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), async (req, res) => {
  const { token, newPassword } = req.body;
  const reset = await prisma.passwordReset.findUnique({
    where: { tokenHash: hashToken(token) }
  });

  if (!reset || reset.usedAt || reset.expiresAt < new Date()) {
    throw new AppError(400, 'INVALID_RESET_TOKEN', 'Reset token is invalid or expired');
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: reset.userId },
      data: { passwordHash }
    }),
    prisma.passwordReset.update({
      where: { id: reset.id },
      data: { usedAt: new Date() }
    }),
    prisma.userSession.deleteMany({
      where: { userId: reset.userId }
    })
  ]);

  res.json({ success: true, data: { reset: true } });
});
