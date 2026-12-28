import { ApiPropertyOptional } from '@nestjs/swagger';
import { VillageClassification } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common';
import { trimOptionalString } from '../../destinations/dto/destination-dto.transforms';

export const PUBLIC_TOURISM_VILLAGE_SORTS = [
  'classification_desc',
  'name_asc',
  'newest',
] as const;
export type PublicTourismVillageSort =
  (typeof PUBLIC_TOURISM_VILLAGE_SORTS)[number];

export class QueryPublicTourismVillagesDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: VillageClassification })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsEnum(VillageClassification, {
    message:
      'Klasifikasi desa wisata harus RINTISAN, BERKEMBANG, MAJU, atau MANDIRI.',
  })
  classification?: VillageClassification;

  @ApiPropertyOptional({ description: 'Filter kapanewon/kecamatan' })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  kapanewon?: string;

  @ApiPropertyOptional({
    enum: PUBLIC_TOURISM_VILLAGE_SORTS,
    default: 'classification_desc',
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsIn(PUBLIC_TOURISM_VILLAGE_SORTS, {
    message:
      'Sort harus salah satu dari: classification_desc, name_asc, newest.',
  })
  sort: PublicTourismVillageSort = 'classification_desc';
}
