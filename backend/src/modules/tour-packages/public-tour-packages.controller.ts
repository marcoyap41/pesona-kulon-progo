import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common';
import { QueryPublicTourPackagesDto } from './dto/query-public-tour-packages.dto';
import { TourPackagesService } from './tour-packages.service';

@ApiTags('Public - Tour Packages')
@Public()
@Controller('public/tour-packages')
export class PublicTourPackagesController {
  constructor(private readonly tourPackagesService: TourPackagesService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar publik paket wisata berstatus PUBLISHED' })
  findAll(@Query() query: QueryPublicTourPackagesDto) {
    return this.tourPackagesService.findPublicList(query);
  }

  @Get(':slug')
  @ApiOperation({
    summary:
      'Detail publik paket wisata beserta itinerary, destinasi tertaut, logistik, dan galeri',
  })
  findOne(@Param('slug') slug: string) {
    return this.tourPackagesService.findPublicBySlug(slug);
  }
}
