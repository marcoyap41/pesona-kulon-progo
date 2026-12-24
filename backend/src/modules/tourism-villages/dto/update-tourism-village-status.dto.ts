import { ApiProperty } from '@nestjs/swagger';
import { PublishStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateTourismVillageStatusDto {
  @ApiProperty({ enum: PublishStatus })
  @IsEnum(PublishStatus, {
    message: 'publishStatus harus DRAFT, PENDING_REVIEW, atau PUBLISHED.',
  })
  publishStatus: PublishStatus;
}
