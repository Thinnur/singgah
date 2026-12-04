import { Check, ChevronDown, Laptop, Smartphone, Terminal } from 'lucide-react';
import { useLayoutEffect, useState } from 'react';
import { Link, Outlet } from 'react-router';
import { Mark } from '../Layout.tsx';
import { EXAMPLE_LABS } from '../lib/labs.ts';

const devices = [
  {
    label: 'HP / tablet',
    icon: Smartphone,
    install: (
      <>
        <p>Pasang aplikasi WireGuard di Android, iPhone, atau iPad.</p>
        <div className="flex flex-wrap gap-2">
          <a className="btn btn-ghost" href="https://play.google.com/store/apps/details?id=com.wireguard.android">Play Store</a>
          <a className="btn btn-ghost" href="https://apps.apple.com/app/wireguard/id1441195209">App Store</a>
        </div>
      </>
    ),
    config: (
      <p>Tekan <strong>Unduh file .conf</strong> di Singgah. Buka WireGuard, tekan <strong>+</strong>, lalu impor file. Jika QR tampil di perangkat lain, pilih <strong>Pindai QR</strong>.</p>
    ),
  },
  {
    label: 'Windows / macOS',
    icon: Laptop,
    install: (
      <>
        <p>Unduh dan pasang WireGuard untuk Windows atau macOS.</p>
        <a className="btn btn-ghost" href="https://www.wireguard.com/install/" target="_blank" rel="noreferrer">Unduh WireGuard</a>
      </>
    ),
    config: (
      <p>Tekan <strong>Unduh file .conf</strong> di Singgah, lalu pilih <strong>Import tunnel(s) from file</strong> di WireGuard.</p>
    ),
  },
  {
    label: 'Linux',
    icon: Terminal,
    install: (
      <>
        <p>Di Ubuntu atau Debian, jalankan perintah ini di Terminal.</p>
        <code className="block rounded-lg bg-mist p-3 break-words text-ink">sudo apt install wireguard-tools</code>
        <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://www.wireguard.com/install/" target="_blank" rel="noreferrer">Cara pasang di distro lain</a>
      </>
    ),
    config: (
      <>
        <p>Unduh file <code>.conf</code>, buka Terminal dari folder unduhan, lalu sesuaikan nama file di perintah ini.</p>
        <code className="block rounded-lg bg-mist p-3 break-words text-ink">sudo wg-quick up ./singgah-cyber.conf</code>
        <p>Jika muncul <code>resolvconf: command not found</code>, pasang paket <code>openresolv</code> lalu ulangi.</p>
      </>
    ),
  },
] as const;

const questions = [
  ['Status “Menunggu gateway…” terlalu lama', 'Tunggu beberapa detik. Muat ulang halaman jika statusnya belum berubah.'],
  ['Halaman lab lain tidak terbuka', 'VPN hanya memberi akses ke lab yang kamu pilih saat mengajukan.'],
  ['Tunnel aktif, lab belum terbuka', <>Periksa <strong>Latest handshake</strong> di WireGuard. Jika belum muncul, jaringan kamu mungkin memblokir UDP port 51820. Coba data seluler atau jaringan lain.</>],
  ['Kuota harian habis', 'Kuota pulih pukul 00.00 WIB.'],
  ['Akses sebelumnya masih ditutup', 'Tunggu beberapa detik setelah melepas akses, lalu ajukan lagi.'],
  ['Akses berakhir sebelum waktunya', 'Admin dapat mencabut akses. Hubungi admin lab TRI untuk menanyakan alasannya.'],
] as const;

export default function Guide() {
  const [device, setDevice] = useState<(typeof devices)[number]>(devices[0]);
  const [lab, setLab] = useState<(typeof EXAMPLE_LABS)[number]>(EXAMPLE_LABS[1]);

  useLayoutEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  const steps = [
    ['Pasang WireGuard', <div className="space-y-3" aria-live="polite">{device.install}</div>],
    ['Masuk dengan akun UGM', <>
      <p>Pilih <strong>Masuk dengan Google</strong>, lalu gunakan akun <code>@mail.ugm.ac.id</code> atau <code>@ugm.ac.id</code>.</p>
      <Link to="masuk" state={{ openedHere: true }} aria-haspopup="dialog" className="btn btn-primary">Masuk dengan akun UGM</Link>
    </>],
    ['Ajukan akses lab', <>
      <p>Pilih satu lab dan durasi yang tersedia, lalu tekan <strong>Ajukan akses</strong>. Durasi yang tersedia adalah 1, 2, atau 4 jam sesuai batas lab.</p>
      <p>Satu akun bisa punya satu akses aktif. Kuota harian standar 8 jam dan pulih pukul 00.00 WIB.</p>
    </>],
    ['Impor konfigurasi', <>
      <div className="space-y-3" aria-live="polite">{device.config}</div>
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900">
        <strong>Konfigurasi tampil sekali.</strong> Simpan untuk perangkatmu sendiri. Jika hilang sebelum dipasang, lepas akses lalu ajukan lagi.
      </p>
    </>],
    ['Sambungkan ke lab', <>
      <p>Aktifkan tunnel di WireGuard dan tunggu status <strong>Siap dipakai</strong> di Singgah. Buka alamat lengkap dengan <code>http://</code>. Halaman uji menampilkan nama lab dan IP tunnel kamu.</p>
      <div className="rounded-lg bg-mist p-4">
        <label htmlFor="contoh-lab" className="label">Contoh lab</label>
        <select
          id="contoh-lab" className="field min-h-11"
          value={lab.host}
          onChange={(event) => setLab(EXAMPLE_LABS.find((option) => option.host === event.target.value) ?? lab)}
        >
          {EXAMPLE_LABS.map((option) => <option key={option.host} value={option.host}>{option.name}</option>)}
        </select>
        <dl className="mt-3 grid gap-3 break-words sm:grid-cols-3" aria-live="polite">
          <div><dt>Alamat lab</dt><dd><a className="underline underline-offset-4" href={`http://${lab.host}`}><code>http://{lab.host}</code></a></dd></div>
          <div><dt>IP cadangan</dt><dd><a className="underline underline-offset-4" href={`http://${lab.ip}`}><code>http://{lab.ip}</code></a></dd></div>
          <div><dt>Subnet</dt><dd><code>{lab.subnet}</code></dd></div>
        </dl>
      </div>
      <p>Kamu juga bisa mencoba <code>ping {lab.host}</code> atau membuka layanan dari asisten lab. Selain permintaan DNS, hanya koneksi ke lab pilihanmu yang lewat VPN. Subnetnya tercantum di <code>AllowedIPs</code>.</p>
    </>],
    ['Akhiri akses', <p>Tekan <strong>Lepas Lease</strong> di dashboard untuk mengembalikan sisa waktu ke kuota harian, lalu matikan tunnel. Saat durasi habis, akses ditutup otomatis dan konfigurasi lama berhenti berlaku.</p>],
    ['Masuk lewat SSH (opsional)', <>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Di bagian <strong>Akun SSH</strong>, tekan <strong>Ajukan</strong> untuk lab tujuan dan tunggu persetujuan admin.</li>
        <li>Tekan <strong>Buat password</strong> sesudah disetujui. Password tampil sekali dan bisa dibuat ulang jika lupa.</li>
        <li>Aktifkan VPN ke lab yang sama, lalu ganti <code>username</code> dengan nama akun SSH di Singgah.</li>
      </ol>
      <code className="block rounded-lg bg-mist p-3 break-words text-ink">ssh username@{lab.host}</code>
      <p>Gunakan PowerShell di Windows, Terminal di macOS atau Linux, atau aplikasi SSH di HP. Isi folder <code>/home/username</code> tersimpan. Container lab tidak punya akses internet, <code>sudo</code>, atau port forwarding. Admin bisa mencabut akun.</p>
    </>],
  ] as const;

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-lg font-extrabold">
            <Mark /> Singgah
          </Link>
          <Link to="masuk" state={{ openedHere: true }} aria-haspopup="dialog" className="btn btn-primary">Masuk</Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Cara Pakai Singgah</h1>
        <p className="mt-3 text-muted">Pilih perangkatmu, lalu ikuti langkah untuk membuka lab TRI UGM lewat WireGuard.</p>

        <div className="mt-6 grid items-start gap-5 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <section className="panel p-4 lg:sticky lg:top-5 lg:col-start-2 lg:row-start-1" aria-labelledby="perangkat-panduan">
            <h2 id="perangkat-panduan" className="font-bold">Perangkat</h2>
            <fieldset className="mt-3 grid grid-cols-3 gap-2 lg:grid-cols-1">
              <legend className="sr-only">Pilih perangkat</legend>
              {devices.map((option) => {
                const Icon = option.icon;
                return (
                  <label key={option.label} className="relative flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-line px-1 py-2 text-center text-xs font-semibold has-checked:border-ink has-checked:bg-mist has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink hover:border-ink/40 lg:flex-row lg:justify-start lg:gap-2 lg:px-3 lg:text-sm">
                    <input
                      type="radio" name="perangkat" value={option.label} className="peer sr-only"
                      checked={device === option} onChange={() => setDevice(option)}
                    />
                    <Icon size={18} aria-hidden="true" />
                    <span>{option.label}</span>
                    <Check size={13} className="absolute top-1 right-1 hidden peer-checked:block lg:static lg:ml-auto" aria-hidden="true" />
                  </label>
                );
              })}
            </fieldset>
          </section>

          <ol role="list" aria-label="Langkah penggunaan Singgah" className="min-w-0 space-y-2 lg:col-start-1 lg:row-start-1">
            {steps.map(([title, content], index) => (
              <li key={title}>
                <details className="panel group open:border-ink/30" open={index === 0}>
                  <summary className="grid min-h-14 cursor-pointer list-none grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-4 py-3 font-bold [&::-webkit-details-marker]:hidden">
                    <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-mist text-sm text-ink group-open:bg-ink group-open:text-gold">{index + 1}</span>
                    <span>{title}</span>
                    <ChevronDown size={18} className="text-muted group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="space-y-3 border-t border-line p-4 text-sm leading-relaxed text-muted sm:px-5 [&_strong]:font-semibold [&_strong]:text-ink">
                    {content}
                  </div>
                </details>
              </li>
            ))}
          </ol>

          <section className="min-w-0 lg:col-start-1" aria-labelledby="bantuan-panduan">
            <h2 id="bantuan-panduan" className="mb-2 text-xl font-bold tracking-tight">Kalau ada masalah</h2>
            <div className="divide-y divide-line border-y border-line">
              {questions.map(([title, answer]) => (
                <details key={title} className="group">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                    {title}
                    <ChevronDown size={16} className="shrink-0 text-muted group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="pb-4 text-sm leading-relaxed text-muted">{answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="mx-auto flex max-w-5xl flex-wrap gap-x-4 border-t border-line px-4 text-sm text-muted sm:px-6">
        <Link to="/privasi" className="inline-flex min-h-11 items-center hover:underline">Kebijakan privasi</Link>
        <Link to="/ketentuan" className="inline-flex min-h-11 items-center hover:underline">Ketentuan layanan</Link>
        <Link to="/akses" className="inline-flex min-h-11 items-center hover:underline">Buka akses lab</Link>
      </footer>
      <Outlet />
    </>
  );
}
