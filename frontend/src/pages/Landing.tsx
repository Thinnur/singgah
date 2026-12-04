import { useState } from 'react';
import { Link, Outlet } from 'react-router';
import { Mark } from '../Layout.tsx';
import { EXAMPLE_LABS } from '../lib/labs.ts';

const STEPS = [
  ['Masuk dan pilih lab', 'Masuk dengan akun Google UGM. Pilih satu lab dan durasi akses yang tersedia.'],
  ['Pasang WireGuard', 'Impor file .conf di perangkatmu atau pindai QR yang tampil di perangkat lain.'],
  ['Mulai praktikum', 'Aktifkan VPN dan buka alamat lab. Akses berakhir otomatis saat durasi habis.'],
] as const;

const QUESTIONS = [
  ['Akun apa yang bisa dipakai?', 'Gunakan akun Google UGM dengan alamat @mail.ugm.ac.id atau @ugm.ac.id.'],
  ['Bisa mengakses beberapa lab sekaligus?', 'Satu akun bisa punya satu akses VPN aktif. Akhiri akses saat ini untuk memilih lab lain.'],
  ['Bisa masuk ke lab lewat SSH?', 'Ajukan akun SSH di portal. Setelah admin menyetujui, aktifkan VPN ke lab tersebut untuk masuk lewat SSH.'],
] as const;

export default function Landing() {
  const [lab, setLab] = useState<(typeof EXAMPLE_LABS)[number]>(EXAMPLE_LABS[0]);

  return (
    <div className="min-h-dvh bg-white">
      <a href="#konten" className="sr-only rounded-md bg-white px-4 py-2 font-semibold focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10">
        Langsung ke konten
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2.5 rounded-md font-extrabold">
            <Mark className="size-9" />
            <span>Singgah<span className="block text-xs font-medium text-muted">Lab TRI UGM</span></span>
          </Link>
          <nav aria-label="Menu utama" className="flex items-center gap-1 sm:gap-2">
            <Link to="/panduan" className="btn px-2 hover:bg-mist sm:px-4">Panduan</Link>
            <Link to="/login" state={{ openedHere: true }} aria-haspopup="dialog" className="btn btn-primary px-3 sm:px-4">Masuk</Link>
          </nav>
        </div>
      </header>

      <main id="konten" tabIndex={-1}>
        <div className="border-b border-line bg-mist/60">
          <section aria-labelledby="judul" className="mx-auto grid max-w-6xl items-center gap-9 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:py-20">
            <div>
              <h1 id="judul" className="max-w-[13ch] text-[clamp(2.75rem,5.2vw,4.25rem)] leading-[1.04] font-extrabold tracking-[-0.055em]">
                Akses lab TRI UGM dari mana saja.
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">
                Singgah memberi akses VPN sementara ke lab Teknologi Rekayasa Internet UGM untuk praktikum jarak jauh.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/login" state={{ openedHere: true }} aria-haspopup="dialog" className="btn btn-primary min-h-12">Masuk dengan akun UGM</Link>
                <a href="#cara-kerja" className="btn btn-ghost min-h-12">Lihat cara kerja</a>
              </div>
            </div>

            <div className="rounded-3xl bg-ink bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-size-[20px_20px] p-5 text-white sm:p-7">
              <h2 className="text-2xl font-bold tracking-tight">Simulasi akses lab</h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/80">
                Pilih contoh lab untuk melihat alamat yang bisa kamu buka lewat VPN.
              </p>
              <fieldset className="mt-5 grid grid-cols-3 gap-1.5 sm:gap-2">
                <legend className="sr-only">Pilih contoh lab</legend>
                {EXAMPLE_LABS.map((option) => (
                  <label key={option.host} className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-white/35 bg-ink px-1.5 text-sm font-semibold has-checked:border-gold has-checked:bg-gold has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold hover:border-gold">
                    <input
                      type="radio" name="contoh-lab" value={option.host} className="sr-only"
                      checked={lab.host === option.host} onChange={() => setLab(option)}
                    />
                    {option.label}
                  </label>
                ))}
              </fieldset>

              <div className="mt-3 rounded-2xl border border-white/20 bg-ink-soft p-4 sm:p-5">
                <div className="grid grid-cols-[auto_1rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[auto_1fr_auto] sm:gap-3">
                  <div>
                    <span className="block text-xs text-white/75">Perangkatmu</span>
                    <span className="mt-1 block text-sm font-bold">WireGuard</span>
                  </div>
                  <span aria-hidden="true" className="flex items-center text-gold"><span className="h-px flex-1 bg-gold/60" />›</span>
                  <output aria-live="polite" className="text-right">
                    <span className="block text-xs text-white/75">{lab.name}</span>
                    <code className="mt-1 block font-bold break-words text-gold">{lab.host}</code>
                  </output>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section id="cara-kerja" aria-labelledby="judul-cara" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-12 sm:px-6 sm:py-16">
          <h2 id="judul-cara" className="text-3xl font-extrabold tracking-tight sm:text-4xl">Cara kerja Singgah</h2>
          <ol role="list" className="mt-7 grid gap-5 md:grid-cols-3 md:gap-8">
            {STEPS.map(([title, description], index) => (
              <li key={title} className="flex items-start gap-3 border-t border-line pt-4">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-gold">{index + 1}</span>
                <div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="judul-pertanyaan" className="border-y border-line bg-mist/60">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 sm:py-14 md:grid-cols-[1fr_1.55fr]">
            <div>
              <h2 id="judul-pertanyaan" className="text-3xl font-extrabold tracking-tight">Pertanyaan umum</h2>
              <Link to="/panduan" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline decoration-ink/35 underline-offset-4">Baca panduan lengkap</Link>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {QUESTIONS.map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
                    {question}
                    <span aria-hidden="true" className="text-lg leading-none text-muted group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-prose pb-4 text-sm leading-relaxed text-muted">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 py-3 text-sm text-muted sm:px-6">
        <span className="font-semibold text-ink">Singgah</span>
        <nav aria-label="Informasi layanan" className="flex flex-wrap gap-x-4">
          <Link to="/privasi" className="inline-flex min-h-11 items-center hover:underline">Kebijakan privasi</Link>
          <Link to="/ketentuan" className="inline-flex min-h-11 items-center hover:underline">Ketentuan layanan</Link>
        </nav>
      </footer>
      <Outlet />
    </div>
  );
}
