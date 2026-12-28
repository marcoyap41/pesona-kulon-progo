import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateFacilityDto {
  @ApiProperty({ example: 'Area Parkir Luas', maxLength: 100 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Nama fasilitas wajib diisi.' })
  @MaxLength(100, { message: 'Nama fasilitas maksimal 100 karakter.' })
  name: string;

  @ApiPropertyOptional({ example: 'area-parkir-luas', maxLength: 80 })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  @MaxLength(80, { message: 'Slug fasilitas maksimal 80 karakter.' })
  slug?: string;

  @ApiProperty({ example: 'parking', maxLength: 60 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Icon key wajib diisi.' })
  @MaxLength(60, { message: 'Icon key maksimal 60 karakter.' })
  @Matches(/^[a-z0-9-]+$/i, {
    message: 'Icon key hanya boleh berisi huruf, angka, dan tanda hubung (-).',
  })
  iconKey: string;

  @ApiPropertyOptional({ example: 11, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Urutan harus berupa bilangan bulat.' })
  @Min(0, { message: 'Urutan minimal 0.' })
  sortOrder?: number;
}
