import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PublishStatus } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { DestinationActivityDto } from './destination-activity.dto';
import {
  toNullableNumber,
  toOptionalBoolean,
  trimNullableString,
  trimOptionalString,
  trimRequiredString,
} from './destination-dto.transforms';

const HTTP_URL_OPTIONS = {
  protocols: ['http', 'https'],
  require_protocol: true,
};

export class CreateDestinationDto {
  // Section A: Identitas Dasar
  @ApiPropertyOptional({ example: 'KP-DST-009', maxLength: 32 })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  @MaxLength(32, { message: 'Kode destinasi maksimal 32 karakter.' })
  code?: string;

  @ApiPropertyOptional({ example: 'waduk-sermo-menoreh', maxLength: 160 })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  @MaxLength(160, { message: 'Slug destinasi maksimal 160 karakter.' })
  slug?: string;

  @ApiProperty({ example: 'Waduk Sermo Menoreh', maxLength: 180 })
  @Transform(trimRequiredString)
  @IsString()
  @IsNotEmpty({ message: 'Nama destinasi wajib diisi.' })
  @MaxLength(180, { message: 'Nama destinasi maksimal 180 karakter.' })
  name: string;

  @ApiProperty({ example: 'Wisata Alam & Air', maxLength: 80 })
  @Transform(trimRequiredString)
  @IsString()
  @IsNotEmpty({ message: 'Kategori destinasi wajib diisi.' })
  @MaxLength(80, { message: 'Kategori destinasi maksimal 80 karakter.' })
  category: string;

  @ApiPropertyOptional({ example: 'Waduk & Danau', maxLength: 80, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(80, { message: 'Sub-kategori maksimal 80 karakter.' })
  subCategory?: string | null;

  @ApiPropertyOptional({ maxLength: 220, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(220, { message: 'Tagline maksimal 220 karakter.' })
  tagline?: string | null;

  @ApiPropertyOptional({ example: 'Terpopuler', maxLength: 60, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(60, { message: 'Label badge maksimal 60 karakter.' })
  badgeLabel?: string | null;

  @ApiPropertyOptional({ maxLength: 400, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(400, { message: 'Ringkasan singkat maksimal 400 karakter.' })
  shortSummary?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'isRetribution harus bernilai boolean.' })
  isRetribution?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'isFeatured harus bernilai boolean.' })
  isFeatured?: boolean;

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'sortOrder harus berupa bilangan bulat.' })
  @Min(0, { message: 'sortOrder minimal 0.' })
  sortOrder?: number;

  // Section B: Lokasi & Geografis
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  address?: string | null;

  @ApiPropertyOptional({ maxLength: 100, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(100, { message: 'Kalurahan maksimal 100 karakter.' })
  kalurahan?: string | null;

  @ApiPropertyOptional({ maxLength: 100, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(100, { message: 'Kapanewon maksimal 100 karakter.' })
  kapanewon?: string | null;

  @ApiPropertyOptional({ default: 'Kulon Progo', maxLength: 100 })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  @MaxLength(100, { message: 'Kabupaten maksimal 100 karakter.' })
  regency?: string;

  @ApiPropertyOptional({ maxLength: 500, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUrl(HTTP_URL_OPTIONS, {
    message: 'googleMapsUrl harus berupa URL http/https yang valid.',
  })
  @MaxLength(500, { message: 'googleMapsUrl maksimal 500 karakter.' })
  googleMapsUrl?: string | null;

  @ApiPropertyOptional({ example: -7.8264, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsNumber({}, { message: 'Latitude harus berupa angka.' })
  @Min(-90, { message: 'Latitude minimal -90.' })
  @Max(90, { message: 'Latitude maksimal 90.' })
  latitude?: number | null;

  @ApiPropertyOptional({ example: 110.1189, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsNumber({}, { message: 'Longitude harus berupa angka.' })
  @Min(-180, { message: 'Longitude minimal -180.' })
  @Max(180, { message: 'Longitude maksimal 180.' })
  longitude?: number | null;

  // Section C: Harga Tiket Masuk (HTM)
  @ApiPropertyOptional({ example: 10000, minimum: 0, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsInt({ message: 'Harga tiket domestik harus berupa bilangan bulat.' })
  @Min(0, { message: 'Harga tiket domestik minimal 0.' })
  ticketDomesticIdr?: number | null;

  @ApiPropertyOptional({ example: 25000, minimum: 0, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsInt({ message: 'Harga tiket mancanegara harus berupa bilangan bulat.' })
  @Min(0, { message: 'Harga tiket mancanegara minimal 0.' })
  ticketForeignIdr?: number | null;

  @ApiPropertyOptional({ example: 'Per Orang', maxLength: 50, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(50, { message: 'Satuan tiket maksimal 50 karakter.' })
  ticketUnit?: string | null;

  @ApiPropertyOptional({ example: '2025-01-01', nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsDateString(
    {},
    { message: 'Tanggal berlaku tiket harus berformat tanggal ISO (YYYY-MM-DD).' },
  )
  ticketEffectiveAt?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  ticketNotes?: string | null;

  @ApiPropertyOptional({ example: 3000, minimum: 0, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsInt({ message: 'Tarif parkir motor harus berupa bilangan bulat.' })
  @Min(0, { message: 'Tarif parkir motor minimal 0.' })
  parkingMotorIdr?: number | null;

  @ApiPropertyOptional({ example: 5000, minimum: 0, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsInt({ message: 'Tarif parkir mobil harus berupa bilangan bulat.' })
  @Min(0, { message: 'Tarif parkir mobil minimal 0.' })
  parkingCarIdr?: number | null;

  // Section D: Jam Operasional & Kontak Pengelola
  @ApiPropertyOptional({ maxLength: 160, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(160, { message: 'Hari operasional maksimal 160 karakter.' })
  operatingDays?: string | null;

  @ApiPropertyOptional({ example: '06:00', maxLength: 20, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(20, { message: 'Jam buka maksimal 20 karakter.' })
  openTime?: string | null;

  @ApiPropertyOptional({ example: '18:00', maxLength: 20, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(20, { message: 'Jam tutup maksimal 20 karakter.' })
  closeTime?: string | null;

  @ApiPropertyOptional({ maxLength: 160, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(160, { message: 'Nama pengelola maksimal 160 karakter.' })
  managerName?: string | null;

  @ApiPropertyOptional({ maxLength: 40, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(40, { message: 'Nomor telepon maksimal 40 karakter.' })
  contactPhone?: string | null;

  @ApiPropertyOptional({ maxLength: 40, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(40, { message: 'Nomor WhatsApp maksimal 40 karakter.' })
  contactWhatsapp?: string | null;

  @ApiPropertyOptional({ maxLength: 180, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsEmail({}, { message: 'Format email kontak tidak valid.' })
  @MaxLength(180, { message: 'Email kontak maksimal 180 karakter.' })
  contactEmail?: string | null;

  @ApiPropertyOptional({ maxLength: 120, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(120, { message: 'Handle Instagram maksimal 120 karakter.' })
  instagramHandle?: string | null;

  @ApiPropertyOptional({ maxLength: 300, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUrl(HTTP_URL_OPTIONS, {
    message: 'instagramUrl harus berupa URL http/https yang valid.',
  })
  @MaxLength(300, { message: 'instagramUrl maksimal 300 karakter.' })
  instagramUrl?: string | null;

  @ApiPropertyOptional({ maxLength: 300, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUrl(HTTP_URL_OPTIONS, {
    message: 'websiteUrl harus berupa URL http/https yang valid.',
  })
  @MaxLength(300, { message: 'websiteUrl maksimal 300 karakter.' })
  websiteUrl?: string | null;

  @ApiPropertyOptional({ maxLength: 400, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUrl(HTTP_URL_OPTIONS, {
    message: 'externalReviewUrl harus berupa URL http/https yang valid.',
  })
  @MaxLength(400, { message: 'externalReviewUrl maksimal 400 karakter.' })
  externalReviewUrl?: string | null;

  // Section E: Akses & Informasi Tambahan
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  accessDescription?: string | null;

  @ApiPropertyOptional({ maxLength: 300, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(300, { message: 'Pilihan transportasi maksimal 300 karakter.' })
  transportOptions?: string | null;

  @ApiPropertyOptional({ maxLength: 160, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(160, { message: 'Kondisi jalan maksimal 160 karakter.' })
  roadCondition?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  visitorTips?: string | null;

  // Section F–I: Media, SEO & Publikasi
  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUUID('4', { message: 'coverAssetId harus berupa UUID yang valid.' })
  coverAssetId?: string | null;

  @ApiPropertyOptional({ maxLength: 300, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(300, { message: 'Caption cover maksimal 300 karakter.' })
  coverCaption?: string | null;

  @ApiPropertyOptional({ maxLength: 300, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(300, { message: 'Alt text cover maksimal 300 karakter.' })
  coverAltText?: string | null;

  @ApiPropertyOptional({ maxLength: 200, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(200, { message: 'metaTitle maksimal 200 karakter.' })
  metaTitle?: string | null;

  @ApiPropertyOptional({ maxLength: 320, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(320, { message: 'metaDescription maksimal 320 karakter.' })
  metaDescription?: string | null;

  @ApiPropertyOptional({ maxLength: 400, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(400, { message: 'metaKeywords maksimal 400 karakter.' })
  metaKeywords?: string | null;

  @ApiPropertyOptional({ maxLength: 200, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(200, { message: 'Sumber informasi maksimal 200 karakter.' })
  infoSource?: string | null;

  @ApiPropertyOptional({ enum: PublishStatus, default: PublishStatus.DRAFT })
  @IsOptional()
  @IsEnum(PublishStatus, {
    message: 'publishStatus harus DRAFT, PENDING_REVIEW, atau PUBLISHED.',
  })
  publishStatus?: PublishStatus;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'needsUpdate harus bernilai boolean.' })
  needsUpdate?: boolean;

  // Relasi Nested
  @ApiPropertyOptional({ type: [String], format: 'uuid' })
  @IsOptional()
  @IsArray({ message: 'facilityIds harus berupa array UUID.' })
  @IsUUID('4', {
    each: true,
    message: 'Setiap item facilityIds harus berupa UUID yang valid.',
  })
  facilityIds?: string[];

  @ApiPropertyOptional({ type: [DestinationActivityDto] })
  @IsOptional()
  @IsArray({ message: 'activities harus berupa array.' })
  @ValidateNested({ each: true })
  @Type(() => DestinationActivityDto)
  activities?: DestinationActivityDto[];
}
