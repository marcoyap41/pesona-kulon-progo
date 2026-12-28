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

---

## [2026-12-24 12:10] [Track B] — Implementasi Modul Destinations (Public & Admin CMS)

- **Modul / File Terkait:**
  - `src/modules/destinations/dto/destination-dto.transforms.ts`
  - `src/modules/destinations/dto/query-public-destinations.dto.ts`
  - `src/modules/destinations/dto/query-admin-destinations.dto.ts`
  - `src/modules/destinations/dto/destination-activity.dto.ts`
  - `src/modules/destinations/dto/create-destination.dto.ts`
  - `src/modules/destinations/dto/update-destination.dto.ts`
  - `src/modules/destinations/dto/update-destination-status.dto.ts`
  - `src/modules/destinations/destinations.mapper.ts`
  - `src/modules/destinations/destinations.service.ts`
  - `src/modules/destinations/public-destinations.controller.ts`
  - `src/modules/destinations/admin-destinations.controller.ts`
  - `src/modules/destinations/destinations.module.ts`
  - `src/app.module.ts` (registrasi pada blok `TRACK B MODULES`)
- **Keputusan yang Diambil & Alasan:**
  1. **Posisi `summary` pada `GET /admin/destinations`**: Diletakkan pada `meta.summary` (`{ total, published, needsUpdate }`, dihitung global tanpa terpengaruh filter) agar `data` di seluruh endpoint paginated tetap konsisten berupa array item.
  2. **Safeguard `class-transformer` untuk Nullable Number & Query Boolean**: Karena global `ValidationPipe` mengaktifkan `enableImplicitConversion: true`, helper `destination-dto.transforms.ts` membaca raw value dari `obj[key]` agar `null` pada field numerik opsional (mis. `ticketDomesticIdr: null`) tetap `null` (tidak berubah menjadi `0`, memenuhi `FR-C2`), dan query `?isRetribution=false` / `?needsUpdate=false` tetap `false`.
  3. **Strategi `PUT` & Relasi Nested**: Field `undefined` tidak diubah, `null` mengosongkan kolom; `facilityIds[]` divalidasi & di-sync penuh; `activities[]` di-sync-upsert dalam `$transaction` dengan validasi kepemilikan `activity.id`; seluruh `coverAssetId` dan `activities[].imageAssetId` divalidasi eksistensinya sebelum simpan.
  4. **Auto-code, Immutability `slug`, & Lifecycle Status**: `code` otomatis mengambil nilai maksimum pola `KP-DST-(\d+)` + 1 (`KP-DST-009`, dst.); `slug` tidak berubah otomatis saat `name` diedit pada `PUT` demi menjaga kestabilan URL SEO; `publishedAt` di-set sekali saat pertama kali berstatus `PUBLISHED`; `needsUpdate` hanya berubah bila dikirim eksplisit.
  5. **Cleanup `MediaAsset` Yatim saat `DELETE`**: Setelah transaksi hapus destinasi + audit log sukses, seluruh `MediaAsset` terkait yang tidak lagi direferensikan oleh 6 relasi (`destinationCovers`, `activityImages`, `packageCovers`, `itineraryImages`, `villageCovers`, `galleryItems`) dihapus dari `media_assets` serta file `.webp`-nya dibersihkan via `StorageService.deleteByStorageKey()`.
  6. **Kontrak Detail Publik (`GET /public/destinations/:slug`)**: Otomatis membangun `directionsUrl`, `whatsappUrl`, `latestVisitSummary` (`hasData: false` jika belum ada statistik `PUBLIC`, atau periode bahasa Indonesia + disclaimer non-realtime), `gallery` (`isPublic: true`), `relatedPackages` (`PUBLISHED`), serta `seo.structuredData` (`schema.org/TouristAttraction`). Seluruh URL input dibatasi protokol `http`/`https` (`NFR-7`).
- **Ringkasan Implementasi:**
  - 2 endpoint publik (`GET /api/v1/public/destinations`, `GET /api/v1/public/destinations/:slug`) dengan `@Public()`.
  - 7 endpoint admin (`GET /`, `GET /:id/delete-impact`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id/status`, `DELETE /:id`) pada `/api/v1/admin/destinations` dengan `@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)` dan pencatatan `AuditLog` (`entityType: 'DESTINATION'`, aksi `CREATE`/`UPDATE`/`STATUS_CHANGE`/`DELETE`).
  - `DestinationsModule` mengekspor `DestinationsService` untuk kebutuhan modul `public` aggregator.
- **Dampak ke Track Lain / Frontend:**
  - Track A (`audit-logs`): gunakan `entityType: 'DESTINATION'`.
  - Frontend CMS: baca KPI atas halaman Destinasi dari `meta.summary` (`total`, `published`, `needsUpdate`); kirim `null` eksplisit pada field opsional yang ingin dikosongkan; gunakan `GET /admin/destinations/:id/delete-impact` sebelum dialog konfirmasi hapus.
  - Frontend Publik: kontrak `GET /public/destinations/:slug` mengikuti penuh struktur Subbab 6.1 D `BACKEND_REFERENCE.md`.
- **Verifikasi:**
  - `tsc --noEmit` (`typecheck`) → lulus (0 error).
  - `eslint "{src,prisma}/**/*.ts"` (`lint`) → lulus (0 error, 0 warning).
  - `nest build` (`build`) → lulus (`dist/main.js` terkompilasi).
  - Verifikasi end-to-end terhadap PostgreSQL Docker lokal + `node dist/main.js` → 10/10 skenario lulus (`401` tanpa token, `200` 8 data seed + `meta.summary` & `?isRetribution=false` = 0 item, publik kosong saat `DRAFT` + `404` slug `DRAFT`, `201` auto-code `KP-DST-009`/auto-slug/2 facilities/2 activities, validasi tolak `javascript:` URL & `facilityIds` asing, `200` `PUT` clear `ticketDomesticIdr` ke `null` + sync-upsert activities + slug tetap, `200` `PATCH /status` ke `PUBLISHED` set `publishedAt`, kontrak publik lengkap termasuk `directionsUrl`/`whatsappUrl`/`schema.org`/`latestVisitSummary`, `delete-impact` + `DELETE` + cleanup `MediaAsset` yatim + 4 `audit_logs`, dan seluruh 9 endpoint tampil di `/api/docs-json`). Seluruh data uji coba telah dibersihkan.

---

## [2026-12-24 12:35] [Track B] — Implementasi Modul Tour Packages (Public & Admin CMS)

- **Modul / File Terkait:**
  - `src/modules/tour-packages/dto/query-public-tour-packages.dto.ts`
  - `src/modules/tour-packages/dto/query-admin-tour-packages.dto.ts`
  - `src/modules/tour-packages/dto/tour-package-itinerary.dto.ts`
  - `src/modules/tour-packages/dto/create-tour-package.dto.ts`
  - `src/modules/tour-packages/dto/update-tour-package.dto.ts`
  - `src/modules/tour-packages/dto/update-tour-package-status.dto.ts`
  - `src/modules/tour-packages/tour-packages.mapper.ts`
  - `src/modules/tour-packages/tour-packages.service.ts`
  - `src/modules/tour-packages/public-tour-packages.controller.ts`
  - `src/modules/tour-packages/admin-tour-packages.controller.ts`
  - `src/modules/tour-packages/tour-packages.module.ts`
  - `src/app.module.ts` (registrasi pada blok `TRACK B MODULES`)
- **Keputusan yang Diambil & Alasan:**
  1. **Tambahan `delete-impact` & `meta.summary` global**: Menambahkan `GET /api/v1/admin/tour-packages/:id/delete-impact` (`galleryCount`, `itineraryCount`, `destinationLinksCount`) untuk mendukung konfirmasi hapus `FR-H9` serta `meta.summary: { total, published, draft, featured }` pada `GET /admin/tour-packages` agar seragam dengan modul `destinations`.
  2. **Kontrak JSON Publik & Isolasi Destinasi `DRAFT` (`FR-D4`, `FR-H8`)**: List publik mengembalikan `highlights` (maks. 4 item pertama dari `includedItems`) dan `price_asc` menggunakan `nulls: 'last'`. Detail publik menggunakan struktur *grouped object* (`pricing`, `includedItems`, `excludedItems`, `itineraries`, `destinations`, `logistics` + `whatsappUrl`, `gallery`), dan relasi `destinations` pada publik difilter ketat `publishStatus = PUBLISHED` (sementara CMS admin tetap menampilkan semua destinasi tertaut beserta statusnya).
  3. **Sinkronisasi Relasi Nested & Array String**: `destinationIds[]` dideduplikasi sambil mempertahankan urutan array sebagai `sortOrder` (`0, 1, ...`) dan divalidasi eksistensinya ke tabel `destinations`; `itineraries[]` di-sync-upsert dalam `$transaction` (dengan validasi kepemilikan `id` & eksistensi `imageAssetId`); `includedItems[]` & `excludedItems[]` otomatis di-trim dan dibersihkan dari string kosong.
  4. **Reuse Helper Track B Tanpa Menyentuh `src/common/`**: Mengimpor helper transform (`destination-dto.transforms`) dan `buildWhatsappUrl` dari modul `destinations` untuk mencegah duplikasi kode tanpa mengubah `src/common/`.
  5. **Lifecycle, Cleanup Media & Audit**: `slug` auto-unik pada `POST` dan immutable saat rename pada `PUT`, `publishedAt` di-set saat pertama kali `PUBLISHED`, `PATCH /:id/status` mendukung `{ publishStatus, isFeatured? }`, `DELETE` membersihkan `MediaAsset` yatim via `StorageService`, dan `AuditLog` memakai `entityType: 'TOUR_PACKAGE'`.
- **Ringkasan Implementasi:**
  - 2 endpoint publik (`GET /api/v1/public/tour-packages`, `GET /api/v1/public/tour-packages/:slug`) dengan `@Public()`.
  - 7 endpoint admin (`GET /`, `GET /:id/delete-impact`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id/status`, `DELETE /:id`) pada `/api/v1/admin/tour-packages` dengan `@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)`.
  - `TourPackagesModule` mengekspor `TourPackagesService` untuk dipakai modul `public` aggregator.
- **Dampak ke Track Lain / Frontend:**
  - Track A (`audit-logs`): gunakan `entityType: 'TOUR_PACKAGE'`.
  - Frontend CMS & Publik: baca KPI atas dari `meta.summary`, panggil `GET /admin/tour-packages/:id/delete-impact` sebelum hapus, dan gunakan struktur *grouped object* untuk halaman detail paket wisata.
- **Verifikasi:**
  - `tsc --noEmit` (`typecheck`) → lulus (0 error).
  - `eslint "{src,prisma}/**/*.ts"` (`lint`) → lulus (0 error, 0 warning).
  - `nest build` (`build`) → lulus (`dist/main.js` terkompilasi).
  - Verifikasi end-to-end terhadap PostgreSQL Docker lokal + `node dist/main.js` → 10/10 skenario lulus (`401` tanpa token, `201` auto-slug/trim array/dedupe `destinationIds`/2 itineraries, validasi tolak `destinationIds` asing, admin list + `meta.summary` + `?isFeatured=false`, isolasi publik saat `DRAFT`, `PUT` clear `priceIdr` ke `null` + slug immutable + sync-upsert itineraries, `PATCH /status` ke `PUBLISHED` + `isFeatured`, kontrak publik `highlights=4` & isolasi destinasi `DRAFT`, `delete-impact` + `DELETE` + cleanup `MediaAsset` yatim + 4 `audit_logs`, dan seluruh 9 endpoint tampil di `/api/docs-json`). Seluruh data uji coba telah dibersihkan.

---

## [2026-12-24 13:30] [Track B] — Implementasi Modul Tourism Villages (Public & Admin CMS)

- **Modul / File Terkait:**
  - `src/modules/tourism-villages/dto/query-public-tourism-villages.dto.ts`
  - `src/modules/tourism-villages/dto/query-admin-tourism-villages.dto.ts`
  - `src/modules/tourism-villages/dto/create-tourism-village.dto.ts`
  - `src/modules/tourism-villages/dto/update-tourism-village.dto.ts`
  - `src/modules/tourism-villages/dto/update-tourism-village-status.dto.ts`
  - `src/modules/tourism-villages/tourism-villages.mapper.ts`
  - `src/modules/tourism-villages/tourism-villages.service.ts`
  - `src/modules/tourism-villages/public-tourism-villages.controller.ts`
  - `src/modules/tourism-villages/admin-tourism-villages.controller.ts`
  - `src/modules/tourism-villages/tourism-villages.module.ts`
  - `src/app.module.ts` (registrasi pada blok `TRACK B MODULES`)
- **Keputusan yang Diambil & Alasan:**
  1. **`meta.summary` global & tambahan `delete-impact`**: `GET /admin/tourism-villages` mengembalikan `meta.summary: { totalVillages, mandiriCount, publishedCount, publishedPercentage }` (dihitung global; `publishedPercentage = totalVillages === 0 ? 0 : Math.round((publishedCount / totalVillages) * 100)`). Menambahkan `GET /admin/tourism-villages/:id/delete-impact` (`galleryCount`) agar dialog konfirmasi hapus (`FR-H9`) konsisten dengan modul lain.
  2. **Kontrak Publik & Sorting `classification_desc`**: List publik mengembalikan `attractionsPreview` (maks. 3 item pertama dari `attractions`) dengan urutan default `classification_desc` (memanfaatkan urutan definisi enum PostgreSQL `RINTISAN < BERKEMBANG < MAJU < MANDIRI`, sehingga desa `MANDIRI` tampil paling atas). Detail publik memakai struktur *grouped object* (`location` + `directionsUrl`, `contact` + `whatsappUrl` + `instagramUrl`, `attractions`, `localProducts`, `gallery` publik).
  3. **Validasi & Safeguard Input**: `attractions[]` & `localProducts[]` otomatis di-trim dan dibersihkan dari string kosong; `instagramUrl` wajib protokol `http`/`https` (anti `javascript:` XSS); `latitude`/`longitude` memakai `toNullableNumber` agar `PUT` bisa mengosongkan ke `null` tanpa terkonversi menjadi `0`.
  4. **Reuse Helper Track B, Cleanup Media & Audit**: Mengimpor ulang helper `destination-dto.transforms` dan `buildDirectionsUrl`/`buildWhatsappUrl`/`decimalToNumber` tanpa menyentuh `src/common/`. `DELETE` membersihkan `MediaAsset` yatim via `StorageService`, dan `AuditLog` memakai `entityType: 'TOURISM_VILLAGE'`.
- **Ringkasan Implementasi:**
  - 2 endpoint publik (`GET /api/v1/public/tourism-villages`, `GET /api/v1/public/tourism-villages/:slug`) dengan `@Public()`.
  - 7 endpoint admin (`GET /`, `GET /:id/delete-impact`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id/status`, `DELETE /:id`) pada `/api/v1/admin/tourism-villages` dengan `@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)`.
  - `TourismVillagesModule` mengekspor `TourismVillagesService` untuk dipakai modul `public` aggregator.
- **Dampak ke Track Lain / Frontend:**
  - Track A (`audit-logs`): gunakan `entityType: 'TOURISM_VILLAGE'`.
  - Frontend CMS & Publik: baca KPI atas desa wisata dari `meta.summary`, panggil `GET /admin/tourism-villages/:id/delete-impact` sebelum hapus, dan manfaatkan urutan default `classification_desc` pada katalog publik.
- **Verifikasi:**
  - `tsc --noEmit` (`typecheck`) → lulus (0 error).
  - `eslint "{src,prisma}/**/*.ts"` (`lint`) → lulus (0 error, 0 warning).
  - `nest build` (`build`) → lulus (`dist/main.js` terkompilasi).
  - Verifikasi end-to-end terhadap PostgreSQL Docker lokal + `node dist/main.js` → 9/9 skenario lulus (`401` tanpa token, `POST` 2 desa `MANDIRI` & `RINTISAN` + trim array + tolak `javascript:` URL, admin list + `meta.summary` 50%, isolasi publik saat `DRAFT`, `PUT` clear lat/lng ke `null` + slug immutable, `PATCH /status` ke `PUBLISHED` set `publishedAt` & `publishedPercentage=100`, urutan publik `classification_desc` `MANDIRI` dulu + `attractionsPreview=3` + `directionsUrl`/`whatsappUrl`, `delete-impact` + `DELETE` + cleanup `MediaAsset` yatim + 4 `audit_logs`, dan seluruh 9 endpoint tampil di `/api/docs-json`). Seluruh data uji coba telah dibersihkan.

---

## [2026-12-24 15:55] [Track B] — Implementasi Modul Public Aggregator (Home, Search, SEO Sitemap) — Track B Complete

- **Modul / File Terkait:**
  - `src/modules/public/dto/public-search-query.dto.ts`
  - `src/modules/public/public.service.ts`
  - `src/modules/public/public.controller.ts`
  - `src/modules/public/public.module.ts`
  - `src/app.module.ts` (registrasi pada blok `TRACK B MODULES`)
- **Keputusan yang Diambil & Alasan:**
  1. **Kontrak & Rumus `tourismSummary` di `GET /public/home` (`FR-F4`, `FR-F5`, `FR-F8`)**:
     - Tahun aktif dipilih dari `MAX(year)` record `PUBLIC` di `monthly_visit_stats` (fallback `MAX(year)` di `monthly_pad_stats`). Jika belum ada data `PUBLIC` sama sekali, mengembalikan `{ hasData: false, year: null, totalVisits: null, ..., monthlySeries: [], metadata: null }` (bukan angka `0`).
     - `yoyGrowthPercent` menggunakan perbandingan **YTD (months-matched)**: jumlah kunjungan pada bulan-bulan tersedia di tahun aktif dibanding bulan-bulan yang sama pada `year - 1` (`PUBLIC`), dibulatkan 1 desimal; `null` bila pembanding tidak ada atau `0`.
     - `totalPadRupiah` dijumlahkan sebagai `BigInt` lalu dikembalikan sebagai string numerik (`"5000000000"` atau `null` bila PAD `PUBLIC` kosong); `padTargetPercent` dihitung aman tanpa overflow 32-bit terhadap `AnnualPadTarget`.
     - `monthlySeries` selalu 12 slot (`Jan`–`Des`) dengan `hasData: boolean` dan `null` untuk bulan tanpa data `PUBLIC`.
     - `metadata` wajib menyertakan `periodLabel`, `source`, `unit`, `definition`, `updatedAt`, dan `disclaimer: "Data rekap periode bulanan, bukan kondisi real-time."`.
  2. **Aggregator `/public/home`**: Menjalankan seluruh query secara paralel (`Promise.all`) langsung melalui `PrismaService` (independen dari Track A): `heroCounters`, `featuredDestinations` (maks. 8 objek teretribusi `PUBLISHED`), `spotlights` (maks. 6 objek `isFeatured: true` + `operatingHoursSummary` & `googleMapsDirectionsUrl`), `tourismSummary`, dan `featuredPackages` (maks. 3 paket `PUBLISHED` dengan `highlights` maks. 4).
  3. **Pencarian Terpadu `/public/search` (`FR-B5`)**: Mendukung `q` (wajib, maks. 120 char), `type` (`all` | `destinations` | `packages` | `villages`), dan `limit` (default `5` untuk `all`, `12` untuk kategori tunggal, maks. `20`). Hanya mengeksekusi query pada kategori yang diminta, mengembalikan `totalMatches` dari `count` paralel, serta selalu memfilter `publishStatus = PUBLISHED`.
  4. **SEO Sitemap `/public/seo/sitemap` (`NFR-6`)**: Mengembalikan seluruh entitas `PUBLISHED` dari `destinations`, `tour_packages`, dan `tourism_villages` terurut `updatedAt DESC` dalam format `{ type, slug, path, updatedAt }` dengan prefix path `/destinasi/:slug`, `/paket-wisata/:slug`, dan `/desa-wisata/:slug`.
- **Ringkasan Implementasi:**
  - 3 endpoint publik (`GET /api/v1/public/home`, `GET /api/v1/public/search`, `GET /api/v1/public/seo/sitemap`) dengan `@Public()`.
  - Seluruh 5 modul **Track B** (`facilities`, `destinations`, `tour-packages`, `tourism-villages`, `public`) kini lengkap terdaftar pada blok `TRACK B MODULES` di `src/app.module.ts`.
- **Dampak ke Track Lain / Frontend:**
  - **Track A (`statistics`):** Disarankan menyelaraskan rumus `yoyGrowthPercent` (YTD months-matched), penanganan `BigInt` PAD → string, 12-slot `monthlySeries` (`hasData` + `null`), serta format `metadata` & `disclaimer` pada `GET /public/statistics/overview` agar konsisten 100% dengan `/public/home`.
  - **Frontend:** Landing page cukup 1 request ke `GET /api/v1/public/home`, search bar ke `GET /api/v1/public/search`, dan `sitemap.ts` Next.js ke `GET /api/v1/public/seo/sitemap`.
- **Verifikasi:**
  - `tsc --noEmit` (`typecheck`) → lulus (0 error).
  - `eslint "{src,prisma}/**/*.ts"` (`lint`) → lulus (0 error, 0 warning).
  - `nest build` (`build`) → lulus (`dist/main.js` terkompilasi).
  - Verifikasi end-to-end terhadap PostgreSQL Docker lokal + `node dist/main.js` → 5/5 skenario lulus (empty state `hasData: false`, populated `/public/home` dengan YoY YTD `25%`, `BigInt` PAD `"5000000000"`, `padTargetPercent: 50`, 12-slot `monthlySeries` & isolasi record `INTERNAL`, `/public/search` validasi/grouping/`DRAFT` exclusion/single-type, `/public/seo/sitemap` 4 entitas `PUBLISHED`, dan seluruh 3 endpoint tampil di `/api/docs-json`). Seluruh data uji coba telah dibersihkan.

---

## [2026-12-28 21:22] [Track B] — Containerisasi Backend (Dockerfile Multi-Stage & Docker Compose)

- **Modul / File Terkait:**
  - `backend/Dockerfile`
  - `backend/.dockerignore`
  - `backend/docker-entrypoint.sh`
  - `backend/docker-compose.yml`
  - `backend/README.md`
- **Keputusan yang Diambil & Alasan:**
  1. **Base image `node:22-bookworm-slim` + `openssl` & `npm install -g pnpm@10.17.1`**: Dipilih dibanding Alpine (`musl`) agar prebuilt binary Linux (`argon2`, `sharp`, Prisma engines) langsung jalan tanpa kompilasi C++/node-gyp. Instalasi global `pnpm@10.17.1` menghindari masalah permission cache Corepack saat container berjalan sebagai non-root user `node`.
  2. **Pola 3 stage (`deps` → `builder` → `runner` mewarisi `deps`)**: Stage `runner` mewarisi langsung layer `deps` dan hanya menyalin `dist/` + `docker-entrypoint.sh` dengan `--chown=node:node` (tanpa menduplikasi atau `chown -R` puluhan ribu symlink `node_modules` pnpm), sehingga build ulang jauh lebih cepat, `node_modules` read-only bagi user `node`, serta Prisma CLI & `ts-node` tetap tersedia offline untuk `migrate deploy` dan `pnpm db:seed`.
  3. **Keamanan & Entrypoint (`NFR-7`, `NFR-8`)**: Container berjalan sebagai non-root (`uid=1000(node)`), memiliki `HEALTHCHECK` berbasis `fetch` Node 22 ke `/api/v1/health`, menormalisasi CRLF pada `docker-entrypoint.sh`, otomatis menjalankan `prisma migrate deploy` saat startup (dapat dilewati via `SKIP_MIGRATIONS=true`), dan **tidak** menjalankan `db:seed` otomatis.
  4. **`docker-compose.yml` Full-Stack Default + Ramah Track A & Frontend**: Menambahkan `healthcheck` pada `postgres` serta service `backend` aktif secara default dengan override `DATABASE_URL` (host `postgres`), `SMTP_HOST=mailpit` / `SMTP_PORT=1025` (untuk Email OTP Track A), `env_file` opsional (`required: false`), serta named volume persisten `pesona_kp_uploads` (`/app/storage/uploads` untuk upload galeri Track A). Developer yang butuh hot-reload lokal tetap bisa menjalankan `docker compose up -d postgres mailpit`.
- **Ringkasan Implementasi:**
  - `docker compose up -d --build` kini menyalakan `pesona_kp_postgres`, `pesona_kp_mailpit`, dan `pesona_kp_backend` sekaligus pada port `5432`, `1025`/`8025`, dan `4000`.
  - Panduan lengkap Docker Compose, seed dalam container, dan mode hot-reload ditambahkan di `backend/README.md`.
- **Dampak ke Track Lain / Frontend:**
  - **Track A & Frontend:** Dapat langsung menjalankan seluruh backend dengan `cd backend && docker compose up -d --build` (dan `docker compose exec backend pnpm db:seed` untuk seed pertama kali). Fitur OTP Track A otomatis terhubung ke Mailpit (`http://localhost:8025`) bila `MAIL_DRIVER=smtp`, dan file upload tersimpan persisten di volume `pesona_kp_uploads`.
- **Verifikasi:**
  - `docker compose -f backend/docker-compose.yml up -d --build` → build & startup sukses (`32s`), `postgres` healthy, `prisma migrate deploy` sukses terhadap `postgres:5432`, NestJS PID 1 aktif dan memetakan seluruh 35 route (health + 34 route Track B).
  - `docker exec pesona_kp_backend id` → `uid=1000(node) gid=1000(node)` (non-root).
  - `docker exec pesona_kp_backend test -w /app/storage/uploads` → writable (`UPLOADS_WRITABLE=OK`).
  - `docker compose exec -T backend pnpm db:seed` → lulus (`Seed Fase 0 selesai: Super Admin, 10 Facilities, 8 Destinations (DRAFT).`).
  - Probe HTTP host → `/api/v1/health` (`200`, `database: "connected"`), `/api/docs` (`200`), `/api/v1/public/home` (`200`), `/api/v1/public/destinations` (`200`), `/api/v1/public/seo/sitemap` (`200`), `/api/v1/admin/facilities` tanpa token (`401`).
