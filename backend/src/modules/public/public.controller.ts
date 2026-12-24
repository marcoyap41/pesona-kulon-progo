import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common';
import { PublicSearchQueryDto } from './dto/public-search-query.dto';
import { PublicService } from './public.service';

@ApiTags('Public - Aggregator & SEO')
@Public()
@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('home')
  @ApiOperation({
    summary:
      'Aggregator data awal Landing Page (heroCounters, featuredDestinations, spotlights, tourismSummary, featuredPackages)',
  })
  getHome() {
    return this.publicService.getHome();
  }

  @Get('search')
  @ApiOperation({
    summary:
      'Pencarian terpadu lintas destinasi, paket wisata, dan desa wisata berstatus PUBLISHED',
  })
  search(@Query() query: PublicSearchQueryDto) {
    return this.publicService.search(query);
  }

  @Get('seo/sitemap')
  @ApiOperation({
    summary:
      'Daftar entitas PUBLISHED (destination, tour_package, tourism_village) untuk pembentukan sitemap.xml',
  })
  getSitemap() {
    return this.publicService.getSitemap();
  }
}
