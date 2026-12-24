import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PublishStatus } from '@prisma/client';
import { Transform, type TransformFnParams, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  toNullableNumber,
  toOptionalBoolean,
  trimNullableString,
  trimOptionalString,
  trimRequiredString,
} from '../../destinations/dto/destination-dto.transforms';
import { TourPackageItineraryDto } from './tour-package-itinerary.dto';

function trimStringArray(params: TransformFnParams): unknown {
  const { value, obj, key } = params;
  const raw =
    obj && typeof obj === 'object' && key in (obj as Record<string, unknown>)
      ? (obj as Record<string, unknown>)[key]
      : value;

  if (raw === undefined) return undefined;
  if (!Array.isArray(raw)) return raw;

  return raw
    .map((item) => (typeof item === 'string' ? item.trim() : item))
    .filter((item) => item !== '');
}

export class CreateTourPackageDto {
  // Section 01-02: Identitas & Rute
  @ApiPropertyOptional({
    example: 'one-day-menoreh-highland-adventure',
    maxLength: 160,
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  @MaxLength(160, { message: 'Slug paket wisata maksimal 160 karakter.' })
  slug?: string;

  @ApiProperty({ example: 'One-Day Menoreh Highland Adventure', maxLength: 200 })
  @Transform(trimRequiredString)
  @IsString()
  @IsNotEmpty({ message: 'Nama paket wisata wajib diisi.' })
  @MaxLength(200, { message: 'Nama paket wisata maksimal 200 karakter.' })
  name: string;

  @ApiProperty({ example: 'Ekowisata & Alam', maxLength: 80 })
  @Transform(trimRequiredString)
  @IsString()
  @IsNotEmpty({ message: 'Kategori paket wisata wajib diisi.' })
  @MaxLength(80, { message: 'Kategori paket wisata maksimal 80 karakter.' })
  category: string;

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

  @ApiPropertyOptional({
    example: '1 Hari (8-10 Jam)',
    maxLength: 80,
    nullable: true,
  })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(80, { message: 'Label durasi maksimal 80 karakter.' })
  durationLabel?: string | null;

  @ApiPropertyOptional({ maxLength: 180, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(180, { message: 'Titik awal maksimal 180 karakter.' })
  startPoint?: string | null;

  @ApiPropertyOptional({ maxLength: 300, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(300, { message: 'Ringkasan rute utama maksimal 300 karakter.' })
  mainRouteSummary?: string | null;

  @ApiPropertyOptional({ example: 4, minimum: 1, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsInt({ message: 'Minimal peserta harus berupa bilangan bulat.' })
  @Min(1, { message: 'Minimal peserta paling sedikit 1.' })
  minParticipants?: number | null;

  // Section 03-04: Harga & Ketentuan (Informatif)
  @ApiPropertyOptional({ example: 350000, minimum: 0, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsInt({ message: 'Harga paket harus berupa bilangan bulat.' })
  @Min(0, { message: 'Harga paket minimal 0.' })
  priceIdr?: number | null;

  @ApiPropertyOptional({ example: '/ pax', maxLength: 50, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(50, { message: 'Satuan harga maksimal 50 karakter.' })
  priceUnit?: string | null;

  @ApiPropertyOptional({ example: 2, minimum: 1, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsInt({ message: 'Minimal pemesanan harus berupa bilangan bulat.' })
  @Min(1, { message: 'Minimal pemesanan paling sedikit 1.' })
  minOrder?: number | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  priceNotes?: string | null;

  @ApiPropertyOptional({ type: [String], example: ['Transportasi lokal', 'Tiket masuk'] })
  @IsOptional()
  @Transform(trimStringArray)
  @IsArray({ message: 'includedItems harus berupa array teks.' })
  @IsString({
    each: true,
    message: 'Setiap item includedItems harus berupa teks.',
  })
  includedItems?: string[];

  @ApiPropertyOptional({ type: [String], example: ['Pengeluaran pribadi'] })
  @IsOptional()
  @Transform(trimStringArray)
  @IsArray({ message: 'excludedItems harus berupa array teks.' })
  @IsString({
    each: true,
    message: 'Setiap item excludedItems harus berupa teks.',
  })
  excludedItems?: string[];

  // Section 05-07: Logistik, Kontak, & Kebijakan
  @ApiPropertyOptional({ maxLength: 220, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(220, { message: 'Titik kumpul maksimal 220 karakter.' })
  meetingPoint?: string | null;

  @ApiPropertyOptional({ maxLength: 40, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(40, { message: 'Nomor WhatsApp maksimal 40 karakter.' })
  contactWhatsapp?: string | null;

  @ApiPropertyOptional({ maxLength: 160, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(160, { message: 'Nama penyelenggara maksimal 160 karakter.' })
  organizerName?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  termsAndConditions?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  weatherNotes?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  cancellationPolicy?: string | null;

  // Section 08: Media & Publikasi
  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUUID('4', { message: 'coverAssetId harus berupa UUID yang valid.' })
  coverAssetId?: string | null;

  @ApiPropertyOptional({ maxLength: 200, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(200, { message: 'Sumber informasi maksimal 200 karakter.' })
  infoSource?: string | null;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'isFeatured harus bernilai boolean.' })
  isFeatured?: boolean;

  @ApiPropertyOptional({ enum: PublishStatus, default: PublishStatus.DRAFT })
  @IsOptional()
  @IsEnum(PublishStatus, {
    message: 'publishStatus harus DRAFT, PENDING_REVIEW, atau PUBLISHED.',
  })
  publishStatus?: PublishStatus;

  // Relasi Nested
  @ApiPropertyOptional({ type: [String], format: 'uuid' })
  @IsOptional()
  @IsArray({ message: 'destinationIds harus berupa array UUID.' })
  @IsUUID('4', {
    each: true,
    message: 'Setiap item destinationIds harus berupa UUID yang valid.',
  })
  destinationIds?: string[];

  @ApiPropertyOptional({ type: [TourPackageItineraryDto] })
  @IsOptional()
  @IsArray({ message: 'itineraries harus berupa array.' })
  @ValidateNested({ each: true })
  @Type(() => TourPackageItineraryDto)
  itineraries?: TourPackageItineraryDto[];
}
