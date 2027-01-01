import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password !== confirmPassword) {
      return setError('Password dan Konfirmasi Password tidak cocok.');
    }
    if (password.length < 8) {
      return setError('Password minimal harus 8 karakter dengan huruf dan angka.');
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setMessage('Password berhasil diubah! Semua sesi lama telah dicabut. Mengarahkan ke halaman login...');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mereset password. Token mungkin sudah tidak berlaku.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-paper border border-line p-8 sm:p-10 text-center space-y-5">
          <p className="ed-label">Invalid Link</p>
          <h1 className="ed-h3">Token Tidak Valid</h1>
          <p className="text-[14px] text-softblack">
            Token keamanan tidak ditemukan. Pastikan Anda membuka tautan langsung dari email reset password.
          </p>
          <Link to="/login" className="ed-btn-primary w-full">
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-paper border border-line p-8 sm:p-10 space-y-6">
        <div className="space-y-2">
          <p className="ed-label">Security Update</p>
          <h1 className="ed-h3">Reset Password</h1>
          <p className="text-[14px] text-softblack">
            Masukkan password baru Anda. Seluruh sesi perangkat aktif akan otomatis dicabut.
          </p>
        </div>

        {error && <div className="border border-ink bg-ink text-white px-4 py-3 text-[13px]">{error}</div>}
        {message && (
          <div className="border border-terracotta bg-cream text-ink px-4 py-3 text-[13px]">{message}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="ed-menu block text-softblack">Password Baru</label>
            <input
              type="password"
              className="ed-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              disabled={loading || Boolean(message)}
            />
          </div>
          <div className="space-y-2">
            <label className="ed-menu block text-softblack">Konfirmasi Password</label>
            <input
              type="password"
              className="ed-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="••••••••"
              disabled={loading || Boolean(message)}
            />
          </div>
          <button type="submit" className="ed-btn-primary w-full" disabled={loading || Boolean(message)}>
            {loading ? 'Menyimpan...' : 'Save New Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
