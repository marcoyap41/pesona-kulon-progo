import { PartialType } from '@nestjs/swagger';
import { CreateTourismVillageDto } from './create-tourism-village.dto';

export class UpdateTourismVillageDto extends PartialType(
  CreateTourismVillageDto,
) {}
