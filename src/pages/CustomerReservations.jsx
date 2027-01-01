import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, XCircle } from 'lucide-react';
import api, { unwrapData } from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastProvider';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';

const STATUS_TABS = ['ALL', 'PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'EXPIRED'];

export default function CustomerReservations() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [reservations, setReservations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const fetchReservations = useCallback(async () => {
    try {
      const params = statusFilter === 'ALL' ? {} : { status: statusFilter };
      const res = await api.get('/reservations', { params });
      setReservations(unwrapData(res) || []);
    } catch {
      showToast('Gagal memuat riwayat reservasi Anda.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    let active = true;
    const params = statusFilter === 'ALL' ? {} : { status: statusFilter };
    api
      .get('/reservations', { params })
      .then((res) => {
        if (active) setReservations(unwrapData(res) || []);
      })
      .catch(() => {
        if (active) showToast('Gagal memuat riwayat reservasi Anda.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, showToast]);

  const handleSimulatePay = async (paymentId) => {
    setActionId(paymentId);
    try {
      await api.post(`/payments/${paymentId}/simulate`, { status: 'PAID' });
      showToast('Pembayaran PAID berhasil! Reservasi otomatis CONFIRMED.', 'success');
      fetchReservations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memproses pembayaran.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setActionId(cancelTarget.id);
    try {
      await api.post(`/reservations/${cancelTarget.id}/cancel`, {
        reason: 'Cancelled by customer',
      });
      showToast('Reservasi berhasil dibatalkan dan slot telah dibuka kembali.', 'success');
      setCancelTarget(null);
      fetchReservations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membatalkan reservasi.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const formatUtc = (iso) =>
    new Date(iso).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
    }) + ' UTC';

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2">
          <p className="ed-label">Customer Portal</p>
          <h1 className="ed-h2">My Bookings</h1>
          <p className="text-[14px] text-softblack">
            Halo {user?.name}, kelola status pembayaran dan jadwal ruang kerja Anda.
          </p>
        </div>
        <Link to="/spaces" className="ed-btn-primary">
          Explore Spaces
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-line pb-4">
        {STATUS_TABS.map((tab) => (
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
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center ed-label">Memuat reservasi...</div>
      ) : reservations.length === 0 ? (
        <EmptyState
          label="No Bookings"
          title="Belum ada reservasi pada status ini"
          description="Pilih coworking space terverifikasi dari katalog untuk mulai memesan slot jam."
          action={
            <Link to="/spaces" className="ed-btn-primary">
              Browse Catalog
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {reservations.map((resv) => (
            <div
              key={resv.id}
              className="ed-card p-6 md:p-8 flex flex-col lg:flex-row justify-between gap-6 items-start lg:items-center"
            >
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="ed-h5">{resv.space?.name || 'Space'}</h2>
                  <StatusBadge status={resv.status} />
                  {resv.payment?.status && <StatusBadge status={resv.payment.status} />}
                </div>
                <p className="text-[13px] text-softblack">
                  Vendor: <strong className="text-ink">{resv.space?.vendor?.name || '-'}</strong>
                  {resv.payment?.externalRef && (
                    <>
                      {' '}
                      &middot; Ref: <span className="font-mono text-ink">{resv.payment.externalRef}</span>
                    </>
                  )}
                </p>
                <div className="inline-flex flex-wrap gap-6 bg-cream border border-line px-4 py-3 text-[13px]">
                  <div>
                    <span className="block text-[11px] uppercase tracking-[0.08em] text-softblack">Mulai</span>
                    <strong className="text-ink">{formatUtc(resv.startTime)}</strong>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase tracking-[0.08em] text-softblack">Selesai</span>
                    <strong className="text-ink">{formatUtc(resv.endTime)}</strong>
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-auto flex flex-col items-start lg:items-end gap-3">
                <div className="lg:text-right">
                  <p className="ed-label">Total</p>
                  <p className="text-[24px] font-medium text-ink">
                    Rp {Number(resv.totalPrice || 0).toLocaleString('id-ID')}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 w-full lg:w-auto">
                  {resv.status === 'PENDING_PAYMENT' && resv.payment?.id && (
                    <>
                      <button
                        type="button"
                        disabled={actionId === resv.payment.id}
                        onClick={() => handleSimulatePay(resv.payment.id)}
                        className="ed-btn-primary px-4 py-2.5"
                      >
                        <CreditCard className="w-4 h-4" />
                        {actionId === resv.payment.id ? 'Processing...' : 'Pay Now'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(resv)}
                        className="ed-btn-outline px-4 py-2.5"
                      >
                        <XCircle className="w-4 h-4" />
                        Cancel
                      </button>
                    </>
                  )}
                  {resv.space?.id && (
                    <Link to={`/spaces/${resv.space.id}`} className="ed-btn-outline px-4 py-2.5">
                      View Space
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Batalkan Reservasi?"
        description={`Reservasi untuk "${cancelTarget?.space?.name}" akan dibatalkan dan slot jam akan langsung dibuka kembali untuk pengguna lain.`}
        confirmLabel="Ya, Batalkan"
        loading={actionId === cancelTarget?.id}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
