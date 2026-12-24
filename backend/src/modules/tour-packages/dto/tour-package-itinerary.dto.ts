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
} from '../../destinations/dto/destination-dto.transforms';

export class TourPackageItineraryDto {
  @ApiPropertyOptional({
    description: 'ID itinerary eksisting (untuk update saat PUT)',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID('4', { message: 'ID itinerary harus berupa UUID yang valid.' })
  id?: string;

  @ApiPropertyOptional({ example: '04.30', maxLength: 30, nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  @MaxLength(30, { message: 'Label waktu maksimal 30 karakter.' })
  timeLabel?: string | null;

  @ApiProperty({
    example: 'Menikmati Sunrise di Puncak Suroloyo',
    maxLength: 200,
  })
  @Transform(trimRequiredString)
  @IsString()
  @IsNotEmpty({ message: 'Judul aktivitas itinerary wajib diisi.' })
  @MaxLength(200, { message: 'Judul aktivitas itinerary maksimal 200 karakter.' })
  activityTitle: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @Transform(trimNullableString)
  @IsUUID('4', { message: 'imageAssetId itinerary harus berupa UUID yang valid.' })
  imageAssetId?: string | null;

  @ApiPropertyOptional({ example: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Urutan itinerary harus berupa bilangan bulat.' })
  @Min(0, { message: 'Urutan itinerary minimal 0.' })
  sortOrder?: number;
}
