import { useEffect, useState, useCallback } from 'react';
import { Check, X, Trash2 } from 'lucide-react';
import api, { unwrapData } from '../api/axios';
import { useToast } from '../components/ui/ToastProvider';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';

const TABS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'];

export default function AdminSpaces() {
  const { showToast } = useToast();
  const [spaces, setSpaces] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchSpaces = useCallback(async () => {
    try {
      const params = statusFilter === 'ALL' ? {} : { approvalStatus: statusFilter };
      const res = await api.get('/spaces/admin', { params });
      setSpaces(unwrapData(res) || []);
    } catch {
      showToast('Gagal memuat daftar moderasi ruangan.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    let active = true;
    const params = statusFilter === 'ALL' ? {} : { approvalStatus: statusFilter };
    api
      .get('/spaces/admin', { params })
      .then((res) => {
        if (active) setSpaces(unwrapData(res) || []);
      })
      .catch(() => {
        if (active) showToast('Gagal memuat daftar moderasi ruangan.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, showToast]);

  const handleApprove = async (space) => {
    setActionLoading(true);
    try {
      await api.patch(`/spaces/${space.id}/approval`, { approvalStatus: 'APPROVED' });
      showToast(`Space "${space.name}" disetujui dan kini tampil di katalog publik.`, 'success');
      fetchSpaces();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyetujui space.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setActionLoading(true);
    try {
      await api.patch(`/spaces/${rejectTarget.id}/approval`, {
        approvalStatus: 'REJECTED',
        rejectionReason,
      });
      showToast(`Space "${rejectTarget.name}" ditolak.`, 'success');
      setRejectTarget(null);
      setRejectionReason('');
      fetchSpaces();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menolak space.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await api.delete(`/spaces/${deleteTarget.id}`);
      showToast(`Space "${deleteTarget.name}" berhasil di-takedown.`, 'success');
      setDeleteTarget(null);
      fetchSpaces();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus space.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-line pb-6">
        <p className="ed-label">Admin Moderation</p>
        <h1 className="ed-h2">Space Approval Queue</h1>
        <p className="text-[14px] text-softblack">
          Tinjau, setujui, tolak dengan alasan, atau takedown ruang kerja dari seluruh Vendor.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line pb-4">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-4 py-2 text-[11px] font-medium uppercase tracking-[0.1em] border transition-colors ${
              statusFilter === tab
                ? 'bg-ink text-white border-ink'
                : 'bg-paper text-softblack border-line hover:border-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center ed-label">Memuat ruangan...</div>
      ) : spaces.length === 0 ? (
        <EmptyState
          label="Queue Empty"
          title="Tidak ada ruangan pada kategori ini"
          description="Semua pengajuan space pada status ini telah diproses."
        />
      ) : (
        <div className="ed-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-cream">
                <th className="py-4 px-5 ed-menu text-softblack">Space</th>
                <th className="py-4 px-5 ed-menu text-softblack">Vendor</th>
                <th className="py-4 px-5 ed-menu text-softblack">Rate / Hr</th>
                <th className="py-4 px-5 ed-menu text-softblack">Status</th>
                <th className="py-4 px-5 ed-menu text-softblack text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[14px]">
              {spaces.map((space) => (
                <tr key={space.id} className="hover:bg-cream/40">
                  <td className="py-4 px-5">
                    <p className="font-medium text-ink">{space.name}</p>
                    <p className="text-[12px] text-softblack max-w-xs truncate">{space.address}</p>
                  </td>
                  <td className="py-4 px-5 text-softblack">{space.vendor?.name || '-'}</td>
                  <td className="py-4 px-5 font-medium text-ink">
                    Rp {Number(space.pricePerHour || 0).toLocaleString('id-ID')}
                  </td>
                  <td className="py-4 px-5">
                    <StatusBadge status={space.approvalStatus} />
                  </td>
                  <td className="py-4 px-5 text-right">
                    <div className="inline-flex flex-wrap gap-2 justify-end">
                      {space.approvalStatus !== 'APPROVED' && (
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleApprove(space)}
                          className="ed-btn-primary px-3 py-1.5 text-[11px]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                      )}
                      {space.approvalStatus !== 'REJECTED' && (
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => {
                            setRejectTarget(space);
                            setRejectionReason('');
                          }}
                          className="ed-btn-outline px-3 py-1.5 text-[11px]"
                        >
                          <X className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => setDeleteTarget(space)}
                        className="ed-btn-black px-3 py-1.5 text-[11px]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Take Down
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-[999] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-paper border border-line w-full max-w-md p-8 space-y-6">
            <div className="space-y-2">
              <p className="ed-label">Reject Submission</p>
              <h3 className="ed-h5">Tolak &ldquo;{rejectTarget.name}&rdquo;</h3>
            </div>
            <form onSubmit={handleRejectSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="ed-menu block text-softblack">Alasan Penolakan (Wajib)</label>
                <textarea
                  rows={3}
                  className="ed-input"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Contoh: Alamat kurang lengkap atau foto tidak sesuai standar."
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-line">
                <button type="button" onClick={() => setRejectTarget(null)} className="ed-btn-outline">
                  Batal
                </button>
                <button type="submit" disabled={actionLoading} className="ed-btn-primary">
                  {actionLoading ? 'Memproses...' : 'Confirm Reject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Take Down "${deleteTarget?.name}"?`}
        description="Space ini akan dihapus permanen dari platform beserta jadwal terkait."
        confirmLabel="Take Down"
        loading={actionLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
