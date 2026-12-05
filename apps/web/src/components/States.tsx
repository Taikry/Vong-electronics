import React from 'react';
import { AlertTriangle, PackageOpen, RefreshCw } from 'lucide-react';
import { useI18n } from '../i18n';

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-16 w-full animate-pulse rounded-xl border border-[#10B981]/10 bg-[#101A15]"
        />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-[#10B981]/10 bg-[#14221B] p-4"
        >
          <div className="mb-4 aspect-[4/3] w-full animate-pulse rounded-xl bg-[#101A15]" />
          <div className="mb-2 h-4 w-3/4 animate-pulse rounded bg-[#101A15]" />
          <div className="mb-4 h-4 w-1/2 animate-pulse rounded bg-[#101A15]" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-[#101A15]" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#10B981]/25 bg-[#101A15]/70 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#064E3B]/50 text-[#34D399]">
        <PackageOpen className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-[#A7B5AC]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/25 bg-red-950/20 px-6 py-10 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-red-400" />
      <p className="text-sm text-red-100">{message || t.common.errorGeneric}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#10B981]/40 bg-[#14221B] px-4 py-2 text-sm font-medium text-white hover:bg-[#064E3B]"
        >
          <RefreshCw className="h-4 w-4" />
          {t.common.retry}
        </button>
      )}
    </div>
  );
}
