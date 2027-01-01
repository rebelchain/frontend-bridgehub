import { useEffect, useState, useCallback } from 'react';
import { Trash2 } from 'lucide-react';
import api, { unwrapData } from '../api/axios';
import { useToast } from '../components/ui/ToastProvider';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmModal from '../components/ui/ConfirmModal';

const ROLE_TABS = ['ALL', 'CUSTOMER', 'VENDOR', 'ADMIN'];

export default function AdminUsers() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const params = roleFilter === 'ALL' ? {} : { role: roleFilter };
      const res = await api.get('/users', { params });
      setUsers(unwrapData(res) || []);
    } catch {
      showToast('Gagal memuat daftar pengguna.', 'error');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, showToast]);

  useEffect(() => {
    let active = true;
    const params = roleFilter === 'ALL' ? {} : { role: roleFilter };
    api
      .get('/users', { params })
      .then((res) => {
        if (active) setUsers(unwrapData(res) || []);
      })
      .catch(() => {
        if (active) showToast('Gagal memuat daftar pengguna.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [roleFilter, showToast]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/users/${deleteTarget.id}`);
      showToast(`Akun "${deleteTarget.email}" berhasil dihapus.`, 'success');
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus akun.', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-line pb-6">
        <p className="ed-label">Administration</p>
        <h1 className="ed-h2">User Directory</h1>
        <p className="text-[14px] text-softblack">
          Kelola seluruh akun pengguna BridgeHub Spaces. Akun ADMIN dilindungi dari penghapusan.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line pb-4">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setRoleFilter(tab)}
            className={`px-4 py-2 text-[11px] font-medium uppercase tracking-[0.1em] border transition-colors ${
              roleFilter === tab
                ? 'bg-ink text-white border-ink'
                : 'bg-paper text-softblack border-line hover:border-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center ed-label">Memuat data pengguna...</div>
      ) : users.length === 0 ? (
        <EmptyState label="No Users" title="Tidak ada pengguna pada role ini" />
      ) : (
        <div className="ed-card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-cream">
                <th className="py-4 px-5 ed-menu text-softblack">#</th>
                <th className="py-4 px-5 ed-menu text-softblack">Name</th>
                <th className="py-4 px-5 ed-menu text-softblack">Email</th>
                <th className="py-4 px-5 ed-menu text-softblack">Role</th>
                <th className="py-4 px-5 ed-menu text-softblack text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-[14px]">
              {users.map((u, idx) => (
                <tr key={u.id} className="hover:bg-cream/40">
                  <td className="py-4 px-5 text-softblack">{idx + 1}</td>
                  <td className="py-4 px-5 font-medium text-ink">{u.name}</td>
                  <td className="py-4 px-5 text-softblack">{u.email}</td>
                  <td className="py-4 px-5">
                    <StatusBadge status={u.role} />
                  </td>
                  <td className="py-4 px-5 text-right">
                    <button
                      type="button"
                      disabled={u.role === 'ADMIN'}
                      onClick={() => setDeleteTarget(u)}
                      className="ed-btn-outline px-3 py-1.5 text-[11px]"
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus Akun "${deleteTarget?.name}"?`}
        description="Semua data reservasi atau ruangan terkait akun ini akan ikut dihapus secara permanen."
        confirmLabel="Hapus Akun"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
