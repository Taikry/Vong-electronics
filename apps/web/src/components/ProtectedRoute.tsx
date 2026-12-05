import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { PermissionCode } from '@vong/shared';
import { useAuth } from '../contexts/AuthContext';
import { LoadingSkeleton } from './States';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <>{children}</>;
}

export function RequireStaff({
  children,
  permission
}: {
  children: React.ReactNode;
  permission?: PermissionCode;
}) {
  const { user, loading, hasPermission } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  if (!user || user.userType !== 'STAFF' || user.roles.length === 0) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  if (permission && !hasPermission(permission)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-red-500/30 bg-red-950/20 p-8">
          <h2 className="text-xl font-bold text-white">Access Restricted</h2>
          <p className="mt-2 text-sm text-[#A7B5AC]">
            Your staff role does not include the required permission ({permission}).
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
