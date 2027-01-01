import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await api.post('/auth/forgot-password', { email });
      setMessage(
        'Jika email terdaftar, tautan reset password (berlaku 15 menit, sekali pakai) telah dikirim ke inbox Anda.',
      );
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memproses permintaan reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-paper border border-line p-8 sm:p-10 space-y-6">
        <div className="space-y-2">
          <p className="ed-label">Account Recovery</p>
          <h1 className="ed-h3">Forgot Password</h1>
          <p className="text-[14px] text-softblack">
            Masukkan alamat email Anda untuk menerima tautan reset password sekali pakai.
          </p>
        </div>

        {error && <div className="border border-ink bg-ink text-white px-4 py-3 text-[13px]">{error}</div>}
        {message && (
          <div className="border border-terracotta bg-cream text-ink px-4 py-3 text-[13px]">{message}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="ed-menu block text-softblack">Alamat Email</label>
            <input
              type="email"
              className="ed-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="nama@email.com"
              disabled={loading}
            />
          </div>

          <button type="submit" className="ed-btn-primary w-full" disabled={loading}>
            {loading ? 'Mengirim...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="pt-4 border-t border-line text-center">
          <Link to="/login" className="ed-menu text-terracotta hover:underline">
            &larr; Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
