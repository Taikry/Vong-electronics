import type { Request } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';

export function getStringParam(req: Request, key: string): string {
  const raw = req.params[key];
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (!val || typeof val !== 'string' || !val.trim()) {
    throw new AppError(400, 'MISSING_PARAMETER', `Missing route parameter: ${key}`);
  }
  return val.trim();
}

export function getUuidParam(req: Request, key: string): string {
  const val = getStringParam(req, key);
  if (!z.string().uuid().safeParse(val).success) {
    throw new AppError(400, 'INVALID_ID', `Invalid UUID parameter: ${key}`);
  }
  return val;
}
