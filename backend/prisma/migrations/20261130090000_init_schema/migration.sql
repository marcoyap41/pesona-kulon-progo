-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('SUPER_ADMIN', 'ADMIN');

-- CreateEnum
CREATE TYPE "PublishStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "VillageClassification" AS ENUM ('RINTISAN', 'BERKEMBANG', 'MAJU', 'MANDIRI');

-- CreateEnum
CREATE TYPE "StatPublicationStatus" AS ENUM ('INTERNAL', 'PUBLIC');

-- CreateEnum
CREATE TYPE "StatRevisionType" AS ENUM ('VISITS', 'PAD');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('LOGIN_PASSWORD_OK', 'LOGIN_FAILED', 'OTP_SENT', 'OTP_VERIFIED', 'OTP_FAILED', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE', 'UPLOAD_MEDIA', 'PASSWORD_RESET');

-- CreateTable
CREATE TABLE "admin_users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(180) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'ADMIN',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "must_change_password" BOOLEAN NOT NULL DEFAULT false,
    "failed_login_attempts" INTEGER NOT NULL DEFAULT 0,
    "locked_until" TIMESTAMP(3),
    "last_login_at" TIMESTAMP(3),
    "created_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_otp_challenges" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "otp_hash" VARCHAR(128) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "attempt_count" INTEGER NOT NULL DEFAULT 0,
    "resend_count" INTEGER NOT NULL DEFAULT 0,
    "last_sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verified_at" TIMESTAMP(3),
    "consumed_at" TIMESTAMP(3),
    "ip_address" VARCHAR(64),
    "user_agent" VARCHAR(300),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_otp_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admin_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "refresh_token_hash" VARCHAR(128) NOT NULL,
    "ip_address" VARCHAR(64),
    "user_agent" VARCHAR(300),
    "expires_at" TIMESTAMP(3) NOT NULL,
    "revoked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "actor_id" UUID,
    "actor_email" VARCHAR(180),
    "actor_role" "AdminRole",
    "action" "AuditAction" NOT NULL,
    "entity_type" VARCHAR(60) NOT NULL,
    "entity_id" VARCHAR(64),
    "summary" VARCHAR(300) NOT NULL,
    "changes" JSONB,
    "ip_address" VARCHAR(64),
    "user_agent" VARCHAR(300),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "original_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(80) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "storage_key" VARCHAR(300) NOT NULL,
    "display_url" VARCHAR(500) NOT NULL,
    "thumb_url" VARCHAR(500) NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "uploaded_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "destinations" (
    "id" UUID NOT NULL,
    "code" VARCHAR(32) NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "name" VARCHAR(180) NOT NULL,
    "category" VARCHAR(80) NOT NULL,
    "sub_category" VARCHAR(80),
    "tagline" VARCHAR(220),
    "badge_label" VARCHAR(60),
    "short_summary" VARCHAR(400),
    "description" TEXT,
    "is_retribution" BOOLEAN NOT NULL DEFAULT false,
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "address" TEXT,
    "kalurahan" VARCHAR(100),
    "kapanewon" VARCHAR(100),
    "regency" VARCHAR(100) NOT NULL DEFAULT 'Kulon Progo',
    "google_maps_url" VARCHAR(500),
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "ticket_domestic_idr" INTEGER,
    "ticket_foreign_idr" INTEGER,
    "ticket_unit" VARCHAR(50) DEFAULT 'Per Orang',
    "ticket_effective_at" DATE,
    "ticket_notes" TEXT,
    "parking_motor_idr" INTEGER,
    "parking_car_idr" INTEGER,
    "operating_days" VARCHAR(160),
    "open_time" VARCHAR(20),
    "close_time" VARCHAR(20),
    "manager_name" VARCHAR(160),
    "contact_phone" VARCHAR(40),
    "contact_whatsapp" VARCHAR(40),
    "contact_email" VARCHAR(180),
    "instagram_handle" VARCHAR(120),
    "instagram_url" VARCHAR(300),
    "website_url" VARCHAR(300),
    "external_review_url" VARCHAR(400),
    "access_description" TEXT,
    "transport_options" VARCHAR(300),
    "road_condition" VARCHAR(160),
    "visitor_tips" TEXT,
    "cover_asset_id" UUID,
    "cover_caption" VARCHAR(300),
    "cover_alt_text" VARCHAR(300),
    "meta_title" VARCHAR(200),
    "meta_description" VARCHAR(320),
    "meta_keywords" VARCHAR(400),
    "info_source" VARCHAR(200),
    "publish_status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "needs_update" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMP(3),
    "content_updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "destinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facilities" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "icon_key" VARCHAR(60) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "facilities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "destination_facilities" (
    "destination_id" UUID NOT NULL,
    "facility_id" UUID NOT NULL,

    CONSTRAINT "destination_facilities_pkey" PRIMARY KEY ("destination_id","facility_id")
);

-- CreateTable
CREATE TABLE "destination_activities" (
    "id" UUID NOT NULL,
    "destination_id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "image_asset_id" UUID,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "destination_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tour_packages" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "category" VARCHAR(80) NOT NULL,
    "short_summary" VARCHAR(400),
    "description" TEXT,
    "duration_label" VARCHAR(80),
    "start_point" VARCHAR(180),
    "main_route_summary" VARCHAR(300),
    "min_participants" INTEGER,
    "price_idr" INTEGER,
    "price_unit" VARCHAR(50) DEFAULT '/ pax',
    "min_order" INTEGER,
    "price_notes" TEXT,
    "included_items" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "excluded_items" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "meeting_point" VARCHAR(220),
    "contact_whatsapp" VARCHAR(40),
    "organizer_name" VARCHAR(160),
    "terms_and_conditions" TEXT,
    "weather_notes" TEXT,
    "cancellation_policy" TEXT,
    "cover_asset_id" UUID,
    "info_source" VARCHAR(200),
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "publish_status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "published_at" TIMESTAMP(3),
    "content_updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tour_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tour_package_destinations" (
    "tour_package_id" UUID NOT NULL,
    "destination_id" UUID NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "tour_package_destinations_pkey" PRIMARY KEY ("tour_package_id","destination_id")
);

-- CreateTable
CREATE TABLE "tour_package_itineraries" (
    "id" UUID NOT NULL,
    "tour_package_id" UUID NOT NULL,
    "time_label" VARCHAR(30),
    "activity_title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "image_asset_id" UUID,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "tour_package_itineraries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tourism_villages" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "name" VARCHAR(180) NOT NULL,
    "tagline" VARCHAR(200),
    "classification" "VillageClassification" NOT NULL DEFAULT 'BERKEMBANG',
    "kapanewon" VARCHAR(100),
    "kalurahan" VARCHAR(100),
    "address" TEXT,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "description" TEXT,
    "attractions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "local_products" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "manager_name" VARCHAR(160),
    "contact_whatsapp" VARCHAR(40),
    "instagram_url" VARCHAR(300),
    "cover_asset_id" UUID,
    "info_source" VARCHAR(200),
    "publish_status" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
    "published_at" TIMESTAMP(3),
    "content_updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tourism_villages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gallery_items" (
    "id" UUID NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "category" VARCHAR(80) NOT NULL,
    "location_label" VARCHAR(160),
    "caption" TEXT,
    "alt_text" VARCHAR(300),
    "photo_credit" VARCHAR(160),
    "media_asset_id" UUID NOT NULL,
    "destination_id" UUID,
    "tour_package_id" UUID,
    "tourism_village_id" UUID,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "captured_at" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gallery_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "monthly_visit_stats" (
    "id" UUID NOT NULL,
    "destination_id" UUID NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "wisnus_count" INTEGER NOT NULL,
    "wisman_count" INTEGER NOT NULL,
    "total_count" INTEGER NOT NULL,
    "is_peak_season" BOOLEAN NOT NULL DEFAULT false,
    "data_source" VARCHAR(200) NOT NULL,
    "definition" VARCHAR(300),
    "notes" TEXT,
    "publication_status" "StatPublicationStatus" NOT NULL DEFAULT 'INTERNAL',
    "updated_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "monthly_visit_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "monthly_pad_stats" (
    "id" UUID NOT NULL,
    "destination_id" UUID NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "amount_rupiah" BIGINT NOT NULL,
    "data_source" VARCHAR(200) NOT NULL,
    "definition" VARCHAR(300) NOT NULL DEFAULT 'Realisasi pendapatan retribusi objek wisata dalam Rupiah',
    "notes" TEXT,
    "publication_status" "StatPublicationStatus" NOT NULL DEFAULT 'INTERNAL',
    "updated_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "monthly_pad_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "annual_pad_targets" (
    "year" INTEGER NOT NULL,
    "target_amount_rupiah" BIGINT NOT NULL,
    "notes" VARCHAR(300),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "annual_pad_targets_pkey" PRIMARY KEY ("year")
);

-- CreateTable
CREATE TABLE "statistic_revisions" (
    "id" UUID NOT NULL,
    "stat_type" "StatRevisionType" NOT NULL,
    "visit_stat_id" UUID,
    "pad_stat_id" UUID,
    "old_value" JSONB NOT NULL,
    "new_value" JSONB NOT NULL,
    "change_reason" TEXT NOT NULL,
    "changed_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "statistic_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE INDEX "admin_otp_challenges_user_id_expires_at_idx" ON "admin_otp_challenges"("user_id", "expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "admin_sessions_refresh_token_hash_key" ON "admin_sessions"("refresh_token_hash");

-- CreateIndex
CREATE INDEX "admin_sessions_user_id_revoked_at_idx" ON "admin_sessions"("user_id", "revoked_at");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at" DESC);

-- CreateIndex
CREATE INDEX "audit_logs_actor_id_created_at_idx" ON "audit_logs"("actor_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_idx" ON "audit_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_storage_key_key" ON "media_assets"("storage_key");

-- CreateIndex
CREATE UNIQUE INDEX "destinations_code_key" ON "destinations"("code");

-- CreateIndex
CREATE UNIQUE INDEX "destinations_slug_key" ON "destinations"("slug");

-- CreateIndex
CREATE INDEX "destinations_publish_status_is_retribution_sort_order_idx" ON "destinations"("publish_status", "is_retribution", "sort_order");

-- CreateIndex
CREATE INDEX "destinations_category_kapanewon_idx" ON "destinations"("category", "kapanewon");

-- CreateIndex
CREATE UNIQUE INDEX "facilities_slug_key" ON "facilities"("slug");

-- CreateIndex
CREATE INDEX "destination_activities_destination_id_sort_order_idx" ON "destination_activities"("destination_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "tour_packages_slug_key" ON "tour_packages"("slug");

-- CreateIndex
CREATE INDEX "tour_packages_publish_status_is_featured_idx" ON "tour_packages"("publish_status", "is_featured");

-- CreateIndex
CREATE INDEX "tour_package_itineraries_tour_package_id_sort_order_idx" ON "tour_package_itineraries"("tour_package_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "tourism_villages_slug_key" ON "tourism_villages"("slug");

-- CreateIndex
CREATE INDEX "tourism_villages_publish_status_classification_idx" ON "tourism_villages"("publish_status", "classification");

-- CreateIndex
CREATE INDEX "gallery_items_category_is_public_idx" ON "gallery_items"("category", "is_public");

-- CreateIndex
CREATE INDEX "gallery_items_destination_id_sort_order_idx" ON "gallery_items"("destination_id", "sort_order");

-- CreateIndex
CREATE INDEX "monthly_visit_stats_year_month_publication_status_idx" ON "monthly_visit_stats"("year", "month", "publication_status");

-- CreateIndex
CREATE UNIQUE INDEX "monthly_visit_stats_destination_id_year_month_key" ON "monthly_visit_stats"("destination_id", "year", "month");

-- CreateIndex
CREATE INDEX "monthly_pad_stats_year_month_publication_status_idx" ON "monthly_pad_stats"("year", "month", "publication_status");

-- CreateIndex
CREATE UNIQUE INDEX "monthly_pad_stats_destination_id_year_month_key" ON "monthly_pad_stats"("destination_id", "year", "month");

-- CreateIndex
CREATE INDEX "statistic_revisions_stat_type_created_at_idx" ON "statistic_revisions"("stat_type", "created_at" DESC);

-- AddForeignKey
ALTER TABLE "admin_users" ADD CONSTRAINT "admin_users_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_otp_challenges" ADD CONSTRAINT "admin_otp_challenges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "admin_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admin_sessions" ADD CONSTRAINT "admin_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "admin_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destinations" ADD CONSTRAINT "destinations_cover_asset_id_fkey" FOREIGN KEY ("cover_asset_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destinations" ADD CONSTRAINT "destinations_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destination_facilities" ADD CONSTRAINT "destination_facilities_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destination_facilities" ADD CONSTRAINT "destination_facilities_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destination_activities" ADD CONSTRAINT "destination_activities_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destination_activities" ADD CONSTRAINT "destination_activities_image_asset_id_fkey" FOREIGN KEY ("image_asset_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_packages" ADD CONSTRAINT "tour_packages_cover_asset_id_fkey" FOREIGN KEY ("cover_asset_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_packages" ADD CONSTRAINT "tour_packages_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_package_destinations" ADD CONSTRAINT "tour_package_destinations_tour_package_id_fkey" FOREIGN KEY ("tour_package_id") REFERENCES "tour_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_package_destinations" ADD CONSTRAINT "tour_package_destinations_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_package_itineraries" ADD CONSTRAINT "tour_package_itineraries_tour_package_id_fkey" FOREIGN KEY ("tour_package_id") REFERENCES "tour_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tour_package_itineraries" ADD CONSTRAINT "tour_package_itineraries_image_asset_id_fkey" FOREIGN KEY ("image_asset_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tourism_villages" ADD CONSTRAINT "tourism_villages_cover_asset_id_fkey" FOREIGN KEY ("cover_asset_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tourism_villages" ADD CONSTRAINT "tourism_villages_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_media_asset_id_fkey" FOREIGN KEY ("media_asset_id") REFERENCES "media_assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_tour_package_id_fkey" FOREIGN KEY ("tour_package_id") REFERENCES "tour_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_tourism_village_id_fkey" FOREIGN KEY ("tourism_village_id") REFERENCES "tourism_villages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monthly_visit_stats" ADD CONSTRAINT "monthly_visit_stats_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monthly_visit_stats" ADD CONSTRAINT "monthly_visit_stats_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monthly_pad_stats" ADD CONSTRAINT "monthly_pad_stats_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monthly_pad_stats" ADD CONSTRAINT "monthly_pad_stats_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statistic_revisions" ADD CONSTRAINT "statistic_revisions_visit_stat_id_fkey" FOREIGN KEY ("visit_stat_id") REFERENCES "monthly_visit_stats"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statistic_revisions" ADD CONSTRAINT "statistic_revisions_pad_stat_id_fkey" FOREIGN KEY ("pad_stat_id") REFERENCES "monthly_pad_stats"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statistic_revisions" ADD CONSTRAINT "statistic_revisions_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

