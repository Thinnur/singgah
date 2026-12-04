import { LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useMatch } from 'react-router';
import { api, errorText, type Me } from './api.ts';
import { Alert } from './ui.tsx';

export function Mark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-ink" />
      <path d="M9 21.5c1.6 1.3 3.9 2 6.3 2 3.6 0 6.2-1.7 6.2-4.6 0-5.6-11-3.4-11-8 0-1.7 1.8-2.9 4.4-2.9 1.9 0 3.6.5 5 1.5"
        fill="none" className="stroke-gold" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const ADMIN_NAV = [
  ['/admin/leases', 'Akses VPN'], ['/admin/ssh', 'Akun SSH'], ['/admin/labs', 'Kelola lab'],
  ['/admin/audit', 'Log audit'], ['/admin/stats', 'Statistik'],
] as const;

export default function Layout() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const adminArea = useMatch('/admin/*') !== null;
  const canManage = me?.role === 'admin';
  const width = adminArea ? 'max-w-6xl' : 'max-w-3xl';

  useEffect(() => { api<Me>('GET', '/api/me').then(setMe, (e) => setError(errorText(e))); }, []);
  useEffect(() => {
    document.title = `${adminArea ? 'Admin' : 'Akses lab'} | Singgah`;
    return () => { document.title = 'Singgah'; };
  }, [adminArea]);

  const logout = async () => {
    setLoggingOut(true);
    setError('');
    try {
      await api('POST', '/auth/logout');
      location.replace('/');
    } catch (e) {
      setError(errorText(e));
      setLoggingOut(false);
    }
  };

  // The admin API also enforces this role on the server.
  if (me && adminArea && !canManage) return <Navigate to="/akses" replace />;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className={`border-b ${adminArea ? 'border-white/15 bg-ink text-white' : 'border-line bg-white'}`}>
        <div className={`mx-auto flex items-center justify-between gap-4 px-4 py-2 ${width}`}>
          <Link to={adminArea ? '/admin' : '/akses'} className={`flex min-h-11 items-center gap-2.5 rounded-md text-lg font-extrabold tracking-tight ${adminArea ? 'focus-visible:outline-gold' : ''}`}>
            <Mark className={`size-8 ${adminArea ? 'rounded-lg ring-1 ring-white/25' : ''}`} />
            Singgah
          </Link>
          {me && (
            <button
              type="button" onClick={logout} disabled={loggingOut} aria-busy={loggingOut} aria-label="Keluar" title="Keluar"
              className={`grid size-11 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-50 ${adminArea ? 'hover:bg-white/10 focus-visible:outline-gold' : 'hover:bg-mist'}`}
            >
              <LogOut size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>
      {adminArea && canManage && (
        <div className="border-b border-line bg-white">
          <nav aria-label="Menu admin" className="mx-auto -mb-px flex max-w-6xl flex-wrap px-2 sm:gap-1">
            {ADMIN_NAV.map(([to, label]) => (
              <NavLink
                key={to} to={to} end
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center border-b-2 px-2.5 text-sm font-semibold sm:px-3 ${isActive ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
      <main className={`mx-auto w-full flex-1 px-4 py-6 sm:py-10 ${width}`}>
        {error && <div className={me ? 'mb-4' : ''}><Alert>{error}</Alert></div>}
        {me ? <Outlet /> : !error && <p role="status" className="text-sm text-muted">Memuat portal…</p>}
      </main>
      {me && (
        <footer className={`mx-auto flex w-full flex-wrap gap-x-5 border-t border-line px-4 text-sm font-medium text-muted ${width}`}>
          <Link to="/panduan" className="inline-flex min-h-11 items-center hover:text-ink hover:underline">Panduan</Link>
          {canManage && (
            <Link to={adminArea ? '/akses' : '/admin'} className="inline-flex min-h-11 items-center hover:text-ink hover:underline">
              {adminArea ? 'Akses lab saya' : 'Admin'}
            </Link>
          )}
        </footer>
      )}
    </div>
  );
}
