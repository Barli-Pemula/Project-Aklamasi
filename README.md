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

### Diagram gabungan alur penggunaan

Garis diagram menggunakan konektor siku; verifikasi identitas pemerintah
menerima panah langsung dari pengiriman dokumen Pengunjung. WISNUS dan WISMAN
adalah kategori booking, bukan role.

```mermaid
%%{init: {"flowchart": {"curve": "stepAfter"}}}%%
flowchart TD
    A["Welcome SAGARA"] --> B["Login"]
    B --> C{"Pilih role"}

    C -->|Pemerintah| G0["Dashboard Pemerintah"]
    G0 --> G1["Analitik, peta, dan indikator pariwisata"]
    G0 --> G2["Kelola destinasi, event, dan harga tiket"]
    G0 --> G3["Pantau transaksi dan verifikasi identitas"]
    G0 --> G4["Laporan, kalender wisata, dan reward"]
    G2 --> P0["Katalog dan harga tersedia untuk Pengunjung"]
    P0 --> V0

    C -->|Pengelola Komunitas| K0{"Akun disetujui?"}
    K0 -->|Belum| K1["Menunggu persetujuan"]
    K1 --> K0
    K0 -->|Sudah| K2["Ruang kerja komunitas"]
    K2 --> K3["Lihat profil, agenda, dan destinasi"]
    K2 --> K4["Masukkan kode tiket untuk validasi"]
    V10 --> K4
    K4 --> K5{"Tiket valid?"}
    K5 -->|Ya| K6["Konfirmasi tiket valid"]
    K5 -->|Tidak| K7["Tampilkan tiket tidak valid"]

    C -->|Pengunjung| V0["Beranda Pengunjung"]
    V0 --> V1["Cari destinasi atau lihat kalender event"]
    V1 --> V2["Pilih destinasi, tanggal, dan tiket"]
    V2 --> V3{"Kategori wisatawan"}
    V3 -->|WISNUS| V4["Isi NIK dan identitas"]
    V3 -->|WISMAN| V5["Isi data paspor dan unggah dokumen"]
    V4 --> V6["Periksa harga, promo, dan poin"]
    V5 --> V6
    V6 --> V7["Bayar melalui Midtrans"]
    V7 --> V8{"Webhook mengonfirmasi pembayaran?"}
    V8 -->|Belum| V9["Pesanan berstatus menunggu"]
    V9 --> V8
    V8 -->|Berhasil| V10["Tiket digital dan QR diterbitkan"]
    V10 --> V11{"Kategori WISMAN?"}
    V11 -->|Ya| V12["Opsi instalasi PWA tersedia"]
    V12 --> V13["Opsional: izinkan notifikasi event"]
    V11 -->|Tidak| V14["Lihat tiket dan profil"]
    V13 --> V14
    V14 --> V6

    V5 -->|Identitas dan dokumen| G5["Pemerintah meninjau identitas"]
    G5 --> G6["Setujui atau tolak dengan catatan"]

    G0 --> G7["Keluar"]
    K2 --> G7
    V0 --> G7
```

### Screenshot live mobile

Screenshot berikut diambil langsung dari halaman aplikasi lokal pada viewport
ponsel 393 × 852 px. File asli (`-viewport.png` dan `-full.png`) tetap tanpa
bingkai di folder role masing-masing. Salinan `-viewport.png` dengan bingkai
iPhone disimpan terpisah di [folder bingkai](public/mock_up/live-mobile/bingkai/)
dan dikelompokkan per role; tangkapan full-page tetap tanpa bingkai agar konten
di bawah lipatan terbaca. Pilih folder role untuk membuka seluruh screenshot
pada role tersebut.

| Role | Cakupan |
| --- | --- |
| Publik | [Beranda](public/mock_up/live-mobile/publik/00-beranda-viewport.png) · login untuk [Pemerintah](public/mock_up/live-mobile/publik/01-login-pemerintah-viewport.png), [Pengelola](public/mock_up/live-mobile/publik/01-login-pengelola-komunitas-viewport.png), dan [Pengunjung](public/mock_up/live-mobile/publik/01-login-pengunjung-viewport.png) · [pendaftaran](public/mock_up/live-mobile/publik/02-pendaftaran-viewport.png) · [semua screenshot](public/mock_up/live-mobile/publik/) |
| Pemerintah | [Ikhtisar](public/mock_up/live-mobile/pemerintah/02-ikhtisar-eksekutif-viewport.png) · [intelijen spasial](public/mock_up/live-mobile/pemerintah/03-intelijen-spasial-viewport.png) · [pemerataan wilayah](public/mock_up/live-mobile/pemerintah/04-pemerataan-wilayah-viewport.png) · [intelijen keputusan](public/mock_up/live-mobile/pemerintah/05-intelijen-keputusan-viewport.png) · [lingkungan](public/mock_up/live-mobile/pemerintah/06-daya-dukung-lingkungan-viewport.png) · [PWA & konservasi](public/mock_up/live-mobile/pemerintah/07-pwa-konservasi-viewport.png) · [komunitas](public/mock_up/live-mobile/pemerintah/08-komunitas-stt-viewport.png) · [intervensi](public/mock_up/live-mobile/pemerintah/09-intervensi-viewport.png) · [dampak & SDGs](public/mock_up/live-mobile/pemerintah/10-dampak-sdgs-viewport.png) · [laporan](public/mock_up/live-mobile/pemerintah/11-pusat-laporan-viewport.png) · [operasional wisata](public/mock_up/live-mobile/pemerintah/12-operasional-pariwisata-viewport.png) · [pengaturan](public/mock_up/live-mobile/pemerintah/13-pengaturan-viewport.png) · [semua halaman dan tab operasional](public/mock_up/live-mobile/pemerintah/) |
| Pengelola | [ringkasan](public/mock_up/live-mobile/pengelola/00-ringkasan-viewport.png) · [validasi tiket](public/mock_up/live-mobile/pengelola/01-validasi-tiket-viewport.png) · [semua screenshot](public/mock_up/live-mobile/pengelola/) |
| Pengunjung | [beranda](public/mock_up/live-mobile/pengunjung/00-beranda-viewport.png) · [eksplorasi](public/mock_up/live-mobile/pengunjung/01-eksplorasi-viewport.png) · [detail destinasi](public/mock_up/live-mobile/pengunjung/02-detail-destinasi-kuta-viewport.png) · [pemesanan WISNUS](public/mock_up/live-mobile/pengunjung/03-pemesanan-wisnus-viewport.png) · [pemesanan WISMAN](public/mock_up/live-mobile/pengunjung/04-pemesanan-wisman-viewport.png) · [kalender WISNUS](public/mock_up/live-mobile/pengunjung/05-kalender-event-wisnus-viewport.png) · [kalender WISMAN](public/mock_up/live-mobile/pengunjung/06-kalender-event-wisman-viewport.png) · [profil dan reward](public/mock_up/live-mobile/pengunjung/07-profil-reward-viewport.png) · [riwayat tiket](public/mock_up/live-mobile/pengunjung/08-riwayat-tiket-viewport.png) · [semua screenshot](public/mock_up/live-mobile/pengunjung/) |

Versi berbingkai iPhone tersedia terpisah per role: [Publik](public/mock_up/live-mobile/bingkai/publik/) · [Pemerintah](public/mock_up/live-mobile/bingkai/pemerintah/) · [Pengelola](public/mock_up/live-mobile/bingkai/pengelola/) · [Pengunjung](public/mock_up/live-mobile/bingkai/pengunjung/).

Screenshot full-page menggunakan nama yang sama dengan akhiran `-full.png`;
screenshot viewport berakhiran `-viewport.png`. `/visitor/transactions`
mengarah ke bagian riwayat tiket di kalender event. Beberapa fitur operasional
membutuhkan koneksi Supabase; screenshot memperlihatkan kondisi aplikasi saat
data tersebut tidak tersedia.

### Mockup yang tersedia

Gambar berikut memakai tangkapan layar halaman SAGARA yang benar-benar dirender
oleh aplikasi lokal, lalu ditempatkan di dalam bingkai perangkat. Isi halaman
bukan ilustrasi atau rancangan ulang; data yang terlihat menggunakan mode demo.

<p align="center">
  <img src="public/mock_up/sagara-visitor-home.png" alt="Tangkapan layar aktual beranda Pengunjung SAGARA pada desktop dan ponsel" width="820">
</p>
<p align="center"><em>Tampilan aktual beranda Pengunjung SAGARA — mode demo, desktop dan mobile.</em></p>

Foto latar beranda: [Jatiluwih — Imacim / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jatiluwih_rice_terraces.jpg).

Setiap halaman pada daftar di bawah memiliki versi desktop dan ponsel. Layar
di dalam bingkai adalah tangkapan viewport dari halaman lokal yang sesuai;
bingkai laptop/ponsel di luarnya menggunakan sistem visual yang sama. Ini
bukan tangkapan situs produksi dan angka atau data dapat berbeda.

| Halaman | Desktop | Ponsel |
| --- | --- | --- |
| 00 — Beranda publik | [PNG](public/mock_up/dekstop/00-beranda-publik.png) | [PNG](public/mock_up/Handphone/00-beranda-publik.png) |
| 01 — Login | [PNG](public/mock_up/dekstop/01-login.png) | [PNG](public/mock_up/Handphone/01-login.png) |
| 02 — Ikhtisar eksekutif | [PNG](public/mock_up/dekstop/02-ikhtisar-eksekutif.png) | [PNG](public/mock_up/Handphone/02-ikhtisar-eksekutif.png) |
| 03 — Intelijen spasial | [PNG](public/mock_up/dekstop/03-intelijen-spasial.png) | [PNG](public/mock_up/Handphone/03-intelijen-spasial.png) |
| 04 — Pemerataan wilayah | [PNG](public/mock_up/dekstop/04-pemerataan-wilayah.png) | [PNG](public/mock_up/Handphone/04-pemerataan-wilayah.png) |
| 05 — Intelijen keputusan | [PNG](public/mock_up/dekstop/05-intelijen-keputusan.png) | [PNG](public/mock_up/Handphone/05-intelijen-keputusan.png) |
| 06 — Daya dukung lingkungan | [PNG](public/mock_up/dekstop/06-daya-dukung-lingkungan.png) | [PNG](public/mock_up/Handphone/06-daya-dukung-lingkungan.png) |
| 07 — PWA & konservasi | [PNG](public/mock_up/dekstop/07-pwa-konservasi.png) | [PNG](public/mock_up/Handphone/07-pwa-konservasi.png) |
| 08 — Komunitas & STT | [PNG](public/mock_up/dekstop/08-komunitas-stt.png) | [PNG](public/mock_up/Handphone/08-komunitas-stt.png) |
| 09 — Intervensi | [PNG](public/mock_up/dekstop/09-intervensi.png) | [PNG](public/mock_up/Handphone/09-intervensi.png) |
| 10 — Dampak & SDGs | [PNG](public/mock_up/dekstop/10-dampak-sdgs.png) | [PNG](public/mock_up/Handphone/10-dampak-sdgs.png) |
| 11 — Pusat laporan | [PNG](public/mock_up/dekstop/11-pusat-laporan.png) | [PNG](public/mock_up/Handphone/11-pusat-laporan.png) |
| 12 — Pengaturan | [PNG](public/mock_up/dekstop/12-pengaturan.png) | [PNG](public/mock_up/Handphone/12-pengaturan.png) |

Pratinjau dashboard umum: [desktop](public/mock_up/dekstop/mockup.png) ·
[ponsel](public/mock_up/Handphone/mockup.png).

### Mockup Pengelola dan Pengunjung

Setiap PNG mockup menggabungkan tangkapan viewport desktop dan ponsel dari
halaman lokal yang sama. Tautan layar penuh membuka screenshot panjang agar
bagian dan fitur di bawah lipatan juga terlihat.

| Role dan halaman | Mockup desktop + ponsel | Screenshot layar penuh |
| --- | --- | --- |
| Pengelola · Ringkasan | [PNG](public/mock_up/pengelola/00-ringkasan-mockup.png) | [Desktop](public/mock_up/pengelola/00-ringkasan-desktop-full.png) · [Ponsel](public/mock_up/pengelola/00-ringkasan-mobile-full.png) |
| Pengelola · Validasi tiket | [PNG](public/mock_up/pengelola/01-validasi-tiket-mockup.png) | [Desktop](public/mock_up/pengelola/01-validasi-tiket-desktop-full.png) · [Ponsel](public/mock_up/pengelola/01-validasi-tiket-mobile-full.png) |
| Pengunjung · Beranda | [PNG](public/mock_up/pengunjung/00-beranda-mockup.png) | [Desktop](public/mock_up/pengunjung/00-beranda-desktop-full.png) · [Ponsel](public/mock_up/pengunjung/00-beranda-mobile-full.png) |
| Pengunjung · Eksplorasi destinasi | [PNG](public/mock_up/pengunjung/01-eksplorasi-mockup.png) | [Desktop](public/mock_up/pengunjung/01-eksplorasi-desktop-full.png) · [Ponsel](public/mock_up/pengunjung/01-eksplorasi-mobile-full.png) |
| Pengunjung · Detail destinasi (Bedugul) | [PNG](public/mock_up/pengunjung/02-detail-destinasi-mockup.png) | [Desktop](public/mock_up/pengunjung/02-detail-destinasi-desktop-full.png) · [Ponsel](public/mock_up/pengunjung/02-detail-destinasi-mobile-full.png) |
| Pengunjung · Pemesanan WISNUS | [PNG](public/mock_up/pengunjung/03-pemesanan-mockup.png) | [Desktop](public/mock_up/pengunjung/03-pemesanan-desktop-full.png) · [Ponsel](public/mock_up/pengunjung/03-pemesanan-mobile-full.png) |
| Pengunjung · Pemesanan WISMAN dan unggah paspor | [PNG](public/mock_up/pengunjung/03-pemesanan-wisman-mockup.png) | [Desktop](public/mock_up/pengunjung/03-pemesanan-wisman-desktop-full.png) · [Ponsel](public/mock_up/pengunjung/03-pemesanan-wisman-mobile-full.png) |
| Pengunjung · Kalender, promo, harga tiket, dan riwayat | [PNG](public/mock_up/pengunjung/04-kalender-event-mockup.png) | [Desktop](public/mock_up/pengunjung/04-kalender-event-desktop-full.png) · [Ponsel](public/mock_up/pengunjung/04-kalender-event-mobile-full.png) |
| Pengunjung · Harga tiket WISMAN | [PNG](public/mock_up/pengunjung/04-kalender-event-wisman-mockup.png) | [Desktop](public/mock_up/pengunjung/04-kalender-event-wisman-desktop-full.png) · [Ponsel](public/mock_up/pengunjung/04-kalender-event-wisman-mobile-full.png) |
| Pengunjung · Profil dan reward | [PNG](public/mock_up/pengunjung/05-profil-reward-mockup.png) | [Desktop](public/mock_up/pengunjung/05-profil-reward-desktop-full.png) · [Ponsel](public/mock_up/pengunjung/05-profil-reward-mobile-full.png) |

Rute `/visitor/transactions` merupakan alias yang mengarah ke bagian **Tiket &
transaksi saya** di `/visitor/events#my-tickets`, bukan halaman terpisah.
Screenshot kalender memuat bagian riwayat tersebut. Saat tangkapan demo dibuat,
belum ada event atau promo aktif; riwayat transaksi dan poin menampilkan pesan
koneksi database. Kondisi kosong dan pesan ini berasal dari aplikasi, bukan
data mock yang direkayasa.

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

Status pembayaran baru berubah menjadi berhasil setelah notifikasi server
Midtrans tervalidasi.

```mermaid
%%{init: {"flowchart": {"curve": "stepAfter"}}}%%
flowchart TD
    A["Welcome SAGARA"] --> B["Login"]
    B --> C["Pilih role: Pengunjung"]
    C --> D["Beranda Pengunjung"]
    D --> E{"Pilih layanan"}
    E --> F["Cari destinasi"]
    E --> G["Lihat kalender event"]
    F --> H["Lihat detail destinasi"]
    G --> I["Pilih event"]
    H --> J["Pilih tanggal, jumlah, dan jenis tiket"]
    I --> J
    J --> K{"Kategori wisatawan"}
    K -->|WISNUS| L["Isi identitas dan NIK"]
    K -->|WISMAN| M["Isi data paspor dan unggah dokumen"]
    L --> N["Periksa harga, promo, poin, dan biaya"]
    M --> N
    N --> O["Pilih metode pembayaran"]
    O --> P["Bayar melalui Midtrans"]
    P --> Q{"Webhook mengonfirmasi pembayaran?"}
    Q -->|Belum| R["Status pembayaran menunggu"]
    R --> Q
    Q -->|Berhasil| S["Tiket digital dan QR tersedia"]
    S --> T["Tunjukkan QR saat kunjungan"]
    S --> U{"WISMAN?"}
    U -->|Ya| V["Opsi instalasi PWA tersedia"]
    V --> W{"Aktifkan notifikasi event?"}
    W -->|Ya| X["Izinkan notifikasi pada browser"]
    W -->|Tidak| Y["Lihat tiket dan profil"]
    U -->|Tidak| Y
    X --> Y
    Y --> D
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

```mermaid
%%{init: {"flowchart": {"curve": "stepAfter"}}}%%
flowchart TD
    A["Welcome SAGARA"] --> B["Login"]
    B --> C["Pilih role: Pemerintah"]
    C --> D["Dashboard Pemerintah"]
    D --> E{"Pilih modul"}
    E --> F["Analitik pariwisata Bali"]
    F --> F1["Peta spasial dan sebaran destinasi"]
    F --> F2["Pemerataan dan tekanan lingkungan"]
    F --> F3["Rekomendasi, intervensi, dan dampak"]
    F1 --> G["Tinjau informasi untuk mendukung keputusan"]
    F2 --> G
    F3 --> G
    G --> D
    E --> H["Operasional wisata"]
    H --> H1["Kelola katalog destinasi"]
    H --> H2["Kelola acara dan festival"]
    H --> H3["Atur harga tiket WISNUS dan WISMAN"]
    H --> H4["Pantau transaksi dan pembayaran"]
    H --> H5["Tinjau identitas wisatawan"]
    H --> H6["Laporan, kalender wisata, dan reward"]
    H1 --> I["Informasi tersedia untuk Pengunjung"]
    H2 --> I
    H3 --> I
    H4 --> D
    H5 --> D
    H6 --> D
    I --> D
    D --> J["Keluar"]
```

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

```mermaid
%%{init: {"flowchart": {"curve": "stepAfter"}}}%%
flowchart TD
    A["Welcome SAGARA"] --> B["Login"]
    B --> C["Pilih role: Pengelola Komunitas"]
    C --> D{"Akun disetujui?"}
    D -->|Belum| E["Menunggu persetujuan"]
    E --> D
    D -->|Sudah| F["Ruang kerja destinasi"]
    F --> G{"Pilih aktivitas"}
    G --> H["Lihat profil dan status komunitas"]
    G --> I["Lihat agenda kegiatan"]
    G --> J["Lihat daftar destinasi yang dikelola"]
    G --> K["Validasi tiket pengunjung"]
    K --> L["Masukkan kode tiket dari QR"]
    L --> M["Sistem memeriksa tiket"]
    M --> N{"Hasil pemeriksaan"}
    N -->|Valid| O["Tampilkan tiket valid"]
    N -->|Tidak valid| P["Tampilkan pesan tiket tidak valid"]
    H --> F
    I --> F
    J --> F
    O --> F
    P --> F
    F --> Q["Keluar"]
```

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
