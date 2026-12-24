# AGENT_DECISIONS.md — Log Keputusan & Implementasi Backend Pesona Kulon Progo

> **Aturan Penggunaan:** File ini bersifat **append-only**. Setiap AI agent (Fase 0, Track A, Track B) wajib menambahkan entri baru di bagian paling bawah setiap selesai mengambil keputusan teknis atau mengimplementasikan fitur, tanpa menghapus atau menimpa catatan agent lain.

---

## [2026-11-30 16:36] [Fase 0] — Inisialisasi Fondasi Bersama NestJS + Prisma + Shared Modules

- **Modul / File Terkait:**
  - Konfigurasi & tooling: `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `tsconfig.build.json`, `nest-cli.json`, `eslint.config.mjs`, `.gitignore`, `.env.example`, `docker-compose.yml`, `README.md`
  - Database & Seed: `prisma/schema.prisma`, `prisma/migrations/20261130090000_init_schema/migration.sql`, `prisma/migrations/migration_lock.toml`, `prisma/seed.ts`
  - Shared Infrastructure (`src/`): `config/*.ts`, `prisma/*`, `common/**`, `modules/mail/**`, `modules/storage/**`, `modules/audit/**`, `health.controller.ts`, `app.module.ts`, `main.ts`
- **Keputusan yang Diambil & Alasan:**
  1. **Pin Prisma ke `6.x` (`@prisma/client` & `prisma` `6.19.3`)**: Prisma 7 melakukan breaking change dengan menghapus `url = env("DATABASE_URL")` dari `schema.prisma`, sehingga versi dikunci ke `6.x` agar selaras dengan skema pada `BACKEND_REFERENCE.md`.
  2. **Approval build script pnpm di `pnpm-workspace.yaml`**: `pnpm` v12 memblokir postinstall native secara default (`sharp`, `argon2`, `@prisma/engines`), sehingga `onlyBuiltDependencies` ditempatkan di `pnpm-workspace.yaml` dan disetujui via `pnpm approve-builds`.
  3. **`tsconfig.json` (`strict: true`, `strictPropertyInitialization: false`)**: Mempertahankan type safety ketat (`strictNullChecks`, `noImplicitAny`) sambil memudahkan penulisan DTO `class-validator` tanpa boilerplate `!` di setiap properti.
  4. **Migrasi awal deterministik (`20261130090000_init_schema`)**: Karena kredensial PostgreSQL lokal pada environment ini berbeda dari default `.env.example` (`P1000`), SQL migrasi awal di-generate secara deterministik via `prisma migrate diff` (UTF-8 tanpa BOM) agar setiap developer tinggal menyesuaikan `DATABASE_URL` di `.env` lalu menjalankan `pnpm db:migrate && pnpm db:seed`.
  5. **Anchor komentar di `src/app.module.ts`**: Menyediakan blok `// --- TRACK A MODULES ---` dan `// --- TRACK B MODULES ---` terpisah untuk mencegah merge conflict saat Track A dan Track B mendaftarkan modul masing-masing.
- **Ringkasan Implementasi:**
  - **Prisma Schema & Seed:** 7 enums dan 17 model sesuai ERD; `seed.ts` idempotent untuk `SUPER_ADMIN` awal (Argon2id), 10 master `Facility`, dan 8 `Destination` teretribusi berstatus `DRAFT` (`FR-H8`).
  - **Shared Contracts (`src/common`):**
    - `AppException` & `ErrorCode` enum, `HttpExceptionFilter` (menangani `AppException`, `ValidationPipe` `fieldErrors`, `ThrottlerException`, dan `PrismaClientKnownRequestError` `P2002`/`P2025` tanpa stack trace leakage).
    - `ResponseTransformInterceptor` dengan `serializePayload()` yang otomatis mengonversi `BigInt` → `string` dan `Prisma.Decimal` → `number`.
    - Global guards di `AppModule`: `ThrottlerGuard` (`120 req/menit/IP`), `JwtAuthGuard` (wajib `purpose === 'ADMIN_ACCESS'` & mengecek `AdminSession` aktif + `isActive`), dan `RolesGuard` (`@Roles(...)`).
    - Decorators (`@Public()`, `@Roles(...)`, `@CurrentUser()`, `@SkipEnvelope()`) dan utilitas (`PaginationQueryDto`, `getPaginationParams`, `buildPaginationMeta`, `slugify`, `generateUniqueSlug`).
  - **Global Modules:**
    - `MailModule` (`MailService` dengan adapter `console` | `smtp` | `resend` berbasis `MAIL_DRIVER`).
    - `StorageModule` (`StorageService`: validasi ekstensi + MIME + magic bytes JPG/PNG/WebP, batas 5 MB, stripping EXIF/GPS + konversi `sharp` ke `display.webp` max 1920px & `thumb.webp` max 480px, serta `getStorageQuotaSummary()`).
    - `AuditModule` (`AuditService.log(input, tx?)` mendukung transaksi Prisma).
  - **Bootstrap (`main.ts`) & Health:** Global prefix `/api/v1`, `helmet` (`crossOriginResourcePolicy: cross-origin`), `cookieParser`, CORS dengan `credentials: true`, static serving `/uploads/` (`nosniff`), Swagger UI `/api/docs`, dan `@Public() GET /api/v1/health`.
- **Dampak ke Track Lain / Frontend:**
  - Track A & Track B langsung mengimpor shared contract dari `src/common` (`../../common` atau `@/common`), `PrismaService`, `MailService`, `StorageService`, dan `AuditService` tanpa perlu mendaftarkan module global tersebut lagi.
  - Untuk endpoint admin yang membutuhkan rate limit lebih ketat (seperti `/admin/auth/login`, `/verify-otp`, `/resend-otp`), Track A cukup memasang decorator `@Throttle(...)` di method controller terkait untuk meng-override batas global `120/menit`.
  - Developer wajib menyesuaikan `DATABASE_URL` pada `backend/.env` lalu menjalankan `pnpm db:migrate` dan `pnpm db:seed` sebelum menjalankan server lokal.
- **Verifikasi:**
  - `npx prisma validate` → valid.
  - `npx prisma generate` → Prisma Client `v6.19.3` ter-generate, `argon2` & `sharp` termuat normal.
  - `pnpm run typecheck` (`tsc --noEmit`) → lulus (0 errors).
  - `pnpm run lint` (`eslint "{src,prisma}/**/*.ts"`) → lulus (0 errors, 0 warnings).
  - `pnpm run build` (`nest build`) → lulus (`dist/main.js` ter-build).
  - Smoke test `dist/app.module.js` dengan mocked `PrismaService`: `serializePayload` (`BigInt` → string `"7450000000"`), `slugify`, DI container init, dan `GET /api/v1/health` mengembalikan `200` dengan envelope `{"success":true,"message":"OK","data":{"status":"ok","service":"pesona-kp-backend","database":"connected",...}}`.

---

## [2026-12-24 12:00] [Track B] — Implementasi Modul Master Facilities

- **Modul / File Terkait:**
  - `src/modules/facilities/dto/query-facilities.dto.ts`
  - `src/modules/facilities/dto/create-facility.dto.ts`
  - `src/modules/facilities/dto/update-facility.dto.ts`
  - `src/modules/facilities/facilities.service.ts`
  - `src/modules/facilities/facilities.controller.ts`
  - `src/modules/facilities/facilities.module.ts`
  - `src/app.module.ts` (registrasi pada blok `TRACK B MODULES`)
- **Keputusan yang Diambil & Alasan:**
  1. **Menambahkan endpoint `PATCH /api/v1/admin/facilities/:id`**: Spesifikasi awal hanya mencantumkan `GET`, `POST`, dan `DELETE`; `PATCH` ditambahkan agar admin dapat memperbaiki typo `name`, `slug`, `iconKey`, atau `sortOrder` tanpa hapus-buat ulang. Menggunakan `PartialType` dari `@nestjs/swagger` (tanpa menambah dependency `@nestjs/mapped-types`).
  2. **Proteksi `DELETE` dengan `409 CONFLICT`**: Walaupun skema Prisma menggunakan `onDelete: Cascade` pada `DestinationFacility`, penghapusan fasilitas yang masih terhubung ke destinasi ditolak `409` dengan pesan jumlah destinasi terkait untuk mencegah kehilangan relasi data secara tidak sengaja.
  3. **Auto-generate `slug` & default `sortOrder`**: Pada `POST`, `slug` kosong di-generate unik via `generateUniqueSlug()` (maks. 80 karakter), sedangkan `slug` eksplisit dinormalisasi via `slugify()` dan ditolak `409` (`fieldErrors.slug`) jika duplikat. Jika `sortOrder` kosong, nilainya otomatis `MAX(sortOrder) + 1`. Pada `PATCH`, `slug` tidak berubah otomatis ketika `name` diedit.
  4. **Output `GET /admin/facilities`**: Non-paginasi (master data kecil), terurut `sortOrder ASC, name ASC`, mendukung filter opsional `?q=` (case-insensitive pada `name`/`slug`/`iconKey`), serta menyertakan `destinationCount`.
  5. **Konvensi `AuditLog` Track B**: Menetapkan `entityType` berformat `UPPER_SNAKE_CASE` (`'FACILITY'`, selanjutnya `'DESTINATION'`, `'TOUR_PACKAGE'`, `'TOURISM_VILLAGE'`), dicatat secara transaksional (`$transaction`) untuk aksi `CREATE`, `UPDATE`, dan `DELETE` dengan `changes` (`before`/`after`), `ipAddress`, dan `userAgent`.
- **Ringkasan Implementasi:**
  - `FacilitiesModule` diekspor bersama `FacilitiesService` (siap dipakai modul `destinations` bila diperlukan) dan didaftarkan pada blok `TRACK B MODULES` di `src/app.module.ts`.
  - Seluruh endpoint dilindungi `@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)` dengan validasi `:id` menggunakan `ParseUUIDPipe`, serta relative imports mengikuti konvensi Fase 0.
- **Dampak ke Track Lain / Frontend:**
  - Track A (`audit-logs`): gunakan nilai `entityType: 'FACILITY'` saat memfilter/menampilkan log modul fasilitas.
  - Frontend CMS: dapat memanfaatkan `PATCH /api/v1/admin/facilities/:id`, filter `?q=`, serta field `destinationCount` untuk menonaktifkan atau memberi peringatan sebelum tombol hapus ditekan.
- **Verifikasi:**
  - `tsc --noEmit` (`typecheck`) → lulus (0 error).
  - `eslint "{src,prisma}/**/*.ts"` (`lint`) → lulus (0 error, 0 warning).
  - `nest build` (`build`) → lulus (`dist/main.js` terkompilasi).
  - Verifikasi end-to-end terhadap PostgreSQL Docker lokal + `node dist/main.js` → 10/10 skenario lulus (`401` tanpa token, `200` 10 data seed terurut, filter `?q=parkir`, `201` auto-slug & `sortOrder=11`, `409` slug duplikat + `fieldErrors.slug`, `200` `PATCH` dengan `slug` tetap, `409` `DELETE` saat terhubung destinasi, `200` `DELETE` setelah lepas relasi, 3 baris `audit_logs` `CREATE`/`UPDATE`/`DELETE`, dan seluruh route tampil di `/api/docs-json`). Seluruh data uji coba telah dibersihkan.
