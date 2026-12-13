<p align="center">
  <img src="frontend/public/favicon.png" alt="Logo Singgah" width="80" height="80">
</p>

<h1 align="center">Singgah</h1>

<p align="center"><strong>Akses VPN sementara untuk praktikum jarak jauh di lab TRI UGM.</strong></p>

<p align="center">
  <a href="https://singgah.akzara.id/"><strong>Buka portal dan coba simulasi</strong></a> ·
  <a href="https://singgah.akzara.id/panduan">Panduan interaktif</a>
</p>

<p align="center">
  <a href="#mulai-lokal"><img src="https://img.shields.io/badge/Node.js-24-14213d?logo=nodedotjs&amp;logoColor=white" alt="Node.js 24"></a>
  <a href="#arsitektur"><img src="https://img.shields.io/badge/React-19-14213d?logo=react&amp;logoColor=white" alt="React 19"></a>
  <a href="#cara-kerja"><img src="https://img.shields.io/badge/VPN-WireGuard-14213d?logo=wireguard&amp;logoColor=white" alt="VPN WireGuard"></a>
</p>

<p align="center">
  <a href="#tampilan">Tampilan</a> ·
  <a href="#cara-kerja">Cara kerja</a> ·
  <a href="#arsitektur">Arsitektur</a> ·
  <a href="#mulai-lokal">Mulai lokal</a> ·
  <a href="#dokumentasi">Dokumentasi</a> ·
  <a href="#kontribusi">Kontribusi</a>
</p>

## Tampilan

[![Beranda Singgah dengan simulasi pilihan lab Cloud, Cyber, dan Jaringan](frontend/public/og-singgah.png)](https://singgah.akzara.id/)

Singgah adalah *proof of concept* dari mata kuliah Komputasi Awan, Teknologi Rekayasa Internet, Sekolah Vokasi UGM. Simulasi pada beranda bisa dicoba tanpa masuk. Tangkapan layar portal dan konsol di bawah memakai data contoh.

<details>
<summary>Portal pengguna di ponsel</summary>

<p align="center">
  <img src="docs/gambar/pengajuan-ponsel.png" alt="Formulir pengajuan VPN di ponsel dengan sisa kuota, pilihan lab, dan durasi" width="360">
</p>

</details>

<details>
<summary>Konsol admin di desktop</summary>

![Konsol admin dengan status lease, sisa waktu, statistik lalu lintas, dan tombol pencabutan](docs/gambar/konsol-admin.png)

</details>

## Cara kerja

1. **Ajukan akses.** Masuk dengan akun Google UGM, pilih satu lab dan durasi 1, 2, atau 4 jam sesuai batas lab dan sisa kuota.
2. **Hubungkan WireGuard.** Impor file `.conf` atau pindai QR dari perangkat lain, lalu aktifkan VPN dan buka alamat lab, misalnya `cloud.lab`.
3. **Akhiri akses.** Lepas akses (*lease*) dari portal saat selesai. Jika waktu habis, worker mencabut akses secara otomatis.

Pengelola lab dapat mencabut akses, mengatur ketersediaan lab, meninjau log audit dan statistik, serta menyetujui pengajuan akun SSH dari konsol admin.

<details>
<summary>Akun Google mana yang bisa dipakai?</summary>

Gunakan akun Google UGM dengan alamat `@mail.ugm.ac.id` atau `@ugm.ac.id`.

</details>

<details>
<summary>Berapa kuota akses dan kapan pulih?</summary>

Kuota standar adalah 8 jam per hari dan pulih pukul 00.00 WIB. Satu akun bisa punya satu lease aktif. Melepas lease lebih awal mengembalikan sisa waktunya.

</details>

<details>
<summary>Bagaimana cara menggunakan SSH?</summary>

Ajukan akun SSH untuk lab melalui portal. Setelah disetujui admin, aktifkan VPN ke lab tersebut dan ikuti petunjuk di [panduan interaktif](https://singgah.akzara.id/panduan).

</details>

## Arsitektur

```mermaid
flowchart LR
    accTitle: Arsitektur Singgah
    accDescr: Portal dan worker berbagi data lease di SQLite. Worker mengatur akses WireGuard ke lab yang dipilih.
    U[Perangkat pengguna] -->|HTTPS| A[Portal React dan API Fastify]
    A <-->|Lease dan audit| D[(SQLite)]
    D -->|Status lease| W[Worker]
    W -->|Atur peer dan akses| G[WireGuard dan nftables]
    U -->|Tunnel VPN| G
    G --> L[Lab yang dipilih]
```

Fastify menyajikan API dan hasil build React dari origin yang sama. Worker menyelaraskan status lease di SQLite dengan peer WireGuard dan aturan akses per lab di nftables. Bind9 menyediakan nama `.lab` di dalam VPN, dan container OpenSSH melayani akun lab yang telah disetujui.

<details>
<summary>Lihat diagram siklus akses</summary>

- [Pengajuan dan penerbitan akses](docs/diagram/gambar/vpn-flow-1-pengajuan.png)
- [Rekonsiliasi dan pencabutan otomatis](docs/diagram/gambar/vpn-flow-2-rekonsiliasi.png)
- [Pencabutan manual](docs/diagram/gambar/vpn-flow-3-pencabutan-manual.png)

</details>

## Mulai lokal

Siapkan **Node.js 24.22.1 atau versi 24.x yang lebih baru** serta npm.

```bash
git clone https://github.com/Thinnur/singgah.git
cd singgah
npm ci
npm run dev -w frontend -- --host 127.0.0.1 --port 5173 --strictPort
```

Buka `http://127.0.0.1:5173` untuk mencoba beranda, simulasi, dan panduan. Login dan API memerlukan backend yang dikonfigurasi. Akses lab memerlukan gateway WireGuard.

```bash
npm test                     # Tes backend dan frontend
npm run typecheck            # Pemeriksaan tipe TypeScript
npm run build -w frontend    # Hasil build di frontend/dist
```

Tes yang membandingkan kunci WireGuard memakai `wg`. Tes integrasi nftables memerlukan Linux, `nft`, `unshare`, dan hak root. Runner melewati tes tersebut jika syaratnya tidak terpenuhi. Untuk memasang layanan di gateway, ikuti [runbook gateway](infra/laptop/README.md).

## Dokumentasi

| Lokasi | Isi |
| --- | --- |
| [`frontend/`](frontend/) | Portal pengguna dan konsol admin dengan React, Vite, dan Tailwind CSS |
| [`backend/`](backend/) | API Fastify dan worker TypeScript dengan `node:sqlite` |
| [`docs/`](docs/) | [Kebutuhan produk](docs/PRD-VPN-Gateway.md), [rancangan teknis](docs/design.md), dan [rencana implementasi](docs/plan.md) |
| [`infra/laptop/`](infra/laptop/) | [Pemasangan dan operasional gateway](infra/laptop/README.md) |
| [`infra/vps/`](infra/vps/) | [Pemasangan relay VPS](infra/vps/README.md) |

## Kontribusi

Saat melaporkan bug, sertakan langkah reproduksi, perilaku yang diharapkan, dan apa yang terjadi. Untuk mengirim perbaikan, buat branch dari `main`, jalankan tes dan pemeriksaan tipe, lalu buka pull request dengan ringkasan dan hasil uji. [GitHub Issues](https://github.com/Thinnur/singgah/issues)

## Lisensi

Repositori ini belum mencantumkan lisensi. Untuk izin penggunaan ulang, hubungi pengelola proyek.
