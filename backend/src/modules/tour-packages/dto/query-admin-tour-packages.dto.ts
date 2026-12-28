import { ApiPropertyOptional } from '@nestjs/swagger';
import { PublishStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common';
import {
  toOptionalBoolean,
  trimOptionalString,
} from '../../destinations/dto/destination-dto.transforms';

export const ADMIN_TOUR_PACKAGE_SORTS = [
  'updated_desc',
  'name_asc',
  'price_asc',
] as const;
export type AdminTourPackageSort = (typeof ADMIN_TOUR_PACKAGE_SORTS)[number];

export class QueryAdminTourPackagesDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter kategori paket wisata' })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  category?: string;

  @ApiPropertyOptional({ enum: PublishStatus })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsEnum(PublishStatus, {
    message: 'publishStatus harus DRAFT, PENDING_REVIEW, atau PUBLISHED.',
  })
  publishStatus?: PublishStatus;

  @ApiPropertyOptional({
    description: 'Filter paket unggulan (true/false)',
    type: Boolean,
  })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'Parameter isFeatured harus bernilai true atau false.' })
  isFeatured?: boolean;

  @ApiPropertyOptional({
    enum: ADMIN_TOUR_PACKAGE_SORTS,
    default: 'updated_desc',
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsIn(ADMIN_TOUR_PACKAGE_SORTS, {
    message: 'Sort harus salah satu dari: updated_desc, name_asc, price_asc.',
  })
  sort: AdminTourPackageSort = 'updated_desc';
}
