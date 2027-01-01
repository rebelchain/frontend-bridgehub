import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, isAuthenticated, logout, logoutAll } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const handleLogoutAll = async () => {
    await logoutAll();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `ed-menu transition-colors ${isActive ? 'text-terracotta' : 'text-ink hover:text-terracotta'}`;

  const roleLinks = [];
  if (user?.role === 'CUSTOMER') {
    roleLinks.push({ to: '/customer/reservations', label: 'My Bookings' });
  }
  if (user?.role === 'VENDOR') {
    roleLinks.push(
      { to: '/vendor/dashboard', label: 'My Spaces' },
      { to: '/vendor/reservations', label: 'Incoming Orders' },
    );
  }
  if (user?.role === 'ADMIN') {
    roleLinks.push(
      { to: '/admin/dashboard', label: 'Overview' },
      { to: '/admin/spaces', label: 'Moderation' },
      { to: '/admin/amenities', label: 'Amenities' },
      { to: '/admin/users', label: 'Users' },
    );
  }

  return (
    <header className="sticky top-0 z-50 bg-cream/95 backdrop-blur-sm border-b border-line">
      <div className="ed-container h-20 flex items-center justify-between gap-6">
        <Link to="/spaces" className="flex items-center gap-3 group">
          <div className="w-8 h-8 bg-ink text-white flex items-center justify-center text-[13px] font-semibold tracking-wider">
            BH
          </div>
          <div className="leading-none">
            <span className="block text-[15px] font-semibold tracking-[0.06em] uppercase text-ink">
              BridgeHub
            </span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-softblack mt-0.5">
              Spaces
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          <NavLink to="/spaces" className={navLinkClass}>
            Catalog
          </NavLink>
          {roleLinks.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden lg:flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <div className="text-right leading-tight">
                <p className="text-[13px] font-medium text-ink">{user?.name}</p>
                <p className="text-[10px] uppercase tracking-[0.14em] text-terracotta font-semibold">
                  {user?.role}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogoutAll}
                title="Revoke all sessions"
                className="ed-btn-outline px-3 py-2 text-[11px]"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Revoke All
              </button>
              <button type="button" onClick={handleLogout} className="ed-btn-black px-4 py-2 text-[11px]">
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="ed-btn-outline px-5 py-2.5">
                Sign In
              </Link>
              <Link to="/register" className="ed-btn-primary px-5 py-2.5">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 border border-line text-ink"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-paper border-b border-line px-6 py-6 space-y-5">
          <div className="flex flex-col gap-4">
            <NavLink to="/spaces" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Catalog
            </NavLink>
            {roleLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="pt-4 border-t border-line flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                <div className="text-[13px] text-softblack">
                  Signed in as <strong className="text-ink">{user?.name}</strong> ({user?.role})
                </div>
                <button type="button" onClick={handleLogout} className="ed-btn-black w-full">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="ed-btn-outline w-full">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="ed-btn-primary w-full">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
