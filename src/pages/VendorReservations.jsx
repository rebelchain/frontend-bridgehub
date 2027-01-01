import { useEffect, useState, useCallback } from 'react';
import api, { unwrapData } from '../api/axios';
import { useToast } from '../components/ui/ToastProvider';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';

export default function VendorReservations() {
  const { showToast } = useToast();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReservations = useCallback(async () => {
    try {
      const res = await api.get('/reservations');
      setReservations(unwrapData(res) || []);
    } catch {
      showToast('Gagal memuat daftar pesanan masuk.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    api
      .get('/reservations')
      .then((res) => {
        if (active) setReservations(unwrapData(res) || []);
      })
      .catch(() => {
        if (active) showToast('Gagal memuat daftar pesanan masuk.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setActionLoading(true);
    try {
      await api.post(`/reservations/${cancelTarget.id}/cancel`, {
        reason: 'Cancelled by vendor',
      });
      showToast('Reservasi dibatalkan. Jika sudah dibayar, status payment otomatis REFUNDED.', 'success');
      setCancelTarget(null);
      fetchReservations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membatalkan reservasi.', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const formatUtc = (iso) =>
    new Date(iso).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    }) + ' UTC';

  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-line pb-6">
        <p className="ed-label">Vendor Operations</p>
        <h1 className="ed-h2">Incoming Orders</h1>
        <p className="text-[14px] text-softblack">
          Pantau seluruh reservasi yang masuk pada ruangan milik Anda. Pembayaran PAID otomatis terkonfirmasi.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center ed-label">Memuat pesanan masuk...</div>
      ) : reservations.length === 0 ? (
        <EmptyState
          label="No Orders"
          title="Belum ada pesanan masuk"
          description="Pesanan dari Customer akan tampil di sini secara real-time."
        />
      ) : (
        <div className="ed-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-cream">
                <th className="py-4 px-5 ed-menu text-softblack">Customer</th>
                <th className="py-4 px-5 ed-menu text-softblack">Space</th>
                <th className="py-4 px-5 ed-menu text-softblack">Schedule</th>
                <th className="py-4 px-5 ed-menu text-softblack">Total</th>
                <th className="py-4 px-5 ed-menu text-softblack">Status</th>
                <th className="py-4 px-5 ed-menu text-softblack text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[14px]">
              {reservations.map((resv) => (
                <tr key={resv.id} className="hover:bg-cream/50 transition-colors">
                  <td className="py-4 px-5">
                    <p className="font-medium text-ink">{resv.customer?.name}</p>
                    <p className="text-[12px] text-softblack">{resv.customer?.email}</p>
                  </td>
                  <td className="py-4 px-5 font-medium text-ink">{resv.space?.name}</td>
                  <td className="py-4 px-5 text-[12px] text-softblack">
                    <p>{formatUtc(resv.startTime)}</p>
                    <p>&rarr; {formatUtc(resv.endTime)}</p>
                  </td>
                  <td className="py-4 px-5 font-medium text-ink">
                    Rp {Number(resv.totalPrice || 0).toLocaleString('id-ID')}
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex flex-wrap gap-1.5">
                      <StatusBadge status={resv.status} />
                      {resv.payment?.status && <StatusBadge status={resv.payment.status} />}
                    </div>
                  </td>
                  <td className="py-4 px-5 text-right">
                    {resv.status === 'PENDING_PAYMENT' || resv.status === 'CONFIRMED' ? (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(resv)}
                        className="ed-btn-outline px-3 py-1.5 text-[11px]"
                      >
                        {resv.status === 'CONFIRMED' ? 'Cancel & Refund' : 'Cancel'}
                      </button>
                    ) : (
                      <span className="text-[12px] text-softblack">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Batalkan Pesanan Ini?"
        description="Jika pesanan sudah berstatus CONFIRMED (PAID), payment akan otomatis ditandai sebagai REFUNDED."
        confirmLabel="Ya, Batalkan"
        loading={actionLoading}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
