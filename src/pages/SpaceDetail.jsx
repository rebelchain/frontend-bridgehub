import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin, Users, CheckCircle2, CreditCard } from 'lucide-react';
import api, { unwrapData } from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastProvider';
import StatusBadge from '../components/ui/StatusBadge';

const getTomorrowDate = () => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().split('T')[0];
};

export default function SpaceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);

  const [date, setDate] = useState(getTomorrowDate);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [bookingLoading, setBookingLoading] = useState(false);

  const [createdReservation, setCreatedReservation] = useState(null);
  const [payLoading, setPayLoading] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/spaces/${id}`)
      .then((res) => {
        if (active) setSpace(unwrapData(res));
      })
      .catch(() => {
        if (active) setSpace(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const fetchAvailability = useCallback(async () => {
    if (!id || !date) return;
    setSlotsLoading(true);
    setSelectedIndices([]);
    try {
      const res = await api.get(`/spaces/${id}/availability`, { params: { date } });
      const data = unwrapData(res);
      setSlots(data?.slots || []);
    } catch {
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  }, [id, date]);

  useEffect(() => {
    if (!id || !date) return undefined;
    let active = true;
    api
      .get(`/spaces/${id}/availability`, { params: { date } })
      .then((res) => {
        if (!active) return;
        const data = unwrapData(res);
        setSlots(data?.slots || []);
        setSelectedIndices([]);
      })
      .catch(() => {
        if (active) setSlots([]);
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, date]);

  const toggleSlot = (idx) => {
    const slot = slots[idx];
    if (!slot || slot.status !== 'AVAILABLE') return;

    setSelectedIndices((prev) => {
      if (prev.includes(idx)) {
        return prev.filter((i) => i !== idx).sort((a, b) => a - b);
      }
      if (prev.length === 0) return [idx];

      // Allow contiguous selection only
      const min = Math.min(...prev);
      const max = Math.max(...prev);
      if (idx === min - 1 || idx === max + 1) {
        return [...prev, idx].sort((a, b) => a - b);
      }
      return [idx];
    });
  };

  const duration = selectedIndices.length;
  const totalPrice = duration * (space?.pricePerHour || 0);
  const selectedStart = duration > 0 ? slots[selectedIndices[0]]?.startTime : null;
  const selectedEnd = duration > 0 ? slots[selectedIndices[selectedIndices.length - 1]]?.endTime : null;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      showToast('Silakan login sebagai Customer terlebih dahulu untuk memesan.', 'info');
      navigate('/login');
      return;
    }

    if (duration === 0 || !selectedStart || !selectedEnd) {
      showToast('Pilih minimal 1 slot jam yang tersedia.', 'error');
      return;
    }

    setBookingLoading(true);
    try {
      const res = await api.post('/reservations', {
        spaceId: space.id,
        startTime: selectedStart,
        endTime: selectedEnd,
        paymentMethod,
      });
      const reservation = unwrapData(res);
      setCreatedReservation(reservation);
      showToast('Slot berhasil di-hold selama 15 menit. Selesaikan pembayaran untuk konfirmasi otomatis.', 'success');
      fetchAvailability();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membuat reservasi.', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSimulatePay = async () => {
    const paymentId = createdReservation?.payment?.id;
    if (!paymentId) return;
    setPayLoading(true);
    try {
      const res = await api.post(`/payments/${paymentId}/simulate`, { status: 'PAID' });
      const settled = unwrapData(res);
      setCreatedReservation((prev) => ({
        ...prev,
        status: settled?.reservation?.status || 'CONFIRMED',
        payment: { ...prev.payment, ...(settled?.payment || {}), status: 'PAID' },
      }));
      showToast('Pembayaran PAID diverifikasi! Reservasi otomatis CONFIRMED.', 'success');
      fetchAvailability();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memproses simulasi pembayaran.', 'error');
    } finally {
      setPayLoading(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center ed-label">Memuat detail ruangan...</div>;
  }

  if (!space) {
    return (
      <div className="ed-card p-12 text-center space-y-4">
        <p className="ed-label">Not Found</p>
        <h2 className="ed-h3">Space tidak ditemukan atau belum disetujui</h2>
        <Link to="/spaces" className="ed-btn-primary">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <Link to="/spaces" className="inline-flex items-center gap-2 ed-menu text-softblack hover:text-ink">
        <ArrowLeft className="w-4 h-4" />
        Back to Catalog
      </Link>

      {/* Cover Photo */}
      <div className="relative h-[320px] md:h-[440px] bg-stone border border-line overflow-hidden">
        <img
          src={space.imageUrl || '/images/spaces/executive-suite.jpg'}
          alt={space.name}
          onError={(e) => {
            e.currentTarget.src = '/images/spaces/executive-suite.jpg';
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-6 left-6 bg-ink text-white px-4 py-2 text-[12px] uppercase tracking-[0.1em]">
          {String(space.openHour ?? 8).padStart(2, '0')}:00 &ndash; {String(space.closeHour ?? 22).padStart(2, '0')}
          :00 UTC
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Details */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3 border-b border-line pb-8">
            <p className="ed-label">Verified Workspace</p>
            <h1 className="ed-h1">{space.name}</h1>
            <div className="flex flex-wrap gap-6 text-[14px] text-softblack pt-2">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-terracotta" />
                {space.address}
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="w-4 h-4 text-terracotta" />
                Kapasitas {space.capacity} Orang
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="ed-label">Overview</p>
            <p className="text-[15px] text-softblack leading-relaxed whitespace-pre-wrap">{space.description}</p>
          </div>

          <div className="space-y-4">
            <p className="ed-label">Amenities Included</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {space.amenities && space.amenities.length > 0 ? (
                space.amenities.map((item) => (
                  <div key={item.id} className="ed-card px-4 py-3 text-[13px] font-medium text-ink">
                    {item.amenity?.name}
                  </div>
                ))
              ) : (
                <p className="text-[14px] text-softblack">Belum ada info fasilitas.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Interactive Booking & Simulated Payment Panel */}
        <div className="lg:col-span-5">
          <div className="ed-card p-6 md:p-8 sticky top-28 space-y-6">
            <div className="flex items-end justify-between border-b border-line pb-5">
              <div>
                <p className="ed-label">Hourly Rate</p>
                <p className="text-[32px] font-medium text-ink leading-tight mt-1">
                  Rp {Number(space.pricePerHour || 0).toLocaleString('id-ID')}
                  <span className="text-[14px] text-softblack font-normal"> / jam</span>
                </p>
              </div>
              <StatusBadge status={space.approvalStatus || 'APPROVED'} />
            </div>

            {createdReservation ? (
              <div className="space-y-5">
                <div className="bg-cream border border-line p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="ed-label">Reservation Hold</p>
                    <StatusBadge status={createdReservation.status} />
                  </div>
                  <p className="text-[13px] text-softblack">
                    Ref: <strong className="text-ink font-mono">{createdReservation.payment?.externalRef}</strong>
                  </p>
                  <p className="text-[22px] font-medium text-ink">
                    Rp {Number(createdReservation.totalPrice || 0).toLocaleString('id-ID')}
                  </p>
                  {createdReservation.status === 'PENDING_PAYMENT' ? (
                    <p className="text-[12px] text-softblack">
                      Slot terkunci selama 15 menit via PostgreSQL advisory lock. Klik tombol di bawah untuk
                      mensimulasikan settlement pembayaran.
                    </p>
                  ) : (
                    <p className="text-[13px] text-ink flex items-center gap-2 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-terracotta" />
                      Pembayaran terverifikasi & reservasi auto-CONFIRMED!
                    </p>
                  )}
                </div>

                {createdReservation.status === 'PENDING_PAYMENT' ? (
                  <button
                    type="button"
                    onClick={handleSimulatePay}
                    disabled={payLoading}
                    className="ed-btn-primary w-full"
                  >
                    <CreditCard className="w-4 h-4" />
                    {payLoading ? 'Memproses Pembayaran...' : 'Simulate Pay Now (Auto-Confirm)'}
                  </button>
                ) : (
                  <Link to="/customer/reservations" className="ed-btn-black w-full">
                    Lihat di My Bookings
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setCreatedReservation(null)}
                  className="ed-btn-outline w-full"
                >
                  Buat Reservasi Lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="ed-menu text-softblack flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-terracotta" />
                    Pilih Tanggal (UTC)
                  </label>
                  <input
                    type="date"
                    className="ed-input"
                    value={date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                {/* Real-Time Hourly Availability Slots */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="ed-menu text-softblack flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-terracotta" />
                      Pilih Slot Jam (Berurutan)
                    </label>
                    <span className="text-[11px] text-softblack">
                      {slots.filter((s) => s.status === 'AVAILABLE').length} tersedia
                    </span>
                  </div>

                  {slotsLoading ? (
                    <div className="py-6 text-center text-[13px] text-softblack border border-line bg-cream">
                      Memuat slot real-time...
                    </div>
                  ) : slots.length === 0 ? (
                    <div className="py-6 text-center text-[13px] text-softblack border border-line bg-cream">
                      Tidak ada slot tersedia untuk tanggal ini.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                      {slots.map((slot, idx) => {
                        const isSelected = selectedIndices.includes(idx);
                        const isAvailable = slot.status === 'AVAILABLE';
                        return (
                          <button
                            key={slot.startTime}
                            type="button"
                            disabled={!isAvailable}
                            onClick={() => toggleSlot(idx)}
                            className={`px-3 py-2.5 text-[12px] border text-left transition-colors flex items-center justify-between ${
                              isSelected
                                ? 'bg-terracotta text-white border-terracotta font-medium'
                                : isAvailable
                                  ? 'bg-paper text-ink border-line hover:border-ink'
                                  : 'bg-stone/70 text-softblack/50 border-line cursor-not-allowed line-through'
                            }`}
                          >
                            <span>{slot.label}</span>
                            {slot.status === 'BOOKED' && <span className="text-[10px] uppercase">Booked</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Payment Method */}
                <div className="space-y-2">
                  <label className="ed-menu block text-softblack">Metode Pembayaran</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['QRIS', 'VIRTUAL_ACCOUNT', 'EWALLET'].map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2.5 px-2 border text-[11px] uppercase tracking-[0.06em] transition-colors ${
                          paymentMethod === method
                            ? 'bg-ink text-white border-ink'
                            : 'bg-paper text-softblack border-line hover:border-ink'
                        }`}
                      >
                        {method.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {duration > 0 && (
                  <div className="bg-cream border border-line p-4 space-y-2 text-[14px]">
                    <div className="flex justify-between text-softblack">
                      <span>Durasi</span>
                      <span className="font-medium text-ink">{duration} Jam</span>
                    </div>
                    <div className="flex justify-between text-[18px] font-medium text-ink pt-2 border-t border-line">
                      <span>Total</span>
                      <span className="text-terracotta">Rp {totalPrice.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                )}

                <button type="submit" disabled={bookingLoading || duration === 0} className="ed-btn-primary w-full">
                  {bookingLoading
                    ? 'Mengunci Slot...'
                    : user
                      ? 'Reserve & Hold Slot (15 Min)'
                      : 'Sign In to Reserve'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
