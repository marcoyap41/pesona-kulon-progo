import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PublishStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { toOptionalBoolean } from './destination-dto.transforms';

export class UpdateDestinationStatusDto {
  @ApiProperty({ enum: PublishStatus })
  @IsEnum(PublishStatus, {
    message: 'publishStatus harus DRAFT, PENDING_REVIEW, atau PUBLISHED.',
  })
  publishStatus: PublishStatus;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(toOptionalBoolean)
  @IsBoolean({ message: 'needsUpdate harus bernilai boolean.' })
  needsUpdate?: boolean;
}
