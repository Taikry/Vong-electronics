import { useEffect, useState } from 'react';
import { LoadingSkeleton } from '../../components/States';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';
import { formatDateTime } from '../../lib/format';

interface AuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  createdAt: string;
  user: { fullName: string; email: string | null } | null;
}

export function AdminAuditLogsPage() {
  const { lang } = useI18n();
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AuditRow[]>('/admin/audit-logs')
      .then(setLogs)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-white">
        {lang === 'km' ? 'កំណត់ត្រាសកម្មភាពប្រព័ន្ធ' : 'Security & Operations Audit Logs'}
      </h1>

      <div className="overflow-x-auto rounded-2xl border border-[#10B981]/20 bg-[#101A15]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-[#14221B] uppercase text-[#A7B5AC]">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-2.5 text-[#A7B5AC]">{formatDateTime(l.createdAt, lang)}</td>
                <td className="px-4 py-2.5 font-medium text-white">
                  {l.user ? `${l.user.fullName} (${l.user.email ?? ''})` : 'System / Guest'}
                </td>
                <td className="px-4 py-2.5 font-mono text-[#34D399]">{l.action}</td>
                <td className="px-4 py-2.5 text-[#A7B5AC]">
                  {l.entityType} {l.entityId ? `#${l.entityId.slice(0, 8)}` : ''}
                </td>
                <td className="px-4 py-2.5 text-[#A7B5AC]">{l.ipAddress ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
