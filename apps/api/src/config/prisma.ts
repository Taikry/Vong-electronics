import { PrismaClient } from '@prisma/client';

declare global {
  var __vongPrisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  globalThis.__vongPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error']
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__vongPrisma = prisma;
}
