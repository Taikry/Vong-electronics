import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';

export interface AuditInput {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  ipAddress?: string | null;
  details?: Prisma.InputJsonValue;
}

export async function recordAuditLog(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        ipAddress: input.ipAddress ?? null,
        details: input.details ?? undefined
      }
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit log:', err);
  }
}
