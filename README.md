# Website Company Profile YoungYummi (Next.js + Prisma + PostgreSQL + Supabase)

Aplikasi web resmi **Company Profile YoungYummi** (Fase 1) dibangun menggunakan **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Prisma ORM + PostgreSQL**, serta **Supabase Storage**, siap deploy ke **Vercel**.

## Fitur Fase 1

- **5 Halaman Company Profile Responsif (Desktop & Mobile 1:1 sesuai desain v2)**:
  - `/` — Beranda (Hero, Produk Dhedimsum, Sertifikat Halal, Cara Pesan, Contoh Testimoni, Peluang Kemitraan, FAQ ringkas, Footer)
  - `/tentang-kami` — Tentang Kami (Hero dapur, Cerita Kami, 5 Nilai Kami, Komitmen Kami, Kemitraan, Media Sosial & Kontak)
  - `/produk` — Katalog Dhedimsum live dari PostgreSQL (`Dimsum Kukus`, `Dimsum Goreng Keju Lumer`, `Dimsum Kuah Keju Creamy`) tanpa simulasi DheChili
  - `/cara-pesan` — 4 langkah pemesanan, informasi pre-order H-1 & kurir, lokasi pengambilan Bojongsoang + Google Maps
  - `/faq` — 8 tanya jawab dari PostgreSQL dengan 4 filter topik (`Semua`, `Pesanan`, `Produk`, `Pengiriman`)
- **Alur Checkout Opsi B (6 State Interaktif)**:
  - Keranjang kosong → Keranjang terisi (`- / +` porsi & hapus) → Tambah produk inline → Detail pesanan (nama, tanggal min H-1, jam operasional, catatan) → Tinjau pesanan → Lanjut ke WhatsApp (`wa.me/6289629566759`)
- **Modal Sertifikat Halal** dengan pratinjau Sertifikat & Lampiran Daftar Produk + zoom.
- **API Publik**:
  - `GET /api/public/catalog` — Produk aktif, pengaturan toko, dan FAQ dari PostgreSQL.
  - `POST /api/public/analytics` — Pencatatan event pengunjung (`PAGE_VIEW`, `MENU_VIEW`, `PRODUCT_SELECT`, `WHATSAPP_CHECKOUT`) untuk Admin Dashboard Fase 2.

---

## Menjalankan di Lokal (Laragon PostgreSQL)

1. Pastikan layanan **PostgreSQL** di Laragon aktif (`127.0.0.1:5432`) dan database `youngyummi_db` sudah tersedia.
2. Salin `.env.example` ke `.env` (sudah tersedia untuk pengembangan lokal):
   ```env
   DATABASE_URL="postgresql://postgres@127.0.0.1:5432/youngyummi_db?schema=public"
   DIRECT_URL="postgresql://postgres@127.0.0.1:5432/youngyummi_db?schema=public"
   ```
3. Pasang dependensi, jalankan migrasi, dan isi data awal:
   ```bash
   npm install
   npx prisma migrate dev
   npm run db:seed
   ```
4. Jalankan server lokal:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

---

## Deploy Production ke Vercel + Supabase

### 1. Siapkan Supabase (PostgreSQL & Storage)
1. Buat project baru di [Supabase](https://supabase.com/).
2. Buka **Project Settings → Database → Connection String (URI)** dan salin dua URL:
   - **Transaction Pooler (port `6543`, tambahkan `?pgbouncer=true`)** → simpan sebagai `DATABASE_URL`.
   - **Direct Connection (port `5432`)** → simpan sebagai `DIRECT_URL`.
3. Buka **Storage → Buckets → New bucket**, buat bucket baru:
   - **Bucket name**: `youngyummi-media`
   - **Public bucket**: **ON**
   - **Restrict file size**: **ON** → `3 MB`
   - **Restrict MIME types**: **ON** → `image/jpeg, image/png, image/webp`
   - **Object versioning**: **OFF**
   - *(Tidak perlu membuka policy RLS `INSERT`/`UPDATE`/`DELETE` publik — upload memakai **Direct Signed Upload URL** yang diterbitkan server lewat `src/lib/storage.ts` dan diunggah langsung dari browser lewat `src/lib/upload-client.ts`.)*
4. Buka **Project Settings → API**, salin:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

### 2. Jalankan Migrasi & Seed ke Database Supabase
Dari terminal lokal (menggunakan `DATABASE_URL` & `DIRECT_URL` Supabase):
```bash
npx prisma migrate deploy
npm run db:seed
```

### 3. Deploy di Vercel
1. Hubungkan repositori ini ke [Vercel](https://vercel.com/).
2. Masukkan seluruh Environment Variables di **Project Settings → Environment Variables**:
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET=youngyummi-media`
   - `NEXT_PUBLIC_SITE_URL=https://domain-anda.vercel.app`
3. Build command default (`npm run build`) otomatis menjalankan `prisma generate && next build`.
