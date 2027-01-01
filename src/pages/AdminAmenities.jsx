import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api, { unwrapData } from '../api/axios';
import { useToast } from '../components/ui/ToastProvider';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';

export default function AdminAmenities() {
  const { showToast } = useToast();
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchAmenities = useCallback(async () => {
    try {
      const res = await api.get('/amenities');
      setAmenities(unwrapData(res) || []);
    } catch {
      showToast('Gagal memuat daftar fasilitas.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    api
      .get('/amenities')
      .then((res) => {
        if (active) setAmenities(unwrapData(res) || []);
      })
      .catch(() => {
        if (active) showToast('Gagal memuat daftar fasilitas.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const openAdd = () => {
    setName('');
    setIcon('');
    setEditId(null);
    setIsModalOpen(true);
  };

  const openEdit = (item) => {
    setName(item.name || '');
    setIcon(item.icon || '');
    setEditId(item.id);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      if (editId) {
        await api.patch(`/amenities/${editId}`, { name, icon });
        showToast('Fasilitas berhasil diperbarui.', 'success');
      } else {
        await api.post('/amenities', { name, icon });
        showToast('Fasilitas baru berhasil ditambahkan.', 'success');
      }
      setIsModalOpen(false);
      fetchAmenities();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan fasilitas.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/amenities/${deleteTarget.id}`);
      showToast(`Fasilitas "${deleteTarget.name}" dihapus.`, 'success');
      setDeleteTarget(null);
      fetchAmenities();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus fasilitas.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2">
          <p className="ed-label">Master Catalog</p>
          <h1 className="ed-h2">Amenities</h1>
          <p className="text-[14px] text-softblack">Kelola tag fasilitas standar untuk seluruh coworking space.</p>
        </div>
        <button type="button" onClick={openAdd} className="ed-btn-primary">
          <Plus className="w-4 h-4" />
          Add Amenity
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center ed-label">Memuat fasilitas...</div>
      ) : amenities.length === 0 ? (
        <EmptyState
          label="No Amenities"
          title="Belum ada master fasilitas"
          action={
            <button type="button" onClick={openAdd} className="ed-btn-primary">
              Add Amenity
            </button>
          }
        />
      ) : (
        <div className="ed-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-cream">
                <th className="py-4 px-5 ed-menu text-softblack">#</th>
                <th className="py-4 px-5 ed-menu text-softblack">Name</th>
                <th className="py-4 px-5 ed-menu text-softblack">Icon Key</th>
                <th className="py-4 px-5 ed-menu text-softblack text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[14px]">
              {amenities.map((item, idx) => (
                <tr key={item.id} className="hover:bg-cream/40">
                  <td className="py-4 px-5 text-softblack">{idx + 1}</td>
                  <td className="py-4 px-5 font-medium text-ink">{item.name}</td>
                  <td className="py-4 px-5 font-mono text-[12px] text-softblack">{item.icon || '-'}</td>
                  <td className="py-4 px-5 text-right space-x-2">
                    <button type="button" onClick={() => openEdit(item)} className="ed-btn-outline px-3 py-1.5 text-[11px]">
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="ed-btn-black px-3 py-1.5 text-[11px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[999] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-paper border border-line w-full max-w-md p-8 space-y-6">
            <div className="space-y-1 border-b border-line pb-4">
              <p className="ed-label">Master Data</p>
              <h3 className="ed-h5">{editId ? 'Edit Amenity' : 'Add Amenity'}</h3>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="ed-menu block text-softblack">Nama Fasilitas</label>
                <input
                  type="text"
                  className="ed-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="High-Speed WiFi"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="ed-menu block text-softblack">Icon Key (Opsional)</label>
                <input
                  type="text"
                  className="ed-input"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  placeholder="wifi"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-line">
                <button type="button" onClick={() => setIsModalOpen(false)} className="ed-btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={submitLoading} className="ed-btn-primary">
                  {submitLoading ? 'Menyimpan...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus Fasilitas "${deleteTarget?.name}"?`}
        description="Fasilitas akan dihapus dari master catalog dan seluruh space terkait."
        confirmLabel="Hapus"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
