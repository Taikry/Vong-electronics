import type { PermissionCode, StaffRole } from '@vong/shared';

export interface AuthenticatedContext {
  userId: string;
  fullName: string;
  phone: string;
  email: string | null;
  userType: 'CUSTOMER' | 'STAFF';
  customerId: string | null;
  staffId: string | null;
  roles: StaffRole[];
  permissions: PermissionCode[];
  sessionId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedContext;
      validatedQuery?: Record<string, unknown>;
      validatedParams?: Record<string, string>;
    }
  }
}
