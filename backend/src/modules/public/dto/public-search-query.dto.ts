import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  trimOptionalString,
  trimRequiredString,
} from '../../destinations/dto/destination-dto.transforms';

export const PUBLIC_SEARCH_TYPES = [
  'all',
  'destinations',
  'packages',
  'villages',
] as const;
export type PublicSearchType = (typeof PUBLIC_SEARCH_TYPES)[number];

export class PublicSearchQueryDto {
  @ApiProperty({ description: 'Kata kunci pencarian', example: 'sermo' })
  @Transform(trimRequiredString)
  @IsString()
  @IsNotEmpty({ message: 'Kata kunci pencarian wajib diisi.' })
  @MaxLength(120, { message: 'Kata kunci pencarian maksimal 120 karakter.' })
  q: string;

  @ApiPropertyOptional({
    enum: PUBLIC_SEARCH_TYPES,
    default: 'all',
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsIn(PUBLIC_SEARCH_TYPES, {
    message: 'Tipe pencarian harus all, destinations, packages, atau villages.',
  })
  type: PublicSearchType = 'all';

  @ApiPropertyOptional({
    description:
      'Maksimal item per kategori (default 5 untuk all, 12 untuk kategori tunggal, maks 20)',
    minimum: 1,
    maximum: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit harus berupa bilangan bulat.' })
  @Min(1, { message: 'Limit minimal 1.' })
  @Max(20, { message: 'Limit maksimal 20.' })
  limit?: number;
}
