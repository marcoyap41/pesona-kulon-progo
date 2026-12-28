import { ApiPropertyOptional } from '@nestjs/swagger';
import { PublishStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common';
import {
  toOptionalBoolean,
  trimOptionalString,
} from './destination-dto.transforms';

export const ADMIN_DESTINATION_SORTS = [
  'updated_desc',
  'name_asc',
  'code_asc',
] as const;
export type AdminDestinationSort = (typeof ADMIN_DESTINATION_SORTS)[number];

export class QueryAdminDestinationsDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter kategori destinasi' })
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
    description: 'Filter destinasi yang ditandai perlu diperbarui',
    type: Boolean,
  })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'Parameter needsUpdate harus bernilai true atau false.' })
  needsUpdate?: boolean;

  @ApiPropertyOptional({
    description: 'Filter objek wisata teretribusi',
    type: Boolean,
  })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'Parameter isRetribution harus bernilai true atau false.' })
  isRetribution?: boolean;

  @ApiPropertyOptional({
    enum: ADMIN_DESTINATION_SORTS,
    default: 'updated_desc',
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsIn(ADMIN_DESTINATION_SORTS, {
    message: 'Sort harus salah satu dari: updated_desc, name_asc, code_asc.',
  })
  sort: AdminDestinationSort = 'updated_desc';
}
