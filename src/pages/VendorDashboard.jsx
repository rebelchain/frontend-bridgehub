import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, MapPin, Users } from 'lucide-react';
import api, { unwrapData } from '../api/axios';
import { useToast } from '../components/ui/ToastProvider';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';

const PRESET_IMAGES = [
  { label: 'Executive Suite', url: '/images/spaces/executive-suite.jpg' },
  { label: 'Creative Hub', url: '/images/spaces/creative-hub.jpg' },
  { label: 'Podcast Studio', url: '/images/spaces/studio-room.jpg' },
];

const INITIAL_FORM = {
  name: '',
  address: '',
  capacity: '',
  pricePerHour: '',
  openHour: 8,
  closeHour: 22,
  imageUrl: '/images/spaces/executive-suite.jpg',
  description: '',
  amenityIds: [],
};

export default function VendorDashboard() {
  const { showToast } = useToast();

  const [spaces, setSpaces] = useState([]);
  const [stats, setStats] = useState(null);
  const [amenitiesList, setAmenitiesList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const [spacesRes, amenitiesRes, statsRes] = await Promise.all([
        api.get('/spaces/mine'),
        api.get('/amenities'),
        api.get('/dashboard/vendor').catch(() => null),
      ]);
      setSpaces(unwrapData(spacesRes) || []);
      setAmenitiesList(unwrapData(amenitiesRes) || []);
      if (statsRes) setStats(unwrapData(statsRes));
    } catch {
      showToast('Gagal memuat data dashboard vendor.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/spaces/mine'),
      api.get('/amenities'),
      api.get('/dashboard/vendor').catch(() => null),
    ])
      .then(([spacesRes, amenitiesRes, statsRes]) => {
        if (!active) return;
        setSpaces(unwrapData(spacesRes) || []);
        setAmenitiesList(unwrapData(amenitiesRes) || []);
        if (statsRes) setStats(unwrapData(statsRes));
      })
      .catch(() => {
        if (active) showToast('Gagal memuat data dashboard vendor.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const openAddModal = () => {
    setFormData(INITIAL_FORM);
    setEditId(null);
    setIsModalOpen(true);
  };

  const handleEdit = (space) => {
    const existingAmenityIds = space.amenities ? space.amenities.map((i) => i.amenity?.id).filter(Boolean) : [];
    setFormData({
      name: space.name || '',
      address: space.address || '',
      capacity: space.capacity || '',
      pricePerHour: space.pricePerHour || '',
      openHour: space.openHour ?? 8,
      closeHour: space.closeHour ?? 22,
      imageUrl: space.imageUrl || '/images/spaces/executive-suite.jpg',
      description: space.description || '',
      amenityIds: existingAmenityIds,
    });
    setEditId(space.id);
    setIsModalOpen(true);
  };

  const toggleAmenity = (amenityId) => {
    setFormData((prev) => ({
      ...prev,
      amenityIds: prev.amenityIds.includes(amenityId)
        ? prev.amenityIds.filter((id) => id !== amenityId)
        : [...prev.amenityIds, amenityId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    const payload = {
      ...formData,
      capacity: Number(formData.capacity),
      pricePerHour: Number(formData.pricePerHour),
      openHour: Number(formData.openHour),
      closeHour: Number(formData.closeHour),
    };

    try {
      if (editId) {
        await api.patch(`/spaces/${editId}`, payload);
        showToast('Space berhasil diperbarui.', 'success');
      } else {
        await api.post('/spaces', payload);
        showToast('Space berhasil diajukan dan menunggu approval Admin.', 'success');
      }
      setIsModalOpen(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan data space.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/spaces/${deleteTarget.id}`);
      showToast(`Space "${deleteTarget.name}" berhasil dihapus.`, 'success');
      setDeleteTarget(null);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus space.', 'error');
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2">
          <p className="ed-label">Vendor Portal</p>
          <h1 className="ed-h2">My Workspaces</h1>
          <p className="text-[14px] text-softblack">
            Kelola properti ruang kerja milik Anda. Space baru memerlukan approval Admin sebelum tampil publik.
          </p>
        </div>
        <button type="button" onClick={openAddModal} className="ed-btn-primary">
          <Plus className="w-4 h-4" />
          Add New Space
        </button>
      </div>

      {/* Vendor KPI Row */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="ed-card p-6 space-y-2">
            <p className="ed-label">Total Spaces</p>
            <p className="ed-kpi">{stats.totalSpaces}</p>
            <p className="text-[12px] text-softblack">
              {stats.approvedSpaces} Approved &middot; {stats.pendingSpaces} Pending
            </p>
          </div>
          <div className="ed-card p-6 space-y-2">
            <p className="ed-label">Total Bookings</p>
            <p className="ed-kpi">{stats.totalReservations}</p>
            <p className="text-[12px] text-softblack">{stats.confirmedReservations} Confirmed</p>
          </div>
          <div className="ed-card p-6 space-y-2 sm:col-span-2">
            <p className="ed-label">Settled Revenue (Paid)</p>
            <p className="text-[36px] md:text-[48px] font-medium leading-tight text-terracotta">
              Rp {Number(stats.totalRevenue || 0).toLocaleString('id-ID')}
            </p>
            <p className="text-[12px] text-softblack">Dari seluruh transaksi terverifikasi</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center ed-label">Memuat ruangan Anda...</div>
      ) : spaces.length === 0 ? (
        <EmptyState
          label="No Spaces Yet"
          title="Anda belum mendaftarkan coworking space"
          description="Tambahkan space pertama Anda untuk mulai menerima reservasi setelah disetujui Admin."
          action={
            <button type="button" onClick={openAddModal} className="ed-btn-primary">
              + Add New Space
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[30px] gap-y-[40px]">
          {spaces.map((space) => (
            <article key={space.id} className="ed-card flex flex-col">
              <div className="relative h-52 bg-stone border-b border-line overflow-hidden">
                <img
                  src={space.imageUrl || '/images/spaces/executive-suite.jpg'}
                  alt={space.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                  <StatusBadge status={space.approvalStatus} />
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <h2 className="ed-h6">{space.name}</h2>
                  <p className="text-[13px] text-softblack flex items-start gap-2">
                    <MapPin className="w-4 h-4 shrink-0 text-terracotta mt-0.5" />
                    <span>{space.address}</span>
                  </p>
                  <p className="text-[13px] text-softblack flex items-center gap-2">
                    <Users className="w-4 h-4 shrink-0" />
                    <span>
                      Kapasitas {space.capacity} &middot; Rp {Number(space.pricePerHour).toLocaleString('id-ID')} / jam
                    </span>
                  </p>
                  {space.approvalStatus === 'REJECTED' && space.rejectionReason && (
                    <div className="bg-cream border border-terracotta p-3 text-[12px] text-ink">
                      <strong className="uppercase text-terracotta">Alasan Penolakan:</strong> {space.rejectionReason}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-line flex items-center justify-end gap-2">
                  <button type="button" onClick={() => handleEdit(space)} className="ed-btn-outline px-4 py-2">
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(space)}
                    className="ed-btn-black px-4 py-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create/Edit Square Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[999] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-paper border border-line w-full max-w-xl max-h-[90vh] overflow-y-auto p-8 space-y-6">
            <div className="space-y-1 border-b border-line pb-4">
              <p className="ed-label">Workspace Specification</p>
              <h3 className="ed-h5">{editId ? 'Edit Space' : 'Add New Space'}</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="ed-menu block text-softblack">Nama Space</label>
                <input
                  type="text"
                  className="ed-input"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="ed-menu block text-softblack">Alamat Lengkap</label>
                <input
                  type="text"
                  className="ed-input"
                  value={formData.address}
                  onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                  required
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <label className="ed-menu block text-softblack">Kapasitas</label>
                  <input
                    type="number"
                    min="1"
                    className="ed-input"
                    value={formData.capacity}
                    onChange={(e) => setFormData((p) => ({ ...p, capacity: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="ed-menu block text-softblack">Harga/Jam</label>
                  <input
                    type="number"
                    min="1000"
                    className="ed-input"
                    value={formData.pricePerHour}
                    onChange={(e) => setFormData((p) => ({ ...p, pricePerHour: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="ed-menu block text-softblack">Buka (UTC)</label>
                  <input
                    type="number"
                    min="0"
                    max="23"
                    className="ed-input"
                    value={formData.openHour}
                    onChange={(e) => setFormData((p) => ({ ...p, openHour: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="ed-menu block text-softblack">Tutup (UTC)</label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    className="ed-input"
                    value={formData.closeHour}
                    onChange={(e) => setFormData((p) => ({ ...p, closeHour: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="ed-menu block text-softblack">Foto Ruangan (AI Preset / URL)</label>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, imageUrl: preset.url }))}
                      className={`py-2 px-2 border text-[11px] uppercase tracking-[0.06em] ${
                        formData.imageUrl === preset.url
                          ? 'bg-ink text-white border-ink'
                          : 'bg-cream text-softblack border-line'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  className="ed-input"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="/images/spaces/executive-suite.jpg"
                />
              </div>

              <div className="space-y-2 border border-line bg-cream p-4">
                <label className="ed-menu block text-softblack">Pilih Fasilitas</label>
                <div className="grid grid-cols-2 gap-2">
                  {amenitiesList.map((amenity) => (
                    <label key={amenity.id} className="flex items-center gap-2.5 text-[13px] cursor-pointer">
                      <input
                        type="checkbox"
                        className="accent-terracotta w-4 h-4"
                        checked={formData.amenityIds.includes(amenity.id)}
                        onChange={() => toggleAmenity(amenity.id)}
                      />
                      <span>{amenity.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="ed-menu block text-softblack">Deskripsi</label>
                <textarea
                  rows={3}
                  className="ed-input"
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-line">
                <button type="button" onClick={() => setIsModalOpen(false)} className="ed-btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={submitLoading} className="ed-btn-primary">
                  {submitLoading ? 'Menyimpan...' : 'Save Space'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus Space "${deleteTarget?.name}"?`}
        description="Tindakan ini permanen dan akan menghapus data ruangan dari sistem."
        confirmLabel="Hapus Permanen"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
