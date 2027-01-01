# SAGARA

SAGARA (Sistem Analitik Geospasial untuk Arah Pariwisata Berkelanjutan) is a
demonstration decision-support interface for sustainable tourism governance in
Bali. It brings spatial distribution, environmental pressure, conservation
funding, community participation, and intervention review into one navigable
workspace.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Useful checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Routes

- `/` — welcome screen with a locally served Bali cultural photo; transitions to sign-in
- `/login` — sign-in and registration for the three existing roles; demo credentials are prefilled when running without Supabase
- `/dashboard` — executive overview
- `/dashboard/spatial` — interactive MapLibre map and destination details
- `/dashboard/equity` — regional comparison
- `/dashboard/ai` — evidence-labeled recommendations and policy scenario
- `/dashboard/environment` — environmental pressure indicators
- `/dashboard/pwa` — simulated funding and conservation programs
- `/dashboard/community` — local demonstration reports
- `/dashboard/interventions` — intervention workflow
- `/dashboard/impact` — SDG indicator framework
- `/dashboard/reports` — CSV exports
- `/dashboard/settings` — prototype preferences and system status
- `/dashboard/tourism` — government tourism operations, transactions, identity review, reporting, events, and rewards
- `/visitor` — visitor home, destinations, events, bookings, transactions, and rewards
- `/visitor/explore` and `/visitor/explore/[id]` — destination catalog and details
- `/visitor/events` — event calendar, Bali events, active promo codes, date-specific ticket prices, and ticket history
- `/visitor/booking` — ticket booking and identity verification
- `/visitor/transactions` — compatibility redirect to the ticket-history section in `/visitor/events`
- `/pengelola` — community manager workspace

## Panduan alur penggunaan

SAGARA memiliki tiga role login: `pemerintah`, `pengelola_komunitas`, dan
`pengunjung`. **WISNUS** (wisatawan nusantara) dan **WISMAN** (wisatawan
mancanegara) bukan role login; keduanya dipilih oleh Pengunjung di dalam proses
pemesanan tiket.

### Mockup yang tersedia

Gambar di bawah menggunakan mockup yang sudah tersimpan di
`public/mock_up/dekstop/` dan `public/mock_up/Handphone/`. Tidak ada mockup
laptop baru yang dibuat untuk README ini. Mockup tersebut merupakan referensi
visual antarmuka SAGARA dan sebagian mendahului modul booking terbaru; gambar
ini **bukan screenshot live** dan tidak menggambarkan setiap layar checkout.

<p align="center">
  <img src="public/mock_up/dekstop/00-beranda-publik.png" alt="Mockup beranda publik SAGARA pada desktop" width="820">
</p>
<p align="center"><em>Tahap masuk: beranda publik dan pintu menuju login.</em></p>

<p align="center">
  <img src="public/mock_up/Handphone/00-beranda-publik.png" alt="Mockup beranda publik SAGARA pada ponsel" width="320">
</p>
<p align="center"><em>Referensi tampilan mobile yang sudah tersedia di folder public.</em></p>

### 1. Masuk dan memilih role

1. Buka `/` lalu pilih **Masuk**, atau buka `/login` secara langsung.
2. Pilih salah satu role yang tersedia: Pemerintah, Pengelola (Komunitas), atau
   Pengunjung. Pemilihan role menentukan ruang kerja setelah autentikasi.
3. Pada mode demonstrasi lokal tanpa Supabase, email dan kata sandi contoh akan
   terisi otomatis. Pada mode produksi, autentikasi dilakukan melalui Supabase;
   akun dan role harus berasal dari konfigurasi server, bukan pilihan kategori
   wisatawan.
4. Pendaftaran Pengunjung dapat langsung digunakan sesuai konfigurasi
   autentikasi. Pendaftaran Pengelola Komunitas dapat menunggu persetujuan.
   Akun Pemerintah harus disiapkan dan diberi role oleh administrator.

### 2. Alur Pengunjung: mencari, memesan, dan menggunakan tiket

Diagram berikut menunjukkan urutan penggunaan. Status pembayaran baru berubah
menjadi berhasil setelah notifikasi server Midtrans tervalidasi.

```mermaid
flowchart TD
    A["Login sebagai Pengunjung"] --> B["Beranda: cari destinasi, tanggal, kategori"]
    B --> C["Buka detail: foto, fasilitas, harga, jam buka, event"]
    C --> D["Pesan tiket"]
    D --> E["Pilih tanggal, jumlah, WISNUS atau WISMAN"]
    E --> F["Isi identitas dan unggah dokumen sesuai kategori"]
    F --> G["Pilih tiket reguler atau event"]
    G --> H["Periksa harga, biaya, promo, dan poin"]
    H --> I["Pilih metode pembayaran dan lanjut ke Midtrans"]
    I --> J["Status menunggu sampai webhook mengonfirmasi pembayaran"]
    J --> K["Tiket digital dan QR tersedia di Riwayat Transaksi"]
    K --> L["Gunakan QR saat kunjungan; WISMAN dapat mengaktifkan PWA"]
```

Langkah-langkah di aplikasi:

1. **Buka beranda Pengunjung** di `/visitor`. Cari berdasarkan nama atau
   wilayah, pilih tanggal kunjungan dan kategori wisata, atau buka rekomendasi,
   destinasi populer, event mendatang, dan promo yang tersedia.
2. **Periksa detail destinasi** di `/visitor/explore/[id]`: galeri, deskripsi,
   lokasi, fasilitas, jam operasional, aturan, harga, dan jadwal acara. Pilih
   **Pesan tiket** untuk meneruskan destinasi (dan event, bila dipilih) ke
   formulir booking.
3. **Tentukan kunjungan** di `/visitor/booking`: tanggal, jumlah tiket
   (maksimal 10 per pesanan), dan kategori wisatawan. Event hanya dapat dipilih
   jika jadwalnya mencakup tanggal kunjungan dan tiket masih tersedia.
4. **Lengkapi identitas pemesan**:
   - **WISNUS:** NIK 16 digit, nama lengkap, dan tanggal lahir. Foto KTP dapat
     diunggah sebagai dokumen pendukung.
   - **WISMAN:** nomor paspor, nama sesuai paspor, negara asal, tanggal lahir,
     tanggal kedaluwarsa paspor, dan unggahan halaman identitas paspor.
     Unggahan paspor wajib untuk kategori WISMAN.
   - Data identitas dienkripsi di server. Dokumen masuk ke bucket privat dan
     aksesnya dilakukan melalui endpoint server yang memeriksa role.
5. **Pilih jenis tiket** reguler atau tiket event. Harga mengikuti destinasi,
   kategori WISNUS/WISMAN, event, dan tanggal yang dipilih.
6. **Periksa ringkasan biaya:** subtotal tiket, biaya layanan, diskon promo,
   poin yang digunakan, dan total. Masukkan kode promo dan tentukan poin jika
   saldo mencukupi. Server menghitung ulang harga dan kelayakan sebelum membuat
   sesi pembayaran.
7. **Pilih metode pembayaran** yang tersedia pada akun Midtrans (misalnya
   Virtual Account/transfer, QRIS, atau e-wallet), kemudian lanjutkan ke
   halaman pembayaran Midtrans.
8. **Tunggu konfirmasi pembayaran.** Redirect kembali dari Midtrans bukan bukti
   pembayaran berhasil. Status tetap menunggu sampai webhook Midtrans dengan
   signature valid diterima server.
9. **Buka `/visitor/events`** dan pilih bagian **Tiket & transaksi saya** untuk
   melihat status pesanan. Tautan lama `/visitor/transactions` mengarah ke bagian
   yang sama. Setelah pembayaran terkonfirmasi, tiket digital dan QR ditampilkan
   di riwayat tersebut. Tunjukkan QR saat pemeriksaan masuk; identitas dapat
   diperiksa oleh petugas sesuai prosedur destinasi.
10. **Lihat poin dan profil** di `/visitor/profile`. Saldo, level, serta
    riwayat poin ditampilkan sesuai transaksi dan pengaturan reward.

> Identitas yang dimasukkan saat ini adalah identitas utama untuk satu pesanan;
> jumlah tiket dapat lebih dari satu, tetapi formulir tidak meminta identitas
> terpisah bagi setiap pemegang tiket. Pastikan prosedur operasional di lokasi
> mengakomodasi aturan ini.

### 3. Alur Pemerintah: mengelola operasional wisata

Mockup pemerintah yang sudah tersedia memperlihatkan tampilan analitik SAGARA.
Pengelolaan tiket terbaru berada di modul operasional `/dashboard/tourism`.

<p align="center">
  <img src="public/mock_up/dekstop/02-ikhtisar-eksekutif.png" alt="Mockup ikhtisar eksekutif SAGARA" width="820">
</p>
<p align="center"><em>Mockup ikhtisar eksekutif yang sudah ada; bukan screenshot dashboard operasional tiket terbaru.</em></p>

1. Login dengan role **Pemerintah**. `/dashboard` membuka ruang analitik
   pemerintahan yang sudah ada; pilih **Operasional Wisata** untuk membuka
   `/dashboard/tourism`.
2. **Ikhtisar** menyajikan pengunjung, tiket terjual, pendapatan tiket,
   komposisi WISNUS/WISMAN, pembayaran menunggu, dan identitas yang perlu
   ditinjau. Angka operasional berasal dari transaksi yang tersimpan dan
   terkonfirmasi, bukan statistik resmi pemerintah yang diimpor.
3. **Destinasi** digunakan untuk menambah atau mengaktifkan/nonaktifkan entri
   katalog. Isi nama, wilayah, kategori, deskripsi, path foto lokal, foto galeri
   tambahan dari `public`, dan jam operasional.
4. **Acara & festival** digunakan untuk membuat event, menetapkan jadwal dan
   kapasitas, lalu mengubah status draft menjadi terbit. Event terbit muncul di
   katalog; pelanggan WISMAN yang mengaktifkan push dapat menerima notifikasi.
5. **Harga tiket** digunakan untuk menetapkan harga berdasarkan destinasi,
   jenis wisatawan, jenis tiket, event, dan masa berlaku.
6. **Transaksi** menampilkan pesanan dan status pembayaran. Pembayaran hanya
   dianggap berhasil setelah callback/webhook Midtrans lolos validasi.
7. **Verifikasi identitas** menampilkan antrean pemeriksaan. Pemerintah dapat
   membuka detail yang diizinkan, memeriksa dokumen, lalu menyetujui atau
   menolak dengan catatan. Data identitas tidak ditampilkan di katalog publik.
8. **Pengguna** digunakan untuk melihat dan mengelola status akun sesuai
   kewenangan role.
9. **Laporan** menyediakan unduhan data kunjungan/transaksi. **Kalender wisata**
   merangkum event menurut tanggal.
10. **Poin & reward** digunakan untuk mengatur nilai penukaran poin, poin dari
    transaksi/kunjungan, serta biaya layanan per tiket.

### 4. Alur Pengelola Komunitas

Role Pengelola Komunitas tetap terpisah dari Pemerintah dan Pengunjung. Setelah
akun disetujui, buka `/pengelola` untuk masuk ke ruang kerja komunitas dan
kelola aktivitas yang tersedia bagi role tersebut. Alur dashboard
analitik/intervensi yang lama tetap merupakan demonstrasi dan tidak sama dengan
manajemen transaksi tiket pada `/dashboard/tourism`.

### 5. PWA dan notifikasi khusus WISMAN

PWA bukan role baru dan tidak mengubah proses login. Setelah ada pesanan WISMAN
yang pembayarannya berhasil, Pengunjung tersebut memenuhi syarat untuk melihat
opsi instalasi/notifikasi pada halaman area Pengunjung (jika browser mendukung).
Pengguna harus menyetujui izin notifikasi. Fitur ini memerlukan konfigurasi
VAPID; WISNUS tidak memperoleh prompt instalasi atau pendaftaran push.

## Data and production readiness

The interface uses representative Bali locations and simulated analytical
values. It visibly labels demonstration mode and does not present demo values as
official government statistics, measured carrying capacity, guaranteed
simulation outcomes, or achieved SDG targets. The spatial module renders local
Bali district boundaries and demonstration destination points; it does not
depend on external map tiles or a map API.

Administrative boundaries are indicative data derived from Badan Informasi
Geospasial (BIG), processed in
[indonesia-admin-boundaries](https://github.com/dmxsan/indonesia-admin-boundaries/tree/51b860456c869ee00e5a524a23939bb406af6c88/processed-data/high-detail/02-provinces/with-districts).
The original GeoJSON is stored locally in `public/maps/bali-districts.geojson`.
BIG attribution is shown on the map. These boundaries are not a legal
administrative reference and remain subject to BIG's terms of use.

The sustainable-tourism analytics and policy workflow remains a demonstration:
its representative indicators are not official government statistics, measured
carrying capacity, or verified SDG outcomes. Deterministic recommendations are
served by `/api/recommendations`; demo interventions, community reports, and
assignments/progress are stored in browser local storage. This workflow does not
approve policy or allocate funds.

The separate visitor booking and government tourism operations modules use
Supabase-backed APIs, signed sessions, and role authorization when configured.
Login roles remain `pemerintah`, `pengelola_komunitas`, and `pengunjung`.
`WISNUS` and `WISMAN` are traveler categories selected only during ticket
booking; they are not login roles. Identity fields are encrypted on the server,
and identity documents use private storage. Do not deploy without configuring
the required secrets, private storage policies, and access controls below.

The welcome and sign-in screens use a locally stored Pexels photo by Pragyan
Bezbaruah (`public/balinese-welcome.webp`). The selected sign-in role is only a
demo persona; it does not enforce authorization.

## Production role, database, and payment setup

Copy `.env.example` to `.env.local` and configure Supabase plus Midtrans. Run
the migrations in filename order in the Supabase SQL Editor:

1. `supabase/migrations/202612310001_sagara_roles_tickets.sql`
2. `supabase/migrations/202612310002_tourism_booking_operations.sql`
3. `supabase/migrations/202701010001_destination_photo_gallery.sql`

The first migration preserves existing user rows and converts legacy
`komunitas`, `pengelola`, and `pemerintah` role values to
`pengelola_komunitas`; existing `pemerintah` users remain `pemerintah`, and
existing or new `pengunjung` users remain active visitors. Configure Supabase
Auth email/password and apply the RLS policies and private identity-document
bucket definition from the migrations. Keep direct browser access to that
bucket disabled; identity-document reads and writes must go through the
role-checked server endpoints.

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `MIDTRANS_SERVER_KEY`
- `MIDTRANS_CLIENT_KEY`
- `MIDTRANS_IS_PRODUCTION`
- `NEXT_PUBLIC_APP_URL`
- `SAGARA_SESSION_SECRET` (a long random secret; generate with `openssl rand -hex 32`)
- `IDENTITY_ENCRYPTION_KEY` (32 random bytes, encoded as hex or base64; for example, generate hex with `openssl rand -hex 32`)

Configure the Midtrans payment notification URL as:
`https://<deployment-host>/api/payments/midtrans/webhook`.
The webhook validates Midtrans SHA-512 signature and only creates digital tickets
after a verified successful status. Booking checkout creates a real Midtrans
Snap payment; the browser redirect is not considered payment confirmation.

For WISMAN-only PWA installation and event notifications, configure
`NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT`. Generate
the key pair with `npx web-push generate-vapid-keys`. PWA access is granted only
to a visitor account with a successfully paid WISMAN booking; WISNUS does not
receive the install prompt or push subscription flow. Push delivery depends on
valid VAPID keys and user permission.

Tourism destinations and events are editable in the government operations
dashboard. Destination gallery entries must be local public paths (for example,
`/destination-photo.jpg`); the primary photo is set in the `photo_path` field
and optional additional gallery paths are comma-separated in the form.

The welcome photo requires no runtime image API. Do not use this prototype for
production policy decisions without validating analytical data, official
integrations, operational security configuration, identity verification
procedures, and the external services used in your deployment.
