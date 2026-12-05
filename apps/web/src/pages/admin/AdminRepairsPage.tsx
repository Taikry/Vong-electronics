import React, { useEffect, useState } from 'react';
import { ImagePlus, Printer, Wrench } from 'lucide-react';
import { REPAIR_STATUSES, type RepairBookingDTO, type RepairStatus } from '@vong/shared';
import { LoadingSkeleton } from '../../components/States';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';
import { formatUsd } from '../../lib/format';

interface TechnicianOption {
  id: string;
  fullName: string;
  phone: string;
}

export function AdminRepairsPage() {
  const { lang, t } = useI18n();
  const { hasPermission } = useAuth();
  const { notify } = useToast();
  const canWrite = hasPermission('repairs:write');

  const [bookings, setBookings] = useState<RepairBookingDTO[]>([]);
  const [techs, setTechs] = useState<TechnicianOption[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<RepairBookingDTO | null>(null);
  const [loading, setLoading] = useState(true);

  // Edit fields
  const [nextStatus, setNextStatus] = useState<RepairStatus>('BOOKING_RECEIVED');
  const [technicianId, setTechnicianId] = useState('');
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [estimatedCostUsd, setEstimatedCostUsd] = useState('');
  const [finalCostUsd, setFinalCostUsd] = useState('');
  const [publicNoteKm, setPublicNoteKm] = useState('');
  const [publicNoteEn, setPublicNoteEn] = useState('');
  const [partName, setPartName] = useState('');
  const [partQty, setPartQty] = useState('1');
  const [partCost, setPartCost] = useState('0');

  const load = async () => {
    setLoading(true);
    try {
      const q = statusFilter ? `?status=${statusFilter}` : '';
      const [list, techList] = await Promise.all([
        apiRequest<RepairBookingDTO[]>(`/admin/repairs${q}`),
        apiRequest<TechnicianOption[]>('/admin/technicians')
      ]);
      setBookings(list);
      setTechs(techList);
      if (selected) {
        const refreshed = list.find((b) => b.id === selected.id) ?? null;
        if (refreshed) selectBooking(refreshed);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [statusFilter]);

  const selectBooking = (b: RepairBookingDTO) => {
    setSelected(b);
    setNextStatus(b.status);
    setTechnicianId(b.technician?.id ?? '');
    setInspectionNotes(b.inspectionNotes ?? '');
    setEstimatedCostUsd(b.estimatedCostUsd !== null ? String(b.estimatedCostUsd) : '');
    setFinalCostUsd(b.finalCostUsd !== null ? String(b.finalCostUsd) : '');
    setPublicNoteKm('');
    setPublicNoteEn('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      const partsUsed =
        partName.trim().length > 0
          ? [{ partName: partName.trim(), quantity: Number(partQty), unitCostUsd: Number(partCost) }]
          : undefined;

      await apiRequest(`/admin/repairs/${selected.id}`, {
        method: 'PATCH',
        body: {
          status: nextStatus,
          technicianId: technicianId || null,
          inspectionNotes,
          estimatedCostUsd: estimatedCostUsd.trim() ? Number(estimatedCostUsd) : undefined,
          finalCostUsd: finalCostUsd.trim() ? Number(finalCostUsd) : undefined,
          publicNoteKm: publicNoteKm.trim() || undefined,
          publicNoteEn: publicNoteEn.trim() || undefined,
          partsUsed
        }
      });
      setPartName('');
      await load();
      notify('Repair record updated', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selected) return;
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const fd = new FormData();
    for (const f of files) fd.append('photos', f);
    try {
      await apiRequest(`/admin/repairs/${selected.id}/photos`, {
        method: 'POST',
        body: fd,
        isFormData: true
      });
      await load();
      notify('Repair photos uploaded', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white">
          {lang === 'km' ? 'គ្រប់គ្រងការជួសជុល' : 'Repair Management'}
        </h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#101A15] px-4 py-2 text-sm text-white"
        >
          <option value="">All Statuses</option>
          {REPAIR_STATUSES.map((st) => (
            <option key={st} value={st}>
              {t.repairStatuses[st]}
            </option>
          ))}
        </select>
      </div>

      <div className="no-print overflow-x-auto rounded-2xl border border-[#10B981]/20 bg-[#101A15]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-[#14221B] text-xs uppercase text-[#A7B5AC]">
            <tr>
              <th className="px-4 py-3">Booking #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">E-Bike & Issue</th>
              <th className="px-4 py-3">Technician</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-mono text-xs text-[#34D399]">{b.bookingNumber}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">{b.customerName}</div>
                  <div className="text-xs text-[#A7B5AC]">{b.phone}</div>
                </td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-semibold text-white">
                    {b.bicycleBrand} {b.bicycleModel}
                  </div>
                  <div className="text-[#A7B5AC]">{t.repairCategories[b.problemCategory]}</div>
                </td>
                <td className="px-4 py-3 text-xs">{b.technician?.fullName ?? 'Unassigned'}</td>
                <td className="px-4 py-3">
                  <span className="rounded-md bg-[#064E3B] px-2.5 py-0.5 text-xs font-bold text-[#34D399]">
                    {t.repairStatuses[b.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => selectBooking(b)}
                    className="rounded-lg border border-[#10B981]/40 px-3 py-1 text-xs font-bold text-[#34D399]"
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="print-only rounded-2xl border border-[#10B981]/30 bg-[#101A15] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#34D399]">
                <Wrench className="h-5 w-5" />
                {selected.bookingNumber}
              </h2>
              <p className="text-xs text-[#A7B5AC]">
                {selected.customerName} • {selected.phone} • {selected.bicycleBrand} {selected.bicycleModel}
              </p>
              <p className="mt-2 text-sm text-white">{selected.problemDescription}</p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Printer className="h-4 w-4" />
              {t.buttons.printReceipt}
            </button>
          </div>

          {canWrite && (
            <form onSubmit={handleSave} className="no-print mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as RepairStatus)}
                  className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
                >
                  {REPAIR_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {t.repairStatuses[st]}
                    </option>
                  ))}
                </select>
                <select
                  value={technicianId}
                  onChange={(e) => setTechnicianId(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
                >
                  <option value="">Unassigned Technician</option>
                  {techs.map((tech) => (
                    <option key={tech.id} value={tech.id}>
                      {tech.fullName}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Est. Cost ($)"
                  value={estimatedCostUsd}
                  onChange={(e) => setEstimatedCostUsd(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Final Cost ($)"
                  value={finalCostUsd}
                  onChange={(e) => setFinalCostUsd(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
                />
              </div>

              <textarea
                rows={2}
                placeholder="Internal Inspection Notes"
                value={inspectionNotes}
                onChange={(e) => setInspectionNotes(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Public Timeline Note (Khmer)"
                  value={publicNoteKm}
                  onChange={(e) => setPublicNoteKm(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  placeholder="Public Timeline Note (English)"
                  value={publicNoteEn}
                  onChange={(e) => setPublicNoteEn(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-white/10 bg-[#050B08] p-3 sm:grid-cols-4">
                <input
                  type="text"
                  placeholder="Add Part Used (optional)"
                  value={partName}
                  onChange={(e) => setPartName(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#101A15] px-3 py-1.5 text-xs text-white sm:col-span-2"
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Qty"
                  value={partQty}
                  onChange={(e) => setPartQty(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#101A15] px-3 py-1.5 text-xs text-white"
                />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Unit Cost ($)"
                  value={partCost}
                  onChange={(e) => setPartCost(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#101A15] px-3 py-1.5 text-xs text-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white">
                  <ImagePlus className="h-4 w-4 text-[#34D399]" />
                  Upload Repair Photos
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleUploadPhotos} className="hidden" />
                </label>
                <button
                  type="submit"
                  className="rounded-xl bg-[#10B981] px-6 py-2.5 text-sm font-extrabold text-[#050B08]"
                >
                  Save Repair Update
                </button>
              </div>
            </form>
          )}

          {selected.parts.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-4 text-sm">
              <p className="font-bold text-[#34D399]">Parts Used</p>
              {selected.parts.map((pt) => (
                <div key={pt.id} className="flex justify-between py-1">
                  <span>{pt.partName} × {pt.quantity}</span>
                  <span>{formatUsd(pt.unitCostUsd * pt.quantity)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
