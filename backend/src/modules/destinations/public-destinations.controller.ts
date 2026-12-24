import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common';
import { DestinationsService } from './destinations.service';
import { QueryPublicDestinationsDto } from './dto/query-public-destinations.dto';

@ApiTags('Public - Destinations')
@Public()
@Controller('public/destinations')
export class PublicDestinationsController {
  constructor(private readonly destinationsService: DestinationsService) {}

  @Get()
  @ApiOperation({ summary: 'Katalog publik objek wisata berstatus PUBLISHED' })
  findAll(@Query() query: QueryPublicDestinationsDto) {
    return this.destinationsService.findPublicList(query);
  }

  @Get(':slug')
  @ApiOperation({
    summary: 'Detail publik objek wisata beserta fasilitas, aktivitas, lokasi, dan ringkasan statistik terakhir',
  })
  findOne(@Param('slug') slug: string) {
    return this.destinationsService.findPublicBySlug(slug);
  }
}
