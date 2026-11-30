# Sistem Kasir Warkop

Aplikasi kasir dan pencatatan keuangan untuk Warkop Pak Haji. Satu backend Laravel menyediakan API untuk aplikasi kasir React dan halaman pemesanan pelanggan lewat QR meja. Pembayaran pesanan QR menggunakan Midtrans Snap; pesanan hanya dicatat sebagai transaksi setelah status pembayaran terverifikasi.

## Analisis proyek saat ini

Proyek ini merupakan aplikasi monolitik Laravel 12 dengan frontend React, TypeScript, dan Vite yang source-nya berada di `frontend/`. Hasil build frontend diletakkan di `public/app/` dan dimuat pada URL `/app`. Route web Laravel juga menyediakan login crew dan dashboard owner berbasis Blade.

Implementasi yang tersedia:

- Login owner/kasir dan autentikasi API menggunakan Laravel Sanctum.
- POS: pilih menu, kategori, keranjang, catatan item, pembayaran tunai/QRIS/transfer/bon, kembalian, struk, dan riwayat transaksi.
- Keuangan: pencatatan pengeluaran, daftar bon, pembayaran bon, serta buka/tutup shift.
- Owner: pengelolaan menu, pengguna, meja, QR meja, dashboard ringkasan, dan transaksi.
- Pemesanan QR publik tanpa akun: menu aktif, keranjang, catatan, nama opsional, meja terisi dari QR, pembayaran Midtrans, serta halaman status pesanan.
- Antrean pesanan QR untuk crew; status pesanan dapat dilanjutkan dari dibayar ke diproses, siap, lalu selesai. Antrean diperbarui berkala dengan polling.
- Penyimpanan nominal dalam integer rupiah dan snapshot harga/nama menu pada item transaksi.

README bawaan Laravel dan dokumen rancangan lama tidak sepenuhnya menggambarkan kode saat ini. Fitur yang direncanakan namun belum diimplementasikan secara penuh termasuk mode offline/PWA, sinkronisasi offline, pembaruan pesanan realtime berbasis WebSocket, serta ekspor laporan Excel/PDF. Status pelanggan otomatis diperbarui saat menunggu pembayaran; untuk melihat perubahan status dapur setelah dibayar, pelanggan dapat memuat ulang halaman status.

## Teknologi

- PHP 8.2+, Laravel 12, Laravel Sanctum
- PostgreSQL atau MySQL (SQLite tersedia untuk pengembangan sesuai konfigurasi Laravel)
- Node.js dan npm
- React 19, TypeScript, Vite, React Router, TanStack Query, Zustand
- Midtrans Snap untuk checkout pesanan QR meja

## Persiapan lokal

Pastikan PHP, Composer, Node.js/npm, dan database sudah terpasang. Buat database kosong, lalu dari root proyek:

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Atur `.env` sesuai database yang digunakan. Contoh PostgreSQL:

```dotenv
DB_CONNECTION=sesuai database kalian
DB_HOST=127.0.0.1
DB_PORT=sesuaikan
DB_DATABASE=sesuaikan
DB_USERNAME=sesuaikan
DB_PASSWORD=sesuaikan dengan password database kalian
```

Atur `FRONTEND_URL` agar sesuai alamat aplikasi. Untuk akses dari browser di laptop yang sama:

```dotenv
APP_URL=http://127.0.0.1:8000
FRONTEND_URL=http://127.0.0.1:8000/app
```

Seeder membuat akun demo dan data menu/kategori awal. Jalankan hanya pada database pengembangan yang masih kosong:

```bash
php artisan migrate --seed
```

Kredensial demo dari seeder:

| Peran | Username | Password |
|---|---|---|
| Owner | `owner` | `owner123` |
| Kasir | `cashier` | `cashier123` |

Segera ganti atau hapus akun demo sebelum aplikasi digunakan dengan data nyata. Seeder user bukan idempoten dan jangan dijalankan berulang pada database yang sudah berisi akun.

## Build dan jalankan

Build aplikasi React:

```bash
cd frontend
npm install
npm run build
cd ..
```

Build menghasilkan asset di `public/app/`. Jalankan aplikasi:

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

Buka `http://127.0.0.1:8000/login`. Jika mengubah kode frontend, jalankan kembali `npm run build` agar file `public/app/` ikut diperbarui.

Untuk membuka dari ponsel pada Wi-Fi yang sama, jalankan server dengan `--host=0.0.0.0`, kemudian gunakan IP LAN laptop (bukan `127.0.0.1`) di browser ponsel. Contoh: `http://192.168.1.10:8000`. Pastikan firewall mengizinkan koneksi lokal.

## Konfigurasi Midtrans Sandbox

Fitur pesanan QR memakai Snap Redirect. Kredensial diambil dari **Sandbox** Midtrans Merchant Administration Portal → **Settings → Access Keys**. Buat Server Key dengan izin **Snap Checkout: Write** (aplikasi membuat transaksi) dan **Core API: Read** (aplikasi memeriksa status). Gunakan Signature Secret Key Sandbox terpisah untuk memverifikasi notifikasi.

Isi `.env` di root proyek:

```dotenv
MIDTRANS_SERVER_KEY=SB-Mid-server-isi_dengan_server_key_sandbox
MIDTRANS_SIGNATURE_KEY=isi_dengan_signature_secret_key_sandbox
MIDTRANS_IS_PRODUCTION=false
```

Jangan menggunakan Client Key sebagai Server Key. Jangan menaruh key di kode frontend, commit, tangkapan layar, atau chat. Setelah menyimpan `.env`:

```bash
php artisan config:clear
```

Hentikan lalu mulai ulang server Laravel. Untuk menerima notifikasi pembayaran, atur **Payment Notification URL** di dashboard Midtrans Sandbox menuju:

```text
https://domain-publik-anda/api/public/midtrans/notification
```

URL `localhost` atau `127.0.0.1` tidak dapat diakses oleh server Midtrans; gunakan domain publik HTTPS atau tunnel yang aktif. Ketika pengembangan lokal tanpa webhook, halaman status mencoba memeriksa status melalui Core API. Layanan tersebut tetap harus dapat menjangkau Midtrans.

Pesanan QR kedaluwarsa setelah 15 menit. Setelah pembayaran sukses terverifikasi, aplikasi membuat transaksi dengan metode `midtrans`, menyimpan nama meja, dan menampilkan pesanan pada antrean crew.

## Alur penggunaan

1. Login sebagai owner dan buka **Meja & QR pesanan**.
2. Tambahkan meja, lalu cetak QR atau salin link meja.
3. Pelanggan scan QR, pilih menu, dan kirim pesanan. Nomor meja ditentukan oleh token QR.
4. Pelanggan membayar pada halaman Midtrans. Sesudah sukses, status pesanan dan transaksi diperbarui oleh backend.
5. Kasir/crew membuka **Pesanan QR**, lalu menandai pesanan mulai diproses, siap diantar, dan selesai.

Pemilik dapat membuat ulang token meja; QR lama akan langsung tidak berlaku. Link QR dibuat berdasarkan alamat browser yang sedang membuka panel, jadi saat menyiapkan QR untuk penggunaan pelanggan pastikan panel dibuka dari domain/IP yang memang bisa dijangkau perangkat pelanggan.

## Route aplikasi penting

| URL | Akses | Kegunaan |
|---|---|---|
| `/login` | Crew | Login owner/kasir |
| `/app` | Crew | POS atau panel owner |
| `/app/owner/tables` | Owner | Kelola meja dan QR |
| `/app/orders` | Crew | Antrean pesanan QR |
| `/app/m/{token}` | Publik | Menu, pesan, dan checkout dari QR meja |
| `/app/pesanan/{code}` | Publik | Lihat status pesanan |
| `/owner` | Owner | Dashboard owner berbasis Laravel |

API crew berada di `/api/v1/*` dan memerlukan autentikasi. API pelanggan berada di `/api/public/*`; endpoint publik untuk meja, pesanan, status, dan notifikasi Midtrans didefinisikan di `routes/api.php`.

## Perintah pengembangan

```bash
# Daftar route
php artisan route:list

# Jalankan test backend yang tersedia
php artisan test

# Build/typecheck frontend
cd frontend
npm run build
npm run lint
```

Tidak ada script test frontend pada `frontend/package.json` saat ini.

## Catatan keamanan dan operasional

- `.env` dan seluruh kredensial Midtrans bersifat rahasia; jangan commit atau bagikan.
- Gunakan key Sandbox hanya untuk pengujian. Jangan set `MIDTRANS_IS_PRODUCTION=true` sampai key Production dan endpoint Production memang siap.
- Jangan menganggap URL callback browser sebagai bukti pembayaran. Backend mengandalkan validasi notifikasi Midtrans dan pemeriksaan status server-side.
- Data nominal disimpan sebagai integer rupiah; jangan mengirim nominal yang dihitung browser sebagai sumber kebenaran.
- Backup database sebelum deploy atau menjalankan migrasi pada database yang berisi data penting.
