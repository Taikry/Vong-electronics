import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { CookieOptions, Response } from 'express';
import { getEnv } from '../config/env.js';

export const SESSION_COOKIE_NAME = 'vong_session';
export const CSRF_COOKIE_NAME = 'vong_csrf';
export const CART_COOKIE_NAME = 'vong_cart';
const SESSION_TTL_DAYS = 14;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function generateRandomToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString('hex');
}

export function hashToken(rawToken: string): string {
  const secret = getEnv().RESOLVED_SESSION_SECRET;
  return crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
}

export function sessionExpiryDate(): Date {
  return new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
}

export function getCookieOptions(httpOnly: boolean, maxAgeMs?: number): CookieOptions {
  const env = getEnv();
  const secure = env.NODE_ENV === 'production' || env.COOKIE_SECURE;
  return {
    httpOnly,
    secure,
    sameSite: 'lax',
    path: '/',
    ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {})
  };
}

export function setSessionCookie(res: Response, rawToken: string): void {
  res.cookie(
    SESSION_COOKIE_NAME,
    rawToken,
    getCookieOptions(true, SESSION_TTL_DAYS * 24 * 60 * 60 * 1000)
  );
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, getCookieOptions(true));
}

export function ensureCsrfCookie(res: Response, existingToken?: string): string {
  const token = existingToken && existingToken.length >= 32 ? existingToken : generateRandomToken(24);
  res.cookie(CSRF_COOKIE_NAME, token, getCookieOptions(false, SESSION_TTL_DAYS * 24 * 60 * 60 * 1000));
  return token;
}
