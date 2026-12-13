# Operasional gateway Singgah

Panduan untuk pengelola gateway lab. Jalankan perintah yang memakai path `infra/laptop/` dari direktori utama repo atau dari checkout `/opt/singgah` di gateway. [Kembali ke README Singgah](../../README.md).

## Pemasangan di laptop gateway

Laptop gateway sudah menjalankan `wg-quick@wg0` (lihat [`wg0.conf.example`](wg0.conf.example), sysctl [`90-s5-gateway.conf`](90-s5-gateway.conf)) dan [relay VPS](../vps/README.md). Singgah dipasang di atasnya tanpa menyentuh Node sistem, Docker, k3s, atau Tailscale:

- Node `v24.22.1` dari tarball resmi (diverifikasi `SHASUMS256.txt`) di `/opt/node-v24.22.1`.
- User sistem `singgah`, kode `/opt/singgah` (milik root, di-clone lewat deploy key read-only), database `/var/lib/singgah/singgah.db`, konfigurasi `/etc/singgah/singgah.env` (root:singgah 0640, contoh lengkap di [`singgah.env.example`](singgah.env.example)).
- Service `singgah-api` (tanpa capability, port 8780) dan `singgah-worker` (`CAP_NET_ADMIN`, menjalankan `wg` dan `nft`).
- `s5-labs` hanya memasang netns lab dan kerangka table `ip s5gw`. Table dipasang **paling awal** dalam satu transaksi atomik, jadi wg0 tetap terfilter walau langkah netns gagal. Set `lab_<id>` dan aturan accept per lab (`comment "singgah:<lab-id>"`) dibuat worker; selama sinkron nft gagal, worker tidak memasang peer baru. Port 8780 hanya terbuka untuk `lo` (nginx) dan relay VPS `100.68.122.86` (jalur lama, disisakan untuk rollback rute tunnel). Port 53 di `10.8.0.1` terbuka dari wg0 untuk Bind9.
- **nginx** ([`nginx-singgah.conf`](nginx-singgah.conf) → `/etc/nginx/sites-available/singgah`): reverse proxy `singgah.akzara.id` di port 8080 ke `127.0.0.1:8780` (port 80/443 dibelokkan iptables ke Traefik bawaan k3s), hanya untuk relay VPS dan localhost. `/auth/test-login` ditutup di nginx (404), dan API juga menolak test-login yang membawa header `CF-Connecting-IP`. `TRUSTED_PROXY_IP=127.0.0.1`.
- **Bind9** ([`bind/`](bind/) → `/etc/bind/`): DNS klien VPN di `10.8.0.1` (config klien berisi `DNS = 10.8.0.1`). Zona `lab`: `cloud.lab`, `cyber.lab`, `jarkom.lab` → VM target `.10` tiap lab (web dan SSH), `gateway.lab` → `10.8.0.1`. TLD `.lab` tidak ada di DNS publik. Nama lain dijawab rekursif (forwarder 1.1.1.1, 8.8.8.8) hanya untuk `10.8.0.0/24`. Lab baru perlu ditambah manual ke `db.lab`.
- Halaman uji per lab: `s5-lab-web@<id>.service` (mis. `s5-lab-web@cyber`) menjalankan [`s5-lab-web.py`](s5-lab-web.py) di port 80 di dalam netns `lab-<id>`, sebagai user dinamis tanpa root. Halaman di `http://<subnet>.10` (mis. `http://192.168.20.10`) menampilkan nama lab, IP VM target, dan IP tunnel pengunjung. Unit ini `PartOf=s5-labs`, jadi ikut restart setiap netns dibuat ulang. `deploy.sh` meng-enable satu instance untuk tiap lab di `LABS`. Lab baru perlu namanya ditambah di `NAMES` pada skrip, kalau tidak tampil sebagai `lab-<id>`.
- Drop-in logind `90-singgah-nosuspend.conf` (`/etc/systemd/logind.conf.d/`): menutup lid/tombol suspend tidak menidurkan laptop (PRD 9.1). **Berlaku setelah reboot berikutnya**; `systemd-logind` sengaja tidak di-restart karena bisa mematikan sesi desktop pemilik laptop.

**Pasang pertama kali** (dari mesin mana pun yang punya repo):

```
scp infra/laptop/install.sh laptop-s5:/tmp/
ssh laptop-s5 'sudo bash /tmp/install.sh key' > singgah_deploy.pub   # buat deploy key, ambil public key-nya
gh repo deploy-key add singgah_deploy.pub -R Thinnur/singgah --title laptop-gateway   # read-only
ssh laptop-s5 'sudo TEST_MODE=1 PUBLIC_URL=http://localhost:8780 bash /tmp/install.sh'
```

`install.sh` aman diulang: deploy key, Node, user, clone, dan `singgah.env` yang sudah ada tidak ditimpa. Variabel yang diberikan lewat environment (contoh di atas) hanya dipakai saat `singgah.env` pertama kali dibuat. Untuk produksi, ubah `singgah.env`: `TEST_MODE=0`, `PUBLIC_URL=https://singgah.akzara.id`, isi `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` dan `ADMIN_EMAILS`, lalu `sudo systemctl restart singgah-api singgah-worker`. Saat pertama kali dipasang, `s5-labs` lama disimpan sebagai `/usr/local/sbin/s5-labs.bak-pre-singgah`.

**Auto-deploy:** `singgah-autodeploy.timer` (dipasang dan di-enable `deploy.sh`) tiap 5 menit menjalankan [`autodeploy.sh`](autodeploy.sh): `git fetch`, lalu `deploy.sh` hanya bila `origin/main` punya commit baru. Jadi push ke `main` tayang paling lambat ~5 menit kemudian, dan **setiap deploy memutus semua sesi SSH lab** (restart `s5-labs`). Deploy yang gagal setelah `git pull` tidak diulang otomatis: cek `journalctl -u singgah-autodeploy` lalu jalankan `deploy.sh` manual. Matikan: `sudo systemctl disable --now singgah-autodeploy.timer` (deploy berikutnya meng-enable lagi, jadi hapus juga barisnya di `deploy.sh` bila ingin permanen).

**Perbarui manual (redeploy)** setelah push ke `main`:

```
ssh laptop-s5 'sudo bash /opt/singgah/infra/laptop/deploy.sh'
```

Pastikan checkout `/opt/singgah` berada di branch `main` sebelum melakukan redeploy. Jika Git menolak pembaruan karena perubahan lokal bentrok, selesaikan perubahan lokal sebelum mencoba lagi.

[`deploy.sh`](deploy.sh) menjalankan `git pull --ff-only`, pasang file unit systemd dari checkout terbaru lalu `daemon-reload`, `npm ci`, build frontend (bila ada), pasang `s5-labs` dan `s5-selftest` ke `/usr/local/sbin/` serta drop-in logind, lalu restart `s5-labs`, `singgah-worker`, `singgah-api`.

**Uji mandiri:** `sudo s5-selftest` (lease lewat database, aman di produksi) dan `sudo s5-selftest --api` (lewat API, butuh `TEST_MODE=1`). Mode `--api` login sebagai `selftest-admin@singgah.invalid` (admin) dan `selftest-api@singgah.invalid` (pemohon). Domain `.invalid` tidak mungkin lolos verifikasi Google, jadi identitas ini hanya bisa dipakai lewat test-login. Keduanya wajib ada di `EXTRA_ALLOWED_EMAILS`, dan yang admin juga di `ADMIN_EMAILS`; kalau belum, skrip langsung berhenti dengan pesan.

**Cek cepat:** `systemctl is-active singgah-api singgah-worker s5-labs`, `journalctl -u singgah-worker -f`, `sudo nft list table ip s5gw`, `curl -s localhost:8780/api/me` (401 bila belum login).

**Container lab (akun SSH):** target `.10` tiap lab adalah container `s5-lab-<id>` (image `singgah-lab-ssh` dari `infra/laptop/lab-ssh`, dibangun `deploy.sh`), dijalankan `s5-labs` dan disambungkan ke netns `lab-<id>` lewat `ip netns attach`. Container tanpa default route (tidak bisa ke internet/LAN), tanpa sudo, tanpa port forwarding. Akunnya disinkron dari `/var/lib/singgah/labs/<lab>/accounts` (ditulis worker, hanya akun yang disetujui admin). Home tersimpan di `/var/lib/singgah-labs/<lab>/home`, host key sshd di `.../hostkeys` (tetap saat container dibuat ulang). *Shortcut:* container memakai `--restart no`; bila mati (atau daemon Docker restart), SSH lab itu mati sampai `sudo systemctl restart s5-labs`. Restart `s5-labs` (termasuk deploy) memutus semua sesi SSH. Uji image tanpa menyentuh lab produksi: `sudo bash infra/laptop/lab-ssh/test-image.sh infra/laptop/s5-labs infra/laptop/lab-ssh`. Log sinkron akun: `sudo docker logs s5-lab-cyber`.

**CLI lease (uji mandiri) wajib dijalankan sebagai user `singgah`, jangan sebagai root.** Kalau root yang membuka database, file `singgah.db-wal`/`-shm` bisa jadi milik root dan service tidak bisa menulis lagi.

```
sudo bash -c 'set -a; . /etc/singgah/singgah.env; set +a; exec runuser -u singgah -- \
  /opt/node-v24.22.1/bin/node /opt/singgah/backend/src/cli/lease.ts revoke --id 3 --reason uji'
```

**Rollback:** `sudo systemctl disable --now singgah-api singgah-worker`, kembalikan `s5-labs` lama (`sudo cp /usr/local/sbin/s5-labs.bak-pre-singgah /usr/local/sbin/s5-labs && sudo systemctl restart s5-labs`). Node `/opt/node-v24.22.1`, `/opt/singgah`, `/var/lib/singgah`, `/etc/singgah`, dan user `singgah` bisa dihapus tanpa memengaruhi service lain.

## Checklist go-live

1. `/etc/singgah/singgah.env`: isi `ADMIN_EMAILS` dengan admin sungguhan dan `EXTRA_ALLOWED_EMAILS` hanya dengan email yang memang perlu (hapus identitas `@singgah.invalid`). Peran dihitung ulang saat login, jadi setelah mengubah admin **kosongkan tabel sessions sebagai user `singgah`** (bukan root):
   ```
   cd / && sudo runuser -u singgah -- /opt/node-v24.22.1/bin/node -e \
     "new (require('node:sqlite').DatabaseSync)('/var/lib/singgah/singgah.db').exec('DELETE FROM sessions')"
   ```
2. `PUBLIC_URL=https://singgah.akzara.id` (tanpa garis miring di akhir).
3. Google Cloud Console: OAuth Client (Web application) dengan redirect URI `https://singgah.akzara.id/auth/callback`; isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`.
4. Cloudflare Tunnel (cloudflared di VPS): Public Hostname `singgah.akzara.id` ke `http://100.68.173.108:8080` (nginx); aktifkan **Always Use HTTPS** dan **HSTS**.
5. Selama `TEST_MODE=1`, proxy apa pun di depan port 8780 wajib menutup `/auth/test-login`: koneksi dari proxy lokal terlihat sebagai loopback. nginx bawaan sudah menutupnya; `sudo s5-selftest` memeriksanya.
6. Setelah demo selesai: `TEST_MODE=0`, lalu `sudo systemctl restart singgah-api singgah-worker`.
7. Tes reboot sungguhan (sekaligus mengaktifkan drop-in logind), lalu `sudo s5-selftest` (mode database). Jangan pakai `--api` di produksi.
8. Hapus `/etc/sudoers.d/90-s5-vps` setelah demo.

## Darurat

**Cadangan tanpa VPS** (desain §12): ubah `WG_ENDPOINT` ke IP LAN laptop (mis. `192.168.1.29:51820`) lalu restart `singgah-api`; config yang diunduh setelahnya langsung ke laptop. Portal bisa dibuka lewat `http://<IP-LAN>:8780`, tetapi chain input `s5gw` hanya membuka 8780 untuk `lo` dan relay VPS, jadi butuh aturan input tambahan untuk LAN. Jalur ini **tidak lewat HTTPS** (cookie dan config klien terkirim polos): hanya untuk keadaan darurat, cabut lagi aturannya setelah selesai.

**Membangun ulang wg0** dari [`wg0.conf.example`](wg0.conf.example): salin ke `/etc/wireguard/wg0.conf` (root, 0600), isi `PrivateKey` dengan kunci lama dari cadangan, pasang sysctl [`90-s5-gateway.conf`](90-s5-gateway.conf) ke `/etc/sysctl.d/` (`sysctl --system`), lalu `systemctl enable --now wg-quick@wg0`. Peer tidak perlu ditulis: worker memasangnya lagi dari lease aktif dalam satu siklus. Bila kunci lama hilang, `wg genkey` membuat kunci baru: perbarui `WG_SERVER_PUBKEY` (`wg show wg0 public-key`) di `singgah.env`, restart `singgah-api`, dan semua config yang sudah diunduh tidak berlaku lagi (pemohon harus mengajukan ulang).
