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
    document.title = `${adminArea ? 'Konsol admin' : 'Portal pengguna'} | Singgah`;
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
    <div className="min-h-dvh">
      <header className={`border-b ${adminArea ? 'border-white/15 bg-ink text-white' : 'border-line bg-white'}`}>
        <div className={`mx-auto flex flex-wrap items-center justify-between gap-x-3 px-4 py-2 sm:py-3 ${width}`}>
          <Link to={adminArea ? '/admin' : '/akses'} className={`flex items-center gap-2.5 rounded-md ${adminArea ? 'focus-visible:outline-gold' : ''}`}>
            <Mark className={`size-9 ${adminArea ? 'rounded-lg ring-1 ring-white/25' : ''}`} />
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight">Singgah</span>
              <span className={`block text-xs ${adminArea ? 'font-semibold text-gold' : 'text-muted'}`}>
                {adminArea ? 'Konsol admin' : 'Portal pengguna'}
              </span>
            </span>
          </Link>
          {me && (
            <div className="flex flex-wrap items-center gap-1 sm:gap-2">
              <span className={`mr-1 hidden max-w-48 truncate text-sm lg:block ${adminArea ? 'text-white/75' : 'text-muted'}`} title={me.email}>{me.email}</span>
              {!adminArea && (
                <Link to="/panduan" className="btn px-2 font-medium text-muted hover:text-ink hover:underline underline-offset-4">Panduan</Link>
              )}
              {canManage && (
                <Link to={adminArea ? '/akses' : '/admin'} className={`btn group px-1 ${adminArea ? 'focus-visible:outline-gold' : ''}`}>
                  <span className={`rounded-md px-2 py-1 transition-colors ${adminArea ? 'bg-white/10 group-hover:bg-white/20' : 'bg-mist group-hover:bg-line'}`}>
                    {adminArea ? 'Portal pengguna' : 'Konsol admin'}
                  </span>
                </Link>
              )}
              <button
                type="button" onClick={logout} disabled={loggingOut}
                className={`btn min-w-11 px-2 font-medium hover:underline underline-offset-4 ${adminArea ? 'text-white/80 hover:text-white focus-visible:outline-gold' : 'text-muted hover:text-ink'}`}
              >
                {loggingOut ? 'Keluar…' : 'Keluar'}
              </button>
            </div>
          )}
        </div>
        {adminArea && canManage && (
          <nav aria-label="Menu admin" className="mx-auto -mb-px flex max-w-6xl flex-wrap px-2 sm:gap-1">
            {ADMIN_NAV.map(([to, label]) => (
              <NavLink
                key={to} to={to} end
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center border-b-2 px-2.5 text-sm font-semibold focus-visible:outline-gold sm:px-3 ${isActive ? 'border-gold text-gold' : 'border-transparent text-white/75 hover:text-white'}`}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main className={`mx-auto px-4 py-6 sm:py-10 ${width}`}>
        {error && <div className={me ? 'mb-4' : ''}><Alert>{error}</Alert></div>}
        {me ? <Outlet /> : !error && <p role="status" className="text-sm text-muted">Memuat portal…</p>}
      </main>
    </div>
  );
}
