import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  SERVE_WEB: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  RENDER_EXTERNAL_URL: z.string().optional().default(''),
  APP_BASE_URL: z.string().url().optional(),
  API_PUBLIC_URL: z.string().url().optional(),
  CORS_ORIGIN: z.string().optional(),
  DATABASE_URL: z.string().min(1).optional(),
  SESSION_SECRET: z.string().optional(),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  STORAGE_DRIVER: z.enum(['local', 'supabase']).default('local'),
  LOCAL_UPLOAD_DIR: z.string().default('uploads'),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().int().min(1).max(20).default(5),
  SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
  SUPABASE_STORAGE_BUCKET: z.string().default('vong-media'),
  BAKONG_API_BASE_URL: z.string().optional().default(''),
  BAKONG_API_TOKEN: z.string().optional().default(''),
  BAKONG_MERCHANT_ID: z.string().optional().default(''),
  BAKONG_WEBHOOK_SECRET: z.string().optional().default(''),
  TELEGRAM_BOT_TOKEN: z.string().optional().default(''),
  TELEGRAM_ADMIN_CHAT_ID: z.string().optional().default(''),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().default(587),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default('')
});

export type AppEnv = Omit<z.infer<typeof envSchema>, 'APP_BASE_URL' | 'API_PUBLIC_URL' | 'CORS_ORIGIN'> & {
  APP_BASE_URL: string;
  API_PUBLIC_URL: string;
  CORS_ORIGIN: string;
  RESOLVED_SESSION_SECRET: string;
};

let cachedEnv: AppEnv | null = null;
let envFileLoaded = false;

export function loadLocalEnvFiles(): void {
  if (envFileLoaded || process.env.NODE_ENV === 'test' || process.env.VITEST) return;
  envFileLoaded = true;
  const candidates = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '../../.env')
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && typeof process.loadEnvFile === 'function') {
      process.loadEnvFile(candidate);
      break;
    }
  }
}

export function getEnv(): AppEnv {
  if (cachedEnv) return cachedEnv;
  loadLocalEnvFiles();
  const parsed = envSchema.parse(process.env);

  if (parsed.NODE_ENV === 'production') {
    if (!parsed.DATABASE_URL) {
      throw new Error('DATABASE_URL is required in production');
    }
    if (!parsed.SESSION_SECRET || parsed.SESSION_SECRET.length < 32) {
      throw new Error('SESSION_SECRET (minimum 32 characters) is required in production');
    }
  }

  const resolvedSessionSecret =
    parsed.SESSION_SECRET && parsed.SESSION_SECRET.length >= 16
      ? parsed.SESSION_SECRET
      : 'vong-dev-ephemeral-session-secret-change-in-env';

  const renderUrl = parsed.RENDER_EXTERNAL_URL?.trim();
  const appBaseUrl = parsed.APP_BASE_URL || renderUrl || 'http://localhost:5173';
  const apiPublicUrl = parsed.API_PUBLIC_URL || renderUrl || 'http://localhost:4000';
  const corsOrigin = parsed.CORS_ORIGIN || renderUrl || 'http://localhost:5173';

  cachedEnv = {
    ...parsed,
    APP_BASE_URL: appBaseUrl,
    API_PUBLIC_URL: apiPublicUrl,
    CORS_ORIGIN: corsOrigin,
    RESOLVED_SESSION_SECRET: resolvedSessionSecret
  };
  return cachedEnv;
}

export function resetEnvCacheForTest(): void {
  cachedEnv = null;
}
