import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class QueryFacilitiesDto {
  @ApiPropertyOptional({ description: 'Kata kunci pencarian nama, slug, atau iconKey fasilitas' })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  q?: string;
}
