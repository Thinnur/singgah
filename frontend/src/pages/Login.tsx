import { X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Mark } from '../Layout.tsx';
import { Alert } from '../ui.tsx';

export default function Login() {
  const error = useSearchParams()[0].get('error');
  const navigate = useNavigate();
  const { state } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    modal.showModal();
    heading.current?.focus();
    return () => { modal.close(); };
  }, []);

  useEffect(() => {
    const probe = new AbortController();
    document.title = 'Masuk ke Singgah';
    fetch('/api/me', { signal: probe.signal }).then((response) => {
      if (response.ok && dialog.current?.open && !probe.signal.aborted) navigate('/akses', { replace: true });
    }, () => {});
    return () => {
      probe.abort();
      document.title = 'Singgah';
    };
  }, [navigate]);

  const close = () => {
    if (!dialog.current?.open) return;
    dialog.current.close();
    if (state?.openedHere === true) navigate(-1);
    else navigate('..', { replace: true });
  };

  return (
    <dialog
      ref={dialog} aria-labelledby="judul-masuk" aria-describedby="syarat-masuk"
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      className="login-dialog m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl bg-white p-0 text-ink shadow-xl"
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-center justify-between">
          <Mark className="size-10" />
          <button type="button" onClick={close} aria-label="Tutup" className="grid size-11 place-items-center rounded-lg text-muted hover:bg-mist hover:text-ink">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <h2 id="judul-masuk" ref={heading} tabIndex={-1} className="mt-4 text-2xl font-extrabold tracking-tight focus:outline-none">Masuk ke Singgah</h2>
        <p id="syarat-masuk" className="mt-2 text-sm leading-relaxed text-muted">Gunakan akun Google UGM dengan alamat @mail.ugm.ac.id atau @ugm.ac.id.</p>
        {error && <div className="mt-4"><Alert>{error === 'EMAIL_NOT_ALLOWED' ? 'Gunakan akun @mail.ugm.ac.id atau @ugm.ac.id' : 'Login gagal, coba lagi.'}</Alert></div>}
        <a href="/auth/login" className="btn btn-primary mt-5 w-full min-h-12">
          <svg viewBox="0 0 24 24" className="size-5 rounded-full bg-white p-0.5" aria-hidden="true">
            <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8Z" />
            <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z" />
            <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9Z" />
            <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z" />
          </svg>
          Masuk dengan Google
        </a>
        <nav aria-label="Bantuan masuk" className="mt-2 flex flex-wrap gap-x-3 text-xs text-muted">
          <Link to="/panduan" className="inline-flex min-h-11 items-center underline underline-offset-4">Panduan</Link>
          <Link to="/privasi" className="inline-flex min-h-11 items-center underline underline-offset-4">Privasi</Link>
          <Link to="/ketentuan" className="inline-flex min-h-11 items-center underline underline-offset-4">Ketentuan</Link>
        </nav>
      </div>
    </dialog>
  );
}
