import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common';
import {
  toOptionalBoolean,
  trimOptionalString,
} from './destination-dto.transforms';

export const PUBLIC_DESTINATION_SORTS = ['order', 'name_asc', 'newest'] as const;
export type PublicDestinationSort = (typeof PUBLIC_DESTINATION_SORTS)[number];

export class QueryPublicDestinationsDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filter kategori destinasi' })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Filter kapanewon/kecamatan' })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsString()
  kapanewon?: string;

  @ApiPropertyOptional({
    description: 'Filter objek wisata teretribusi (true/false)',
    type: Boolean,
  })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'Parameter isRetribution harus bernilai true atau false.' })
  isRetribution?: boolean;

  @ApiPropertyOptional({
    enum: PUBLIC_DESTINATION_SORTS,
    default: 'order',
  })
  @IsOptional()
  @Transform(trimOptionalString)
  @IsIn(PUBLIC_DESTINATION_SORTS, {
    message: 'Sort harus salah satu dari: order, name_asc, newest.',
  })
  sort: PublicDestinationSort = 'order';
}
