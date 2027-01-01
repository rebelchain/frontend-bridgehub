import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw, ShieldAlert } from 'lucide-react';
import api, { unwrapData } from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastProvider';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, auditRes] = await Promise.all([
        api.get('/dashboard/admin'),
        api.get('/audit-logs', { params: { page: 1, limit: 10 } }),
      ]);
      setStats(unwrapData(statsRes));
      setAuditLogs(unwrapData(auditRes) || []);
    } catch {
      showToast('Gagal memuat ringkasan sistem admin.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/dashboard/admin'), api.get('/audit-logs', { params: { page: 1, limit: 10 } })])
      .then(([statsRes, auditRes]) => {
        if (!active) return;
        setStats(unwrapData(statsRes));
        setAuditLogs(unwrapData(auditRes) || []);
      })
      .catch(() => {
        if (active) showToast('Gagal memuat ringkasan sistem admin.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div className="space-y-2">
          <p className="ed-label">Administration</p>
          <h1 className="ed-h2">System Overview</h1>
          <p className="text-[14px] text-softblack">
            Halo {user?.name}. Pantau metrik global, moderasi ruangan, dan jejak audit keamanan real-time.
          </p>
        </div>
        <button type="button" onClick={fetchOverview} className="ed-btn-outline">
          <RefreshCw className="w-4 h-4" />
          Refresh Data
        </button>
      </div>

      {loading || !stats ? (
        <div className="py-16 text-center ed-label">Memuat statistik sistem...</div>
      ) : (
        <>
          {/* KPI Numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="ed-card p-6 space-y-2">
              <p className="ed-label">Total Users</p>
              <p className="ed-kpi">{stats.totalUsers}</p>
              <p className="text-[12px] text-softblack">{stats.activeVendors} active vendors</p>
            </div>

            <div className="ed-card p-6 space-y-2">
              <p className="ed-label">Spaces</p>
              <p className="ed-kpi">{stats.totalSpaces}</p>
              <p className="text-[12px] text-softblack">
                {stats.approvedSpaces} Approved &middot;{' '}
                <strong className="text-terracotta">{stats.pendingSpaces} Pending</strong>
              </p>
            </div>

            <div className="ed-card p-6 space-y-2">
              <p className="ed-label">Reservations</p>
              <p className="ed-kpi">{stats.totalReservations}</p>
              <p className="text-[12px] text-softblack">{stats.confirmedReservations} Confirmed</p>
            </div>

            <div className="ed-card p-6 space-y-2">
              <p className="ed-label">Paid Revenue</p>
              <p className="text-[32px] font-medium leading-tight text-terracotta pt-2">
                Rp {Number(stats.totalRevenue || 0).toLocaleString('id-ID')}
              </p>
              <p className="text-[12px] text-softblack">Verified settled payments</p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link to="/admin/spaces" className="ed-card p-6 hover:border-ink transition-colors space-y-3">
              <p className="ed-label text-terracotta">Approval Queue</p>
              <h2 className="ed-h5">Space Moderation</h2>
              <p className="text-[13px] text-softblack">
                Setujui atau tolak pengajuan space baru ({stats.pendingSpaces} menunggu review).
              </p>
              <span className="inline-flex items-center gap-1.5 ed-menu text-terracotta pt-1">
                Open Queue <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link to="/admin/users" className="ed-card p-6 hover:border-ink transition-colors space-y-3">
              <p className="ed-label">Directory</p>
              <h2 className="ed-h5">User Management</h2>
              <p className="text-[13px] text-softblack">
                Kelola akun Customer, Vendor, dan Admin dengan proteksi hash & RBAC.
              </p>
              <span className="inline-flex items-center gap-1.5 ed-menu text-ink pt-1">
                Manage Users <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link to="/admin/amenities" className="ed-card p-6 hover:border-ink transition-colors space-y-3">
              <p className="ed-label">Master Catalog</p>
              <h2 className="ed-h5">Amenities</h2>
              <p className="text-[13px] text-softblack">Kelola daftar fasilitas standar yang dapat dipilih Vendor.</p>
              <span className="inline-flex items-center gap-1.5 ed-menu text-ink pt-1">
                Manage Amenities <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>

          {/* Live Security Audit Logs Viewer */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="ed-label flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-terracotta" />
                  Live Security Trail
                </p>
                <h2 className="ed-h3">Recent Audit Logs</h2>
              </div>
            </div>

            <div className="ed-card overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line bg-cream">
                    <th className="py-3.5 px-5 ed-menu text-softblack">Timestamp</th>
                    <th className="py-3.5 px-5 ed-menu text-softblack">Action</th>
                    <th className="py-3.5 px-5 ed-menu text-softblack">Actor</th>
                    <th className="py-3.5 px-5 ed-menu text-softblack">Entity</th>
                    <th className="py-3.5 px-5 ed-menu text-softblack">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-[13px]">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-softblack">
                        Belum ada catatan audit.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-cream/40">
                        <td className="py-3.5 px-5 text-softblack whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-[12px] font-semibold text-ink">
                          <span
                            className={
                              log.action.includes('REUSE') || log.action.includes('INVALID')
                                ? 'text-terracotta'
                                : 'text-ink'
                            }
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-softblack">
                          {log.actor ? `${log.actor.name} (${log.actor.role})` : 'System / Anonymous'}
                        </td>
                        <td className="py-3.5 px-5 text-softblack">
                          {log.entityType}
                          {log.entityId ? ` #${log.entityId.slice(0, 8)}` : ''}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-[12px] text-softblack">{log.ipAddress || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
