import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminRole } from '@prisma/client';
import { Request } from 'express';
import { AuthenticatedAdmin, CurrentUser, Roles } from '../../common';
import { CreateTourismVillageDto } from './dto/create-tourism-village.dto';
import { QueryAdminTourismVillagesDto } from './dto/query-admin-tourism-villages.dto';
import { UpdateTourismVillageStatusDto } from './dto/update-tourism-village-status.dto';
import { UpdateTourismVillageDto } from './dto/update-tourism-village.dto';
import {
  RequestAuditMeta,
  TourismVillagesService,
} from './tourism-villages.service';

@ApiTags('Admin - Tourism Villages')
@ApiBearerAuth()
@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)
@Controller('admin/tourism-villages')
export class AdminTourismVillagesController {
  constructor(
    private readonly tourismVillagesService: TourismVillagesService,
  ) {}

  private extractAuditMeta(req: Request): RequestAuditMeta {
    const forwarded = req.headers['x-forwarded-for'];
    const ipAddress =
      typeof forwarded === 'string'
        ? forwarded.split(',')[0]?.trim() || req.ip || null
        : Array.isArray(forwarded)
          ? forwarded[0]?.trim() || req.ip || null
          : req.ip || null;

    const userAgentHeader = req.headers['user-agent'];
    const userAgent =
      typeof userAgentHeader === 'string' ? userAgentHeader : null;

    return { ipAddress, userAgent };
  }

  @Get()
  @ApiOperation({ summary: 'Daftar desa wisata di CMS beserta ringkasan KPI' })
  findAll(@Query() query: QueryAdminTourismVillagesDto) {
    return this.tourismVillagesService.findAdminList(query);
  }

  @Get(':id/delete-impact')
  @ApiOperation({
    summary: 'Hitung dampak relasi sebelum menghapus desa wisata (FR-H9)',
  })
  getDeleteImpact(@Param('id', ParseUUIDPipe) id: string) {
    return this.tourismVillagesService.getDeleteImpact(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail lengkap desa wisata untuk CMS' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tourismVillagesService.findAdminById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Tambah desa wisata baru' })
  async create(
    @Body() dto: CreateTourismVillageDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.tourismVillagesService.create(
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Desa wisata berhasil ditambahkan.',
      data,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Perbarui profil desa wisata' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTourismVillageDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.tourismVillagesService.update(
      id,
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Desa wisata berhasil diperbarui.',
      data,
    };
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Ubah status publikasi desa wisata (DRAFT/PENDING_REVIEW/PUBLISHED)',
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTourismVillageStatusDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.tourismVillagesService.updateStatus(
      id,
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Status desa wisata berhasil diperbarui.',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Hapus desa wisata dan bersihkan media yatim terkait',
  })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.tourismVillagesService.remove(
      id,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Desa wisata berhasil dihapus.',
      data,
    };
  }
}
