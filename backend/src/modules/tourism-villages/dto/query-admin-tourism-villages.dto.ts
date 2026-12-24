import { ApiPropertyOptional } from '@nestjs/swagger';
import { PublishStatus, VillageClassification } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common';
import { trimOptionalString } from '../../destinations/dto/destination-dto.transforms';

export const ADMIN_TOURISM_VILLAGE_SORTS = [
  'updated_desc',
  'name_asc',
  'classification_desc',
] as const;
export type AdminTourismVillageSort =
  (typeof ADMIN_TOURISM_VILLAGE_SORTS)[number];

export class QueryAdminTourismVillagesDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: VillageClassification })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsEnum(VillageClassification, {
    message:
      'Klasifikasi desa wisata harus RINTISAN, BERKEMBANG, MAJU, atau MANDIRI.',
  })
  classification?: VillageClassification;

  @ApiPropertyOptional({ enum: PublishStatus })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsEnum(PublishStatus, {
    message: 'publishStatus harus DRAFT, PENDING_REVIEW, atau PUBLISHED.',
  })
  publishStatus?: PublishStatus;

  @ApiPropertyOptional({ description: 'Filter kapanewon/kecamatan' })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  kapanewon?: string;

  @ApiPropertyOptional({
    enum: ADMIN_TOURISM_VILLAGE_SORTS,
    default: 'updated_desc',
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsIn(ADMIN_TOURISM_VILLAGE_SORTS, {
    message:
      'Sort harus salah satu dari: updated_desc, name_asc, classification_desc.',
  })
  sort: AdminTourismVillageSort = 'updated_desc';
}
