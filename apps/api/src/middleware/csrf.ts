import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getEnv } from '../config/env.js';
import { CSRF_COOKIE_NAME, ensureCsrfCookie } from '../services/auth.service.js';
import { AppError } from './errorHandler.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const CSRF_EXEMPT_PATHS = new Set(['/api/payments/bakong/webhook']);

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  const existingCookie = req.cookies?.[CSRF_COOKIE_NAME];
  if (!existingCookie && SAFE_METHODS.has(req.method)) {
    ensureCsrfCookie(res);
  }

  if (SAFE_METHODS.has(req.method) || CSRF_EXEMPT_PATHS.has(req.path)) {
    next();
    return;
  }

  // Validate Origin when sent by browsers
  const origin = req.get('origin');
  if (origin) {
    const allowedOrigins = getEnv()
      .CORS_ORIGIN.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!allowedOrigins.includes(origin)) {
      next(new AppError(403, 'CSRF_ORIGIN_MISMATCH', 'Cross-origin request blocked'));
      return;
    }
  }

  const headerToken = req.get('x-csrf-token');
  if (!existingCookie || !headerToken || typeof existingCookie !== 'string') {
    next(new AppError(403, 'CSRF_TOKEN_MISSING', 'Missing CSRF verification token'));
    return;
  }

  const cookieBuf = Buffer.from(existingCookie);
  const headerBuf = Buffer.from(headerToken);
  if (cookieBuf.length !== headerBuf.length || !crypto.timingSafeEqual(cookieBuf, headerBuf)) {
    next(new AppError(403, 'CSRF_TOKEN_INVALID', 'Invalid CSRF verification token'));
    return;
  }

  next();
}
