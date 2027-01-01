import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/ui/ToastProvider';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await register({ name, email, password, role });
      showToast('Pendaftaran berhasil! Selamat datang di BridgeHub Spaces.', 'success');
      if (user?.role === 'VENDOR') {
        navigate('/vendor/dashboard');
      } else {
        navigate('/spaces');
      }
    } catch (err) {
      const message =
        err.response?.data?.message || 'Pendaftaran gagal. Pastikan data terisi dengan benar.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream grid grid-cols-1 lg:grid-cols-2">
      {/* Left Architectural Visual */}
      <div className="hidden lg:block relative bg-ink overflow-hidden">
        <img
          src="/images/spaces/creative-hub.jpg"
          alt="BridgeHub Creative Hub"
          className="w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-black/45 p-14 flex flex-col justify-between text-white">
          <Link to="/spaces" className="flex items-center gap-3 w-fit">
            <div className="w-8 h-8 bg-terracotta flex items-center justify-center text-[13px] font-semibold">
              BH
            </div>
            <span className="text-[14px] font-semibold uppercase tracking-[0.12em]">BridgeHub Spaces</span>
          </Link>
          <div className="max-w-md space-y-4">
            <p className="text-[12px] uppercase tracking-[0.14em] text-white/75 font-semibold">
              Join The Network
            </p>
            <h1 className="text-[42px] font-medium leading-[1.15] tracking-[-0.02em]">
              Book curated coworking rooms or list your architectural space.
            </h1>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-paper border border-line p-8 sm:p-10 space-y-8">
          <div className="space-y-2">
            <p className="ed-label">New Membership</p>
            <h2 className="ed-h3">Create Account</h2>
            <p className="text-[14px] text-softblack">
              Pilih peran sebagai Customer (penyewa) atau Vendor (penyedia ruang kerja).
            </p>
          </div>

          {error && (
            <div className="border border-ink bg-ink text-white px-4 py-3 text-[13px]">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="ed-menu block text-softblack">Nama Lengkap</label>
              <input
                type="text"
                placeholder="Alex Pratama"
                className="ed-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="ed-menu block text-softblack">Email</label>
              <input
                type="email"
                placeholder="nama@email.com"
                className="ed-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="ed-menu block text-softblack">Password</label>
              <input
                type="password"
                placeholder="Minimal 8 karakter (huruf & angka)"
                className="ed-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="ed-menu block text-softblack">Tipe Akun</label>
              <div className="grid grid-cols-2 gap-3">
                {['CUSTOMER', 'VENDOR'].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRole(option)}
                    className={`py-3 px-4 border text-[12px] font-medium uppercase tracking-[0.08em] transition-colors ${
                      role === option
                        ? 'bg-ink text-white border-ink'
                        : 'bg-paper text-softblack border-line hover:border-ink'
                    }`}
                  >
                    {option === 'CUSTOMER' ? 'Customer' : 'Vendor'}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="ed-btn-primary w-full" disabled={loading}>
              {loading ? 'Mendaftar...' : 'Create Account'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="pt-6 border-t border-line flex items-center justify-between text-[13px] text-softblack">
            <span>Sudah punya akun?</span>
            <Link to="/login" className="ed-menu text-terracotta hover:underline">
              Sign In &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
