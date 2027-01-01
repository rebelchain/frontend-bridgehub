# BridgeHub Spaces frontend

[English version](README.en.md)

Aplikasi web untuk platform booking dan manajemen coworking space **BridgeHub Spaces**. Dibangun menggunakan React 19, Vite, Tailwind CSS, dan Axios dengan sistem desain arsitektural editorial Rectanc.

- **Aplikasi live:** `https://bridgehub-space.vercel.app`
- **Backend API:** `https://bridgehubspaces.duckdns.org/v1`

## Fitur utama

- **Portal berbasis role:** Alur terpisah untuk `CUSTOMER`, `VENDOR`, dan `ADMIN`.
- **Single-flight refresh token rotation:** Interceptor Axios mengantrekan request 401 paralel saat refresh token berlangsung, sehingga request bersamaan tidak memicu *false-positive reuse detection* di backend.
- **Katalog dan filter lengkap:** Pencarian nama atau alamat space, filter rentang harga, kapasitas, fasilitas, sorting, dan pagination.
- **Pemilih slot jam interaktif:** Menampilkan ketersediaan jam real-time (`AVAILABLE`, `BOOKED`, `PAST`) per tanggal, mendukung pemilihan beberapa jam berurutan, dan membuat hold `PENDING_PAYMENT` selama 15 menit.
- **Simulasi pembayaran checkout:** Penyelesaian pembayaran 1 klik (`POST /v1/payments/:paymentId/simulate`) yang otomatis mengubah status reservasi menjadi `CONFIRMED`, serta fitur pembatalan Customer untuk booking yang belum dibayar.
- **Dashboard Vendor:** Terisolasi ke `/v1/spaces/mine`, menampilkan KPI revenue dan booking khusus vendor, status persetujuan (`PENDING`, `APPROVED`, `REJECTED` beserta alasan), dan pilihan foto space AI.
- **Moderasi Admin dan audit logs:** Ringkasan KPI platform, tampilan live security audit logs (`/v1/audit-logs`), antrean approval space (`Approve`, `Reject`, `Take Down`), manajemen master fasilitas, dan direktori pengguna.

## Tech stack

- **Framework:** React 19 + Vite 8 + React Router 7
- **Styling:** Tailwind CSS 3 + Plus Jakarta Sans (geometri square editorial)
- **Ikon:** Lucide React
- **HTTP client:** Axios dengan single-flight refresh queue
- **Deployment:** Vercel

## Pengembangan lokal

```bash
git clone https://github.com/rebelchain/frontend-bridgehub.git
cd frontend-bridgehub
npm install
cp .env.example .env
```

Atur `VITE_API_URL` di file `.env`:

```env
VITE_API_URL=http://localhost:5000/v1
```

Untuk production di Vercel, atur environment variable `VITE_API_URL=https://bridgehubspaces.duckdns.org/v1`.

Jalankan server dev, build production, dan lint:

```bash
npm run dev
npm run build
npm run lint
```

## Panduan testing end-to-end

Gunakan akun seed dari backend untuk menguji ketiga role:

| Role | Email | Password default |
| :--- | :--- | :--- |
| `ADMIN` | `admin@bridgehub.id` | `Admin1234!` |
| `VENDOR` | `vendor@bridgehub.id` | `Vendor1234!` |
| `CUSTOMER` | `customer@bridgehub.id` | `Customer1234!` |

1. **Alur Vendor:** Login sebagai Vendor, tambahkan space baru di **My Spaces** (otomatis berstatus `PENDING REVIEW`), lalu pastikan space tersebut belum muncul di **Catalog** publik.
2. **Alur Admin:** Login sebagai Admin, buka **Moderation**, setujui space yang pending (atau tolak dengan alasan), lalu cek **Overview** untuk melihat KPI global dan live **Audit Logs**.
3. **Alur Customer:** Login sebagai Customer, buka space yang sudah disetujui dari **Catalog**, pilih tanggal dan slot jam berurutan, klik **Reserve & Hold Slot (15 Min)**, lalu klik **Simulate Pay Now (Auto-Confirm)** (atau tes pembatalan booking belum dibayar dari **My Bookings**).
