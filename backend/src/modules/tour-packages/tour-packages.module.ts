import { Module } from '@nestjs/common';
import { AdminTourPackagesController } from './admin-tour-packages.controller';
import { PublicTourPackagesController } from './public-tour-packages.controller';
import { TourPackagesService } from './tour-packages.service';

@Module({
  controllers: [PublicTourPackagesController, AdminTourPackagesController],
  providers: [TourPackagesService],
  exports: [TourPackagesService],
})
export class TourPackagesModule {}
