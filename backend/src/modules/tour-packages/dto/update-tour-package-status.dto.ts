import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PublishStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { toOptionalBoolean } from '../../destinations/dto/destination-dto.transforms';

export class UpdateTourPackageStatusDto {
  @ApiProperty({ enum: PublishStatus })
  @IsEnum(PublishStatus, {
    message: 'publishStatus harus DRAFT, PENDING_REVIEW, atau PUBLISHED.',
  })
  publishStatus: PublishStatus;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'isFeatured harus bernilai boolean.' })
  isFeatured?: boolean;
}
