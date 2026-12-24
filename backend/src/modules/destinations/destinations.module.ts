import { Module } from '@nestjs/common';
import { AdminDestinationsController } from './admin-destinations.controller';
import { DestinationsService } from './destinations.service';
import { PublicDestinationsController } from './public-destinations.controller';

@Module({
  controllers: [PublicDestinationsController, AdminDestinationsController],
  providers: [DestinationsService],
  exports: [DestinationsService],
})
export class DestinationsModule {}
