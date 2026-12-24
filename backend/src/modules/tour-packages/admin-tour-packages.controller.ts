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
import { CreateTourPackageDto } from './dto/create-tour-package.dto';
import { QueryAdminTourPackagesDto } from './dto/query-admin-tour-packages.dto';
import { UpdateTourPackageStatusDto } from './dto/update-tour-package-status.dto';
import { UpdateTourPackageDto } from './dto/update-tour-package.dto';
import {
  RequestAuditMeta,
  TourPackagesService,
} from './tour-packages.service';

@ApiTags('Admin - Tour Packages')
@ApiBearerAuth()
@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)
@Controller('admin/tour-packages')
export class AdminTourPackagesController {
  constructor(private readonly tourPackagesService: TourPackagesService) {}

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
  @ApiOperation({ summary: 'Daftar paket wisata di CMS beserta ringkasan KPI' })
  findAll(@Query() query: QueryAdminTourPackagesDto) {
    return this.tourPackagesService.findAdminList(query);
  }

  @Get(':id/delete-impact')
  @ApiOperation({
    summary: 'Hitung dampak relasi sebelum menghapus paket wisata (FR-H9)',
  })
  getDeleteImpact(@Param('id', ParseUUIDPipe) id: string) {
    return this.tourPackagesService.getDeleteImpact(id);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Detail lengkap paket wisata (Section 01-08) untuk CMS',
  })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.tourPackagesService.findAdminById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Tambah paket wisata baru' })
  async create(
    @Body() dto: CreateTourPackageDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.tourPackagesService.create(
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Paket wisata berhasil ditambahkan.',
      data,
    };
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Perbarui paket wisata beserta relasi destinasi dan itinerary',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTourPackageDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.tourPackagesService.update(
      id,
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Paket wisata berhasil diperbarui.',
      data,
    };
  }

  @Patch(':id/status')
  @ApiOperation({
    summary:
      'Ubah status publikasi (DRAFT/PENDING_REVIEW/PUBLISHED) dan flag isFeatured',
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTourPackageStatusDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.tourPackagesService.updateStatus(
      id,
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Status paket wisata berhasil diperbarui.',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Hapus paket wisata dan bersihkan media yatim terkait',
  })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.tourPackagesService.remove(
      id,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Paket wisata berhasil dihapus.',
      data,
    };
  }
}
