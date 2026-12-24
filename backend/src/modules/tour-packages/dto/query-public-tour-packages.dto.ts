import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common';
import {
  toOptionalBoolean,
  trimOptionalString,
} from '../../destinations/dto/destination-dto.transforms';

export const PUBLIC_TOUR_PACKAGE_SORTS = [
  'featured_first',
  'newest',
  'price_asc',
  'name_asc',
] as const;
export type PublicTourPackageSort = (typeof PUBLIC_TOUR_PACKAGE_SORTS)[number];

export class QueryPublicTourPackagesDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter kategori paket wisata' })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    description: 'Filter paket unggulan (true/false)',
    type: Boolean,
  })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'Parameter isFeatured harus bernilai true atau false.' })
  isFeatured?: boolean;

  @ApiPropertyOptional({
    enum: PUBLIC_TOUR_PACKAGE_SORTS,
    default: 'featured_first',
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsIn(PUBLIC_TOUR_PACKAGE_SORTS, {
    message:
      'Sort harus salah satu dari: featured_first, newest, price_asc, name_asc.',
  })
  sort: PublicTourPackageSort = 'featured_first';
}
