# BACKEND_REFERENCE.md — Referensi Teknis Sistem & Kontrak API Pesona Kulon Progo

> **Tujuan Dokumen:** Dokumen ini adalah **Single Source of Truth (SSOT)** untuk AI coding agent (dan developer backend/frontend) dalam membangun backend **Pesona Kulon Progo** menggunakan **NestJS + PostgreSQL + Prisma ORM**. Setiap AI agent yang mengerjakan fitur terpisah **wajib membaca dan mematuhi** seluruh skema data, kontrak API, aturan keamanan, dan pembagian modul pada dokumen ini agar kode yang dihasilkan oleh dua developer/agent yang berbeda tetap kompatibel 100% tanpa konflik.

---

## 1. Konteks Proyek & Aturan Wajib AI Agent

### 1.1 Tech Stack Resmi

| Komponen | Teknologi / Standar | Catatan Implementasi |
| :--- | :--- | :--- |
| **Runtime & Framework** | Node.js `>= 20 LTS`, NestJS `11.x`, TypeScript (`strict: true`) | Modular monolith di folder `backend/` |
| **Database & ORM** | PostgreSQL `16+`, Prisma ORM `6.x` | Menggantikan catatan `Laravel 12 + MySQL` di draf SRS awal sesuai keputusan teknis tim |
| **Validasi DTO** | `class-validator`, `class-transformer` | Global `ValidationPipe` (`whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`) |
| **Auth & Keamanan** | `@nestjs/jwt`, `argon2`, `crypto` (Node built-in HMAC-SHA256 & `randomInt`), `@nestjs/throttler`, `helmet` | 2-step Login (`Email + Password` → `6-Digit Email OTP` → `Access + Refresh JWT`) |
| **Media & Gambar** | `@nestjs/platform-express` (`multer` memoryStorage) + `sharp` | Validasi MIME + magic bytes, max `5 MB`, auto-generate `.webp` (display & thumbnail) |
| **Email / OTP Mailer** | `MailModule` berbasis adapter (`console` \| `smtp` via `nodemailer` \| `resend`) | Swappable via environment variable `MAIL_DRIVER` |
| **API Docs** | `@nestjs/swagger` | Auto-generated OpenAPI/Swagger UI di `/api/docs` (non-aktif atau diproteksi di production sesuai SOP Kominfo) |

### 1.2 Rekonsiliasi SRS vs Desain Figma High-Fidelity (Aturan Kritis!)

AI Agent **dilarang** mengarang perilaku bisnis yang bertentangan dengan SRS (`SRS Kelompok Dinas Pariwisata.docx.md`) maupun UI Figma (`High Fidelity`):

1. **Posisi Stack & Pembatasan Fitur (SRS Bab 2.5)**:
   - Backend hanya melayani MVP Website (Public Portal + Admin CMS). Tidak ada modul transaksi/checkout/booking tiket online, tidak ada login wisatawan publik, dan tidak ada live CCTV / prediksi ML di MVP (`FR-J1`–`FR-J4` di luar MVP).
2. **Larangan Data Fiktif di Produksi (`FR-B4`, `FR-C2`, `NFR-8`)**:
   - **Rating bintang / jumlah ulasan / status keramaian** yang mungkin terlihat sebagai placeholder kartu di UI mockup **tidak disimpan sebagai data fiktif atau metrik internal**. Backend hanya mengembalikan `externalReviewUrl` (tautan ke Google Maps) dan `instagramUrl` bila tersedia (`FR-C5`).
   - Field yang belum memiliki data resmi harus bernilai **`null`** (atau array kosong `[]` untuk list), **bukan** teks karangan atau angka `0`. Di halaman detail objek wisata, frontend menyembunyikan field `null` atau menampilkan `"Informasi belum tersedia"` (`FR-C2`).
3. **Statistik Pariwisata & Anti-Misinterpretasi (`FR-F4`, `FR-F5`, `FR-F8`)**:
   - Data kunjungan & PAD adalah **rekap bulanan**, **bukan** data real-time. Backend **dilarang** memberi label `"hari ini"`, `"saat ini"`, `"live"`, atau `"real-time"`.
   - Setiap response endpoint statistik publik **wajib** menyertakan blok `metadata` berisi: `periodLabel`, `source`, `unit`, `definition`, `updatedAt`, dan `disclaimer` (`"Data rekap periode bulanan, bukan kondisi real-time"`).
   - Jika data untuk periode/objek yang diminta belum tersedia atau belum berstatus `PUBLIC`, kembalikan **`null`** dengan flag `hasData: false`, **bukan** angka `0` (`FR-F8`).
4. **Tipe Data Rupiah (`BigInt` → `string`)**:
   - Realisasi PAD dan Target PAD APBD bernilai miliaran Rupiah (contoh di Figma: `Rp 2.840.500.000`, `Rp 7.450.000.000`), yang melebihi batas maksimum 32-bit signed integer PostgreSQL (`2.147.483.647`).
   - Gunakan **`BigInt` (`BIGINT`)** di Prisma/PostgreSQL untuk nilai PAD (`amountRupiah`, `targetAmountRupiah`), dan serialize di DTO response menjadi **string numerik** (mis. `"7450000000"`) atau integer JSON aman agar `JSON.stringify()` tidak melempar `TypeError: Do not know how to serialize a BigInt`.
5. **Status Konten & Status Statistik (`FR-H8`, `FR-I4`)**:
   - Konten (`Destination`, `TourPackage`, `TourismVillage`): menggunakan enum `PublishStatus` (`DRAFT` | `PENDING_REVIEW` | `PUBLISHED`) ditambah boolean `needsUpdate` (untuk mendukung filter `"Perlu Diperbarui"` di CMS Destinasi Figma). Halaman publik **hanya** menampilkan record berstatus `PUBLISHED`.
   - Statistik (`MonthlyVisitStat`, `MonthlyPadStat`): menggunakan enum `StatPublicationStatus` (`INTERNAL` | `PUBLIC`). Default record baru adalah `INTERNAL`. Halaman publik **hanya** menghitung/menampilkan record berstatus `PUBLIC`.
6. **Audit Trail & Riwayat Revisi (`FR-G5`, `FR-H10`, `FR-I6`, `NFR-10`)**:
   - Setiap aksi login, tambah/ubah/hapus/ganti status konten, data statistik, foto, dan akun admin **wajib** dicatat ke tabel `audit_logs` (disimpan minimal 1 tahun).
   - Setiap koreksi angka pada `MonthlyVisitStat` atau `MonthlyPadStat` yang sudah berstatus `PUBLIC` **wajib** menyertakan `changeReason` dan mencatat nilai lama vs nilai baru ke tabel `statistic_revisions` (`FR-I6`).

---

## 2. Arsitektur Direktori & Pembagian Kerja 2 Developer / 2 AI Agent

### 2.1 Struktur Direktori `backend/`

```text
backend/
├── BACKEND_REFERENCE.md
├── .env.example
├── package.json
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── storage/
│   └── uploads/                  # Folder penyimpanan lokal (atau adapter S3/MinIO)
│       ├── destinations/
│       ├── packages/
│       ├── villages/
│       └── gallery/
└── src/
    ├── main.ts
    ├── app.module.ts
    ├── common/
    │   ├── decorators/
    │   │   ├── current-user.decorator.ts
    │   │   ├── public.decorator.ts
    │   │   └── roles.decorator.ts
    │   ├── dto/
    │   │   └── pagination-query.dto.ts
    │   ├── filters/
    │   │   └── http-exception.filter.ts
    │   ├── guards/
    │   │   ├── jwt-auth.guard.ts
    │   │   └── roles.guard.ts
    │   ├── interceptors/
    │   │   └── response-transform.interceptor.ts
    │   └── utils/
    │       ├── bigint.util.ts
    │       ├── pagination.util.ts
    │       └── slug.util.ts
    ├── config/
    │   ├── app.config.ts
    │   ├── auth.config.ts
    │   ├── mail.config.ts
    │   └── storage.config.ts
    ├── prisma/
    │   ├── prisma.module.ts
    │   └── prisma.service.ts
    └── modules/
        ├── mail/                 # Adapter Console / SMTP (Nodemailer) / Resend
        ├── storage/              # Upload validation, Sharp WebP/thumb, capacity tracking
        ├── audit/                # AuditService.log(...) global module
        ├── auth/                 # Login, 6-digit OTP email, Refresh, Logout, Me
        ├── users/                # SuperAdmin CRUD admin, role, disable, reset password
        ├── dashboard/            # Admin Dashboard KPIs & Recent Updates feed
        ├── facilities/           # Master fasilitas destinasi
        ├── destinations/         # Public & Admin CRUD Destinasi + Detail + Aktivitas
        ├── tour-packages/        # Public & Admin CRUD Paket Wisata + Itinerary
        ├── tourism-villages/     # Public & Admin CRUD Desa Wisata
        ├── gallery/              # Public & Admin CRUD Galeri + Lightbox + Storage KPI
        ├── statistics/           # Public & Admin Data Kunjungan + Realisasi PAD + Target APBD
        └── public/               # Aggregated Landing Page (/public/home), Search, Sitemap
```

### 2.2 Pembagian Ownership untuk 2 AI Agent (Anti-Konflik)

Agar 2 developer dengan AI agent berbeda dapat bekerja paralel secara mulus:

1. **Fase 0 — Fondasi Bersama (Kerjakan 1 orang / merge dulu ke `main` sebelum split):**
   - Init NestJS project, install dependencies, setup `prisma/schema.prisma`, jalankan migrasi awal `init_schema` + `prisma/seed.ts`.
   - Implementasi `PrismaModule`, `common/` (DTO pagination, `ResponseTransformInterceptor`, `HttpExceptionFilter`, `JwtAuthGuard`, `RolesGuard`, decorators, `bigint.util.ts`, `slug.util.ts`), `MailModule`, `StorageModule`, dan `AuditModule`.
2. **Setelah Fase 0 di-merge ke `main`, split kerja menjadi 2 Track Independen:**

| Track | Pemilik | Modul yang Dikerjakan | Endpoint Prefix yang Dimiliki |
| :--- | :--- | :--- | :--- |
| **Track A** | Dev 1 + Agent 1 | `auth`, `users`, `audit`, `gallery`, `statistics`, `dashboard` | `/api/v1/admin/auth/*`, `/api/v1/admin/users/*`, `/api/v1/admin/audit-logs`, `/api/v1/admin/dashboard`, `/api/v1/admin/gallery/*`, `/api/v1/public/gallery`, `/api/v1/admin/statistics/*`, `/api/v1/public/statistics/*` |
| **Track B** | Dev 2 + Agent 2 | `facilities`, `destinations`, `tour-packages`, `tourism-villages`, `public` (`/home`, `/search`, `/seo/sitemap`) | `/api/v1/admin/facilities/*`, `/api/v1/admin/destinations/*`, `/api/v1/public/destinations/*`, `/api/v1/admin/tour-packages/*`, `/api/v1/public/tour-packages/*`, `/api/v1/admin/tourism-villages/*`, `/api/v1/public/tourism-villages/*`, `/api/v1/public/home`, `/api/v1/public/search`, `/api/v1/public/seo/sitemap` |

3. **Aturan Kolaborasi Ketat:**
   - **Dilarang mengubah `prisma/schema.prisma` secara sepihak** setelah Fase 0 tanpa sinkronisasi PR kecil ke `main` terlebih dahulu.
   - **Cross-module dependency hanya via `Service` export** (misal `DashboardModule` memanggil `DestinationsService` atau langsung query `PrismaService` read-only; `PublicModule` menginjeksi `DestinationsService`, `TourPackagesService`, `TourismVillagesService`, `StatisticsService`).
   - Setiap modul **wajib** memiliki file `*.module.ts`, `*.controller.ts`, `*.service.ts`, dan folder `dto/`.
   - Gunakan Git branch terpisah per fitur (contoh: `feat/track-a-auth-otp`, `feat/track-b-destinations`).

---

## 3. Desain Database Lengkap & Entity Relationship Diagram (ERD)

### 3.1 Diagram ERD (Mermaid)

```mermaid
erDiagram
    ADMIN_USERS ||--o{ ADMIN_OTP_CHALLENGES : "has"
    ADMIN_USERS ||--o{ ADMIN_SESSIONS : "holds"
    ADMIN_USERS ||--o{ AUDIT_LOGS : "performs"
    ADMIN_USERS ||--o{ STATISTIC_REVISIONS : "revises"

    MEDIA_ASSETS ||--o{ DESTINATIONS : "cover_for"
    MEDIA_ASSETS ||--o{ DESTINATION_ACTIVITIES : "photo_for"
    MEDIA_ASSETS ||--o{ TOUR_PACKAGES : "cover_for"
    MEDIA_ASSETS ||--o{ TOUR_PACKAGE_ITINERARIES : "photo_for"
    MEDIA_ASSETS ||--o{ TOURISM_VILLAGES : "cover_for"
    MEDIA_ASSETS ||--o{ GALLERY_ITEMS : "stored_as"

    DESTINATIONS ||--o{ DESTINATION_ACTIVITIES : "offers"
    DESTINATIONS ||--o{ DESTINATION_FACILITIES : "provides"
    FACILITIES ||--o{ DESTINATION_FACILITIES : "assigned_to"

    DESTINATIONS ||--o{ TOUR_PACKAGE_DESTINATIONS : "included_in"
    TOUR_PACKAGES ||--o{ TOUR_PACKAGE_DESTINATIONS : "covers"
    TOUR_PACKAGES ||--o{ TOUR_PACKAGE_ITINERARIES : "scheduled_with"

    DESTINATIONS ||--o{ GALLERY_ITEMS : "documented_in"
    TOUR_PACKAGES ||--o{ GALLERY_ITEMS : "documented_in"
    TOURISM_VILLAGES ||--o{ GALLERY_ITEMS : "documented_in"

    DESTINATIONS ||--o{ MONTHLY_VISIT_STATS : "records_visits"
    DESTINATIONS ||--o{ MONTHLY_PAD_STATS : "records_pad"
    MONTHLY_VISIT_STATS ||--o{ STATISTIC_REVISIONS : "tracks_changes"
    MONTHLY_PAD_STATS ||--o{ STATISTIC_REVISIONS : "tracks_changes"

    ADMIN_USERS {
        uuid id PK
        string email UK
        string name
        string passwordHash
        enum role
        boolean isActive
        datetime lastLoginAt
        datetime createdAt
    }

    ADMIN_OTP_CHALLENGES {
        uuid id PK
        uuid userId FK
        string otpHash
        datetime expiresAt
        int attemptCount
        int resendCount
        datetime lastSentAt
        datetime verifiedAt
    }

    ADMIN_SESSIONS {
        uuid id PK
        uuid userId FK
        string refreshTokenHash
        string userAgent
        string ipAddress
        datetime expiresAt
        datetime revokedAt
    }

    MEDIA_ASSETS {
        uuid id PK
        string originalName
        string mimeType
        int sizeBytes
        string storageKey
        string displayUrl
        string thumbUrl
        int width
        int height
        uuid uploadedById FK
    }

    DESTINATIONS {
        uuid id PK
        string code UK
        string slug UK
        string name
        string category
        string subCategory
        string tagline
        string badgeLabel
        boolean isRetribution
        boolean isFeatured
        string kapanewon
        decimal latitude
        decimal longitude
        int ticketDomesticIdr
        int ticketForeignIdr
        enum publishStatus
        boolean needsUpdate
        uuid coverAssetId FK
        datetime publishedAt
    }

    FACILITIES {
        uuid id PK
        string slug UK
        string name
        string iconKey
        int sortOrder
    }

    DESTINATION_FACILITIES {
        uuid destinationId PK,FK
        uuid facilityId PK,FK
    }

    DESTINATION_ACTIVITIES {
        uuid id PK
        uuid destinationId FK
        string title
        string description
        uuid imageAssetId FK
        int sortOrder
    }

    TOUR_PACKAGES {
        uuid id PK
        string slug UK
        string name
        string category
        string durationLabel
        int priceIdr
        string priceUnit
        int minParticipants
        string[] includedItems
        string[] excludedItems
        enum publishStatus
        uuid coverAssetId FK
    }

    TOUR_PACKAGE_DESTINATIONS {
        uuid tourPackageId PK,FK
        uuid destinationId PK,FK
        int sortOrder
    }

    TOUR_PACKAGE_ITINERARIES {
        uuid id PK
        uuid tourPackageId FK
        string timeLabel
        string activityTitle
        string description
        uuid imageAssetId FK
        int sortOrder
    }

    TOURISM_VILLAGES {
        uuid id PK
        string slug UK
        string name
        enum classification
        string kapanewon
        string managerName
        string phoneWhatsapp
        enum publishStatus
        uuid coverAssetId FK
    }

    GALLERY_ITEMS {
        uuid id PK
        string title
        string category
        string locationLabel
        string caption
        string altText
        string photoCredit
        uuid mediaAssetId FK
        uuid destinationId FK
        uuid tourPackageId FK
        uuid tourismVillageId FK
        boolean isPrimary
        int sortOrder
    }

    MONTHLY_VISIT_STATS {
        uuid id PK
        uuid destinationId FK
        int year
        int month
        int wisnusCount
        int wismanCount
        int totalCount
        boolean isPeakSeason
        string dataSource
        enum publicationStatus
    }

    MONTHLY_PAD_STATS {
        uuid id PK
        uuid destinationId FK
        int year
        int month
        bigint amountRupiah
        string dataSource
        string definition
        enum publicationStatus
    }

    ANNUAL_PAD_TARGETS {
        int year PK
        bigint targetAmountRupiah
        string notes
    }

    STATISTIC_REVISIONS {
        uuid id PK
        enum statType
        uuid visitStatId FK
        uuid padStatId FK
        json oldValue
        json newValue
        string changeReason
        uuid changedById FK
    }

    AUDIT_LOGS {
        uuid id PK
        uuid actorId FK
        string actorEmail
        enum action
        string entityType
        string entityId
        json changes
        string ipAddress
        datetime createdAt
    }
```

### 3.2 Skema `prisma/schema.prisma` Siap Pakai

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==========================================
// ENUMS
// ==========================================

enum AdminRole {
  SUPER_ADMIN
  ADMIN
}

enum PublishStatus {
  DRAFT
  PENDING_REVIEW
  PUBLISHED
}

enum VillageClassification {
  RINTISAN
  BERKEMBANG
  MAJU
  MANDIRI
}

enum StatPublicationStatus {
  INTERNAL
  PUBLIC
}

enum StatRevisionType {
  VISITS
  PAD
}

enum AuditAction {
  LOGIN_PASSWORD_OK
  LOGIN_FAILED
  OTP_SENT
  OTP_VERIFIED
  OTP_FAILED
  LOGOUT
  CREATE
  UPDATE
  DELETE
  STATUS_CHANGE
  UPLOAD_MEDIA
  PASSWORD_RESET
}

// ==========================================
// M7: AUTHENTICATION, ADMIN USERS & AUDIT
// ==========================================

model AdminUser {
  id                  String    @id @default(uuid()) @db.Uuid
  email               String    @unique @db.VarChar(180)
  name                String    @db.VarChar(120)
  passwordHash        String    @map("password_hash")
  role                AdminRole @default(ADMIN)
  isActive            Boolean   @default(true) @map("is_active")
  mustChangePassword  Boolean   @default(false) @map("must_change_password")
  failedLoginAttempts Int       @default(0) @map("failed_login_attempts")
  lockedUntil         DateTime? @map("locked_until")
  lastLoginAt         DateTime? @map("last_login_at")
  createdById         String?   @map("created_by_id") @db.Uuid
  createdAt           DateTime  @default(now()) @map("created_at")
  updatedAt           DateTime  @updatedAt @map("updated_at")

  createdBy             AdminUser?             @relation("UserCreator", fields: [createdById], references: [id], onDelete: SetNull)
  createdUsers          AdminUser[]            @relation("UserCreator")
  otpChallenges         AdminOtpChallenge[]
  sessions              AdminSession[]
  auditLogs             AuditLog[]
  uploadedAssets        MediaAsset[]
  updatedDestinations   Destination[]          @relation("DestinationUpdatedBy")
  updatedPackages       TourPackage[]          @relation("PackageUpdatedBy")
  updatedVillages       TourismVillage[]       @relation("VillageUpdatedBy")
  updatedVisitStats     MonthlyVisitStat[]     @relation("VisitStatUpdatedBy")
  updatedPadStats       MonthlyPadStat[]       @relation("PadStatUpdatedBy")
  statisticRevisions    StatisticRevision[]

  @@map("admin_users")
}

model AdminOtpChallenge {
  id           String    @id @default(uuid()) @db.Uuid
  userId       String    @map("user_id") @db.Uuid
  otpHash      String    @map("otp_hash") @db.VarChar(128)
  expiresAt    DateTime  @map("expires_at")
  attemptCount Int       @default(0) @map("attempt_count")
  resendCount  Int       @default(0) @map("resend_count")
  lastSentAt   DateTime  @default(now()) @map("last_sent_at")
  verifiedAt   DateTime? @map("verified_at")
  consumedAt   DateTime? @map("consumed_at")
  ipAddress    String?   @map("ip_address") @db.VarChar(64)
  userAgent    String?   @map("user_agent") @db.VarChar(300)
  createdAt    DateTime  @default(now()) @map("created_at")

  user AdminUser @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, expiresAt])
  @@map("admin_otp_challenges")
}

model AdminSession {
  id               String    @id @default(uuid()) @db.Uuid
  userId           String    @map("user_id") @db.Uuid
  refreshTokenHash String    @unique @map("refresh_token_hash") @db.VarChar(128)
  ipAddress        String?   @map("ip_address") @db.VarChar(64)
  userAgent        String?   @map("user_agent") @db.VarChar(300)
  expiresAt        DateTime  @map("expires_at")
  revokedAt        DateTime? @map("revoked_at")
  createdAt        DateTime  @default(now()) @map("created_at")

  user AdminUser @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, revokedAt])
  @@map("admin_sessions")
}

model AuditLog {
  id         String      @id @default(uuid()) @db.Uuid
  actorId    String?     @map("actor_id") @db.Uuid
  actorEmail String?     @map("actor_email") @db.VarChar(180)
  actorRole  AdminRole?  @map("actor_role")
  action     AuditAction
  entityType String      @map("entity_type") @db.VarChar(60)
  entityId   String?     @map("entity_id") @db.VarChar(64)
  summary    String      @db.VarChar(300)
  changes    Json?
  ipAddress  String?     @map("ip_address") @db.VarChar(64)
  userAgent  String?     @map("user_agent") @db.VarChar(300)
  createdAt  DateTime    @default(now()) @map("created_at")

  actor AdminUser? @relation(fields: [actorId], references: [id], onDelete: SetNull)

  @@index([createdAt(sort: Desc)])
  @@index([actorId, createdAt(sort: Desc)])
  @@index([entityType, entityId])
  @@map("audit_logs")
}

// ==========================================
// M5 & M8: MEDIA STORAGE & GALLERY
// ==========================================

model MediaAsset {
  id           String   @id @default(uuid()) @db.Uuid
  originalName String   @map("original_name") @db.VarChar(255)
  mimeType     String   @map("mime_type") @db.VarChar(80)
  sizeBytes    Int      @map("size_bytes")
  storageKey   String   @unique @map("storage_key") @db.VarChar(300)
  displayUrl   String   @map("display_url") @db.VarChar(500)
  thumbUrl     String   @map("thumb_url") @db.VarChar(500)
  width        Int?
  height       Int?
  uploadedById String?  @map("uploaded_by_id") @db.Uuid
  createdAt    DateTime @default(now()) @map("created_at")

  uploadedBy          AdminUser?             @relation(fields: [uploadedById], references: [id], onDelete: SetNull)
  destinationCovers   Destination[]          @relation("DestinationCover")
  activityImages      DestinationActivity[]  @relation("ActivityImage")
  packageCovers       TourPackage[]          @relation("PackageCover")
  itineraryImages     TourPackageItinerary[] @relation("ItineraryImage")
  villageCovers       TourismVillage[]       @relation("VillageCover")
  galleryItems        GalleryItem[]

  @@map("media_assets")
}

// ==========================================
// M2 & M3: DESTINATIONS (OBJEK WISATA)
// ==========================================

model Destination {
  id                 String        @id @default(uuid()) @db.Uuid
  code               String        @unique @db.VarChar(32) // Contoh: KP-DST-001
  slug               String        @unique @db.VarChar(160)
  name               String        @db.VarChar(180)
  category           String        @db.VarChar(80)  // Wisata Alam & Air, Wisata Bahari, Agrowisata, Konservasi, dll.
  subCategory        String?       @map("sub_category") @db.VarChar(80)
  tagline            String?       @db.VarChar(220) // Label / Tagline kartu & detail
  badgeLabel         String?       @map("badge_label") @db.VarChar(60) // Mis. "Terpopuler", "Ikonik Tetrapod", "Sejuk 900 MDPL"
  shortSummary       String?       @map("short_summary") @db.VarChar(400)
  description        String?       @db.Text
  isRetribution      Boolean       @default(false) @map("is_retribution") // True untuk 8 objek teretribusi utama
  isFeatured         Boolean       @default(false) @map("is_featured")    // Tampil di Spotlight Carousel Landing Page
  sortOrder          Int           @default(0) @map("sort_order")

  // Lokasi & Geografis
  address            String?       @db.Text
  kalurahan          String?       @db.VarChar(100)
  kapanewon          String?       @db.VarChar(100)
  regency            String        @default("Kulon Progo") @db.VarChar(100)
  googleMapsUrl      String?       @map("google_maps_url") @db.VarChar(500)
  latitude           Decimal?      @db.Decimal(10, 7)
  longitude          Decimal?      @db.Decimal(10, 7)

  // Harga Tiket Masuk (HTM) — null jika informasi belum tersedia (FR-C2)
  ticketDomesticIdr  Int?          @map("ticket_domestic_idr")
  ticketForeignIdr   Int?          @map("ticket_foreign_idr")
  ticketUnit         String?       @default("Per Orang") @map("ticket_unit") @db.VarChar(50)
  ticketEffectiveAt  DateTime?     @map("ticket_effective_at") @db.Date
  ticketNotes        String?       @map("ticket_notes") @db.Text
  parkingMotorIdr    Int?          @map("parking_motor_idr")
  parkingCarIdr      Int?          @map("parking_car_idr")

  // Jam Operasional & Kontak Pengelola
  operatingDays      String?       @map("operating_days") @db.VarChar(160)
  openTime           String?       @map("open_time") @db.VarChar(20)  // Format "06:00"
  closeTime          String?       @map("close_time") @db.VarChar(20) // Format "18:00"
  managerName        String?       @map("manager_name") @db.VarChar(160)
  contactPhone       String?       @map("contact_phone") @db.VarChar(40)
  contactWhatsapp    String?       @map("contact_whatsapp") @db.VarChar(40)
  contactEmail       String?       @map("contact_email") @db.VarChar(180)
  instagramHandle    String?       @map("instagram_handle") @db.VarChar(120)
  instagramUrl       String?       @map("instagram_url") @db.VarChar(300)
  websiteUrl         String?       @map("website_url") @db.VarChar(300)
  externalReviewUrl  String?       @map("external_review_url") @db.VarChar(400) // Tautan Google Maps / review eksternal (FR-C5)

  // Akses & Informasi Tambahan
  accessDescription  String?       @map("access_description") @db.Text
  transportOptions   String?       @map("transport_options") @db.VarChar(300)
  roadCondition      String?       @map("road_condition") @db.VarChar(160)
  visitorTips        String?       @map("visitor_tips") @db.Text

  // Media, SEO & Publikasi
  coverAssetId       String?       @map("cover_asset_id") @db.Uuid
  coverCaption       String?       @map("cover_caption") @db.VarChar(300)
  coverAltText       String?       @map("cover_alt_text") @db.VarChar(300)
  metaTitle          String?       @map("meta_title") @db.VarChar(200)
  metaDescription    String?       @map("meta_description") @db.VarChar(320)
  metaKeywords       String?       @map("meta_keywords") @db.VarChar(400)
  infoSource         String?       @map("info_source") @db.VarChar(200)
  publishStatus      PublishStatus @default(DRAFT) @map("publish_status")
  needsUpdate        Boolean       @default(false) @map("needs_update")
  publishedAt        DateTime?     @map("published_at")
  contentUpdatedAt   DateTime      @default(now()) @map("content_updated_at")
  updatedById        String?       @map("updated_by_id") @db.Uuid
  createdAt          DateTime      @default(now()) @map("created_at")
  updatedAt          DateTime      @updatedAt @map("updated_at")

  coverAsset         MediaAsset?              @relation("DestinationCover", fields: [coverAssetId], references: [id], onDelete: SetNull)
  updatedBy          AdminUser?               @relation("DestinationUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  facilities         DestinationFacility[]
  activities         DestinationActivity[]
  packageLinks       TourPackageDestination[]
  galleryItems       GalleryItem[]
  visitStats         MonthlyVisitStat[]
  padStats           MonthlyPadStat[]

  @@index([publishStatus, isRetribution, sortOrder])
  @@index([category, kapanewon])
  @@map("destinations")
}

model Facility {
  id        String   @id @default(uuid()) @db.Uuid
  slug      String   @unique @db.VarChar(80)
  name      String   @db.VarChar(100)
  iconKey   String   @map("icon_key") @db.VarChar(60) // Mis. "parking", "toilet", "mushola", "culinary", "gazebo", "camping", "wifi", "wheelchair"
  sortOrder Int      @default(0) @map("sort_order")
  createdAt DateTime @default(now()) @map("created_at")

  destinations DestinationFacility[]

  @@map("facilities")
}

model DestinationFacility {
  destinationId String @map("destination_id") @db.Uuid
  facilityId    String @map("facility_id") @db.Uuid

  destination Destination @relation(fields: [destinationId], references: [id], onDelete: Cascade)
  facility    Facility    @relation(fields: [facilityId], references: [id], onDelete: Cascade)

  @@id([destinationId, facilityId])
  @@map("destination_facilities")
}

model DestinationActivity {
  id            String   @id @default(uuid()) @db.Uuid
  destinationId String   @map("destination_id") @db.Uuid
  title         String   @db.VarChar(160)
  description   String?  @db.Text
  imageAssetId  String?  @map("image_asset_id") @db.Uuid
  sortOrder     Int      @default(0) @map("sort_order")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  destination Destination @relation(fields: [destinationId], references: [id], onDelete: Cascade)
  imageAsset  MediaAsset? @relation("ActivityImage", fields: [imageAssetId], references: [id], onDelete: SetNull)

  @@index([destinationId, sortOrder])
  @@map("destination_activities")
}

// ==========================================
// M4: PAKET WISATA & DESA WISATA
// ==========================================

model TourPackage {
  id                 String        @id @default(uuid()) @db.Uuid
  slug               String        @unique @db.VarChar(160)
  name               String        @db.VarChar(200)
  category           String        @db.VarChar(80)  // Ekowisata & Alam, Wisata Bahari, Budaya & Desa, dll.
  shortSummary       String?       @map("short_summary") @db.VarChar(400)
  description        String?       @db.Text
  durationLabel      String?       @map("duration_label") @db.VarChar(80) // Mis. "1 Hari (8-10 Jam)"
  startPoint         String?       @map("start_point") @db.VarChar(180)
  mainRouteSummary   String?       @map("main_route_summary") @db.VarChar(300)
  minParticipants    Int?          @map("min_participants")

  // Harga & Ketentuan (Informasi saja — tidak ada modul transaksi)
  priceIdr           Int?          @map("price_idr")
  priceUnit          String?       @default("/ pax") @map("price_unit") @db.VarChar(50)
  minOrder           Int?          @map("min_order")
  priceNotes         String?       @map("price_notes") @db.Text
  includedItems      String[]      @default([]) @map("included_items")
  excludedItems      String[]      @default([]) @map("excluded_items")

  // Informasi Tambahan & Kontak Pengelola
  meetingPoint       String?       @map("meeting_point") @db.VarChar(220)
  contactWhatsapp    String?       @map("contact_whatsapp") @db.VarChar(40)
  organizerName      String?       @map("organizer_name") @db.VarChar(160)
  termsAndConditions String?       @map("terms_and_conditions") @db.Text
  weatherNotes       String?       @map("weather_notes") @db.Text
  cancellationPolicy String?       @map("cancellation_policy") @db.Text

  // Media & Publikasi
  coverAssetId       String?       @map("cover_asset_id") @db.Uuid
  infoSource         String?       @map("info_source") @db.VarChar(200)
  isFeatured         Boolean       @default(false) @map("is_featured")
  publishStatus      PublishStatus @default(DRAFT) @map("publish_status")
  publishedAt        DateTime?     @map("published_at")
  contentUpdatedAt   DateTime      @default(now()) @map("content_updated_at")
  updatedById        String?       @map("updated_by_id") @db.Uuid
  createdAt          DateTime      @default(now()) @map("created_at")
  updatedAt          DateTime      @updatedAt @map("updated_at")

  coverAsset       MediaAsset?              @relation("PackageCover", fields: [coverAssetId], references: [id], onDelete: SetNull)
  updatedBy        AdminUser?               @relation("PackageUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  destinations     TourPackageDestination[]
  itineraries      TourPackageItinerary[]
  galleryItems     GalleryItem[]

  @@index([publishStatus, isFeatured])
  @@map("tour_packages")
}

model TourPackageDestination {
  tourPackageId String @map("tour_package_id") @db.Uuid
  destinationId String @map("destination_id") @db.Uuid
  sortOrder     Int    @default(0) @map("sort_order")

  tourPackage TourPackage @relation(fields: [tourPackageId], references: [id], onDelete: Cascade)
  destination Destination @relation(fields: [destinationId], references: [id], onDelete: Cascade)

  @@id([tourPackageId, destinationId])
  @@map("tour_package_destinations")
}

model TourPackageItinerary {
  id            String   @id @default(uuid()) @db.Uuid
  tourPackageId String   @map("tour_package_id") @db.Uuid
  timeLabel     String?  @map("time_label") @db.VarChar(30) // Mis. "04.30"
  activityTitle String   @map("activity_title") @db.VarChar(200)
  description   String?  @db.Text
  imageAssetId  String?  @map("image_asset_id") @db.Uuid
  sortOrder     Int      @default(0) @map("sort_order")

  tourPackage TourPackage @relation(fields: [tourPackageId], references: [id], onDelete: Cascade)
  imageAsset  MediaAsset? @relation("ItineraryImage", fields: [imageAssetId], references: [id], onDelete: SetNull)

  @@index([tourPackageId, sortOrder])
  @@map("tour_package_itineraries")
}

model TourismVillage {
  id               String                @id @default(uuid()) @db.Uuid
  slug             String                @unique @db.VarChar(160)
  name             String                @db.VarChar(180)
  tagline          String?               @db.VarChar(200)
  classification   VillageClassification @default(BERKEMBANG)
  kapanewon        String?               @db.VarChar(100)
  kalurahan        String?               @db.VarChar(100)
  address          String?               @db.Text
  latitude         Decimal?              @db.Decimal(10, 7)
  longitude        Decimal?              @db.Decimal(10, 7)
  description      String?               @db.Text
  attractions      String[]              @default([])
  localProducts    String[]              @default([]) @map("local_products")
  managerName      String?               @map("manager_name") @db.VarChar(160) // Mis. Pokdarwis Nglinggo, BUMDes Banjarasri
  contactWhatsapp  String?               @map("contact_whatsapp") @db.VarChar(40)
  instagramUrl     String?               @map("instagram_url") @db.VarChar(300)
  coverAssetId     String?               @map("cover_asset_id") @db.Uuid
  infoSource       String?               @map("info_source") @db.VarChar(200)
  publishStatus    PublishStatus         @default(DRAFT) @map("publish_status")
  publishedAt      DateTime?             @map("published_at")
  contentUpdatedAt DateTime              @default(now()) @map("content_updated_at")
  updatedById      String?               @map("updated_by_id") @db.Uuid
  createdAt        DateTime              @default(now()) @map("created_at")
  updatedAt        DateTime              @updatedAt @map("updated_at")

  coverAsset   MediaAsset?   @relation("VillageCover", fields: [coverAssetId], references: [id], onDelete: SetNull)
  updatedBy    AdminUser?    @relation("VillageUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  galleryItems GalleryItem[]

  @@index([publishStatus, classification])
  @@map("tourism_villages")
}

model GalleryItem {
  id               String   @id @default(uuid()) @db.Uuid
  title            String   @db.VarChar(180)
  category         String   @db.VarChar(80) // Pantai, Alam dan Perbukitan, Air Terjun, Agrowisata, Desa Wisata, Budaya
  locationLabel    String?  @map("location_label") @db.VarChar(160)
  caption          String?  @db.Text
  altText          String?  @map("alt_text") @db.VarChar(300)
  photoCredit      String?  @map("photo_credit") @db.VarChar(160)
  mediaAssetId     String   @map("media_asset_id") @db.Uuid
  destinationId    String?  @map("destination_id") @db.Uuid
  tourPackageId    String?  @map("tour_package_id") @db.Uuid
  tourismVillageId String?  @map("tourism_village_id") @db.Uuid
  isPrimary        Boolean  @default(false) @map("is_primary")
  isPublic         Boolean  @default(true) @map("is_public")
  sortOrder        Int      @default(0) @map("sort_order")
  capturedAt       DateTime? @map("captured_at") @db.Date
  createdAt        DateTime @default(now()) @map("created_at")
  updatedAt        DateTime @updatedAt @map("updated_at")

  mediaAsset     MediaAsset      @relation(fields: [mediaAssetId], references: [id], onDelete: Cascade)
  destination    Destination?    @relation(fields: [destinationId], references: [id], onDelete: Cascade)
  tourPackage    TourPackage?    @relation(fields: [tourPackageId], references: [id], onDelete: Cascade)
  tourismVillage TourismVillage? @relation(fields: [tourismVillageId], references: [id], onDelete: Cascade)

  @@index([category, isPublic])
  @@index([destinationId, sortOrder])
  @@map("gallery_items")
}

// ==========================================
// M6 & M9: DATA PARIWISATA & REALISASI PAD
// ==========================================

model MonthlyVisitStat {
  id                String                @id @default(uuid()) @db.Uuid
  destinationId     String                @map("destination_id") @db.Uuid
  year              Int
  month             Int                   // 1..12
  wisnusCount       Int                   @map("wisnus_count") // >= 0
  wismanCount       Int                   @map("wisman_count") // >= 0
  totalCount        Int                   @map("total_count")  // Dihitung server: wisnusCount + wismanCount
  isPeakSeason      Boolean               @default(false) @map("is_peak_season")
  dataSource        String                @map("data_source") @db.VarChar(200)
  definition        String?               @db.VarChar(300)
  notes             String?               @db.Text
  publicationStatus StatPublicationStatus @default(INTERNAL) @map("publication_status")
  updatedById       String?               @map("updated_by_id") @db.Uuid
  createdAt         DateTime              @default(now()) @map("created_at")
  updatedAt         DateTime              @updatedAt @map("updated_at")

  destination Destination         @relation(fields: [destinationId], references: [id], onDelete: Cascade)
  updatedBy   AdminUser?          @relation("VisitStatUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  revisions   StatisticRevision[]

  @@unique([destinationId, year, month])
  @@index([year, month, publicationStatus])
  @@map("monthly_visit_stats")
}

model MonthlyPadStat {
  id                String                @id @default(uuid()) @db.Uuid
  destinationId     String                @map("destination_id") @db.Uuid
  year              Int
  month             Int                   // 1..12
  amountRupiah      BigInt                @map("amount_rupiah") // >= 0; gunakan BigInt karena miliaran Rupiah
  dataSource        String                @map("data_source") @db.VarChar(200)
  definition        String                @default("Realisasi pendapatan retribusi objek wisata dalam Rupiah") @db.VarChar(300)
  notes             String?               @db.Text
  publicationStatus StatPublicationStatus @default(INTERNAL) @map("publication_status")
  updatedById       String?               @map("updated_by_id") @db.Uuid
  createdAt         DateTime              @default(now()) @map("created_at")
  updatedAt         DateTime              @updatedAt @map("updated_at")

  destination Destination         @relation(fields: [destinationId], references: [id], onDelete: Cascade)
  updatedBy   AdminUser?          @relation("PadStatUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  revisions   StatisticRevision[]

  @@unique([destinationId, year, month])
  @@index([year, month, publicationStatus])
  @@map("monthly_pad_stats")
}

model AnnualPadTarget {
  year               Int      @id
  targetAmountRupiah BigInt   @map("target_amount_rupiah")
  notes              String?  @db.VarChar(300)
  updatedAt          DateTime @updatedAt @map("updated_at")

  @@map("annual_pad_targets")
}

model StatisticRevision {
  id           String           @id @default(uuid()) @db.Uuid
  statType     StatRevisionType @map("stat_type")
  visitStatId  String?          @map("visit_stat_id") @db.Uuid
  padStatId    String?          @map("pad_stat_id") @db.Uuid
  oldValue     Json             @map("old_value")
  newValue     Json             @map("new_value")
  changeReason String           @map("change_reason") @db.Text
  changedById  String?          @map("changed_by_id") @db.Uuid
  createdAt    DateTime         @default(now()) @map("created_at")

  visitStat MonthlyVisitStat? @relation(fields: [visitStatId], references: [id], onDelete: Cascade)
  padStat   MonthlyPadStat?   @relation(fields: [padStatId], references: [id], onDelete: Cascade)
  changedBy AdminUser?        @relation(fields: [changedById], references: [id], onDelete: SetNull)

  @@index([statType, createdAt(sort: Desc)])
  @@map("statistic_revisions")
}
```

### 3.3 Kebutuhan Seeding Awal (`prisma/seed.ts`)

1. **1 Akun `SUPER_ADMIN` awal** (kredensial diambil dari env `SEED_SUPERADMIN_EMAIL` & `SEED_SUPERADMIN_PASSWORD`, di-hash dengan `argon2id`).
2. **Master `Facility`**:
   `Area Parkir` (`parking`), `Toilet` (`toilet`), `Mushola` (`mushola`), `Warung Kuliner` (`culinary`), `Gazebo` (`gazebo`), `Area Istirahat` (`rest-area`), `Camping Area` (`camping`), `Dermaga Perahu` (`pier`), `Wi-Fi Publik` (`wifi`), `Akses Kursi Roda` (`wheelchair`).
3. **8 Objek Wisata Teretribusi (`isRetribution: true`)**:
   Waduk Sermo (`KP-DST-001`), Pantai Glagah (`KP-DST-002`), Ekowisata Sungai Mudal (`KP-DST-003`), Kebun Teh Nglinggo (`KP-DST-004`), Wisata Alam Kalibiru (`KP-DST-005`), Air Terjun Kembang Soka (`KP-DST-006`), Puncak Suroloyo (`KP-DST-007`), Pantai Trisik / Congot (`KP-DST-008`).
   > **Aturan `FR-H8` & `NFR-8`:** Pada lingkungan produksi, data migrasi awal masuk sebagai `DRAFT` hingga diverifikasi Dinas. Data dummy statistik hanya boleh di-seed saat `NODE_ENV !== 'production'` dan ditandai jelas.

---

## 4. Standar Kontrak API Global

### 4.1 Base URL & Response Envelope

- **Base Prefix:** `/api/v1`
- **Success Envelope:**
```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 12,
    "totalItems": 24,
    "totalPages": 2
  }
}
```
*(Untuk endpoint non-paginasi, properti `meta` boleh dihilangkan atau berisi metadata statistik / timestamp).*

- **Error Envelope (`HttpExceptionFilter`):**
  - Mendukung inline form validation (`FR-H12`) tanpa membocorkan stack trace (`NFR-9`).
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Periksa kembali data yang Anda masukkan.",
    "fieldErrors": {
      "wisnusCount": ["Jumlah wisatawan nusantara harus berupa bilangan bulat >= 0."],
      "dataSource": ["Sumber data wajib diisi."]
    }
  }
}
```
- **Standard Error Codes:** `BAD_REQUEST`, `VALIDATION_ERROR`, `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `ACCOUNT_DISABLED`, `ACCOUNT_LOCKED`, `OTP_EXPIRED`, `OTP_INVALID`, `OTP_TOO_MANY_ATTEMPTS`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `RATE_LIMITED`, `INTERNAL_ERROR`.

### 4.2 Keamanan, CORS, Rate Limiting & File Upload

- **CORS:** Whitelist origin dari `FRONTEND_ORIGIN` (mendukung `credentials: true` untuk HttpOnly refresh cookie).
- **Rate Limiting (`@nestjs/throttler`):**
  - Global public: `120 req / menit / IP`.
  - Login & Verify OTP: `5 req / menit / IP` + account lockout 15 menit setelah 5 kali gagal password/OTP (`NFR-7`).
  - Resend OTP: cooldown `60 detik` antar pengiriman dan maksimal `3x` resend per `challengeId`.
- **Upload Foto (`FR-H5`, `FR-H6`, `FR-H11`, `NFR-7`):**
  - Endpoint upload menerima `multipart/form-data` (field `file`).
  - Validasi **ekstensi + magic bytes** (hanya `image/jpeg`, `image/png`, `image/webp`) dan ukuran maksimal `5 MB` (`5 * 1024 * 1024` bytes, configurable via `MAX_UPLOAD_SIZE_MB`).
  - Nama file di-generate ulang dengan UUID acak; proses via `sharp` (auto-orient EXIF, strip GPS metadata privasi, resize max lebar `1920px` menjadi `display.webp` dan max lebar `480px` menjadi `thumb.webp`).
  - Tolak SVG/HTML/executable untuk mencegah Stored XSS.

---

## 5. Autentikasi 2-Tahap (Email + Password → 6-Digit OTP) & Mail Service

### 5.1 Alur Sequence Diagram (Auth + RBAC)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin / SuperAdmin
    participant FE as Frontend Web
    participant Auth as NestJS AuthModule
    participant DB as PostgreSQL (Prisma)
    participant Mail as MailModule (SMTP/Resend/Console)

    Admin->>FE: Input Email & Password (/admin/login)
    FE->>Auth: POST /api/v1/admin/auth/login
    Auth->>DB: Cek AdminUser, isActive, lockedUntil, argon2.verify(password)
    alt Kredensial salah / nonaktif
        Auth->>DB: Catat AuditLog (LOGIN_FAILED)
        Auth-->>FE: 401/403 (Pesan jelas + arahkan ke PIC akses)
    else Password valid
        Auth->>Auth: Generate 6-digit OTP (crypto.randomInt 100000..999999)
        Auth->>DB: Simpan AdminOtpChallenge (HMAC-SHA256 hash, TTL 5 menit)
        Auth->>Mail: Kirim email OTP 6 digit ke user.email
        Auth->>DB: Catat AuditLog (LOGIN_PASSWORD_OK, OTP_SENT)
        Auth-->>FE: 200 OK { challengeToken, maskedEmail, expiresInSeconds: 300 }
    end

    Admin->>FE: Input kode 6 digit di web
    FE->>Auth: POST /api/v1/admin/auth/verify-otp { challengeToken, otpCode }
    Auth->>DB: Verifikasi challengeId, expiredAt, attemptCount < 5, timingSafeEqual(hash)
    alt OTP salah / kadaluarsa
        Auth->>DB: Increment attemptCount & AuditLog (OTP_FAILED)
        Auth-->>FE: 400/401 OTP_INVALID / OTP_EXPIRED
    else OTP valid
        Auth->>DB: Tandai challenge consumedAt, buat AdminSession (refreshHash)
        Auth->>DB: Update lastLoginAt & AuditLog (OTP_VERIFIED)
        Auth-->>FE: 200 OK { accessToken (15m), refreshToken (HttpOnly cookie / body), user }
    end
```

### 5.2 Spesifikasi Teknis OTP & JWT

- **Pembuatan OTP:** Gunakan `crypto.randomInt(100000, 1000000).toString()` (CSPRNG, selalu 6 digit).
- **Penyimpanan Aman:** Jangan simpan OTP plaintext di database. Simpan `HMAC-SHA256(otpCode, OTP_SECRET)` ke `admin_otp_challenges.otp_hash`.
- **`challengeToken`:** JWT bertanda tangan pendek (`5 menit`) dengan `purpose: "ADMIN_OTP_CHALLENGE"`, `sub: user.id`, `challengeId: challenge.id`. Token ini **tidak** bisa dipakai mengakses endpoint admin lain (ditolak `JwtAuthGuard`).
- **Session & Token:**
  - `accessToken`: JWT `15 menit` berisi `{ sub, email, role, sessionId, purpose: "ADMIN_ACCESS" }`.
  - `refreshToken`: Random 48-byte hex token, disimpan ter-hash (`SHA-256`) di tabel `admin_sessions`, masa berlaku `7 hari` (`12 jam` idle timeout opsional sesuai kebijakan Kominfo).
- **RBAC Guard (`FR-G2`, `FR-G3`):**
  - `@Roles(AdminRole.SUPER_ADMIN)` wajib dipasang pada endpoint `/admin/users/**` dan `/admin/audit-logs`.
  - `@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)` pada endpoint CMS & Statistik lainnya.

### 5.3 Arsitektur `MailModule` (Swappable Adapter)

Buat interface `MailTransport` di `src/modules/mail/mail.interface.ts`:
- `sendOtpEmail(params: { to: string; name: string; otpCode: string; expiresMinutes: number }): Promise<void>`
- `sendAccountCreatedNotice(...)` / `sendPasswordResetNotice(...)`
- Pilih implementasi berdasarkan `MAIL_DRIVER`:
  1. `console` (lokal tanpa internet): mencetak kode OTP 6 digit ke logger NestJS / Mailpit lokal.
  2. `smtp` (`nodemailer`): mendukung **Gmail SMTP + App Password**, **Mailpit** (`localhost:1025`), **Brevo SMTP**, maupun **SMTP Relay resmi Kominfo**.
  3. `resend` (`resend` SDK): mengirim via HTTPS API Resend (cocok jika sudah memiliki domain terverifikasi).

---

## 6. Spesifikasi Lengkap Seluruh Endpoint API

### 6.1 Modul Publik (`/api/v1/public/*`) — Tanpa Login (`@Public()`)

> Seluruh endpoint publik **hanya** mengembalikan konten `publishStatus = PUBLISHED` dan statistik `publicationStatus = PUBLIC`.

#### A. Landing Page Aggregator — `GET /api/v1/public/home`
Menyuplai seluruh data awal untuk halaman `Landing Page` (Figma `36:940`) dalam 1 request:
- **Response `data`:**
  - `heroCounters`: `{ retributionDestinationsCount: number, activeVillagesCount: number }`
  - `featuredDestinations`: array maksimal 8 kartu dari 8 objek teretribusi (`id`, `slug`, `name`, `category`, `badgeLabel`, `kapanewon`, `shortSummary`, `ticketDomesticIdr`, `coverImage: { displayUrl, thumbUrl, altText }`). **Tanpa rating/review score internal.**
  - `spotlights`: destinasi dengan `isFeatured = true` (`slug`, `name`, `tagline`, `description`, `kapanewon`, `operatingHoursSummary`, `googleMapsDirectionsUrl`, `coverImage`).
  - `tourismSummary`: ringkasan tahun publik terakhir (`year`, `totalVisits`, `wisnusCount`, `wisnusSharePercent`, `wismanCount`, `yoyGrowthPercent`, `totalPadRupiah`, `padTargetPercent`, `monthlySeries: [{ month, label, wisnus, wisman, total, isPeakSeason }]`, `metadata`).
  - `featuredPackages`: maksimal 3 paket wisata (`slug`, `name`, `category`, `durationLabel`, `priceIdr`, `priceUnit`, `highlights` max 4 dari `includedItems`, `coverImage`).

#### B. Pencarian Terpadu — `GET /api/v1/public/search`
- **Query:** `q` (string, min 1 char), `type` (`all` \| `destinations` \| `packages` \| `villages`, default `all`).
- **Response (`FR-B5`):** Hasil dikelompokkan per kategori: `{ destinations: [...], tourPackages: [...], tourismVillages: [...] }` beserta `totalMatches`.

#### C. Katalog Destinasi — `GET /api/v1/public/destinations`
- **Query:** `q`, `category`, `kapanewon`, `isRetribution` (`boolean`), `sort` (`order` \| `name_asc` \| `newest`), `page` (default `1`), `limit` (default `12`).
- **Response:** Paginated list kartu destinasi seragam (`slug`, `name`, `category`, `subCategory`, `badgeLabel`, `kapanewon`, `shortSummary`, `ticketDomesticIdr`, `coverImage`, `contentUpdatedAt`).

#### D. Halaman Detail Objek Wisata — `GET /api/v1/public/destinations/:slug` (Panduan Khusus UI Belum Jadi di Figma!)
Karena halaman **Detail Objek Wisata** belum digambar di Figma High Fidelity, frontend dan backend **wajib** menyelaraskan struktur kontrak API ini dengan urutan seksi **SRS 3.1 M3 & FR-C1 s.d. FR-C9**:

- **URL Route Frontend yang Disarankan:** `/destinasi/[slug]` (dipicu dari tombol **`Detail >`** pada setiap kartu di Landing Page & Halaman Destinasi).
- **Kontrak Response `200 OK` (`data`):**
```json
{
  "id": "uuid",
  "code": "KP-DST-001",
  "slug": "waduk-sermo-menoreh",
  "name": "Waduk Sermo Menoreh",
  "category": "Wisata Alam & Air",
  "subCategory": "Waduk & Danau",
  "tagline": "Danau buatan eksotis di pelukan Perbukitan Menoreh",
  "shortSummary": "...",
  "description": "Narasi lengkap objek wisata...",
  "coverImage": {
    "displayUrl": "/uploads/destinations/xxx-display.webp",
    "thumbUrl": "/uploads/destinations/xxx-thumb.webp",
    "caption": "...",
    "altText": "..."
  },
  "ticket": {
    "domesticIdr": 10000,
    "foreignIdr": 25000,
    "unit": "Per Orang",
    "effectiveAt": "2025-01-01",
    "parkingMotorIdr": 3000,
    "parkingCarIdr": 5000,
    "notes": "Sudah termasuk asuransi Jasa Raharja"
  },
  "schedule": {
    "operatingDays": "Setiap Hari (Senin - Minggu)",
    "openTime": "06:00",
    "closeTime": "18:00"
  },
  "activities": [
    {
      "id": "uuid",
      "title": "Berperahu Keliling Waduk",
      "description": "Menikmati panorama perbukitan dari atas perahu wisata.",
      "imageUrl": "/uploads/destinations/act-display.webp"
    }
  ],
  "facilities": [
    { "slug": "parking", "name": "Area Parkir Luas", "iconKey": "parking" },
    { "slug": "toilet", "name": "Toilet Umum", "iconKey": "toilet" }
  ],
  "location": {
    "address": "Dusun Sermo Tengah, Kalurahan Hargowilis, Kapanewon Kokap...",
    "kalurahan": "Hargowilis",
    "kapanewon": "Kokap",
    "regency": "Kulon Progo",
    "latitude": -7.8264,
    "longitude": 110.1189,
    "googleMapsUrl": "https://maps.google.com/?q=-7.8264,110.1189",
    "directionsUrl": "https://www.google.com/maps/dir/?api=1&destination=-7.8264,110.1189"
  },
  "access": {
    "description": "Rute terbaik dari Kota Wates...",
    "transportOptions": "Kendaraan Pribadi, Ojek Wisata",
    "roadCondition": "Beraspal Halus & Mudah Diakses",
    "visitorTips": "Datang pagi hari untuk menikmati kabut dan sunrise."
  },
  "contact": {
    "managerName": "Pokdarwis Sermo Lestari",
    "phone": "+62 812-3456-7890",
    "whatsapp": "6281234567890",
    "whatsappUrl": "https://wa.me/6281234567890",
    "email": null,
    "instagramHandle": "@waduksermo.official",
    "instagramUrl": "https://instagram.com/waduksermo.official",
    "websiteUrl": null
  },
  "externalLinks": {
    "reviewUrl": "https://maps.google.com/...",
    "instagramUrl": "https://instagram.com/waduksermo.official"
  },
  "latestVisitSummary": {
    "hasData": true,
    "year": 2024,
    "month": 12,
    "wisnusCount": 24100,
    "wismanCount": 180,
    "totalCount": 24280,
    "metadata": {
      "periodLabel": "Desember 2024",
      "source": "UPTD Kawasan Sermo",
      "unit": "Kunjungan wisatawan",
      "updatedAt": "2025-01-15T08:00:00.000Z",
      "disclaimer": "Data rekap periode bulanan, bukan kondisi real-time."
    }
  },
  "gallery": [
    {
      "id": "uuid",
      "title": "Panorama Pagi Waduk Sermo",
      "displayUrl": "/uploads/gallery/xxx-display.webp",
      "thumbUrl": "/uploads/gallery/xxx-thumb.webp",
      "caption": "...",
      "altText": "...",
      "photoCredit": "Dinas Pariwisata Kab. Kulon Progo"
    }
  ],
  "relatedPackages": [
    {
      "slug": "one-day-menoreh-highland-adventure",
      "name": "One-Day Menoreh Highland Adventure",
      "durationLabel": "1 Hari (8-10 Jam)",
      "priceIdr": 350000,
      "priceUnit": "/ pax",
      "coverThumbUrl": "/uploads/packages/xxx-thumb.webp"
    }
  ],
  "seo": {
    "metaTitle": "Waduk Sermo Menoreh - Pesona Kulon Progo",
    "metaDescription": "...",
    "metaKeywords": "waduk sermo, wisata kokap, menoreh",
    "structuredData": {
      "@context": "https://schema.org",
      "@type": "TouristAttraction",
      "name": "Waduk Sermo Menoreh",
      "description": "...",
      "geo": { "@type": "GeoCoordinates", "latitude": -7.8264, "longitude": 110.1189 }
    }
  },
  "infoSource": "Pokdarwis Sermo Lestari / Dinas Pariwisata Kab. Kulon Progo",
  "contentUpdatedAt": "2025-05-14T02:42:00.000Z"
}
```
- **Aturan Wajib Implementasi Detail:**
  1. `directionsUrl` selalu dibangun otomatis dari `latitude` & `longitude` jika tersedia: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}` (`SRS 3.3`).
  2. Jika objek belum memiliki record statistik `PUBLIC`, kembalikan `latestVisitSummary: { hasData: false, metadata: null }`.
  3. Bila slug tidak ditemukan atau statusnya masih `DRAFT`, kembalikan `404 Not Found`.

#### E. Paket Wisata, Desa Wisata, Galeri & SEO Publik

| Endpoint | Metode | Query / Params | Ringkasan Output |
| :--- | :--- | :--- | :--- |
| `/public/tour-packages` | `GET` | `q`, `category`, `page`, `limit` | List paket `PUBLISHED` (cover, duration, price, priceUnit, top 4 includedItems) |
| `/public/tour-packages/:slug` | `GET` | `slug` | Detail lengkap paket, `itineraries` terurut, `includedItems`, `excludedItems`, `destinations` tertaut (`FR-D4`), S&K, pembatalan, meeting point, WA pengelola |
| `/public/tourism-villages` | `GET` | `q`, `classification`, `kapanewon`, `page`, `limit` | List desa wisata `PUBLISHED` |
| `/public/tourism-villages/:slug` | `GET` | `slug` | Profil lengkap desa wisata, atraksi, produk lokal, lokasi, kontak Pokdarwis, galeri |
| `/public/gallery` | `GET` | `destinationSlug`, `category`, `q`, `page`, `limit` (default `9`) | Grid foto `3×3` + metadata lengkap (`caption`, `altText`, `photoCredit`, `locationLabel`, `displayUrl`, `thumbUrl`) untuk lightbox (`FR-E1`–`FR-E3`) |
| `/public/seo/sitemap` | `GET` | — | Daftar `{ type, slug, updatedAt }` semua entity `PUBLISHED` untuk `sitemap.xml` (`NFR-6`) |

#### F. Data Pariwisata Publik (`/api/v1/public/statistics/*`)

| Endpoint | Metode | Query Params | Ringkasan Output |
| :--- | :--- | :--- | :--- |
| `/public/statistics/overview` | `GET` | `year` (default: tahun `PUBLIC` terbaru), `month` (opsional) | KPI cards (Total Kunjungan + YoY %, Wisnus + share %, Wisman + YoY %, Realisasi PAD + `% Target APBD`), chart 12 bulan (`isPeakSeason`), dan `metadata` wajib |
| `/public/statistics/visits` | `GET` | `year`, `month`, `destinationSlug` | Rincian kunjungan per objek per periode (`wisnusCount`, `wismanCount`, `totalCount`) + `hasData` + `metadata` wajib (`FR-F1`, `FR-F2`, `FR-F4`, `FR-F8`) |
| `/public/statistics/pad` | `GET` | `year`, `month`, `destinationSlug` | Rincian realisasi PAD (`amountRupiah` string, `definition`, `dataSource`) + total tahunan & perbandingan target APBD + `hasData` + `metadata` wajib (`FR-F3`, `FR-F4`) |

---

### 6.2 Modul Autentikasi Admin (`/api/v1/admin/auth/*`)

| Endpoint | Metode | Akses | Body Request | Response `data` / Catatan |
| :--- | :--- | :--- | :--- | :--- |
| `/admin/auth/login` | `POST` | Public (Throttled) | `{ email, password }` | Validasi kredensial & status aktif → kirim OTP 6 digit ke email → return `{ challengeToken, maskedEmail, expiresInSeconds: 300 }` |
| `/admin/auth/verify-otp` | `POST` | Public (Throttled) | `{ challengeToken, otpCode }` | Validasi 6-digit OTP → return `{ accessToken, refreshToken, user: { id, email, name, role, mustChangePassword } }` |
| `/admin/auth/resend-otp` | `POST` | Public (Throttled) | `{ challengeToken }` | Cooldown 60s, max 3 resend → kirim ulang OTP baru (invalidasi hash OTP lama) → `{ challengeToken, expiresInSeconds: 300, resendRemaining }` |
| `/admin/auth/refresh` | `POST` | Public (Cookie/Body) | `{ refreshToken? }` | Rotasi refresh token → issue `accessToken` + `refreshToken` baru |
| `/admin/auth/logout` | `POST` | Auth (`ADMIN`/`SUPER_ADMIN`) | `{ refreshToken? }` | Revoke session di `admin_sessions` + catat `AuditLog(LOGOUT)` |
| `/admin/auth/me` | `GET` | Auth (`ADMIN`/`SUPER_ADMIN`) | — | Profil akun login saat ini + permissions |
| `/admin/auth/change-password` | `PATCH` | Auth (`ADMIN`/`SUPER_ADMIN`) | `{ currentPassword, newPassword }` | Ganti sandi sendiri (min 8 char kombinasi huruf & angka) |

---

### 6.3 Modul Manajemen Akun Admin & Audit Log (`/api/v1/admin/users/*`, `/audit-logs`) — Khusus `SUPER_ADMIN`

| Endpoint | Metode | Body / Query | Perilaku & Catatan |
| :--- | :--- | :--- | :--- |
| `/admin/users` | `GET` | `q`, `role`, `isActive`, `page`, `limit` | List seluruh akun `ADMIN` & `SUPER_ADMIN` (tanpa `passwordHash`) |
| `/admin/users` | `POST` | `{ email, name, password, role, mustChangePassword? }` | **Super Admin menambah Admin baru berdasarkan email dan password**; email unik; password di-hash `argon2`; catat `AuditLog(CREATE)` |
| `/admin/users/:id` | `PATCH` | `{ name?, role? }` | Ubah nama atau role (`ADMIN` ↔ `SUPER_ADMIN`). Cegah Super Admin menurunkan role dirinya sendiri jika ia satu-satunya Super Admin aktif |
| `/admin/users/:id/status` | `PATCH` | `{ isActive: boolean }` | Aktifkan / nonaktifkan akun. Saat dinonaktifkan, revoke seluruh `AdminSession` aktif milik user tersebut |
| `/admin/users/:id/reset-password` | `POST` | `{ newPassword, mustChangePassword?: true }` | Super Admin reset kata sandi admin, revoke sesi aktif, catat `AuditLog(PASSWORD_RESET)` |
| `/admin/audit-logs` | `GET` | `actorId`, `action`, `entityType`, `from`, `to`, `page`, `limit` | Riwayat aktivitas (`FR-G5`, `NFR-10`) |

---

### 6.4 Modul Dashboard Admin (`/api/v1/admin/dashboard`)

- **Akses:** `ADMIN`, `SUPER_ADMIN`
- **Query:** `recentLimit` (default `5`)
- **Response `data`:**
  - `activePeriodLabel`: mis. `"Januari 2025"` (dari periode statistik terbaru)
  - `kpis`: `{ totalDestinations, publishedDestinations, draftDestinations, needsUpdateDestinations, totalPackages, totalVillages, totalGalleryPhotos, lastStatisticUpdatedAt }`
  - `recentContentUpdates`: gabungan terbaru dari `Destination`, `TourPackage`, dan `TourismVillage` (`id`, `entityType`, `name`, `publishStatus`, `contentUpdatedAt`, `updatedByName`) — menyuplai tabel *"Pembaruan Konten Terbaru"* di Figma `279:274`
  - `syncSummary`: `{ latestVisitUpdateAt, latestPadUpdateAt, latestContentUpdateAt }`

---

### 6.5 Modul CMS Konten Admin (`/api/v1/admin/*`) — `ADMIN` & `SUPER_ADMIN`

#### A. Master Fasilitas (`/admin/facilities`)
- `GET /admin/facilities` — list semua fasilitas (terurut `sortOrder`).
- `POST /admin/facilities` — tambah fasilitas (`{ name, slug?, iconKey, sortOrder? }`).
- `DELETE /admin/facilities/:id` — hapus fasilitas.

#### B. Manajemen Destinasi (`/admin/destinations`)
Mendukung seluruh field halaman **Manajemen Destinasi**, **Tambah Destinasi Baru (Section A–I)**, dan **Edit Destinasi (Section A–I)** di Figma:
- `GET /admin/destinations`: query `q`, `category`, `publishStatus`, `needsUpdate`, `sort` (`updated_desc` \| `name_asc` \| `code_asc`), `page`, `limit`; juga mengembalikan `summary: { total, published, needsUpdate }` untuk ringkasan kartu atas.
- `GET /admin/destinations/:id`: detail lengkap seluruh field A–I beserta `facilityIds`, `activities`, dan `galleryItems`.
- `POST /admin/destinations`: buat destinasi baru (auto-generate `code` seperti `KP-DST-009` bila tidak diisi, auto-slug unik dari `name`, default `publishStatus: "DRAFT"`).
- `PUT /admin/destinations/:id`: update seluruh field termasuk `facilityIds[]`, dan nested upsert `activities[]` (`title`, `description`, `imageAssetId`, `sortOrder`). Otomatis set `contentUpdatedAt = now()` dan `updatedById = currentUser.id`.
- `PATCH /admin/destinations/:id/status`: ubah cepat `{ publishStatus, needsUpdate? }`.
- `GET /admin/destinations/:id/delete-impact`: hitung jumlah relasi (`galleryCount`, `visitStatCount`, `padStatCount`, `packageLinksCount`) untuk dialog konfirmasi hapus (`FR-H9`).
- `DELETE /admin/destinations/:id`: hapus destinasi + catat `AuditLog(DELETE)`.

#### C. Manajemen Paket Wisata (`/admin/tour-packages`)
Mendukung Section 01–08 di Figma (`279:2489` & `279:3030`):
- `GET /admin/tour-packages`: query `q`, `category`, `publishStatus`, `page`, `limit`.
- `GET /admin/tour-packages/:id`: detail lengkap paket termasuk `destinationIds[]` dan `itineraries[]`.
- `POST /admin/tour-packages` & `PUT /admin/tour-packages/:id`: kelola info dasar, durasi, start point, rute, min peserta, `priceIdr`, `priceUnit`, `minOrder`, `includedItems[]`, `excludedItems[]`, `meetingPoint`, `contactWhatsapp`, `termsAndConditions`, `weatherNotes`, `cancellationPolicy`, `coverAssetId`, `destinationIds[]`, dan `itineraries[]` (`timeLabel`, `activityTitle`, `description`, `imageAssetId`, `sortOrder`).
- `PATCH /admin/tour-packages/:id/status` & `DELETE /admin/tour-packages/:id`.

#### D. Manajemen Desa Wisata (`/admin/tourism-villages`)
Mendukung Figma `279:1271`:
- `GET /admin/tourism-villages`: query `q`, `classification`, `publishStatus`, `page`, `limit`; mengembalikan `summary: { totalVillages, mandiriCount, publishedPercentage }`.
- `GET /admin/tourism-villages/:id`, `POST /admin/tourism-villages`, `PUT /admin/tourism-villages/:id`, `PATCH /admin/tourism-villages/:id/status`, `DELETE /admin/tourism-villages/:id`.

#### E. Manajemen Galeri & Unggah Media (`/admin/media`, `/admin/gallery`)
Mendukung Figma `279:3739` & `FR-H5`–`FR-H7`:
- `POST /admin/media/upload`: unggah 1 file (`JPG`/`PNG`/`WebP`, max `5 MB`), return `{ id, displayUrl, thumbUrl, sizeBytes, width, height }` untuk preview instan sebelum form disimpan (`FR-H5`).
- `GET /admin/gallery`: query `q` (judul, destinasi, altText), `category`, `entityType`, `destinationId`, `page`, `limit`; juga mengembalikan `storageStats: { totalPhotos, usedBytes, maxQuotaBytes }`.
- `POST /admin/gallery`: simpan metadata foto galeri (`title`, `category`, `locationLabel`, `caption`, `altText`, `photoCredit`, `mediaAssetId`, `destinationId?`, `tourPackageId?`, `tourismVillageId?`, `isPrimary`). Jika `isPrimary: true` untuk sebuah `destinationId`, otomatis nonaktifkan `isPrimary` foto lain pada destinasi tersebut.
- `PATCH /admin/gallery/:id`: ubah `title`, `category`, `caption`, `altText`, `photoCredit`, `sortOrder`, `isPrimary`, `isPublic`.
- `DELETE /admin/gallery/:id`: hapus item galeri + hapus file fisik jika `MediaAsset` tidak dipakai entitas lain.

---

### 6.6 Modul Manajemen Data Statistik Admin (`/api/v1/admin/statistics/*`) — `ADMIN` & `SUPER_ADMIN`

| Endpoint | Metode | Body / Query | Aturan Validasi & Bisnis |
| :--- | :--- | :--- | :--- |
| `/admin/statistics/visits` | `GET` | `year`, `month`, `destinationId`, `publicationStatus`, `q`, `page`, `limit` | Tabel Pengelolaan Data Kunjungan + total akumulasi tahunan |
| `/admin/statistics/visits` | `POST` | `{ destinationId, year, month, wisnusCount, wismanCount, isPeakSeason?, dataSource, definition?, notes?, publicationStatus? }` | `wisnusCount >= 0` & `wismanCount >= 0` (int). Server hitung `totalCount = wisnusCount + wismanCount`. Tolak duplikasi `(destinationId, year, month)` dengan `409 CONFLICT` (`FR-I3`). Default status `INTERNAL` (`FR-I4`) |
| `/admin/statistics/visits/:id` | `PUT` | `{ wisnusCount, wismanCount, isPeakSeason?, dataSource, notes?, changeReason? }` | **Jika record sudah berstatus `PUBLIC`, `changeReason` wajib diisi** dan perubahan lama→baru disimpan ke `statistic_revisions` (`FR-I6`) |
| `/admin/statistics/visits/:id/publication` | `PATCH` | `{ publicationStatus: "INTERNAL" \| "PUBLIC" }` | Toggle publikasi & catat `AuditLog(STATUS_CHANGE)` |
| `/admin/statistics/pad` | `GET` | `year`, `month`, `destinationId`, `publicationStatus`, `q`, `page`, `limit` | Tabel Pengelolaan Realisasi PAD + KPI total tahunan, tren 12 bulan, & perbandingan target APBD |
| `/admin/statistics/pad` | `POST` | `{ destinationId, year, month, amountRupiah, dataSource, definition?, notes?, publicationStatus? }` | `amountRupiah` bilangan bulat non-negatif (`>= 0`). Unik per `(destinationId, year, month)`. Default `INTERNAL` |
| `/admin/statistics/pad/:id` | `PUT` | `{ amountRupiah, dataSource, definition?, notes?, changeReason? }` | Wajib `changeReason` jika sudah `PUBLIC`; catat ke `statistic_revisions` |
| `/admin/statistics/pad/:id/publication` | `PATCH` | `{ publicationStatus: "INTERNAL" \| "PUBLIC" }` | Toggle publikasi PAD |
| `/admin/statistics/pad-targets/:year` | `PUT` | `{ targetAmountRupiah, notes? }` | Set/update Target APBD tahunan untuk kartu `"% Target APBD"` |
| `/admin/statistics/revisions` | `GET` | `statType`, `statId`, `page`, `limit` | Lihat riwayat revisi angka publik (`FR-I6`) |

---

## 7. Contoh `.env.example` Backend

```env
# App
NODE_ENV=development
PORT=4000
APP_URL=http://localhost:4000
FRONTEND_ORIGIN=http://localhost:3000

# PostgreSQL + Prisma
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pesona_kp?schema=public"

# JWT & OTP Security (Ganti dengan random 64-char hex di staging/prod!)
JWT_ACCESS_SECRET="replace-with-strong-access-secret"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_SECRET="replace-with-strong-refresh-secret"
JWT_REFRESH_EXPIRES_IN="7d"
OTP_HMAC_SECRET="replace-with-strong-otp-hmac-secret"
OTP_TTL_SECONDS=300
OTP_MAX_ATTEMPTS=5
OTP_RESEND_COOLDOWN_SECONDS=60

# Mail Service Driver: "console" | "smtp" | "resend"
MAIL_DRIVER=console
MAIL_FROM_NAME="Pesona Kulon Progo Admin"
MAIL_FROM_EMAIL="no-reply@kulonprogokab.go.id"

# Jika MAIL_DRIVER=smtp (Gmail App Password / Mailpit / Brevo / SMTP Kominfo)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=""
SMTP_PASS=""

# Jika MAIL_DRIVER=resend
RESEND_API_KEY=""

# Storage & Upload
STORAGE_DRIVER=local
STORAGE_LOCAL_DIR="./storage/uploads"
PUBLIC_MEDIA_BASE_URL="http://localhost:4000/uploads"
MAX_UPLOAD_SIZE_MB=5
MAX_STORAGE_QUOTA_GB=5

# Seed Super Admin Awal
SEED_SUPERADMIN_EMAIL="superadmin@kulonprogokab.go.id"
SEED_SUPERADMIN_NAME="Super Admin Dinpar"
SEED_SUPERADMIN_PASSWORD="ChangeMe123!"
```

---

## 8. Prompt Starter untuk AI Agent (Copy-Paste saat Mulai Sesi)

### 8.1 Aturan Wajib Log Keputusan & Implementasi (`backend/AGENT_DECISIONS.md`)

Semua AI Agent (Fase 0, Track A, maupun Track B) **wajib mendokumentasikan setiap keputusan teknis dan hasil implementasi** ke **satu file Markdown tunggal**: `backend/AGENT_DECISIONS.md` (buat file ini jika belum ada, dan **selalu append entri baru** tanpa menghapus/menimpa catatan agent lain).

Setiap selesai mengerjakan satu fitur/modul atau mengambil keputusan teknis (mis. penyesuaian DTO, nama library, konfigurasi guard/middleware, edge case, atau perubahan env), agent **wajib** menambahkan entri dengan format berikut:

```markdown
## [YYYY-MM-DD HH:mm] [Track A / Track B / Fase 0] — <Judul Singkat Fitur/Keputusan>

- **Modul / File Terkait:** `src/modules/...`, `prisma/...`
- **Keputusan yang Diambil & Alasan:** (jelaskan pilihan teknis, asumsi, atau trade-off yang diambil)
- **Ringkasan Implementasi:** (endpoint, DTO, service, guard, atau utilitas yang dibuat/diubah)
- **Dampak ke Track Lain / Frontend:** (mis. perubahan kontrak response, env var baru, atau dependency yang diekspor — tulis `Tidak ada` jika nihil)
- **Verifikasi:** (hasil `typecheck`, `lint`, migrasi, atau pengujian endpoint)
```

### 8.2 Prompt Starter

Saat salah satu developer memulai sesi dengan AI Agent di `backend/`:

- **Untuk Agent Fase 0 (Fondasi Bersama):**
  > *"Baca `backend/BACKEND_REFERENCE.md` secara menyeluruh (serta `backend/AGENT_DECISIONS.md` jika sudah ada). Kamu bertugas menyiapkan **Fase 0 (Fondasi Bersama)**: setup NestJS, `prisma/schema.prisma`, migrasi awal + `seed.ts`, `PrismaModule`, `common/` (envelope, error filter, pagination, guards, decorators, `BigInt` serializer), `MailModule`, `StorageModule`, dan `AuditModule`. Setiap keputusan teknis dan hasil implementasi yang kamu buat **wajib didokumentasikan secara append-only ke satu file tunggal `backend/AGENT_DECISIONS.md`** sesuai format pada Bab 8.1."*

- **Untuk Agent Track A:**
  > *"Baca `backend/BACKEND_REFERENCE.md` dan `backend/AGENT_DECISIONS.md` (jika sudah ada) secara menyeluruh. Kamu bertugas pada **Track A** (`auth` 2-step email OTP, `users`, `audit`, `gallery` + `storage`, `statistics`, `dashboard`). Jangan ubah file modul milik Track B atau `prisma/schema.prisma` tanpa instruksi eksplisit. Patuhi seluruh aturan `BigInt`, `metadata` statistik, validasi upload `5 MB`, dan format response envelope. **Wajib:** setiap keputusan teknis yang kamu ambil dan setiap fitur/perubahan yang kamu implementasikan harus didokumentasikan secara append-only ke satu file Markdown tunggal `backend/AGENT_DECISIONS.md` sesuai format pada Bab 8.1 (jangan menimpa catatan Track lain)."*

- **Untuk Agent Track B:**
  > *"Baca `backend/BACKEND_REFERENCE.md` dan `backend/AGENT_DECISIONS.md` (jika sudah ada) secara menyeluruh. Kamu bertugas pada **Track B** (`facilities`, `destinations` termasuk `/public/destinations/:slug` sesuai SRS M3, `tour-packages`, `tourism-villages`, dan aggregator `public` `/home`, `/search`, `/seo/sitemap`). Jangan ubah file modul milik Track A atau `prisma/schema.prisma` tanpa instruksi eksplisit. Pastikan tidak ada data fiktif dan field kosong dikembalikan sebagai `null`. **Wajib:** setiap keputusan teknis yang kamu ambil dan setiap fitur/perubahan yang kamu implementasikan harus didokumentasikan secara append-only ke satu file Markdown tunggal `backend/AGENT_DECISIONS.md` sesuai format pada Bab 8.1 (jangan menimpa catatan Track lain)."*
