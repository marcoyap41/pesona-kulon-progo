import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PublishStatus, VillageClassification } from '@prisma/client';
import { Transform, type TransformFnParams } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  toNullableNumber,
  trimNullableString,
  trimOptionalString,
  trimRequiredString,
} from '../../destinations/dto/destination-dto.transforms';

const HTTP_URL_OPTIONS = {
  protocols: ['http', 'https'],
  require_protocol: true,
};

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

export class CreateTourismVillageDto {
  @ApiPropertyOptional({ example: 'desa-wisata-nglinggo', maxLength: 160 })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  @MaxLength(160, { message: 'Slug desa wisata maksimal 160 karakter.' })
  slug?: string;

  @ApiProperty({ example: 'Desa Wisata Nglinggo', maxLength: 180 })
  @Transform(trimRequiredString)
  @IsString()
  @IsNotEmpty({ message: 'Nama desa wisata wajib diisi.' })
  @MaxLength(180, { message: 'Nama desa wisata maksimal 180 karakter.' })
  name: string;

  @ApiPropertyOptional({
    example: 'Kampung Teh Organik di Puncak Menoreh',
    maxLength: 200,
    nullable: true,
  })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(200, { message: 'Tagline maksimal 200 karakter.' })
  tagline?: string | null;

  @ApiPropertyOptional({
    enum: VillageClassification,
    default: VillageClassification.BERKEMBANG,
  })
  @IsOptional()
  @IsEnum(VillageClassification, {
    message:
      'Klasifikasi desa wisata harus RINTISAN, BERKEMBANG, MAJU, atau MANDIRI.',
  })
  classification?: VillageClassification;

  // Lokasi
  @ApiPropertyOptional({ example: 'Samigaluh', maxLength: 100, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(100, { message: 'Kapanewon maksimal 100 karakter.' })
  kapanewon?: string | null;

  @ApiPropertyOptional({ example: 'Pagerharjo', maxLength: 100, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(100, { message: 'Kalurahan maksimal 100 karakter.' })
  kalurahan?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  address?: string | null;

  @ApiPropertyOptional({ example: -7.6489, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsNumber({}, { message: 'Latitude harus berupa angka.' })
  @Min(-90, { message: 'Latitude minimal -90.' })
  @Max(90, { message: 'Latitude maksimal 90.' })
  latitude?: number | null;

  @ApiPropertyOptional({ example: 110.1408, nullable: true })
  @IsOptional()
  @Transform(toNullableNumber)
  @IsNumber({}, { message: 'Longitude harus berupa angka.' })
  @Min(-180, { message: 'Longitude minimal -180.' })
  @Max(180, { message: 'Longitude maksimal 180.' })
  longitude?: number | null;

  // Profil & Potensi Lokal
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({
    type: [String],
    example: ['Kebun Teh Nglinggo', 'Offroad Jeep Menoreh'],
  })
  @IsOptional()
  @Transform(trimStringArray)
  @IsArray({ message: 'attractions harus berupa array teks.' })
  @IsString({
    each: true,
    message: 'Setiap item attractions harus berupa teks.',
  })
  attractions?: string[];

  @ApiPropertyOptional({
    type: [String],
    example: ['Teh Hijau Organik', 'Kopi Robusta Menoreh'],
  })
  @IsOptional()
  @Transform(trimStringArray)
  @IsArray({ message: 'localProducts harus berupa array teks.' })
  @IsString({
    each: true,
    message: 'Setiap item localProducts harus berupa teks.',
  })
  localProducts?: string[];

  // Pengelola & Kontak
  @ApiPropertyOptional({
    example: 'Pokdarwis Nglinggo',
    maxLength: 160,
    nullable: true,
  })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(160, { message: 'Nama pengelola maksimal 160 karakter.' })
  managerName?: string | null;

  @ApiPropertyOptional({ maxLength: 40, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(40, { message: 'Nomor WhatsApp maksimal 40 karakter.' })
  contactWhatsapp?: string | null;

  @ApiPropertyOptional({ maxLength: 300, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUrl(HTTP_URL_OPTIONS, {
    message: 'instagramUrl harus berupa URL http/https yang valid.',
  })
  @MaxLength(300, { message: 'instagramUrl maksimal 300 karakter.' })
  instagramUrl?: string | null;

  // Media & Publikasi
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

  @ApiPropertyOptional({ enum: PublishStatus, default: PublishStatus.DRAFT })
  @IsOptional()
  @IsEnum(PublishStatus, {
    message: 'publishStatus harus DRAFT, PENDING_REVIEW, atau PUBLISHED.',
  })
  publishStatus?: PublishStatus;
}
