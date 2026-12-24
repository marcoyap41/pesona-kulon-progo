import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import {
  trimNullableString,
  trimRequiredString,
} from './destination-dto.transforms';

export class DestinationActivityDto {
  @ApiPropertyOptional({
    description: 'ID aktivitas eksisting (untuk update saat PUT)',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID('4', { message: 'ID aktivitas harus berupa UUID yang valid.' })
  id?: string;

  @ApiProperty({ example: 'Berperahu Keliling Waduk', maxLength: 160 })
  @Transform(trimRequiredString)
  @IsString()
  @IsNotEmpty({ message: 'Judul aktivitas wajib diisi.' })
  @MaxLength(160, { message: 'Judul aktivitas maksimal 160 karakter.' })
  title: string;

  @ApiPropertyOptional({
    example: 'Menikmati panorama perbukitan dari atas perahu wisata.',
    nullable: true,
  })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUUID('4', { message: 'imageAssetId aktivitas harus berupa UUID yang valid.' })
  imageAssetId?: string | null;

  @ApiPropertyOptional({ example: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Urutan aktivitas harus berupa bilangan bulat.' })
  @Min(0, { message: 'Urutan aktivitas minimal 0.' })
  sortOrder?: number;
}
