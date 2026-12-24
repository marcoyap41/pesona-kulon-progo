import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common';
import { QueryPublicTourismVillagesDto } from './dto/query-public-tourism-villages.dto';
import { TourismVillagesService } from './tourism-villages.service';

@ApiTags('Public - Tourism Villages')
@Public()
@Controller('public/tourism-villages')
export class PublicTourismVillagesController {
  constructor(
    private readonly tourismVillagesService: TourismVillagesService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Daftar publik desa wisata berstatus PUBLISHED' })
  findAll(@Query() query: QueryPublicTourismVillagesDto) {
    return this.tourismVillagesService.findPublicList(query);
  }

  @Get(':slug')
  @ApiOperation({
    summary:
      'Profil publik desa wisata beserta atraksi, produk lokal, lokasi, kontak, dan galeri',
  })
  findOne(@Param('slug') slug: string) {
    return this.tourismVillagesService.findPublicBySlug(slug);
  }
}
