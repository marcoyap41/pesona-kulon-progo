import { Module } from '@nestjs/common';
import { AdminTourismVillagesController } from './admin-tourism-villages.controller';
import { PublicTourismVillagesController } from './public-tourism-villages.controller';
import { TourismVillagesService } from './tourism-villages.service';

@Module({
  controllers: [
    PublicTourismVillagesController,
    AdminTourismVillagesController,
  ],
  providers: [TourismVillagesService],
  exports: [TourismVillagesService],
})
export class TourismVillagesModule {}
