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
import { DestinationsService, RequestAuditMeta } from './destinations.service';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { QueryAdminDestinationsDto } from './dto/query-admin-destinations.dto';
import { UpdateDestinationStatusDto } from './dto/update-destination-status.dto';
import { UpdateDestinationDto } from './dto/update-destination.dto';

@ApiTags('Admin - Destinations')
@ApiBearerAuth()
@Roles(AdminRole.ADMIN, AdminRole.SUPER_ADMIN)
@Controller('admin/destinations')
export class AdminDestinationsController {
  constructor(private readonly destinationsService: DestinationsService) {}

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
  @ApiOperation({ summary: 'Daftar destinasi di CMS beserta ringkasan KPI' })
  findAll(@Query() query: QueryAdminDestinationsDto) {
    return this.destinationsService.findAdminList(query);
  }

  @Get(':id/delete-impact')
  @ApiOperation({
    summary: 'Hitung dampak relasi sebelum menghapus destinasi (FR-H9)',
  })
  getDeleteImpact(@Param('id', ParseUUIDPipe) id: string) {
    return this.destinationsService.getDeleteImpact(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail lengkap destinasi (Section A-I) untuk CMS' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.destinationsService.findAdminById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Tambah destinasi baru' })
  async create(
    @Body() dto: CreateDestinationDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.destinationsService.create(
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Destinasi berhasil ditambahkan.',
      data,
    };
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Perbarui destinasi beserta relasi fasilitas dan aktivitas',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDestinationDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.destinationsService.update(
      id,
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Destinasi berhasil diperbarui.',
      data,
    };
  }

  @Patch(':id/status')
  @ApiOperation({
    summary: 'Ubah status publikasi (DRAFT/PENDING_REVIEW/PUBLISHED) dan flag needsUpdate',
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateDestinationStatusDto,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.destinationsService.updateStatus(
      id,
      dto,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Status destinasi berhasil diperbarui.',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus destinasi dan bersihkan media yatim terkait' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthenticatedAdmin,
    @Req() req: Request,
  ) {
    const data = await this.destinationsService.remove(
      id,
      actor,
      this.extractAuditMeta(req),
    );
    return {
      message: 'Destinasi berhasil dihapus.',
      data,
    };
  }
}
