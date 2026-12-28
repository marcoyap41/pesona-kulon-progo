# Pesona Kulon Progo — Backend API & CMS

Backend REST API untuk platform **Pesona Kulon Progo** (Dinas Pariwisata Kabupaten Kulon Progo), dibangun dengan **NestJS 11**, **PostgreSQL 16+**, dan **Prisma ORM**.

> **Wajib dibaca oleh seluruh developer & AI agent:**
> - Spesifikasi sistem, ERD, kontrak API, dan pembagian kerja: [BACKEND_REFERENCE.md](./BACKEND_REFERENCE.md)
> - Log keputusan teknis & implementasi (append-only): [AGENT_DECISIONS.md](./AGENT_DECISIONS.md)

---

## 1. Prasyarat Lingkungan

- **Node.js** `>= 20 LTS` & **pnpm**
- **PostgreSQL** `>= 16` (lokal atau via Docker `docker compose up -d`)

---

## 2. Setup Awal Lokal

```bash
# 1. Masuk ke folder backend
cd backend

# 2. Salin konfigurasi environment
cp .env.example .env
# (Sesuaikan DATABASE_URL dan kredensial SMTP/Resend pada .env)

# 3. Install dependencies
pnpm install

# 4. Generate Prisma Client
pnpm prisma:generate

# 5. Jalankan migrasi database & seed data awal
pnpm db:migrate
pnpm db:seed

# 6. Jalankan server development
pnpm start:dev
```

Server aktif di:
- **API Base URL:** `http://localhost:4000/api/v1`
- **Health Check:** `http://localhost:4000/api/v1/health`
- **Swagger UI (non-prod):** `http://localhost:4000/api/docs`

---

## 3. Menjalankan Backend dengan Docker Compose (Rekomendasi Tim)

Seluruh stack backend (**PostgreSQL 16 + Mailpit + NestJS API**) dapat dijalankan langsung dengan Docker tanpa perlu setup Node/`pnpm` lokal:

```bash
cd backend
cp .env.example .env   # opsional, untuk kustomisasi secret/driver email
docker compose up -d --build
```

Entrypoint container `backend` otomatis menjalankan `prisma migrate deploy` saat startup. Untuk mengisi data awal (`Super Admin`, `10 Facilities`, `8 Destinasi DRAFT`) pertama kali:

```bash
docker compose exec backend pnpm db:seed
```

Layanan aktif di:
- **Backend API:** `http://localhost:4000/api/v1` (Health: `/api/v1/health`, Swagger: `http://localhost:4000/api/docs`)
- **PostgreSQL:** `localhost:5432` (`user: postgres`, `pass: postgres`, `db: pesona_kp`)
- **Mailpit SMTP:** `localhost:1025` | **Web Inbox:** `http://localhost:8025` (set `MAIL_DRIVER=smtp` di `.env` agar email OTP Track A tertangkap di Mailpit)
- **File Upload Persisten:** disimpan pada Docker volume `pesona_kp_uploads` (`/app/storage/uploads`)

> **Mode development hot-reload di host (`pnpm start:dev`):** jika sedang aktif ngoding di host dan hanya butuh database + Mailpit dari Docker, jalankan:
> ```bash
> docker compose up -d postgres mailpit
> ```

---

## 4. Script Penting

| Perintah | Fungsi |
| :--- | :--- |
| `pnpm start:dev` | Menjalankan server NestJS mode watch |
| `pnpm typecheck` | Verifikasi tipe TypeScript (`tsc --noEmit`) |
| `pnpm lint` | Menjalankan ESLint pada `src/` dan `prisma/` |
| `pnpm build` | Build production ke `dist/` |
| `pnpm prisma:generate` | Generate ulang `@prisma/client` |
| `pnpm db:migrate` | Terapkan migrasi (`prisma migrate deploy`) |
| `pnpm db:migrate:dev` | Buat migrasi baru saat development (`prisma migrate dev`) |
| `pnpm db:seed` | Jalankan seed (`Super Admin`, `10 Facilities`, `8 Destinasi DRAFT`) |

---

## 5. Alur Kerja Paralel (Track A & Track B)

Setelah **Fase 0** terpasang di branch utama:
- **Track A** (`auth`, `users`, `audit`, `gallery`, `statistics`, `dashboard`): buat branch mis. `feat/track-a-...`, registrasikan modul di blok `// --- TRACK A MODULES ---` pada `src/app.module.ts`.
- **Track B** (`facilities`, `destinations`, `tour-packages`, `tourism-villages`, `public`): buat branch mis. `feat/track-b-...`, registrasikan modul di blok `// --- TRACK B MODULES ---` pada `src/app.module.ts`.
- **Catatan Kolaborasi:** Jangan mengubah `prisma/schema.prisma` atau `src/common/` secara sepihak tanpa sinkronisasi, dan catat setiap keputusan teknis baru secara append-only ke [AGENT_DECISIONS.md](./AGENT_DECISIONS.md).
